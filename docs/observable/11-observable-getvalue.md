# `.getValue()`

Returns the last accepted value, the initial value before any accepted
emission, or `undefined` after `destroy()`.

## Syntax

- Form: `observable$.getValue()`.

## Example

```ts
console.log(observable$.getValue());
// Some typed data (not only string)
```

## Notes

- README:1100.
- Implemented: true. Recommended: true.
- Marking: `used`; 19 hits.
- Representative: `app/home_organizer/src/modules/services/taskService.ts:12,16`;
  `libs/elements/rootElements/appRoute.ts:141,154,211`.
- After `destroy()`, `getValue()` returns `undefined`; `destroy()` nulls the
  stored value.
- The stored value is preserved/updated only with no subscribers, while
  `disable()`d, or when an inbound filter drops the value.
- `next()` updates the stored value before the enabled/subscribers/
  inbound-filter checks.
- §6.1 applies: the README:1109 conditions are inaccurate and are not the
  rule.
