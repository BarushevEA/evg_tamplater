# `.group()`

Creates a group subscription for multi-listener optimization. The pipe chain executes once and the result is shared. Returns `IGroupSubscription`.

## Syntax

- Form: `observable$.pipe().group()`.
- Takes no arguments.
- Type finalizer: no further operators can be chained after `group()`.

## Example

```ts
observable$.pipe()
    .and(x => x > 0)
    .map<number>(expensiveTransform)
    .group();

observable$.next(5);
```

With 3 listeners, `next(5)` gives `25` to all of them and `transformCount = 1`: the pipe chain executes once and the result is shared.

## Notes

- README:1132.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits; `group().add()` also 0.
- No representative path:line cited — do not invent.
- Type finalizer — no further operators can be chained.
- Pipe chain executes once, result is shared.
