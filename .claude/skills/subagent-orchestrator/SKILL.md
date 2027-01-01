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

## Plan template

The planner subagent must produce a plan in this exact structure:

```markdown
# Execution Plan

## Context
<what the task is, why it's needed>

## Steps

### Step 1: <short name>
- **File:** <exact path>
- **Action:** <what to do>
- **Acceptance:** <how to verify>

### Step 2: <short name>
- **File:** <exact path>
- **Action:** <what to do>
- **Acceptance:** <how to verify>

...

## Constraints
- <what NOT to do>
- <boundaries>
```

## Prompt templates

The templates below define the CONTENT of `/tmp/subagent_task.md`. The main
flow fills the template, writes it to the file, and launches the subagent
with `cline -y "$(cat /tmp/subagent_task.md)"` — never inline (see
"Task passing via file").

Filled templates must obey the hard limit in "Task passing via file" below.

### Planner prompt

```
[SUBAGENT]
TASK: Create an execution plan for the following task.

CONTEXT:
<task description>
<relevant files>
<current state>

INSTRUCTIONS: Read the context above. Create an execution plan following the
template in /Users/Yevhen.Barushev/WebstormProjects/evg_tamplater/.claude/skills/subagent-orchestrator/SKILL.md
(see "Plan template" section). Each step must have: File, Action, Acceptance.

CONSTRAINTS:
- Do NOT execute any steps; only create the plan
- Do NOT make scope decisions; if a blocker requires one, STOP and report it
- Write the plan to /tmp/execution_plan.md

OUTPUT: Write the execution plan to /tmp/execution_plan.md and exit.
```

### Executor prompt (for each step)

```
[SUBAGENT]
TASK: <one-sentence goal with exact file paths>

CONTEXT: <current state, relevant info the subagent needs before starting>

INSTRUCTIONS: <the specific step to execute — ONE logical step only>

CONSTRAINTS:
- Do NOT commit anything; leave changes in the working tree
- Do NOT make scope decisions; if a blocker requires one, STOP and report it
- Do NOT touch anything outside the specified files

OUTPUT: Write a concise summary (max 40 lines: file paths + line numbers +
diff-stat + verification results with exit codes + any deviations) to
/tmp/subagent_result.md and exit.
```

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

## Timeout & recovery

- **Built-in limits:** the `cline` CLI has NO enforced timeout by default
  (`-t/--timeout` defaults to `0` = unlimited; verified on cline 3.0.77).
  The only hard limit in the chain is the main agent's ~30s shell-tool
  timeout, which the `nohup + poll` pattern bypasses.
- **Soft budget:** ~5 minutes per subagent invocation; heavy steps
  (tests + brute-force + verification, audits) may run up to ~10 minutes
  without decomposition. Poll `/tmp/subagent_result.md` meanwhile.
- **If a step clearly stalls** (no result file and no log progress for
  ~10 minutes):
- Log growth does not rule out a live cycle — apply the repeat-command detector in Notes before concluding a subagent is progressing.
  1. Do NOT retry the same prompt
  2. Call planner again with clarifications (write this prompt to
     /tmp/subagent_task.md before launch):
     ```
     [SUBAGENT]
     TASK: The following step is too complex and timed out. Decompose it into
     smaller sub-steps.

     CONTEXT: <original step description>
     <what was attempted>

     INSTRUCTIONS: Break this step into 2-4 smaller sub-steps. Each sub-step
     must be executable in under 5 minutes. Write the revised plan to
     /tmp/execution_plan.md.

     CONSTRAINTS:
     - Do NOT execute any steps; only create the revised plan
     - Write the plan to /tmp/execution_plan.md

     OUTPUT: Write the revised plan to /tmp/execution_plan.md and exit.
     ```
  3. Read the revised plan and continue execution

## Audit

Partitioned audit (not a single whole-task pass): the main flow first splits
the task by aspect and/or file groups (e.g. plan/acceptance, code, tests/tsc,
docs/regression) into self-contained parts, each fitting a ≤20-line
`/tmp/subagent_task.md` and a ~5-minute soft budget; one sequential read-only
auditor per part (via `nohup` + poll, scope = its part only) writes its report
to `tmp/epics/{epic}/tasks/{task}/task_review/parts/part_{N}.md`
(create the `parts/` dir). Each part report uses the fixed skeleton, in fixed
order part → verdict → critical → medium → minors:

```markdown
# Part {N}: {part title}

Verdict: APPROVED | REJECTED
Critical: {n}
Medium: {n}
Minors: {n}

## Critical   (only if Critical > 0)
## Medium     (only if Medium > 0)
## Minors     (only if Minors > 0)
```

Detail sections appear only if `n > 0`, in Critical → Medium → Minors order.
A brief `APPROVED` report has header params plus the `Minors` section only
(if `minors > 0`); full detail is produced only for critical/medium
findings. `APPROVED` iff `critical = 0` and `medium = 0` for every part;
minors are non-blocking. Any verdict/count/detail contradiction counts as
`REJECTED` for that part (never trusted as `APPROVED`; the main flow does
not repair a contradictory report by re-reading its findings). The main
flow aggregates part verdicts only — no merged verdict file is written:
overall `APPROVED` iff every expected part exists and is `APPROVED`; any
`REJECTED`, missing, failed, or contradictory part means no `APPROVED`
and only that part is re-run.

Per-part stall/loop handling reuses the existing soft budget, repeat-command
detector, kill-and-restart-once, and planner-decomposition rules per part
(never a whole-task retry); never run `cline -y` in parallel, pass each task
via file, and keep auditors read-only.

After all steps are completed:

1. Run the partitioned audit above (`task-reviewer` per part; main flow
   aggregates the part verdicts; see RULES.md §5)
2. Read the part verdicts and findings
3. Record the verdict in the task's `log.md` (block label `audit`)
4. If verdict is REJECTED: fix critical/medium issues and re-audit
   (only the affected parts)

## Notes

- Each subagent is stateless; CONTEXT block provides all necessary state
- Reports are written to `/tmp/subagent_result.md` and cleaned after reading
- Polling checks BOTH the result file and process liveness (`pgrep -fl
  "cline -y"`): no file + no process = silent death (inspect the run log
  tail); file + live process = not finished yet; keep polling
- Repeat-command detector (live cycle): at each poll, if
  /tmp/subagent_result.md is absent and `pgrep -fl "cline -y"` shows
  the subagent alive, inspect the last 50 lines of
  /tmp/subagent_run.log (in addition to `tail -5`). Extract command
  invocations in order, ignoring non-command lines (output, prose,
  echoes); normalize each by trimming and collapsing whitespace runs
  to a single space (case-sensitive, no argument stripping — `sed` on
  file A and on file B are different commands). Trigger if EITHER:
  (a) the last 3 invocations are identical (consecutive), OR
  (b) the same normalized command occurs >=5 times among the last 20
  command entries (non-consecutive occurrences count; if fewer than
  20 entries were extracted, use all extracted entries). On either
  trigger, the subagent is looping: do NOT wait for
  the ~10-minute stall budget and do NOT retry the same prompt. Kill
  the process shown by `pgrep -fl "cline -y"` (single-invocation rule:
  there is exactly one), verify `pgrep` is empty on the next poll,
  and restart ONCE via the planner decomposition in Timeout &
  recovery, with the repeated command and the tail evidence in
  CONTEXT. If the detector fires again on the restarted subagent,
  do not restart again: preserve /tmp/subagent_run.log and
  /tmp/subagent_task.md (do not clean up), stop the step, and report
  the repeated command and count to the user. Non-consecutive repeats
  below the frequency threshold (fewer than 5 of the same normalized
  command among the last 20 command entries), repeats inside
  a single invocation (an internal loop), and the main flow's own
  poll commands (not in /tmp/subagent_run.log) never trigger this
  detector. If a result file exists or no process is alive, this
  detector does not apply (use the result / silent-death paths).
- For persistent reports, copy to `tmp/epics/{epic}/tasks/{task}/subagent_reports/step_{N}.md`
- Never run multiple `cline -y` commands in parallel (GPU contention)
- The main flow never modifies source files and never executes steps directly
  when delegation is triggered — it only reads, coordinates, and delegates
- Subagent instructions are always passed via `/tmp/subagent_task.md`, never
  inline in the `cline -y` command line (see "Task passing via file")