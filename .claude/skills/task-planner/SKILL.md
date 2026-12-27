---
name: task-planner
description: |
  Create, decompose, and continue implementation tasks for this repository (evg_tamplater, package qusi) as
  token-budgeted epic/task units under tmp/. Use this skill whenever the user says
  "создай задачу", "декомпозируй", "новый таск", "составь план", "create task",
  "plan epic", "decompose", "start task", "continue task", "task status", or wants
  to break a feature or idea into small independently-testable tasks. Also trigger
  when the user mentions tmp/epics, implementation plans, or the active_tasks index.
user-invocable: true
---

# Task Planner

Create, decompose, and continue implementation tasks. A task is the smallest
independently-testable unit of work that fits one AI session.

## When to use

Invoke when the user wants to create a task, decompose a feature into tasks,
continue a task, check task status, or handle changed requirements mid-task.

## Core concepts

**Epic** — a coherent body of work with shared meaning: why it exists, the design
decisions, the intended API shape, and the rejected alternatives. An epic is never
executed directly; it is decomposed into tasks. The epic file holds the "why" once,
so individual tasks don't repeat it.

**Task** — one AI session. Independently testable. At most 3 acceptance criteria.
Must fit the token budget below. A task is a folder holding a plan and a log.

**Split rule** — split a plan into multiple tasks if it would exceed ~200 lines,
touch two independent code zones, or change more than ~500 lines. Each resulting
task must be independently verifiable.

## Directory layout

```
tmp/
  active_tasks.md                    # index: every task, status, current plan
  epics/
    {epic-name}/
      epic.md                        # shared meaning: why, decisions, API, rejected
      tasks/
        {task-slug}/
          plan_v1.md                 # current plan (WHAT to do) — self-contained
          log.md                     # execution log (WHAT WAS DONE) — append-only
          task_review/               # optional: review_V{N}.md (+ parts/part_{N}.md) from review skills
```

`tmp/` is gitignored. Never commit task files.

## Token budget & decomposition

A task must fit one AI session under ~200K tokens of working context. You cannot
count tokens while planning, so estimate from these proxies before writing the plan:

| Proxy | Limit |
|---|---|
| Total diff (source + tests) | ≤ ~400–500 lines |
| Source files touched | ≤ 4 |
| Test files touched | ≤ 1 |
| New/changed test cases | ≤ ~15 |
| Plan file length | ≤ ~200 lines |

If any proxy is exceeded, split the task. Prefer several small tasks over one large
one. A task that cannot be split further is a red flag — reconsider the epic.

**Build order within an epic:** types → core logic → tests → docs. Land and verify
each step before the next.

**Verification per task:** mid-task run only the affected test suite
(`npx mocha test/<Suite>.unit.test.ts`) plus `npx tsc --noEmit -p tsconfig.json`.
Do not run full `npm test` mid-task. **MANDATORY final gate:** before a task
may reach `verified`/audit, the plan's Verification section must include a
full-suite run (`npx mocha` — all suites) plus `npx tsc --noEmit -p tsconfig.json`,
and both must pass. This catches regressions in tests that consume changed
files indirectly (e.g. fixtures copying `app/*` build files) — the
`propagate-and-verify` audit found exactly such a breakage that the
affected-suite-only checklist missed.

**Why the log matters:** log checkpoints let a task survive session loss. A fresh
agent resumes from `plan_v{N}.md` plus the tail of `log.md` without replaying the
old session. Append to `log.md` after each logical block, not only at the end.

## Self-contained plan

The current `plan_v{N}.md` must be readable standalone. An agent continuing the task
reads only the current plan, not the full history. Embed everything needed: goal,
current state, exact next steps, acceptance criteria. Never write "see v1 for
details."

## Versioning

Create a new `plan_v{N+1}.md` when the current approach was tried and reverted or
didn't work, when scope or requirements changed materially, or when the task is
re-planned in a new direction. Keep the old plan file as history. Record the bump
and its reason in `log.md`, and point `active_tasks.md` at the new version.

## Workflows

### Create a task
1. Read `tmp/active_tasks.md`. If a task with the same slug exists, ask the user
   before overwriting it.
2. If the work belongs to a new epic, create `tmp/epics/{epic-name}/epic.md` from
   the template and fill in why / decisions / API / rejected alternatives.
3. `mkdir -p tmp/epics/{epic-name}/tasks/{task-slug}`
4. Write `plan_v1.md` from the template. Check the token-budget proxies; split the
   task if any is exceeded.
5. Create `log.md` from the template.
6. Add a row to `tmp/active_tasks.md`.

### Continue a task
1. Read `tmp/active_tasks.md`; find the task and its current plan version.
2. Read the current `plan_v{N}.md`.
3. Read the last ~30 lines of `log.md` to see where work stopped.
4. Resume from the next unfinished step. Do not re-read older plan versions unless
   the log points you to them.
5. After each logical block, append an entry to `log.md`.

### Task status
1. Read `tmp/active_tasks.md`.
2. Report the task name, current plan version, and the last `log.md` entry.

### Requirements changed
1. Create `plan_v{N+1}.md` capturing the new scope, self-contained.
2. Append to `log.md` what changed and why.
3. Update `active_tasks.md` to the new current version.

## Templates

### epic.md
```markdown
# Epic: {Epic Name}

## Why
{One paragraph: the problem this epic solves and why it matters.}

## Design decisions
- {Decision and rationale.}

## API shape
{Intended public API surface: signatures, types, names.}

## Rejected alternatives
- {Alternative and why it was rejected.}

## Tasks
- [ ] {task-slug}
```

### plan_v1.md
```markdown
# Plan v1: {Task Name}

## Goal
{One sentence: what this task delivers.}

## Acceptance criteria
- [ ] {Criterion, verifiable.}

## Current state
{What already exists and is relevant.}

## Steps
1. {Concrete step with file path.}

## Verification
- `npx mocha test/{Suite}.unit.test.ts` (affected suite, mid-task)
- `npx mocha` (FULL suite — mandatory final gate before audit)
- `npx tsc --noEmit -p tsconfig.json` (mandatory final gate)
```

### log.md
```markdown
# Log: {Task Name}

## v1

### {YYYY-MM-DD} — {block label}
- {What was done and which files changed.}
```

### active_tasks.md
```markdown
# Active Tasks

| Task | Epic | Status | Current plan | Last update |
|---|---|---|---|---|
| {task-slug} | {epic-name} | in-progress | v1 | {YYYY-MM-DD} |
```

## Anti-patterns

- **Minute-level timestamps** in logs — a date plus a block label is enough.
- **Duplicating the plan into the log** — the log records what was done; the plan
  records what to do.
- **One task spanning two code zones or >~500 lines** — split it.
- **Running full `npm test` mid-task** — run the affected suite only.