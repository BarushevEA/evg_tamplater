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

