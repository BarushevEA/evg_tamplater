# `.throttle(ms: number)`

Throttles emissions using a leading-edge strategy. Returns a `pipe object`.

## Syntax

- Form: `observable$.pipe().throttle(ms)`.
- Takes `ms: number` — the interval in milliseconds.

## Example

```ts
observable$.pipe().throttle(300).subscribe(listener);

observable$.next('first');
observable$.next('second');
observable$.next('third');
// ... after 300ms
observable$.next('fourth');
```

The first value passes immediately; subsequent values within the `ms` interval are dropped. In the example, `"first"` passes, `"second"` and `"third"` are dropped, and `"fourth"` passes after 300ms.

## Notes

- README:1122.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits.
- No representative path:line cited — do not invent.
- Leading-edge strategy (README:388).
