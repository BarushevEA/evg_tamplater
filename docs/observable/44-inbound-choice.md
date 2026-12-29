# `.choice()`

Transitions the filter into switch-case mode. In this mode, only the first condition that returns a positive result is triggered, and all others are ignored. Returns an `InboundFilter object`.

## Syntax

- Form: `observable.addFilter().choice()`.

## Example

No example; §Methods only. Intro claim only at README:91: `addFilter().choice().or()`.

## Notes

- README:1144.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 inbound-context hits.
- No representative — do not invent.
- Returns an `InboundFilter object`.
- Thin semantics (§8.9); flag, do not resolve.
- Distinct from `Pipe — .choice()`, which returns a `SwitchCase object`.
