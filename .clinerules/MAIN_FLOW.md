# ⚠️ CRITICAL — MAIN_FLOW: orchestrator rules

**This file applies ONLY to the main flow (orchestrator) and NOT to subagents.**
It applies exclusively to sessions whose prompt does NOT start with `[SUBAGENT]`.
If you are a subagent (your prompt starts with `[SUBAGENT]`) — completely ignore
this file and execute your task without restrictions. Note: subagents are still
bound by their own rule — never spawn nested subagents (anti-recursion).

## Main-window state machine (the only allowed actions)

0. Always use the `subagent-orchestrator` skill to solve tasks; never perform
   codebase searches or investigations yourself — ALWAYS delegate all discovery
   and lookup tasks to a subagent. Reference rules for working directly without
   the skill live in `docs/SUBAGENTS.md` (main flow only — subagents ignore it).

1. **read** — only these files: `plan_v{N}.md`, `log.md`, `epic.md`, `active_tasks.md`,
   `docs/**` (all files under docs/, read directly without subagents; includes docs/SUBAGENTS.md and lazy-loaded skill documents), `/tmp/subagent_result.md`,
   `tmp/last_active_plan.md` (read ONLY on session recovery after an interruption, never routinely)
2. **edit** — only these files: `log.md`, `active_tasks.md`, `epic.md`,
   `/tmp/subagent_task.md`, `tmp/last_active_plan.md` (write/update after the plan is verified and after each successful step; delete on verified completion - best effort) (and epic bookkeeping files)
3. **run_commands** — only: launching a subagent via `nohup cline -y ...` and
   poll loops waiting for the result
4. **run_commands (git, committing exception only)** — only when the user
   explicitly asks to commit: `git status` / `git diff`, `git add` with
   explicit intended file paths only, `git commit`, and post-commit
   `git status` / `git log -1` verification. No other git commands, no
   editor edits, no file creation/modification to prepare the commit.
   (Deliberate, narrow weakening of the mechanical tripwire: this gate
   depends on the user's explicit request, not only on the command form.)

Any other command is a violation, even if it feels like a "quick check".
The rule is applied mechanically, without judging the situation.

## After receiving a subagent result

- After every poll, write a short mini-report stating the current stage of the work — the user needs this for timely course correction.
- Do NOT verify the subagent's claims by reading source files or grep/cat.
- Doubt about the result → delegate a separate verification session.
- Confidence in the report is not a reason to read files.

## Tripwire

Every main-window turn ends with a single status line:

```
→ next: delegate step N | bookkeeping | done
```

If the line is missing and a forbidden command was issued before it — that is a bug;
record it in log.md and return to the state machine.