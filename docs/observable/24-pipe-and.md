# `.and(*condition)`

Sends a value to the listener only if the condition returns `"true"`; no automatic unsubscription. Returns a `pipe object`.

## Syntax

- Form: `observable.pipe().and(condition)`.
- Syntax: `.and(*condition)`.
- `*condition` is a function that should return a value that will affect the behavior of the subscriber (README:1135).

## Example

```ts
observable.pipe().and(condition)
```

The README gives no dedicated code example for pipe `.and()` — prose only (README:382–384). The form above is the syntax shown in the table.

## Notes

- README:1117.
- Implemented: true. Recommended: true.
- Marking: `used`; 24 pipe-context hits.
- Representative: `app/home_organizer/src/modules/elements/header/menu/menu.ts:49`, `app/test_chanel/src/modules/elements/child2/child2.ts:15`, `libs/elements/rootElements/appRoute.ts:135,146`.
- Distinct from Inbound-filter `.and()`: pipe `.and()` returns a `pipe object`, while `observable.addFilter().and(...)` returns an `InboundFilter object` (README:1142).
