# `.fromJson<K>()`

Converts a JSON string back into a JavaScript object of type `K`. Returns a `pipe object` per §Methods.

## Syntax

- Form: `observable$.pipe().fromJson<K>()`.
- Takes no arguments; `K` is the type of the resulting object.

## Example

```ts
observable$.pipe().fromJson<IPoint>().subscribe(listener);

observable$.next(JSON.stringify({x: 10, y: 20}));
```

The JSON string for `{x: 10, y: 20}`, delivered through `.fromJson<IPoint>().subscribe(listener)`, reaches the listener as an object with `data.x: 10` and `data.y: 20`.

## Notes

- README:1131.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits.
- No representative `path:line` is cited in the source.
- Unresolved contradiction (§8.7, flagged, not resolved): Usage gives the return as `ISetup<K>` (README:678), while §Methods gives “pipe object” (README:1131).
