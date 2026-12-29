# `.collect(...subscribers)`

Collects subscribers. Returns `void`.

## Syntax

- Form: `collector.collect(...subscribers)`.
- Takes subscribers as variadic arguments.

## Example

```ts
collector.collect(
    observable$.subscribe(listener1),
    observable$.subscribe(listener2),
    observable$.subscribe(listener3),
    observable$.subscribe(listener4),
    observable$.subscribe(listener5)
);
```

## Notes

- README:1179.
- Implemented: true. Recommended: true.
- Marking: `used`; 8 direct + 55 indirect hits.
- Representative: `app/zoostore_test_project/src/modules/services/subscriptionManager.ts:27,40,53`
  (+ `libs/elements/rootElements/RootHtmlElement.ts:291-292` indirect).
- Convention (usage evidence, not a README claim): prefer
  `this.root.collect(...)` over direct `Collector` calls — 55 indirect vs
  8 direct, `libs/elements/rootElements/RootHtmlElement.ts:291-292`.
