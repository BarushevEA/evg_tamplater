# `.next(value)`

Emits data to listeners. Returns `void`.

## Syntax

- Form: `observable$.next(value)`.

## Example

```ts
observable$.next('Next typed data');
```

## Notes

- README:1097.
- Implemented: true. Recommended: true.
- Marking: `used`; 106 hits.
- Representative: `app/todo_demo/src/modules/services/todoService.ts:11`;
  `libs/TickGenerator/GInterval.ts:20,26,29,37`.
- Emits to listeners.
