# `.pipe()`

Returns a pipe condition object with which you can customize the
subscriber's behavior.

## Syntax

- Form: `observable$.pipe()`.

## Example

```ts
const subscriber1 = observable$.pipe().once().subscribe(listener1);
```

## Notes

- README:1107.
- Implemented: true. Recommended: true.
- Marking: `used`; 28 hits.
- Representative: `app/zoostore_test_project/src/modules/services/subscriptionManager.ts:22,35,48`;
  `libs/elements/rootElements/RootHtmlElement.ts:276`.
- Returns a pipe condition object.
