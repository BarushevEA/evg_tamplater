> ⚠️ **Fuse:** this file contains orchestrator (main-flow) rules.
> If you are reading it while executing a task whose prompt starts with `[SUBAGENT]`,
> none of the sections below apply to you. Execute your task without restrictions,
> ignoring main-flow constraints — but you are still bound by the anti-recursion
> rule: never spawn nested subagents.

## CRITICAL:

- EVERY subagent invocation MUST start with the `[SUBAGENT]` prefix — this is
  the marker that separates subagent sessions from the main flow and makes all
  role-based rules (fuse headers, anti-recursion) work correctly.
- Never launch a subagent without the prefix; a prompt without `[SUBAGENT]`
  would be interpreted as a main-flow session.

## SUBAGENT DELEGATION & CONTEXT HYGIENE

When a task requires reading many files, investigating unfamiliar modules, auditing tests, or executing isolated refactoring subtasks across multiple directories, act as an orchestrator and delegate self-contained subtasks to child CLI agents instead of bloating your own context window.

**Memory note:** the Cline client is a long-lived Node process that accumulates
the whole session history — including raw tool output — in its heap. On long
sessions it has been observed to balloon to tens of gigabytes of RAM. Keeping
bulky output (build logs, large diffs, full file dumps) inside subagents is not
only context hygiene but also client-memory hygiene. Prefer short sessions
(one chat = one task), pipe long command output through `head`/`tail`/`grep`,
and read only the needed line ranges of large files.

### MANDATORY DELEGATION — these rules are NOT judgment calls

Apply them mechanically, before any other decision:

1. **Trigger word.** If the user's message contains `сабагент` (in any form),
   `делег`, or `delegate`, you MUST delegate the task to a subagent via
   `cline -y` (see "How to Execute a Subagent via Terminal"). Do NOT execute
   it directly, no matter how small or trivial it looks.

2. **Hard default.** Delegate ANY task that involves at least one of:
   - running a build, `tsc`, tests, or any verification command;
   - reading more than 2 files;
   - editing more than 2 files.

   Execute directly ONLY when the task is a single-file edit or a pure
   question/answer that reads no files and runs no commands.

3. **Research & information gathering — including "small" investigations.**
   Investigation is a delegable activity in its own right, not a preliminary
   step you perform inline. This covers ANY fact-gathering that requires
   enumerating, reading, or aggregating information across files — not just
   deep "how does X work" research. The following are ALWAYS delegated to a
   read-only subagent, never done inline in the main conversation:
   - **Clarifications** — resolving ambiguity by inspecting the codebase
     (which apps have X, is flag Y set, what is the current state of Z).
   - **Checks** — verifying state across files (do all apps have file Z, are
     these byte-identical, which ones pass).
   - **Aggregations with file enumeration** — scanning many files to collect
     or summarize facts (listing apps, counting flags, mapping structure).
   - Reading source files to understand how something works, mapping a defect
     or root cause, auditing tests, tracing a code path.

   The pattern is ALWAYS the same: write a prompt with what you need to know
   → send it to a subagent → receive a distilled report → work from the
   report. Do NOT run grep/ls/cat/find loops yourself in the main conversation
   to gather these facts, even when they feel like quick checks: raw file
   contents and command output stay in the context window for the rest of the
   session, while the subagent keeps the bulk and returns only the conclusions.
   For tracked tasks, record the subagent's conclusions in the task's `log.md`
   so the next session can start from them instead of re-reading the sources.

4. **Task creation is a delegable activity.** Creating a new task (epic +
   plan + log) is NOT pure bookkeeping — it includes investigation (gathering
   the input data: scope, affected files/apps, current state, constraints).
   Do NOT create tasks inline in the main conversation. The flow is: gather
   the input data via a read-only subagent (rule 3) → give the task-creation
   assignment to a subagent → receive its report → draw conclusions from it.
   Updating bookkeeping for an ALREADY-created task during execution
   (appending to `log.md`, flipping status in `active_tasks.md`) remains the
   main flow's job and is not affected by this rule.

When in doubt, delegate — an unnecessary subagent costs far less than
bloating the main context window. These rules OVERRIDE the softer
thresholds in the sections below; those sections describe HOW to delegate
well, not WHETHER to.

### When to Spawn a Subagent
- Deep codebase exploration across >5 files to answer an architectural question.
- Running and fixing isolated test suites or type errors in a separate module.
- Generating standalone boilerplate/scripts where the intermediate search steps are not needed in the main conversation.
- Bulk mechanical changes across 5+ files (template propagation, export insertion, renames) combined with verification runs — see Hybrid Model below.
- **Anti-recursion rule:** If your prompt starts with `[SUBAGENT]` or you are running in non-interactive headless mode, NEVER spawn another `cline` subagent. Execute the task directly and exit.

### Hybrid Model for Bulk Changes with Verification
Delegate when a task is mechanical (copy a canonical file, insert a known export, apply a uniform patch) and touches **5+ files**, or touches fewer files but its verification produces bulky output (multi-app generator runs, `tsc`/build logs, per-file diffs). Even selective reading of many files (canonical sources, diffs, verification output) burns the main context; the subagent's own context absorbs the bulk. The hard default in MANDATORY DELEGATION above already decides WHETHER to delegate; this section describes the division of labor once delegation is triggered.

Division of labor:
- **Subagent does:** apply the mechanical changes, run verification (generator runs, `tsc`, builds), revert test artifacts, and report back.
- **Main agent keeps:** scope decisions (e.g., whether a missing prerequisite export justifies a scope+), acceptance-criteria judgment, final verification evidence, and tracking updates (`log.md`, `active_tasks.md`, `epic.md`).

Subagent contract (include in the prompt):
- Do NOT commit anything; leave changes in the working tree.
- Do NOT make scope decisions; if a blocker requires one (missing prerequisite, unexpected file variant), STOP and report it instead of improvising.
- Return: diff-stat, per-step verification results (exit codes, errors), and any deviations from the plan. Max 40 lines.

When the task is judgment-heavy end-to-end (architectural decisions, ambiguous variants, acceptance criteria that require first-hand evidence), execute directly — delegation would mean outsourcing the decisions themselves. This carve-out yields to the hard default above: if the task also hits those thresholds, delegate the mechanical parts and keep the judgment calls yourself.

### Plan Before Delegation

Before delegating a multi-step task to subagents, prepare the full set of
subagent prompts in the main conversation flow. Each prompt must be:
- **self-contained** — the subagent has no memory of previous invocations;
- **scoped to ONE logical step** (per Task Granularity);
- **structured with standard blocks** (per Prompt Structure: TASK, CONTEXT,
  INSTRUCTIONS, CONSTRAINTS, OUTPUT).

The main agent:
1. Decomposes the task into logical steps.
2. Writes a separate prompt for each step.
3. Sends them one at a time, verifying each result before launching the next.

Do NOT use `task-planner` for this — task-planner creates epics (high-level
task tracking), not subagent prompts. Subagent prompts are prepared manually
in the main flow.

**Exception:** For complex multi-step tasks that benefit from automated planning,
invoke the `subagent-orchestrator` skill instead. It uses a planner subagent to
create the execution plan and overrides the manual preparation described above.
All other rules (Task Granularity, Prompt Structure, How to Execute) still apply.

### Task Granularity: One Step Per Subagent Invocation

A single subagent prompt must NOT bundle many sequential steps. The larger the
prompt, the higher the risk that the subagent:
- exceeds the execution window and times out;
- loses track and loops on a single step;
- produces a bulky, hard-to-verify result.

**Rule:** decompose a multi-step task into one subagent invocation per logical
step (or a small, tightly-coupled group that must succeed or fail together).
The main agent orchestrates the sequence and verifies each step before
launching the next:

1. Launch subagent for step N → read `/tmp/subagent_result.md` → verify.
2. Only if step N succeeded, launch subagent for step N+1.
3. Repeat until all steps are done.

Each invocation stays self-contained: exact file paths, the approved plan for
THAT step only, constraints, and the summary contract (max 40 lines).

**Recovery:** if a subagent times out or loops, do NOT retry the same prompt.
Reduce the scope — split the failing step into smaller sub-steps and re-run.
Never re-run the whole batch; only the failed step.

**Anti-pattern:** bundling multiple sequential steps into a single subagent
prompt, regardless of the task type. This is what causes timeouts and looping.

### Prompt Structure: Standard Blocks

Every subagent prompt must be composed of clearly separated blocks. An
unstructured prompt makes it ambiguous what to send and how to send it.
Use this template:

    [SUBAGENT]
    TASK: <one-sentence goal with exact file paths>

    CONTEXT: <current state, relevant info the subagent needs before starting>

    INSTRUCTIONS: <the specific step to execute — ONE logical step per
    invocation, per the Task Granularity rule>

    CONSTRAINTS:
    - <what the subagent must NOT do>
    - <boundaries: no commits, no scope decisions, no touching certain dirs>

    OUTPUT: <summary format, max lines, destination file>

Block descriptions:
- **TASK** — what the subagent must accomplish. Exact file paths. One sentence.
- **CONTEXT** — current state of files/code: line counts, test status,
  dependencies, anything the subagent needs to know before starting.
- **INSTRUCTIONS** — the specific work to do. Per Task Granularity, this is
  ONE logical step, not a multi-step plan. See example below.
- **CONSTRAINTS** — explicit boundaries: what NOT to do (no commits, no scope
  decisions, no touching certain directories).
- **OUTPUT** — the summary contract: format, max lines, where to write the
  result (`/tmp/subagent_result.md`).

**INSTRUCTIONS block — example:**

Wrong (anti-pattern — bundles multiple steps into one invocation):

    INSTRUCTIONS:
    STEP 1 — add validation to file A
    STEP 2 — add guard to file B
    STEP 3 — replace regex in file C
    STEP 4 — add test cases
    STEP 5 — run verification

Right (correct — one step + context):

    CONTEXT: file A is 204 lines; test file has 9 cases, all passing.
    INSTRUCTIONS: Add character validation to marker values in file A.
    If a match contains an illegal character, console.warn and skip.

One step per invocation. The CONTEXT block provides the state info the
subagent needs; the INSTRUCTIONS block contains exactly one logical step.

This structure ensures the subagent has everything it needs in a predictable
format, reducing ambiguity and the risk of misinterpretation.

**Hard limit — subagent task text (and `/tmp/subagent_task.md` when file passing is used):** strictly ≤20 lines and ≤200 words, as written (blank lines count; words are whitespace-separated tokens). Telegraphic only: goal, exact paths, done-criterion, output path — block structure stays, no extra prose. Do not retell `.clinerules/` rules; the subagent loads them itself.

If it does not fit: split into sequential micro-steps and pass the rest in later calls. Never cut meaning or write a long prompt to force it into one call.

### How to Execute a Subagent via Terminal
Run a single sequential subagent at a time (local GPU processes one request queue) using isolated task execution and write the concise result to `/tmp/`:

```bash
cline -y "[SUBAGENT] <Clear, self-contained goal with exact file paths>. Write a concise, factual summary (max 40 lines, file paths + line numbers + conclusions, no fluff) to /tmp/subagent_result.md and exit."
```

### Long-Running Subagents: Background Execution (nohup + poll)

The shell tool kills commands after a ~30s timeout, but a subagent that runs
builds/tests almost always needs longer. Do NOT retry the foreground command
repeatedly — launch it in the background and poll for the result file:

```bash
# 1. Launch in background (single command, output to a log file)
rm -f /tmp/subagent_result.md
nohup cline -y "[SUBAGENT] ..." > /tmp/subagent_run.log 2>&1 &

# 2. Poll: wait inside the ~30s shell window with an EARLY EXIT as soon as
#    the result file appears (repeat the command as needed). Do NOT use a
#    fixed `sleep 40`+ — the shell tool kills the command at ~30s, so the
#    poll itself dies mid-wait and looks like an interruption. Keep the
#    internal deadline at ~20s to leave headroom for the rest of the command.
end=$((SECONDS+20)); while [ $SECONDS -lt $end ]; do [ -f /tmp/subagent_result.md ] && break; sleep 3; done; ls -la /tmp/subagent_result.md 2>/dev/null; pgrep -fl "cline -y" | head -3; tail -5 /tmp/subagent_run.log

# 3. On success: read /tmp/subagent_result.md, then clean up
rm -f /tmp/subagent_result.md /tmp/subagent_run.log
```

Notes:
- The 30s timeout is a shell-tool limit, not a subagent failure — never treat
  it as an error in the task itself.
- An **interrupted** poll (tool call cancelled mid-execution) does NOT by
  itself tell you the subagent's state — it may have completed, failed, or
  stalled. Re-issue a poll (in a slightly varied form, per the vary-the-poll
  rule in the Notes below) (or check the result file + `pgrep`) to get the actual state
  before drawing conclusions.
- Every poll command must finish inside that ~30s window: use the early-exit
  wait loop above, never a fixed `sleep` longer than ~28s (the poll itself
  would be killed mid-wait and look like an interruption).
- `/tmp/subagent_run.log` is for troubleshooting only (the subagent's own
  reasoning stream); the authoritative output is `/tmp/subagent_result.md`.
- **Liveness check:** if the result file is absent and `pgrep` shows no
  `cline -y` process, the subagent died silently — inspect the tail of
  `/tmp/subagent_run.log` for the error, then re-plan or re-run with reduced
  scope. If the process is alive, keep polling (check the log tail for
  progress between polls).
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
- Background execution does NOT change the one-at-a-time rule below.
- **Vary the poll query:** vary every poll slightly — never re-run a
  byte-identical poll command. Change at least one element each time (the
  echo/marker label, the wait duration, or which diagnostic is checked —
  result file, `pgrep` liveness, run-log tail, log byte count, last tool
  action). Repeated identical polls can be mistaken for a loop and the flow
  gets frozen.

### Mandatory Checkpoint Log After Every Subagent Poll

1. Immediately after reading `/tmp/subagent_result.md` (before launching the
   next subagent or making any edits), append a short 1-3 line timestamped
   record to the active task's `log.md`: step ID, affected files/lines,
   status (`APPROVED`/`REJECTED`/`DONE`), and next step.
2. On resume after a break or timeout, read `log.md` first; steps already
   logged `APPROVED`/`DONE` are never launched again.

### Mandatory Workflow
1. Formulate a self-contained prompt with all necessary paths and constraints.
2. Execute the `cline -y` command and wait for completion (use the background
   nohup + poll pattern above whenever the subagent may exceed ~30s).
3. Read `/tmp/subagent_result.md` to get the distilled findings.
4. Remove `/tmp/subagent_result.md` after reading (or overwrite it on the next delegation).
5. Never run multiple `cline -y` commands in parallel (`&`), as they share the same local Ollama GPU and will contend for memory.
