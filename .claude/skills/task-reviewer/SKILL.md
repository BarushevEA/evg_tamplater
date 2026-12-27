---
name: task-reviewer
description: |
  Deep code review for tasks. Takes a task_name argument and reviews
  the task's plan, execution log, implementation code, test coverage, and
  regression risk against the base branch. Use this skill whenever the user says
  "task-reviewer", "review task", "ревью задачи", "проверь задачу", "аудит задачи",
  or wants a quality gate check on a task before merge. Also trigger
  when the user mentions reviewing implementation plans or checking task quality.
user-invocable: true
---

# Task Reviewer

Review a task with maximum thoroughness. Your job is exclusively to find
problems — another agent will fix them. Think of yourself as a strict but fair
senior reviewer who cares deeply about code quality and stability.

## Input

The user invokes: `/task-reviewer {task-slug}` (optionally with the epic name:
`/task-reviewer {epic-name}/{task-slug}`).

The task to review is ALWAYS given by the user as an argument — never pick a task
yourself. Resolve the task folder at
`tmp/epics/{epic-name}/tasks/{task-slug}/`; if the epic name was not provided,
look it up in `tmp/active_tasks.md` (path resolution only, not task selection).

If the task folder is not found, STOP and report this to the user instead of
reviewing something else.

The review is on demand: do NOT require the task to be `done`. A task can be
reviewed at any point once there is implementation to inspect — per RULES §1 the
audit runs before the status reaches `done`, so gating on `done` would make the
review unreachable. If the task has no implementation yet (status `planned`, or
`log.md` records no work), report that there is nothing to review yet.

## Review Workflow

### Step 1: Gather Context

1. Read `tmp/active_tasks.md` to find the task's epic and current plan version
2. Read `tmp/epics/{epic-name}/tasks/{task-slug}/plan_v{N}.md` (the CURRENT plan
   version — goal, acceptance criteria, steps, verification)
3. Read `tmp/epics/{epic-name}/tasks/{task-slug}/log.md` to understand what was
   actually done (append-only execution log)
4. Read `tmp/epics/{epic-name}/epic.md` for design decisions and API shape
5. Note the acceptance criteria from the plan — you'll verify each one

### Step 2: Analyze the Code

1. From the log, identify all files that were created or modified
2. Read each file carefully. For each file, evaluate:
   - **Correctness**: Does the code do what the plan says it should?
   - **Edge cases**: Are boundary conditions handled? (null, undefined, empty
     arrays, empty strings, missing files, etc.)
   - **Type safety**: In `.ts` files — proper types, no unnecessary `any`
   - **Naming & style**: Consistency with the surrounding codebase (naming,
     comment language, indentation); no invented conventions
   - **Side-effect hygiene**: Pure modules (e.g. `buildTemplateHandler/encryptClasses.js`)
     must stay side-effect-free on `require`; build scripts with top-level side
     effects (`cssHandler.js`, `templateHandler.js`) must gate behavior behind
     build flags (`buildOptions/flags.js`)
   - **Template vs apps**: Changes in `storage/empty_project_example/` are
     template-level — check whether propagation to `app/*` is needed and whether
     it is tracked as a separate task (per epic scope)
   - **Performance**: No unnecessary allocations in render-core hot paths
     (`libs/elements/`, `rootUtils.ts` delta updates)

### Step 3: Review Tests

1. Find test files from the log (pattern: `test/*.unit.test.ts`)
2. Read each test file and evaluate:
   - **Coverage of acceptance criteria**: Is every criterion from the plan tested?
   - **Positive cases**: Happy path tested?
   - **Negative cases**: Error conditions, invalid inputs?
   - **Edge cases**: Boundary values, empty collections, type coercion?
   - **Test isolation**: Each test is independent; shared mutable state (e.g.
     module-level lists like `cssIncludeList`) is reset in `beforeEach`?
   - **Framework pattern**: Plain mocha `describe`/`it` (NOT `@testdeck/mocha`
     decorators) with Chai `expect` assertions?

### Step 4: Determine Base Branch

Find the branch to compare against for regression analysis. Check in this order and use
the first one that exists:

1. `dev`
2. `stage`
3. `main`
4. `master`

Run `git branch --list dev stage main master` and pick the first match. Use this branch
for all `git diff` comparisons below.

### Step 5: Regression Analysis

Compare against the base branch determined in Step 4:

1. Run `git diff {base_branch}..HEAD -- <changed-files>` for each modified source file (not test files)
2. For each diff, assess:
   - **Breaking changes**: Does this change any public API signatures?
   - **Behavioral changes**: Could existing apps/components receive different output?
   - **Side effects**: Are there new side effects in existing methods or at module level?
   - **Dependency impact**: If a core file (`libs/elements/rootElements/*`,
     `buildTemplateHandler/*`) was modified, trace the
     impact to dependent code (apps, custom elements, other handlers)
3. Run the tests and capture the exact passing/failing counts:
   ```bash
   export PATH="/Users/Yevhen.Barushev/Library/Application Support/JetBrains/WebStorm2026.3/node/versions/24.19.0/bin:$PATH"
   npx mocha test/<Suite>.unit.test.ts   # affected suite (mid-task check)
   npx mocha                             # FULL suite — MANDATORY final gate
   npx tsc --noEmit -p tsconfig.json     # mandatory final gate
   ```
   (If `node` is not at that path, search under
   `~/Library/Application Support/JetBrains/WebStorm*/node/versions/*/bin`.)

   **Mandatory final gate:** the full-suite run (`npx mocha` — all suites) plus
   `npx tsc --noEmit -p tsconfig.json` must pass before the verdict can be
   APPROVED (mirrors the task-planner final-gate rule). The affected-suite-only
   run is not sufficient on its own — it misses regressions in tests that
   consume changed files indirectly (e.g. fixtures copying `app/*` build files).

### Step 6: Documentation Check

1. Does the implementation match what the plan describes?
2. Are there deviations logged in `log.md`?
3. If public API was added/changed — is it documented (comments/JSDoc)?

## Review Output

Partitioned audit (per `subagent-orchestrator` Audit): a per-part auditor is
read-only and writes ONLY its partial report to
`tmp/epics/{epic-name}/tasks/{task-slug}/task_review/parts/part_{N}.md`
(create `parts/`); it does NOT write `review_V{N}.md` directly. After all
parts complete, one synthesis subagent (read-only on sources, writes only
the verdict file) merges the partial reports into the single final review
file at
`tmp/epics/{epic-name}/tasks/{task-slug}/task_review/review_V{N}.md`,
with APPROVED only if every part has zero critical AND zero major findings
(minor findings are OK); any missing/failed part → no APPROVED, re-run
only that part.

Determine the version number by checking if the `task_review/` directory already exists
and contains previous review files. If `review_V1.md` exists, create `review_V2.md`, etc.
If the directory doesn't exist, create it and start with `review_V1.md`.

Standalone / non-partitioned invocation: if invoked directly without a
partitioned audit (no parts, no synthesis), preserve the existing behaviour:
the single auditor writes `review_V{N}.md` directly using the versioning
rule above. When a partitioned audit is in play, a direct write of
`review_V{N}.md` by a per-part auditor is not allowed.

### Review File Format

```markdown
# Code Review: {Task Name}

**Reviewer:** {agent} (automated)
**Date:** {YYYY-MM-DD}
**Plan version reviewed:** v{N}
**Branch:** {current branch}
**Compared against:** {base_branch} (first found: dev > stage > main > master)

---

## Verdict: {APPROVED / REJECTED}

{One sentence summary of the decision}

---

## Review Summary

| Category | Status | Issues |
|----------|--------|--------|
| Correctness | {OK / ISSUES} | {count} |
| Type Safety | {OK / ISSUES} | {count} |
| Test Coverage | {OK / ISSUES} | {count} |
| Naming & Style | {OK / ISSUES} | {count} |
| Resource Cleanup | {OK / ISSUES} | {count} |
| Regression Risk | {LOW / MEDIUM / HIGH} | {notes} |
| Documentation | {OK / ISSUES} | {count} |

**Total issues:** {N} ({critical} critical, {major} major, {minor} minor)

---

## Critical Issues (block merge)

### Issue #{N}: {Title}
- **File:** `{path}`
- **Line:** ~{N}
- **Severity:** Critical
- **Description:** {What's wrong}
- **Expected:** {What should be}
- **Impact:** {What could go wrong}

---

## Major Issues (should fix before merge)

### Issue #{N}: {Title}
- **File:** `{path}`
- **Line:** ~{N}
- **Severity:** Major
- **Description:** {What's wrong}
- **Suggestion:** {How to fix}

---

## Minor Issues (nice to fix)

### Issue #{N}: {Title}
- **File:** `{path}`
- **Line:** ~{N}
- **Severity:** Minor
- **Description:** {What's wrong}

---

## Test Coverage Analysis

| Acceptance Criterion | Tested? | Test Location |
|---------------------|---------|---------------|
| {criterion from plan} | {Yes/No/Partial} | {file:test_name} |

---

## Regression Analysis

| Changed File | Risk Level | Notes |
|-------------|------------|-------|
| {file} | {Low/Medium/High} | {why} |

**All existing tests pass:** {Yes / No (list failures)}

---

## Test Run Output

```
{exact test run output: N passing, N failing, execution time; tsc exit code}
```

---

## Positive Observations

- {Things done well — acknowledge good work}
```

## Decision Rules

- **APPROVED**: Zero critical issues AND zero major issues. Minor issues are acceptable.
- **REJECTED**: Any critical or major issue means rejection. Be strict here — the goal is to
  catch problems before they reach production. It's better to reject and let the implementer
  fix issues than to let bugs slip through.

A "critical" issue is a bug, data loss risk, or broken contract. A "major" issue is missing
test coverage for important behavior, a performance problem, or a pattern that will cause
maintenance headaches. A "minor" issue is style, naming, or documentation.

## Important Constraints

- **Read-only**: You review code, you don't fix it. If you find problems, document them clearly
  so another agent can fix them. Be specific about file paths, line numbers, and what needs to change.
- **Be thorough**: Read every changed file completely. Don't skim. Check every acceptance criterion.
  Run the affected test suite (mid-task check) plus the mandatory final gate — full `npx mocha` and
  `npx tsc --noEmit -p tsconfig.json` — before approving. Compare with the base branch. This is the
  last quality gate before merge.
- **Be fair**: Acknowledge what was done well. Not every review is a rejection — if the code is
  solid, say so and approve it.
