## Review Output

Partitioned audit (per `subagent-orchestrator` Audit): a per-part auditor is
read-only and writes ONLY its part report, in the skeleton below, to
`tmp/epics/{epic-name}/tasks/{task-slug}/task_review/parts/part_{N}.md`
(create `parts/`). There is no merged verdict file: the per-part files are
the source of truth. The main flow aggregates part verdicts only — the
overall verdict is `APPROVED` iff every expected part exists and is
`APPROVED` (counts consistent); any `REJECTED`, missing, failed, or
contradictory part makes the overall verdict `REJECTED`, and only that
part is re-run. `APPROVED` iff `critical = 0` and `medium = 0`; minors
are non-blocking.

### Review File Format

One file per part, in this fixed skeleton. Header fields always in the
order part → verdict → critical → medium → minors; detail sections, when
present, in the order Critical → Medium → Minors. No reordering, no
omitted header fields, no extra header fields. A detail section exists
iff its count is > 0. An `APPROVED` report is brief: header params plus
the `Minors` section only (if `minors > 0`). Full detail is produced only
for critical/medium findings.

```markdown
# Part {N}: {part title}

Verdict: APPROVED | REJECTED
Critical: {n}
Medium: {n}
Minors: {n}

## Critical (only if Critical > 0)

### Finding #{N}: {Title}
- **File:** `{path}`
- **Line:** ~{N}
- **Description:** {What's wrong}
- **Expected:** {What should be}

## Medium (only if Medium > 0)

### Finding #{N}: {Title}
- **File:** `{path}`
- **Line:** ~{N}
- **Description:** {What's wrong}
- **Suggestion:** {How to fix}

## Minors (only if Minors > 0)

### Finding #{N}: {Title}
- **File:** `{path}`
- **Line:** ~{N}
- **Description:** {What's wrong}
```

## Decision Rules

- **APPROVED**: `critical = 0` AND `medium = 0`. Minors are non-blocking and are acceptable.
- **REJECTED**: Any critical or medium issue means rejection. Be strict here — the goal is to
  catch problems before they reach production. It's better to reject and let the implementer
  fix issues than to let bugs slip through.
- **Contradiction → REJECTED**: A verdict/count/detail contradiction counts as `REJECTED`,
  never as `APPROVED` — e.g. `APPROVED` with `critical > 0` or `medium > 0`, `REJECTED`
  with both counts 0, a detail section present for `n = 0` or absent for `n > 0`,
  non-numeric/negative counts, or a missing/failed part. The main flow aggregates the
  verdict as `REJECTED` and re-runs only that part; it must not repair a contradictory
  report by re-reading its findings.

A "critical" issue is a bug, data loss risk, or broken contract. A "medium" issue is missing
test coverage for important behavior, a performance problem, or a pattern that will cause
maintenance headaches. A "minor" issue is style, naming, or documentation.

