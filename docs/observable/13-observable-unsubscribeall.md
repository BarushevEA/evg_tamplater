# `.unsubscribeAll()`

Unsubscribes all listeners from the current observable. Returns `void`.

## Syntax

- Form: `observable$.unsubscribeAll()`.
- Takes no arguments; acts on all listeners of the current observable.

## Example

No dedicated example is given in the source. This is prose only
(README:226, 304): use it when the observable needs further use but
subscribers are not needed:

```ts
observable$.unsubscribeAll();
```

## Notes

- README:1096.
- Implemented: true. Recommended: true.
- Marking: `used-outside-apps`; 8 hits, all libs (not 12).
- Representative: `libs/elements/rootElements/RootHtmlElement.ts:215-222`.
- Distinct from `Collector — .unsubscribeAll()`: the `Collector` form
  unsubscribes all subscribers from their observables, while the
  `Observable` form unsubscribes all listeners from the current
  observable only.
