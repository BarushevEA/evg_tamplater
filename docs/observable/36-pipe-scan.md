# `.scan<K>(fn, seed)`

Accumulator: each value passes through the reducer `fn(acc, val) => newAcc`, and the accumulated result is emitted — like `Array.reduce()` for streams. Returns a `pipe object with new type K`.

## Syntax

- Form: `observable$.pipe().scan<K>(fn, seed)`.
- Arguments: `fn` is the reducer, called as `fn(acc, val)`; `seed` is the initial accumulator value.

## Example

```ts
observable$.pipe().scan<number>((acc, val) => acc + val, 0)
```

For inputs `1, 2, 3`, this yields `[1, 3, 6]`.

Type-changing accumulation:

```ts
observable$.pipe().scan<number>((acc, str) => acc + str.length, 0).and(total => total > 5)
```

## Notes

- README:1129.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits.
- No representative `path:line` is cited for this operator.
