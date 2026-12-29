# `.debounce(ms: number)`

Debounces emissions using a trailing-edge strategy. Returns a `pipe object`.

## Syntax

- Form: `observable$.pipe().debounce(ms)`.
- Takes `ms: number` — the delay in milliseconds.

## Example

```ts
observable$.pipe().debounce(300).subscribe(listener);

observable$.next('h');
observable$.next('he');
observable$.next('hello');
```

Each new value resets the timer, and the value is emitted after `ms` of silence. In the example, only `"hello"` is emitted after `"h"`, `"he"`, and `"hello"`.

## Notes

- README:1123.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits; 1 comment-only hit excluded.
- No representative path:line cited — do not invent.
- Trailing-edge strategy (README:421).
