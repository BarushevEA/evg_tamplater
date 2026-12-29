# `.subscribe(listener)`

Subscribes a listener to the observable. Returns a subscriber.

## Syntax

- Form: `observable$.subscribe(listener)`.
- The argument may also be another `Observable`, or an array
  `[observable, listener...]` (multi-observable subscription).
- A two-argument form with an error handler is also shown:
  `observable$.subscribe(listener1, errorHandler1)`.

## Example

```ts
const subscriber1 = observable$.subscribe(listener1, errorHandler1);
const subscriber2 = observable$.subscribe(listener2);
```

Array form:

```ts
workers$.pipe().and(worker => worker.age >= 18 && worker.age < 60).subscribe([men$, women$]);
```

## Notes

- README:1094.
- Implemented: true. Recommended: true.
- Marking: `used`; 94 hits = 57 same-line + 37 pipe-terminal (the
  pipe-terminal hits are a subset, not additional).
- Representative: `app/perfume_store/src/modules/elements/cart_page/cart_page.ts:21`;
  pipe-terminal: `libs/elements/rootElements/rootUtils.ts:103,109`.
- Overloads: README:163–168 (multi-observable subscription feature)
  and README:250, 896 (`.subscribe([men$, women$])` array form).
- The two-argument form and the array form are Usage-only.
- The mixed `[observable, listener...]` array form is user-confirmed,
  not shown in the README examples.
- The return value for the array form is unstated in the source; only
  the listener form is stated to return a subscriber.
- Distinct from the pipe-terminal `.subscribe(listener)` (README:1133).
