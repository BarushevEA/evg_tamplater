# `.unsubscribeBy(*condition)`

Sends a value to the subscriber as long as the condition is negative; on the first positive result, the subscriber unsubscribes. Returns a `pipe object`.

## Syntax

- Form: `observable$.pipe().unsubscribeBy(condition)`.
- Takes `*condition`: a function that returns a value affecting the behavior of the subscriber.

## Example

```ts
observable$.pipe()
    .unsubscribeBy((data: ISomeData) => data.isNeedUnsubscribe)
    .subscribe(listener1);
```

While the condition is negative, values are sent to the subscriber. On the first positive result, the subscriber unsubscribes: in the example, `listener1` is dropped when `isNeedUnsubscribe` is `true`, while a plain subscriber still receives that value.

## Notes

- README:1116.
- Implemented: true. Recommended: true.
- Marking: `used`; 2 hits.
- Representative: `app/test_observable/src/modules/elements/listener1/listener1.ts:18`, `libs/elements/rootElements/rootUtils.ts:107`.
- `*condition` is a function that should return a value that will affect the behavior of the subscriber (README:1135).
