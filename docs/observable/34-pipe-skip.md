# `.skip(n: number)`

Ignores the first N values, then passes all subsequent values through. It is the mirror of `take(n)`. Returns a `pipe object`.

## Syntax

- Form: `observable$.pipe().skip(n)`.
- Takes `n: number`.

## Example

```ts
observable$.pipe().skip(2).subscribe(listener);
```

With `.skip(2)`, the values `"a"` and `"b"` are skipped, and then `"c"` and `"d"` are received.

Window slicing combines `skip` with `take`:

```ts
observable$.pipe().skip(2).take(3).subscribe(listener);
```

Here, the first 2 values are skipped, then the next 3 are taken and the subscriber unsubscribes.

## Notes

- README:1127.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits.
- No representative path:line cited in spec §4.1/§4.2 — do not invent.
- Mirror of `take(n)`.
