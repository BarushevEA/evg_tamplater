# `.tap(fn: ICallback<T>)`

Executes a side-effect function without modifying the value. The value passes through unchanged. Returns a `pipe object`.

## Syntax

- Form: `observable$.pipe().tap(fn)`.
- Takes `fn: ICallback<T>`.

## Example

```ts
observable$.pipe()
  .tap(value => console.log('before filter:', value))
  .and(value => value > 0)
  .tap(value => console.log('after filter:', value))
  .subscribe(listener);
```

For `next(5)`, both taps log and the result is `Result: 5`. For `next(-1)`, only the first tap logs, since the value is filtered out by `.and()`.

The following are usage-only patterns, not §Methods behaviour, and neither adds a §Methods entry.

Debug-flag pattern: a global `const DEBUG = true` gates every tap, for example with `DEBUG && console.log('[filter-in]:', value)`, `[filter-out]`, and `[mapped]`. With the flag enabled, `next(5)` logs `5 → 5 → 10`; with `DEBUG` set to `false`, nothing is logged.

Named-tap pattern: a `tap_log(name)` factory returns `(value) => DEBUG && console.log(`[${name}]:`, value)`, used as `.tap(tap_log('raw'))`, `.tap(tap_log('filtered'))`, and `.tap(tap_log('unique'))` around `.and()` / `.distinctUntilChanged()`.

## Notes

- README:1125.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits.
- No representative path:line is cited for this operator.
- Side-effect only: `tap()` does not modify the value; the value passes through unchanged.
