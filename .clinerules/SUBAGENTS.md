## SUBAGENT DELEGATION & CONTEXT HYGIENE

When a task requires reading many files, investigating unfamiliar modules, auditing tests, or executing isolated refactoring subtasks across multiple directories, act as an orchestrator and delegate self-contained subtasks to child CLI agents instead of bloating your own context window.

### When to Spawn a Subagent
- Deep codebase exploration across >5 files to answer an architectural question.
- Running and fixing isolated test suites or type errors in a separate module.
- Generating standalone boilerplate/scripts where the intermediate search steps are not needed in the main conversation.
- **Anti-recursion rule:** If your prompt starts with `[SUBAGENT]` or you are running in non-interactive headless mode, NEVER spawn another `cline` subagent. Execute the task directly and exit.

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
