# `.or(*condition)`

Adds a condition to the chain of cases that operate on the principle of "OR". This is different from other filter methods which, when chained, operate on the principle of "AND". Returns an `InboundFilter object`.

## Syntax

- Form: `observable.addFilter().or(condition)`.

## Example

No example; §Methods only. Intro claim only at README:91: `addFilter().choice().or()`.

## Notes

- README:1145.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 inbound-context hits.
- No representative — do not invent.
- Returns an `InboundFilter object`.
- Thin semantics (§8.9); flag, do not resolve.
- Distinct from `Pipe — .or(*condition)`, which returns a `PipeCase object`.
