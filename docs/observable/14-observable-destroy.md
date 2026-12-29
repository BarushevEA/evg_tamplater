# `.destroy()`

Unsubscribes all listeners from the current observable and destroys
it. Returns `void`.

## Syntax

- Form: `observable$.destroy()`.
- Takes no arguments; unsubscribes all listeners and destroys the
  observable itself.

## Example

```ts
observable$.destroy(); // all subscribers have automatically unsubscribed
```

## Notes

- README:1105.
- Implemented: true. Recommended: true.
- Marking: `used-outside-apps`; 11 hits on `Observable`, all libs
  (not 22; +2 `Collector`, +9 non-evg excluded).
- Representative: `libs/elements/rootElements/RootHtmlElement.ts:298-305`;
  `libs/elements/routing/BrowserPath.ts:45`.
- Distinct from `Collector — .destroy()`, which unsubscribes all
  subscribers and destroys the `Collector`.
