# `.unsubscribeAll()`

Unsubscribes all subscribers from their observables. Returns `void`.

## Syntax

- Form: `collector.unsubscribeAll()`.
- Takes no arguments; acts on all subscribers held by the `Collector`.

## Example

No example is given in the source. This is a `§Methods`-only entry; the
only prose mention is at README:789, which recommends using
`collector.unsubscribeAll()` instead of destroying the collector when
the collector is needed further:

```ts
collector.unsubscribeAll();
```

## Notes

- README:1181.
- Implemented: true. Recommended: true.
- Marking: `used`; 4 hits (app 1, libs 3).
- No representative path:line is cited in spec §4.1/§4.2.
- Distinct from `Observable — .unsubscribeAll()`: the `Collector` form
  unsubscribes all subscribers from their observables, while the
  `Observable` form unsubscribes all listeners from the current
  observable only.
