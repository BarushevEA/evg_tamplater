# `.allOf(*conditions)`

Adds a group of conditions for filtering data in the pipeline chain. Returns a `pipe object`.

## Syntax

- Form: `observable$.pipe().allOf(condition1, condition2)`.
- Takes one or more conditions.

## Example

```ts
men$.pipe().allOf(personValidationFilters).subscribe(manReadyToWork);
women$.pipe().allOf(personValidationFilters).subscribe(womanReadyToWork);
```

The advanced example (README:886–890) applies the same shared `personValidationFilters` group to both `men$` and `women$`.

## Notes

- README:1118.
- Implemented: true. Recommended: true.
- Marking: `used`; 2 hits, app only.
- Representative: `app/observable_tests/src/index.ts:89,92`.
- Distinct from Inbound-filter `.allOf(*conditions)`: that form is `observable.addFilter().allOf(...)` and returns an `InboundFilter object` (README:1143), whereas this pipe form returns a `pipe object`.
