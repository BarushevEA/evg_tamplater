## SUBAGENT DELEGATION & CONTEXT HYGIENE

When a task requires reading many files, investigating unfamiliar modules, auditing tests, or executing isolated refactoring subtasks across multiple directories, act as an orchestrator and delegate self-contained subtasks to child CLI agents instead of bloating your own context window.

**Memory note:** the Cline client is a long-lived Node process that accumulates
the whole session history — including raw tool output — in its heap. On long
sessions it has been observed to balloon to tens of gigabytes of RAM. Keeping
bulky output (build logs, large diffs, full file dumps) inside subagents is not
only context hygiene but also client-memory hygiene. Prefer short sessions
(one chat = one task), pipe long command output through `head`/`tail`/`grep`,
and read only the needed line ranges of large files.

### MANDATORY DELEGATION — these two rules are NOT judgment calls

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

When in doubt, delegate — an unnecessary subagent costs far less than
bloating the main context window. These two rules OVERRIDE the softer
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

# 2. Poll: wait, then check for the result file (repeat as needed)
sleep 25; ls -la /tmp/subagent_result.md 2>/dev/null; tail -5 /tmp/subagent_run.log

# 3. On success: read /tmp/subagent_result.md, then clean up
rm -f /tmp/subagent_result.md /tmp/subagent_run.log
```

Notes:
- The 30s timeout is a shell-tool limit, not a subagent failure — never treat
  it as an error in the task itself.
- `/tmp/subagent_run.log` is for troubleshooting only (the subagent's own
  reasoning stream); the authoritative output is `/tmp/subagent_result.md`.
- Background execution does NOT change the one-at-a-time rule below.

### Mandatory Workflow
1. Formulate a self-contained prompt with all necessary paths and constraints.
2. Execute the `cline -y` command and wait for completion (use the background
   nohup + poll pattern above whenever the subagent may exceed ~30s).
3. Read `/tmp/subagent_result.md` to get the distilled findings.
4. Remove `/tmp/subagent_result.md` after reading (or overwrite it on the next delegation).
5. Never run multiple `cline -y` commands in parallel (`&`), as they share the same local Ollama GPU and will contend for memory.
