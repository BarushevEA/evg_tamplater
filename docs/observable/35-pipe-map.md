# `.map<K>(transform: ICallback<T>)`

Transforms payload data in the pipe chain by applying a user callback function. The `transform` function takes the current data and returns transformed data of possibly another type. Returns `Observable instance with new data type` per §Methods.

## Syntax

- Form: `observable.pipe().map(transform)`.
- Signature: `.map<K>(transform: ICallback<T>)`.

## Example

There is no dedicated section; the advanced example chains `.map()` between filters:

```ts
observable$.pipe()
  .and(str => str.includes("2"))
  .map<number>(str => str.length)
  .and(num => num > 4)
  .map<number>(num => num * 2)
  .once()
  .subscribe(targetListener);
```

## Notes

- README:1128.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 pipe-context hits; 15 hits are `Array.prototype.map` false positives.
- No representative — do not invent.
- Unresolved (§8.6): §Methods states the return is an `Observable instance` (README:1128), while Usage chains `.and()`/`.once()` after `.map()` (README:955–958). Flagged, not resolved.
