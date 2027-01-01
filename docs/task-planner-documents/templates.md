## Templates

### epic.md
```markdown
# Epic: {Epic Name}

## Why
{One paragraph: the problem this epic solves and why it matters.}

## Design decisions
- {Decision and rationale.}

## API shape
{Intended public API surface: signatures, types, names.}

## Rejected alternatives
- {Alternative and why it was rejected.}

## Tasks
- [ ] {task-slug}
```

### plan_v1.md
```markdown
# Plan v1: {Task Name}

## Goal
{One sentence: what this task delivers.}

## Acceptance criteria
- [ ] {Criterion, verifiable.}

## Current state
{What already exists and is relevant.}

## Steps
1. {Concrete step with file path.}

## Verification
- `npx mocha test/{Suite}.unit.test.ts` (affected suite, mid-task)
- `npx mocha` (FULL suite — mandatory final gate before audit)
- `npx tsc --noEmit -p tsconfig.json` (mandatory final gate)
```

### log.md
```markdown
# Log: {Task Name}

## v1

### {YYYY-MM-DD} — {block label}
- {What was done and which files changed.}
```

### active_tasks.md
```markdown
# Active Tasks

| Task | Epic | Status | Current plan | Last update |
|---|---|---|---|---|
| {task-slug} | {epic-name} | in-progress | v1 | {YYYY-MM-DD} |
```

