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
        → audit       (task-reviewer via subagent — MANDATORY, see §5)
        → done        (verdict APPROVED)
        → fix-and-reaudit (verdict REJECTED: fix critical/medium, audit again)
```

A task is NOT finished until the audit verdict is APPROVED.

### 1.1 Operator reference tables (SUBAGENTS ONLY — MANDATORY)

**This rule applies ONLY to subagents** (sessions whose prompt starts with
`[SUBAGENT]`). The main flow orchestrator skips this step.

Before starting any task, investigation, implementation, or audit, you MUST
read both operator reference tables:
- `docs/OPERATORS.md` — template operators (`qsi-*`, etc.; details in `docs/operators/`)
- `docs/OBSERVABLE_OPERATORS.md` — `evg_observable` API and operators (details in `docs/observable/`)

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

**Exception — committing (no agents).** If the user asks to commit, do it
directly in the main conversation, without subagents: no planner, no
executor, no `cline -y`. First check `git status` / `git diff`, stage only
the intended files, commit, then verify the post-commit state. This is a
small, mechanical operation and does not need delegation.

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
report the failure to the user explicitly. A passing smoke run is evidenced by
the test/run result itself (exit code / run output), not by files on disk. The
screenshots in `tmp/e2e-screenshots/` are transient, mutable working artifacts:
verify their presence and freshness on disk before citing them, and never treat
their mere presence as proof of a successful run.

## 5. Reviewing tasks

After a task is completed (all acceptance criteria met and verified), it is
MANDATORY to run a task review through a subagent and inspect its findings
before considering the task finished:

1. Run a partitioned audit via `cline -y` following the
   `subagent-orchestrator` Audit and the `task-reviewer` skill (background
   `nohup` + poll pattern): launch one sequential read-only auditor per
   part via `/tmp/subagent_task.md` (never parallel), each writing to
   `tmp/epics/{epic-name}/tasks/{task-slug}/task_review/parts/part_{N}.md`
   (create `parts/`) in the fixed skeleton: part → verdict → critical →
   medium → minors, detail only if `n > 0`. Brief `APPROVED` = header
   params plus `Minors` only (if `minors > 0`); full detail only for
   critical/medium. The main flow aggregates part verdicts only: overall
   `APPROVED` iff every expected part exists and is `APPROVED`, i.e.
   every part has `critical = 0` and `medium = 0` (minors non-blocking);
   any `REJECTED`, missing, failed, or contradictory part (verdict/count/
   detail contradiction → `REJECTED`) means no `APPROVED` — re-run only
   that part.
2. Read the part verdicts and findings — do not skip this step.
3. Record the verdict and findings in the task's `log.md` (block label
   `audit`) and report them to the user.
4. If the verdict is REJECTED (any critical or medium issue), fix the issues
   and re-audit (only the affected parts); a task is not done until APPROVED.

## 6. Viewing images

### The problem

`read_files` refuses image input for custom Ollama models: Cline gates image
input on the `modelSupportsImages` flag from its model catalog, which defaults
to `false` for custom models (the flag is resolved at session start). The model
itself may still be vision-capable — for example, Ollama can report a model's
capabilities as including `vision` while Cline still refuses the image. Do not
assume a model cannot see images because `read_files` rejected one, and do not
assume it can either. Never guess what an image contains, and never claim to
have seen an image you have not actually viewed through an approved method.

### Approved method: `.claude/tools/see_image.py`

To view any image file, use the reusable, Python-stdlib-only
script `.claude/tools/see_image.py`. Pass the image at any caller-supplied
path via `<image-path>` — there is no preferred or assumed directory. It sends
the image to a local Ollama vision model and prints the model's answer on stdout:

```bash
# Default prompt: a detailed description of the image
python3 .claude/tools/see_image.py <image-path>

# Ask a targeted question about a specific part of the image
python3 .claude/tools/see_image.py <image-path> --prompt "What text is in the header, and what badge is shown next to the cart icon?"

# Override the model, host, or timeout; or print the raw JSON response
python3 .claude/tools/see_image.py <image-path> --model <model-name>
python3 .claude/tools/see_image.py <image-path> --host http://localhost:11434 --timeout 240
python3 .claude/tools/see_image.py <image-path> --json
```

Never use a `tmp/` path as an example, and a file's presence in `tmp/` (or
anywhere) is not proof the image was viewed — proof is the script's actual
stdout (and its non-zero exit handling, described below).

Defaults: model is `$OLLAMA_MODEL` or `lina-glimmer:latest`; host is
`$OLLAMA_HOST` or `http://localhost:11434`; timeout is 240 seconds. The script
prints a one-line diagnostic on stderr and exits with code 2 for a missing
file, and code 1 for an unreachable Ollama server, an HTTP error, or an empty
answer. A non-zero exit means the image was not viewed — do not report its
contents as if it had been.

### Limits

- Requires a locally running Ollama server with a vision-capable model.
- Expect roughly 30-60 seconds of latency per image; allow for it instead of
  treating a slow response as a failure.
- Model output is fallible. Corroborate factual claims (exact colors, text,
  counts, layout measurements) with code or pixel analysis before recording
  them as evidence. Treat a description as a lead to verify, not as proof.

### Prohibitions

- Do not patch Cline binaries or `dist` files (for example `bin/.cline` or
  `node_modules/@cline/core/dist/index.js`) to flip the image gate: the CLI
  uses its embedded binary and WebStorm uses its own plugin runtime, so such
  patches do not reliably take effect.
- Do not install PIL or other packages for this purpose: the script is
  stdlib-only by design.
- Do not claim that before/after screenshots exist unless they actually do;
  check the file on disk first.
