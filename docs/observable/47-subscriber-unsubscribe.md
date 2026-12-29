# `.unsubscribe()`

Unsubscribe listener from observable. Returns `void`.

## Syntax

- Form: `subscriber.unsubscribe()`.

## Example

```ts
subscriber1.unsubscribe();
subscriber2.unsubscribe();
```

## Notes

- README:1154.
- Implemented: true. Recommended: true.
- Marking: `used`; 2 hits.
- Representatives: `app/tick_generator/src/modules/elements/main/main.ts:133`, `libs/TickGenerator/GMeter.ts:293`.
- No-argument method on a subscriber itself; returns `void`.
- Distinct from the Observable-level unsubscribe forms (the single-subscriber form taking a subscriber argument, README:1095, and the unsubscribe-all form, README:1096) and from the Collector-level unsubscribe forms, which operate on the observable/collector rather than on a single subscriber instance.
