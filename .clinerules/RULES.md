# RULES

Working rules for AI agents in this repository.

## 1. Creating tasks

When the user asks to create a task (or to break down findings/features into
tasks), always use the `task-planner` skill. After creating epics, always
verify that the tasks actually exist: each task must be a folder under
`tmp/epics/{epic-name}/tasks/{task-slug}/` containing `plan_v1.md` and
`log.md`, and every task must be registered in `tmp/active_tasks.md`.
An epic with only a task checklist in `epic.md` is not complete.

## 2. Executing tasks

When the user asks to execute a task, always use the `task-planner` skill to
understand where the tasks live and how they must be tracked: read
`tmp/active_tasks.md`, pick up the task's current `plan_v{N}.md`, resume from
the tail of `log.md`, and append to `log.md` after each logical block.