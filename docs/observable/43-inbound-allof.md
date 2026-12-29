# `.allOf(*conditions)`

This method allows you to add a group of conditions for filtering data in the chain. Returns an `InboundFilter object`.

## Syntax

- Form: `observable.addFilter().allOf(condition1, condition2)`.

## Example

```ts
men$.addFilter().allOf(personValidationFilters).and(menFilter);
women$.addFilter().allOf(personValidationFilters).and(womenFilter);
```

## Notes

- README:1143.
- Implemented: true. Recommended: true.
- Marking: `used`; 2 inbound-context hits, app only.
- Representative: `app/observable_tests/src/index.ts:80,84`.
- Returns an `InboundFilter object`.
- Distinct from `Pipe — .allOf(*conditions)`, which returns a `pipe object`.
