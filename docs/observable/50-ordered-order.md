# `.order`

Determines the order in which the subscriber is called. Field of type `number`.

## Syntax

- Form: `subscriber.order`.

## Example

```ts
subscriber1.order = 50;
// through
subscriber5.order = 10;

next('SOME DATA');
// yields listener5, listener4, listener3, listener2, listener1
```

## Notes

- README:1168.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits (17 bare `order` hits are domain objects, not subscriber `.order`).
- No representative — do not invent.
- Field of type `number`; default `0` for all subscribers (README:723); the subscriber with the lowest ordinal number is called first, the subscriber with the highest ordinal number is called last.
- Flag §8.8: the Ordered observable (README:1158–1160) is stated to have the same methods as `Observable`, without enumerating them — whether this includes `pipe()` / `addFilter()` is not stated. Do not resolve.
