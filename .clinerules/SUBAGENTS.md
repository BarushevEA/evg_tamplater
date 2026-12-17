## SUBAGENT DELEGATION & CONTEXT HYGIENE

When a task requires reading many files, investigating unfamiliar modules, auditing tests, or executing isolated refactoring subtasks across multiple directories, act as an orchestrator and delegate self-contained subtasks to child CLI agents instead of bloating your own context window.

### When to Spawn a Subagent
- Deep codebase exploration across >5 files to answer an architectural question.
- Running and fixing isolated test suites or type errors in a separate module.
- Generating standalone boilerplate/scripts where the intermediate search steps are not needed in the main conversation.
- Bulk mechanical changes across 5+ files (template propagation, export insertion, renames) combined with verification runs — see Hybrid Model below.
- **Anti-recursion rule:** If your prompt starts with `[SUBAGENT]` or you are running in non-interactive headless mode, NEVER spawn another `cline` subagent. Execute the task directly and exit.

### Hybrid Model for Bulk Changes with Verification
Delegate when a task is mechanical (copy a canonical file, insert a known export, apply a uniform patch) and touches **5+ files**, or touches fewer files but its verification produces bulky output (multi-app generator runs, `tsc`/build logs, per-file diffs). Even selective reading of many files (canonical sources, diffs, verification output) burns the main context; the subagent's own context absorbs the bulk. Below 5 files with light verification, execute directly — delegation overhead exceeds the context saved.

Division of labor:
- **Subagent does:** apply the mechanical changes, run verification (generator runs, `tsc`, builds), revert test artifacts, and report back.
- **Main agent keeps:** scope decisions (e.g., whether a missing prerequisite export justifies a scope+), acceptance-criteria judgment, final verification evidence, and tracking updates (`log.md`, `active_tasks.md`, `epic.md`).

Subagent contract (include in the prompt):
- Do NOT commit anything; leave changes in the working tree.
- Do NOT make scope decisions; if a blocker requires one (missing prerequisite, unexpected file variant), STOP and report it instead of improvising.
- Return: diff-stat, per-step verification results (exit codes, errors), and any deviations from the plan. Max 40 lines.

When the task is judgment-heavy end-to-end (architectural decisions, ambiguous variants, acceptance criteria that require first-hand evidence), execute directly — delegation would mean outsourcing the decisions themselves.

### How to Execute a Subagent via Terminal
Run a single sequential subagent at a time (local GPU processes one request queue) using isolated task execution and write the concise result to `/tmp/`:

```bash
cline -y "[SUBAGENT] <Clear, self-contained goal with exact file paths>. Write a concise, factual summary (max 40 lines, file paths + line numbers + conclusions, no fluff) to /tmp/subagent_result.md and exit."
```

### Mandatory Workflow
1. Formulate a self-contained prompt with all necessary paths and constraints.
2. Execute the `cline -y` command and wait for completion.
3. Read `/tmp/subagent_result.md` to get the distilled findings.
4. Remove `/tmp/subagent_result.md` after reading (or overwrite it on the next delegation).
5. Never run multiple `cline -y` commands in parallel (`&`), as they share the same local Ollama GPU and will contend for memory.
