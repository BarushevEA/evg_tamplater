# RULES

Working rules for AI agents in this repository.

## CRITICAL:

- Always use `subagent-orchestrator` to solve tasks (unless your prompt starts with `[SUBAGENT]`)!
- Never perform codebase searches or investigations yourself — ALWAYS delegate all discovery and lookup tasks to a subagent (unless your prompt starts with `[SUBAGENT]`)!

## 1. Task lifecycle

Every task goes through this loop; details of each step live in the
corresponding skill — this section fixes only the order and the mandatory
audit step:

```
planned → in-progress (task-planner: resume from plan_v{N}.md + log.md)
        → implemented (subagent-orchestrator: plan + execute via subagents)
        → verified    (all acceptance criteria checked, tests + tsc pass)
        → audit       (task-reviewer via subagent — MANDATORY, see §5)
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

### 2.1 Investigation-first rule (MANDATORY)

An implementation epic MUST NOT be created before an investigation epic for
the same work has produced its spec. The flow is fixed:

1. Create the investigation epic `{task}_investigation` (read-only; its task
   inventories the facts: affected files, imports, current state, constraints).
2. The investigation's deliverable is `spec.md` inside that epic — the
   collected artifacts: exact inventories, strategy options with a
   recommendation, decisions (versions, formats, scope).
3. ONLY after `spec.md` exists, create the implementation epic `{task}`
   whose tasks are derived from the spec's artifacts — never from preliminary
   estimates or guesses.
4. Execute the implementation epic's tasks in its Execution order.

**Enforcement (MANDATORY):**
- Before creating ANY implementation epic, verify that `spec.md` exists at
  `tmp/epics/{task}_investigation/tasks/*/spec.md`. If it does not exist,
  STOP and create the investigation epic first.
- Do NOT create implementation epics "in parallel" with investigation epics,
  even if preliminary investigation seems sufficient.
- Do NOT create implementation epics based on preliminary subagent reports —
  only on the formal `spec.md` deliverable from the investigation epic.
- If an implementation epic is created without a spec, it MUST be deleted
  immediately and recreated after the investigation completes.

**Verification checklist before creating an implementation epic:**
- [ ] Investigation epic exists: `tmp/epics/{task}_investigation/`
- [ ] Investigation tasks are marked `done` in `active_tasks.md`
- [ ] `spec.md` exists inside the investigation epic's task folder
- [ ] Implementation epic's tasks reference specific findings from `spec.md`

Rationale: an implementation epic created without a spec gets its task list
from incomplete information and must be deleted and recreated after the
investigation (this happened with `npm-distribution`, 2026-12-20, and again
with `npm_docs_audit`, 2026-12-21).

Exception — a trivial, fully-specified change (single-file edit or pure
bookkeeping) may skip the investigation epic; when in doubt, investigate.

## 3. Executing tasks

When the user asks to execute a task, always use the `task-planner` skill to
understand where the tasks live and how they must be tracked: read
`tmp/active_tasks.md`, pick up the task's current `plan_v{N}.md`, resume from
the tail of `log.md`, and append to `log.md` after each logical block.

**MANDATORY: Use subagent-orchestrator for ALL task execution.** When executing
the steps from `plan_v{N}.md`, you MUST use the `subagent-orchestrator` skill to
delegate the work to subagents. This is not optional — it applies to every task
without exception. The skill will:
1. Create an execution plan via a planner subagent
2. Execute each step via executor subagents
3. Verify results after each step

This ensures context hygiene and keeps the main conversation focused on
orchestration rather than implementation details. Inline execution (reading
files, running commands, making edits directly in the main conversation) is
FORBIDDEN for task implementation — it violates context hygiene rules and
pollutes the main conversation window with bulky output.

## 4. Visual verification of demos

After any change that can affect demo rendering or the build pipeline, run
`npm run smoke` before declaring the task verified — visual verification of the
demos is a mandatory part of the `verified` step (§1), not a one-off manual run.
The smoke runner rebuilds the demo apps and drives them over the Chrome DevTools
Protocol (zero-dependency CDP harness — no Playwright), capturing screenshots
into `tmp/e2e-screenshots/`.

Run `npm run smoke` when the change touches:
- `libs/elements/` (rendering core)
- `app/*/buildTemplateHandler/` (HTML/CSS build pipeline)
- `app/*/cm.js` (component generator)
- `pm.js` (project generator)
- `storage/empty_project_example/` (project template)
- any `app/*/src/` (demo sources)

It can be skipped only for changes that cannot affect runtime or the build:
documentation-only edits (`*.md`), test-only edits (`test/`), and other changes
outside the runtime/build paths listed above.

If the smoke run fails, do NOT declare the task finished: fix the regression or
report the failure to the user explicitly. The screenshots in
`tmp/e2e-screenshots/` are the evidence artifacts of a successful run.

## 5. Reviewing tasks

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