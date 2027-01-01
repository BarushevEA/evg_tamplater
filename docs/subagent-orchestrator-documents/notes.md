## Notes

- Each subagent is stateless; CONTEXT block provides all necessary state
- Reports are written to `/tmp/subagent_result.md` and cleaned after reading
- Polling checks BOTH the result file and process liveness (`pgrep -fl
  "cline -y"`): no file + no process = silent death (inspect the run log
  tail); file + live process = not finished yet; keep polling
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
- For persistent reports, copy to `tmp/epics/{epic}/tasks/{task}/subagent_reports/step_{N}.md`
- Never run multiple `cline -y` commands in parallel (GPU contention)
- The main flow never modifies source files and never executes steps directly
  when delegation is triggered — it only reads, coordinates, and delegates
- Subagent instructions are always passed via `/tmp/subagent_task.md`, never
  inline in the `cline -y` command line (see "Task passing via file")