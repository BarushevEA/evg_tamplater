# `.toJson()`

Turns input data into a JSON string before sending it to subscribers. Returns a `pipe object` per §Methods.

## Syntax

- Form: `observable$.pipe().toJson()`.
- Takes no arguments.

## Example

```ts
observable$.pipe().toJson().subscribe(listener);

observable$.next({x: 10, y: 20});
```

An `IPoint` value `{x: 10, y: 20}` delivered through `.toJson().subscribe(listener)` reaches the listener as the JSON string `{"x":10,"y":20}`.

## Notes

- README:1130.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits.
- No representative `path:line` is cited in the source.
- Unresolved contradiction (§8.7, flagged, not resolved): Usage gives the return as `ISetup<string>` (README:653), while §Methods gives “pipe object” (README:1130).
