# `.and(*condition)`

Part of the filter chain that operates on the principle of "AND". If the condition returns `true`, the filter passes the data along the chain. Returns an `InboundFilter object`.

## Syntax

- Form: `observable.addFilter().and(condition)`.

## Example

```ts
men$.addFilter().and(worker => worker.gender === "man");
women$.addFilter().and(worker => worker.gender === "woman");

men$.addFilter().allOf(personValidationFilters).and(menFilter);
women$.addFilter().allOf(personValidationFilters).and(womenFilter);
```

## Notes

- README:1142.
- Implemented: true. Recommended: true.
- Marking: `used`; 2 inbound-context hits, app only.
- Representative: `app/observable_tests/src/index.ts:81,85`.
- Returns an `InboundFilter object`, not a pipe `object`.
- Distinct from `Pipe — .and(*condition)`, which returns a `pipe object`.
