# `Observable`

Constructor creating an observable, optionally with an initial value.

## Syntax

- Form: `new Observable(...)`.
- The initial value is optional. Before any emission, `getValue()` returns
  the initial value.

## Example

```ts
const observable$ = new Observable('Some typed data (not only string)');
console.log(observable$.getValue());
// Print to console - Some typed data (not only string)
```

Other initial-value forms shown in Usage:

```ts
new Observable<Worker>();
new Observable<ISomeData>({message: "some message", isNeedUnsubscribe: false});
new Observable<IPoint>(null);
new Observable<[string, User]>(null);
```

## Notes

- No `§Methods` row (README:199); named only via a README example/import.
- Implemented: true. Recommended: true.
- Marking: `used`; 38 hits (app 22, libs 16).
- Representative: `app/home_organizer/src/modules/services/observables.ts:7-9`
  (also `todoService.ts:4`, `RootHtmlElement.ts:82-89`).
