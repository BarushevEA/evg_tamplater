# `.of(values: T[])`

Passes each array element to `next()` on the existing observable, in array
order. Returns `void`.

## Syntax

- Form: `observable$.of(values: T[])`.

## Example

```ts
workers$.of([{name: "Alex", age: 35, gender: "man"}, {name: "Alice", age: 30, gender: "woman"}, {name: "Emily", age: 17, gender: "woman"}]);
```

## Notes

- README:1098.
- Implemented: true. Recommended: true.
- Marking: `used`; 1 hit, app only.
- Representative: `app/observable_tests/src/index.ts:109`.
- Each element is passed to `next()` on the existing observable, in array
  order.
