## Audit

Partitioned audit (not a single whole-task pass): the main flow first splits
the task by aspect and/or file groups (e.g. plan/acceptance, code, tests/tsc,
docs/regression) into self-contained parts, each fitting a ≤20-line
`/tmp/subagent_task.md` and a ~5-minute soft budget; one sequential read-only
auditor per part (via `nohup` + poll, scope = its part only) writes its report
to `tmp/epics/{epic}/tasks/{task}/task_review/parts/part_{N}.md`
(create the `parts/` dir). Each part report uses the fixed skeleton, in fixed
order part → verdict → critical → medium → minors:

```markdown
# Part {N}: {part title}

Verdict: APPROVED | REJECTED
Critical: {n}
Medium: {n}
Minors: {n}

## Critical   (only if Critical > 0)
## Medium     (only if Medium > 0)
## Minors     (only if Minors > 0)
```

Detail sections appear only if `n > 0`, in Critical → Medium → Minors order.
A brief `APPROVED` report has header params plus the `Minors` section only
(if `minors > 0`); full detail is produced only for critical/medium
findings. `APPROVED` iff `critical = 0` and `medium = 0` for every part;
minors are non-blocking. Any verdict/count/detail contradiction counts as
`REJECTED` for that part (never trusted as `APPROVED`; the main flow does
not repair a contradictory report by re-reading its findings). The main
flow aggregates part verdicts only — no merged verdict file is written:
overall `APPROVED` iff every expected part exists and is `APPROVED`; any
`REJECTED`, missing, failed, or contradictory part means no `APPROVED`
and only that part is re-run.

Per-part stall/loop handling reuses the existing soft budget, repeat-command
detector, kill-and-restart-once, and planner-decomposition rules per part
(never a whole-task retry); never run `cline -y` in parallel, pass each task
via file, and keep auditors read-only.

After all steps are completed:

1. Run the partitioned audit above (`task-reviewer` per part; main flow
   aggregates the part verdicts; see RULES.md §5)
2. Read the part verdicts and findings
3. Record the verdict in the task's `log.md` (block label `audit`)
4. If verdict is REJECTED: fix critical/medium issues and re-audit
   (only the affected parts)

