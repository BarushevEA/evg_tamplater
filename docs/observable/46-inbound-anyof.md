# `.anyOf(*conditions)`

This method allows you to add a group of conditions for filtering cases data in the chain. Returns an `InboundFilter object`.

## Syntax

- Form: `observable.addFilter().anyOf(condition1, condition2)`.

## Example

No example anywhere (§8.9) — §Methods only.

## Notes

- README:1146.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits.
- No representative — do not invent.
- Returns an `InboundFilter object`.
- Thin semantics (§8.9): no example to disambiguate from `allOf` or `or`. Flag, do not resolve.
- Distinct from `Pipe — .anyOf(*conditions)`, which returns a `PipeCase object`.
