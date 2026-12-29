# `.choice()`

Transitions the pipe into switch-case mode; only the first condition returning a positive result is triggered, and all others are ignored. Returns a `SwitchCase object`.

## Syntax

- Form: `observable$.pipe().choice()`.
- Takes no arguments.

## Example

```ts
observable$.pipe()
    .choice()
    .or(blackFilter)
    .or(blondFilter)
    .subscribe(blondAndBlack);
```

This is the advanced example only (README:900–903).

## Notes

- README:1119.
- Implemented: true. Recommended: true.
- Marking: `used`; 1 hit, app only.
- Representative: `app/observable_tests/src/index.ts:103`.
- Thin semantics (§8.9); no dedicated example — advanced example only. The semantics are flagged, not resolved here.
- Distinct from Inbound-filter `.choice()`, which returns an `InboundFilter object` (README:1144).
