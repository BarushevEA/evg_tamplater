# RULES

Working rules for AI agents in this repository.

## 1. Task lifecycle

Every task goes through this loop; details of each step live in the
corresponding skill — this section fixes only the order and the mandatory
audit step:

```
planned → in-progress (task-planner: resume from plan_v{N}.md + log.md)
        → implemented (subagent-orchestrator: plan + execute via subagents)
        → verified    (all acceptance criteria checked, tests + tsc pass)
        → audit       (task-reviewer via subagent — MANDATORY, see §4)
        → done        (verdict APPROVED)
        → fix-and-reaudit (verdict REJECTED: fix critical/major, audit again)
```

A task is NOT finished until the audit verdict is APPROVED.

## 2. Creating tasks

When the user asks to create a task (or to break down findings/features into
tasks), always use the `task-planner` skill. After creating epics, always
verify that the tasks actually exist: each task must be a folder under
`tmp/epics/{epic-name}/tasks/{task-slug}/` containing `plan_v1.md` and
`log.md`, and every task must be registered in `tmp/active_tasks.md`.
An epic with only a task checklist in `epic.md` is not complete.

## 3. Executing tasks

When the user asks to execute a task, always use the `task-planner` skill to
understand where the tasks live and how they must be tracked: read
`tmp/active_tasks.md`, pick up the task's current `plan_v{N}.md`, resume from
the tail of `log.md`, and append to `log.md` after each logical block.

**Implementation phase:** When executing the steps from `plan_v{N}.md`, use the
`subagent-orchestrator` skill to delegate the work to subagents. The skill will:
1. Create an execution plan via a planner subagent
2. Execute each step via executor subagents
3. Verify results after each step

This ensures context hygiene and keeps the main conversation focused on
orchestration rather than implementation details.

## 4. Reviewing tasks

After a task is completed (all acceptance criteria met and verified), it is
MANDATORY to run a task review through a subagent and inspect its findings
before considering the task finished:

1. Launch the review via `cline -y` following the `task-reviewer` skill
   (background `nohup` + poll pattern; the subagent is read-only and writes
   the report to `tmp/epics/{epic-name}/tasks/{task-slug}/task_review/review_V{N}.md`).
2. Read the subagent's verdict and findings — do not skip this step.
3. Record the verdict and findings in the task's `log.md` (block label
   `audit`) and report them to the user.
4. If the verdict is REJECTED (any critical or major issue), fix the issues
   and run the review again; a task is not done until APPROVED.