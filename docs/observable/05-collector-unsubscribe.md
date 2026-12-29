# `.unsubscribe(subscriber)`

Unsubscribes a subscriber from its observable. Returns `void`.

## Syntax

- Form: `collector.unsubscribe(subscriber)`.
- Takes a single subscriber to remove from its observable.

## Example

No example is given in the source. This is a `§Methods`-only entry; the
only prose mention is at README:790:

```ts
collector.unsubscribe(subscriber);
```

## Notes

- README:1180.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits. The 2 no-arg subscriber `.unsubscribe()`
  hits are excluded.
- No representative path:line is cited in the table row.
- Distinct from `Observable — .unSubscribe(subscriber)` (capital `S`)
  and from a subscriber's own `.unsubscribe()`; this form takes the
  subscriber as an argument on the `Collector`.
