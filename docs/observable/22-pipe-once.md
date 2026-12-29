# `.once()`

Sends a value to the subscriber only once, then the subscriber unsubscribes. Returns a `pipe object`.

## Syntax

- Form: `observable$.pipe().once()`.
- Takes no arguments.

## Example

```ts
observable$.pipe().once().subscribe(listener1);

observable$.next('Next1');
observable$.next('Next2');
```

The `once()` subscription receives `Next1` and then unsubscribes, so only a plain subscriber alongside it receives `Next2`.

## Notes

- README:1115.
- Implemented: true. Recommended: true.
- Marking: `used-outside-apps`; 3 hits, libs only.
- Representative: `libs/elements/rootElements/appRoute.ts:147`, `libs/elements/rootElements/rootUtils.ts:102,108`.
- `once() ≡ take(1)` (README:557).
