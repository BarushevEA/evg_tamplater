# `.unSubscribe(subscriber)`

Unsubscribes a listener from the observable. Returns `void`.

## Syntax

- Form: `observable$.unSubscribe(subscriber)`.
- Takes a single subscriber to remove from the observable. Note the
  capital `S` in `unSubscribe`.

## Example

No example is given in the source. This is a `§Methods`-only entry:

```ts
observable$.unSubscribe(subscriber);
```

## Notes

- README:1095.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits (bare word also 0).
- No representative path:line is cited in spec §4.1/§4.2.
- Preserve the capital `S` in `.unSubscribe(subscriber)` everywhere —
  only README:1095, never normalise.
- Distinct from `Collector.unsubscribe` (lowercase `s`, takes a
  subscriber on the `Collector`) and from `unsubscribeAll` on the
  `Observable` or the `Collector`.
