## Timeout & recovery

- **Built-in limits:** the `cline` CLI has NO enforced timeout by default
  (`-t/--timeout` defaults to `0` = unlimited; verified on cline 3.0.77).
  The only hard limit in the chain is the main agent's ~30s shell-tool
  timeout, which the `nohup + poll` pattern bypasses.
- **Soft budget:** ~5 minutes per subagent invocation; heavy steps
  (tests + brute-force + verification, audits) may run up to ~10 minutes
  without decomposition. Poll `/tmp/subagent_result.md` meanwhile.
- **If a step clearly stalls** (no result file and no log progress for
  ~10 minutes):
- Log growth does not rule out a live cycle — apply the repeat-command detector in Notes before concluding a subagent is progressing.
  1. Do NOT retry the same prompt
  2. Call planner again with clarifications (write this prompt to
     /tmp/subagent_task.md before launch):
     ```
     [SUBAGENT]
     TASK: The following step is too complex and timed out. Decompose it into
     smaller sub-steps.

     CONTEXT: <original step description>
     <what was attempted>

     INSTRUCTIONS: Break this step into 2-4 smaller sub-steps. Each sub-step
     must be executable in under 5 minutes. Write the revised plan to
     /tmp/execution_plan.md.

     CONSTRAINTS:
     - Do NOT execute any steps; only create the revised plan
     - Write the plan to /tmp/execution_plan.md

     OUTPUT: Write the revised plan to /tmp/execution_plan.md and exit.
     ```
  3. Read the revised plan and continue execution

