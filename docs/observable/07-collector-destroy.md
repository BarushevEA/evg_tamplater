# `.destroy()`

Unsubscribes all subscribers and destroys the collector. Returns `void`.

## Syntax

- Form: `collector.destroy()`.
- Takes no arguments; unsubscribes all subscribers and destroys the
  `Collector` itself.

## Example

```ts
collector.destroy();
observable$.next('SOME DATA');
// NOTHING Print to console
// All subscribers automatically unsubscribes
```

## Notes

- README:1182.
- Implemented: true. Recommended: true.
- Marking: `used`; 2 hits (app 1, libs 1).
- No representative path:line is cited in spec §4.1/§4.2.
- Distinct from `Observable — .destroy()`, which unsubscribes all
  listeners from the current observable and destroys that observable.
  This form destroys the `Collector` and its subscribers.
