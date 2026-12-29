# `.take(n: number)`

Passes the first N values, then auto-unsubscribes. Generalization of `once()`. Returns a `pipe object`.

## Syntax

- Form: `observable$.pipe().take(n)`.
- Argument: `n: number` — the number of values to pass through.

## Example

```ts
observable$.pipe().take(3).subscribe(listener);

observable$.next("a");
observable$.next("b");
observable$.next("c");
observable$.next("d");
```

The subscription receives `"a"`, `"b"`, and `"c"`, then auto-unsubscribes, so `"d"` is dropped.

Combined with a preceding filter, `take` counts only values that pass the filter:

```ts
observable$.pipe()
    .and(str => str.length > 2)
    .take(2)
    .subscribe(listener);
```

This takes the first 2 values that pass the filter.

## Notes

- README:1126.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits; no representative — do not invent.
- `take` counts only values passing preceding filters.
- `once() ≡ take(1)` (README:557).
