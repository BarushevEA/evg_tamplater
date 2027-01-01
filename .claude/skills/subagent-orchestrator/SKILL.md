---
name: subagent-orchestrator
description: |
  Orchestrate multi-step tasks by delegating to subagents with planning, execution,
  and audit. Use this skill whenever the user says "делег", "delegate", "сабагент",
  "оркеструй", "orchestrate", or wants to break a complex task into subagent steps.
  Also trigger when the user mentions planning subagent work, executing multi-step
  tasks via delegation, or running audits on delegated work.
user-invocable: true
---

# Subagent Orchestrator

**First, read `docs/SUBAGENTS.md` before orchestrating subagents** (this skill
still takes priority wherever rules conflict; see Priority below).

Orchestrate multi-step tasks by delegating to subagents with planning, execution,
and audit. The main flow collects context, a planner subagent creates the execution
plan, executor subagents run each step, and task-reviewer audits the result.

## When to use

Invoke when the user wants to:
- Delegate a complex multi-step task to subagents
- Plan and execute work via subagent delegation
- Orchestrate subagent work with planning and audit
- Handle tasks that are too large for a single subagent invocation

**Priority:** This skill has the HIGHEST priority: when invoked, it OVERRIDES
any conflicting rule in docs/SUBAGENTS.md. In particular, the inline `cline -y`
invocation pattern in "How to Execute a Subagent via Terminal" is replaced by
"Task passing via file" (the nohup + poll mechanics and the one-at-a-time rule
still apply). docs/SUBAGENTS.md is NOT edited to match this skill — it remains the
fallback for working directly without the skill. Non-conflicting rules
(Task Granularity, Prompt Structure, Mandatory Workflow) still apply.

## Core concepts

**Main flow** — the primary conversation that collects context, coordinates
subagents, and verifies results. It NEVER modifies source or implementation
files itself: it only reads, coordinates, and delegates. All implementation
work goes to executor subagents. The only files the main flow writes directly
are orchestration bookkeeping (`log.md`, `active_tasks.md`, `epic.md`) and
the subagent task/result files under `/tmp/`.

**Planner subagent** — a stateless subagent that creates an execution plan. It
reads the task context and produces a structured plan with steps, files, actions,
and acceptance criteria. It does NOT execute any steps.

**Executor subagent** — a stateless subagent that executes ONE logical step. It
receives a self-contained prompt with CONTEXT and INSTRUCTIONS for that step only.
It does NOT know about previous or future steps.

**Audit** — partitioned audit (see Audit): after all steps complete, per-part
read-only `task-reviewer` auditors verify their part, and the main flow
aggregates the part verdicts only (overall `APPROVED` iff every expected
part exists and is `APPROVED`). No merged verdict file is written. The audit
verdict is recorded in the task's `log.md`.

## Workflow

```
1. Main flow: receives task, collects context
2. Main flow: writes the planner prompt to /tmp/subagent_task.md and calls
   the planner subagent
   → planner writes execution plan to /tmp/execution_plan.md
3. Main flow: reads plan, verifies structure, then ALWAYS writes repo
   `tmp/last_active_plan.md` (never `/tmp`) — unconditionally, never gated
   on any in-progress/status field. It records epic/task, source plan
   (`/tmp/execution_plan.md`), current step, completed steps, next step,
   and a plan snapshot. Read it ONLY on session recovery after an
   interruption, never routinely; on recovery resume from the current
   step without redoing completed/approved steps.
4. Main flow: for each step:
   a. Forms prompt (CONTEXT + INSTRUCTIONS for this step) and writes it to
      /tmp/subagent_task.md (see "Task passing via file")
   b. Runs executor subagent via `cline -y "$(cat /tmp/subagent_task.md)"`
      (nohup + poll; soft budget ~5 min, see "Timeout & recovery")
   c. If success → reads result, updates `tmp/last_active_plan.md`
      (current/completed/next steps), moves to next step
   d. If stalled → calls planner again with clarifications
      ("step X is too complex, decompose into sub-steps")
5. Main flow: after all steps, runs partitioned audit (see Audit); on
   verified completion delete `tmp/last_active_plan.md` (best effort —
   stale leftovers are harmless since routine sessions never read it)
```

## Lazy-loaded sections

The sections below live in verbatim files in `docs/subagent-orchestrator-documents/`. Read the relevant file via `read_files` before use; do not rely on memory or summaries of these sections.

| Section | File | When to read |
|---|---|---|
| Plan template | [plan-template.md](../../../docs/subagent-orchestrator-documents/plan-template.md) | Before planner |
| Prompt templates | [prompt-templates.md](../../../docs/subagent-orchestrator-documents/prompt-templates.md) | Before first launch |
| Timeout & recovery | [timeout-recovery.md](../../../docs/subagent-orchestrator-documents/timeout-recovery.md) | On stall |
| Audit | [audit.md](../../../docs/subagent-orchestrator-documents/audit.md) | On audit phase |
| Notes | [notes.md](../../../docs/subagent-orchestrator-documents/notes.md) | Before first launch |

## Task passing via file (MANDATORY)

This section overrides the inline invocation pattern shown in docs/SUBAGENTS.md
"How to Execute a Subagent via Terminal" (see Priority above).

The main flow NEVER passes subagent instructions inline in the `cline -y`
command. It always writes the full task prompt to `/tmp/subagent_task.md`
first, then launches the subagent reading from that file:

```bash
# 1. Write the filled prompt template to /tmp/subagent_task.md (editor tool)
# 2. Launch the subagent reading the task from the file
nohup cline -y "$(cat /tmp/subagent_task.md)" > /tmp/subagent_run.log 2>&1 &
```

### Hard limit for `/tmp/subagent_task.md`

Filled file: strictly ≤20 lines and ≤200 words, as written (blank lines count; words are whitespace-separated tokens). Telegraphic only: goal, exact paths, done-criterion, output path — block structure stays, no extra prose. Do not retell `.clinerules/` rules.

If it does not fit: split into sequential micro-steps and pass the rest in later calls. Never cut meaning or write a long prompt to force it into one call.

Why this is mandatory:
- **Reliability:** inline prompts hit shell/terminal/node limits — long
  commands get truncated, and quoting/escaping of quotes, backticks, and
  special characters breaks the invocation. A file has no such limits.
- **Context hygiene:** the command line stays short; the full instruction
  text is not duplicated in command echoes and logs.
- **Auditability:** the exact task text is preserved on disk — it can be
  inspected or re-run after the fact.

The task file is overwritten on every invocation; persistent per-step copies
go to `tmp/epics/{epic}/tasks/{task}/subagent_reports/` (see Notes).
