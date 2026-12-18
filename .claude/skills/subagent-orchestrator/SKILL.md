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

Orchestrate multi-step tasks by delegating to subagents with planning, execution,
and audit. The main flow collects context, a planner subagent creates the execution
plan, executor subagents run each step, and task-reviewer audits the result.

## When to use

Invoke when the user wants to:
- Delegate a complex multi-step task to subagents
- Plan and execute work via subagent delegation
- Orchestrate subagent work with planning and audit
- Handle tasks that are too large for a single subagent invocation

**Priority:** When this skill is invoked, it OVERRIDES the "Plan Before Delegation"
rule in SUBAGENTS.md. The planner-subagent approach described here replaces the
manual prompt preparation for complex multi-step tasks. All other rules in
SUBAGENTS.md (Task Granularity, Prompt Structure, How to Execute, Mandatory
Workflow) still apply.

## Core concepts

**Main flow** — the primary conversation that collects context, coordinates
subagents, and verifies results. It never executes steps directly when delegation
is triggered.

**Planner subagent** — a stateless subagent that creates an execution plan. It
reads the task context and produces a structured plan with steps, files, actions,
and acceptance criteria. It does NOT execute any steps.

**Executor subagent** — a stateless subagent that executes ONE logical step. It
receives a self-contained prompt with CONTEXT and INSTRUCTIONS for that step only.
It does NOT know about previous or future steps.

**Audit** — after all steps complete, run `task-reviewer` to verify the work
meets acceptance criteria. The audit verdict is recorded in the task's `log.md`.

## Workflow

```
1. Main flow: receives task, collects context
2. Main flow: calls planner subagent
   → planner writes execution plan to /tmp/execution_plan.md
3. Main flow: reads plan, verifies structure
4. Main flow: for each step:
   a. Forms prompt (CONTEXT + INSTRUCTIONS for this step)
   b. Runs executor subagent (nohup + poll; soft budget ~5 min, see
      "Timeout & recovery")
   c. If success → reads result, moves to next step
   d. If stalled → calls planner again with clarifications
      ("step X is too complex, decompose into sub-steps")
5. Main flow: after all steps, runs audit (task-reviewer)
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
  1. Do NOT retry the same prompt
  2. Call planner again with clarifications:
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

After all steps are completed:

1. Run `task-reviewer` skill (see RULES.md §4)
2. Review the subagent's verdict and findings
3. Record the verdict in the task's `log.md` (block label `audit`)
4. If verdict is REJECTED: fix critical/major issues and re-audit

## Notes

- Each subagent is stateless; CONTEXT block provides all necessary state
- Reports are written to `/tmp/subagent_result.md` and cleaned after reading
- Polling checks BOTH the result file and process liveness (`pgrep -fl
  "cline -y"`): no file + no process = silent death (inspect the run log
  tail); file + live process = not finished yet; keep polling
- For persistent reports, copy to `tmp/epics/{epic}/tasks/{task}/subagent_reports/step_{N}.md`
- Never run multiple `cline -y` commands in parallel (GPU contention)
- The main flow never executes steps directly when delegation is triggered