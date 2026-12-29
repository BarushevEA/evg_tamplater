# `.or(*condition)`

Adds a condition to the chain of cases, which operates on the principle of `"OR"`. Returns a `PipeCase object`.

## Syntax

- Form: `observable$.pipe().or(condition)`.
- Takes `*condition` arguments.

## Example

```ts
observable$.pipe()
    .choice()
    .or(blackFilter)
    .or(blondFilter)
    .subscribe(blondAndBlack);
```

This is the advanced example only (README:901–902).

## Notes

- README:1120.
- Implemented: true. Recommended: true.
- Marking: `used`; 2 hits, app only.
- Representative: `app/observable_tests/src/index.ts:104,105`.
- Thin semantics (§8.9); advanced example only, no dedicated example. The semantics are flagged, not resolved here.
- Distinct from Inbound-filter `.or()`, which returns an `InboundFilter object` (README:1145).
