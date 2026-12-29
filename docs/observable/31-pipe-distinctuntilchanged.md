# `.distinctUntilChanged(comparator?)`

Suppresses consecutive duplicate values. The first value always passes. Returns a `pipe object`.

## Syntax

- Form: `observable$.pipe().distinctUntilChanged(comparator?)`.
- The optional `comparator(prev, curr)` returns a `boolean` for custom equality; it defaults to `===`.

## Example

```ts
observable$.pipe().distinctUntilChanged().subscribe(listener);

observable$.next(1);
observable$.next(1);
observable$.next(2);
observable$.next(2);
observable$.next(1);
```

The subscriber receives `[1, 2, 1]`: consecutive duplicates are suppressed, while a value equal to an earlier but non-consecutive value passes again. The first value always passes.

An optional comparator can define custom equality, for example by `id`:

```ts
observable$.pipe()
  .distinctUntilChanged((prev, curr) => prev.id === curr.id)
  .subscribe(listener);
```

## Notes

- README:1124.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits.
- No representative path:line is cited — do not invent one.
- Equality defaults to `===`; use the optional `comparator(prev, curr)` for custom equality.
