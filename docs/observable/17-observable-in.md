# `.in(obj)`

Passes each own enumerable string-keyed property to `next()` as a
`[key, value]` tuple. Returns `void`.

## Syntax

- Form: `observable$.in(obj)`.
- The generic form is also used, for example as
  `observable$.in<string, User>(users)`.
- The `in` operator syntax is not a call; this is a method call.

## Example

```ts
const observable$ = new Observable<[string, User]>(null);
observable$.in<string, User>(users);
```

Each `[key, value]` tuple is emitted one by one, delivered as
`entry[0]` / `entry[1]`. Pipe operators can be applied to the emitted
tuples:

```ts
observable$
  .pipe()
  .and(([key, user]) => user.age > 28)
  .subscribe(([key, user]) => console.log('Name:', user.name));
```

This keeps only Alice and Charlie.

## Notes

- README:1099.
- Implemented: true. Recommended: true.
- Marking: `unused`; 0 hits.
- No representative path:line is cited in spec §4.1/§4.2.
- Emits a `[key, value]` tuple for each own enumerable string-keyed
  property, passing each tuple to `next()` on the existing observable.
- Inherited properties and symbol keys are skipped.
- The generic form is also used in the pipe example at README:1020.
