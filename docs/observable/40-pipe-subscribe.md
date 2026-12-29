# `.subscribe(listener)`

The terminal method of a pipe chain: subscribes a listener to the observable. Returns a `subscriber`.

## Syntax

- Form: `observable$.pipe().subscribe(listener)`.
- Listener form: `observable$.pipe().subscribe(listener)` — the listener may optionally be given with an error handler: `observable$.pipe().subscribe(listener, errorHandler)`.
- Another-Observable form: `observable$.pipe().subscribe(otherObservable$)`.
- Array form: `observable$.pipe().subscribe([men$, women$])`.

## Example

```ts
observable$.pipe().once().subscribe(listener1);

men$.pipe().allOf(personValidationFilters).subscribe(manReadyToWork);

personal$.pipe().and(youngAgeFilter).and(oldAgeFilter).subscribe([men$, women$]);
```

The array form subscribes to multiple observables, e.g. `.subscribe([men$, women$])`. The return value of the array form is unstated.

## Notes

- README:1133.
- Implemented: true. Recommended: true.
- Marking: `used`; 37 hits — a subset of the 94 total, not additional.
- Representative: `libs/elements/rootElements/rootUtils.ts:103,109`.
- Terminal: terminates every pipe chain; it is the last call in a `.pipe()` chain.
- Overloads: a listener (optionally with an error handler), another Observable, or an array form such as `.subscribe([men$, women$])` (README:163–168, 250, 896). A mixed `[observable, listener...]` array form is user-confirmed.
- The array form's return value is unstated; the single-listener form returns a `subscriber`.
- Distinct from `Observable — .subscribe(listener)`, which is called directly on an observable rather than at the end of a `.pipe()` chain.
