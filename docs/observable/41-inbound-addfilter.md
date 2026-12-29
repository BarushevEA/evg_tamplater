# `.addFilter()`

Transitions the Observable into the mode of adding inbound filters. Returns an `InboundFilter object`.

## Syntax

- Form: `observable.addFilter()`.

## Example

```ts
men$.addFilter().and(worker => worker.gender === "man");
women$.addFilter().and(worker => worker.gender === "woman");

men$.addFilter().allOf(personValidationFilters).and(menFilter);
women$.addFilter().allOf(personValidationFilters).and(womenFilter);
```

## Notes

- README:1141.
- Implemented: true. Recommended: true.
- Marking: `used`; 2 hits, app only.
- Representative: `app/observable_tests/src/index.ts:79,83`.
- Returns an `InboundFilter object`.
- Distinct from `Observable — .pipe()`, which returns a pipe condition object.
