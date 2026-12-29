# Observable Operators

Per-operator details (implementation status, recommendation, usage evidence) live in the per-operator docs under `docs/observable/`; this table lists operators, examples, syntax, and descriptions only.

## Core

| Operator | Example | Syntax | Description |
|---|---|---|---|
| `Observable` | [Observable](../docs/observable/01-core-observable.md) | `new Observable(...)` | Constructor creating an observable, optionally with an initial value returned by `getValue()` before any emission. |
| `OrderedObservable` | [OrderedObservable](../docs/observable/02-core-orderedobservable.md) | `new OrderedObservable()` | Ordered variant of `Observable`; has the same methods as `Observable`. |
| `Collector` | [Collector](../docs/observable/03-core-collector.md) | `new Collector()` | Constructor creating a `Collector` for collecting subscribers. |

| Operator | Example | Syntax | Description |
|---|---|---|---|
| `.collect(...subscribers)` | [collector.collect](../docs/observable/04-collector-collect.md) | `.collect(...subscribers)` | Collects subscribers. |
| `.unsubscribe(subscriber)` | [collector.unsubscribe](../docs/observable/05-collector-unsubscribe.md) | `.unsubscribe(subscriber)` | Unsubscribe a subscriber from its observable. |
| `.unsubscribeAll()` | [collector.unsubscribeAll](../docs/observable/06-collector-unsubscribeall.md) | `.unsubscribeAll()` | Unsubscribe all subscribers from their observables. |
| `.destroy()` | [collector.destroy](../docs/observable/07-collector-destroy.md) | `.destroy()` | Unsubscribe all subscribers and destroy collector. |

Convention (usage evidence): prefer `this.root.collect(...)` over direct `Collector` calls — 55 indirect vs 8 direct, `libs/elements/rootElements/RootHtmlElement.ts:291-292`.

## Observable

| Operator | Example | Syntax | Description |
|---|---|---|---|
| `.subscribe(listener)` | [observable.subscribe](../docs/observable/08-observable-subscribe.md) | `.subscribe(listener)` | Subscribe listener to observable; returns subscriber. The argument may also be another Observable, or an array `[observable, listener...]` (multi-observable subscription). |
| `.next(value)` | [observable.next](../docs/observable/09-observable-next.md) | `.next(value)` | Emit data to listeners; returns `void`. |
| `.of(values: T[])` | [observable.of](../docs/observable/10-observable-of.md) | `.of(values: T[])` | Passes each array element to `next()` on the existing observable, in array order; returns `void`. |
| `.getValue()` | [observable.getValue](../docs/observable/11-observable-getvalue.md) | `.getValue()` | Returns the value: last accepted value, initial value before any accepted emission, or `undefined` after `destroy()` (correct; `destroy()` nulls the stored value). Stored value is preserved/updated only with no subscribers, while `disable()`d, or when an inbound filter drops the value; `next()` updates it before the enabled/subscribers/inbound-filter checks. |
| `.pipe()` | [observable.pipe](../docs/observable/12-observable-pipe.md) | `.pipe()` | Returns a pipe condition object with which you can customize the subscriber's behavior. |
| `.unsubscribeAll()` | [observable.unsubscribeAll](../docs/observable/13-observable-unsubscribeall.md) | `.unsubscribeAll()` | Unsubscribe all listeners from the current observable; returns `void`. |
| `.destroy()` | [observable.destroy](../docs/observable/14-observable-destroy.md) | `.destroy()` | Unsubscribe all listeners from the current observable and destroy it; returns `void`. |
| `.isDestroyed` | [observable.isDestroyed](../docs/observable/15-observable-isdestroyed.md) | `.isDestroyed` | Read-only field showing kill state of the observer; returns `boolean`. |
| `.unSubscribe(subscriber)` | [observable.unSubscribe](../docs/observable/16-observable-unsubscribe.md) | `.unSubscribe(subscriber)` | Unsubscribe listener from observable; returns `void`. |
| `.in(obj)` | [observable.in](../docs/observable/17-observable-in.md) | `.in(obj)` | Passes each own enumerable string-keyed property to `next()` as a `[key, value]` tuple; returns `void`. |
| `.size()` | [observable.size](../docs/observable/18-observable-size.md) | `.size()` | Current number of subscribers; returns `number`. |
| `.disable()` | [observable.disable](../docs/observable/19-observable-disable.md) | `.disable()` | Disable emission; returns `void`. |
| `.enable()` | [observable.enable](../docs/observable/20-observable-enable.md) | `.enable()` | Enable emission; returns `void`. |
| `.isEnable` | [observable.isEnable](../docs/observable/21-observable-isenable.md) | `.isEnable` | Read-only field showing state of the observer; returns `boolean`. |

## Pipe operators

| Operator | Example | Syntax | Description |
|---|---|---|---|
| `.and(*condition)` | [pipe.and](../docs/observable/24-pipe-and.md) | `.and(*condition)` | Send a value to the listener only if condition returns "true"; no automatic unsubscription. Returns `pipe object`. |
| `.allOf(*conditions)` | [pipe.allOf](../docs/observable/25-pipe-allof.md) | `.allOf(*conditions)` | Add a group of conditions for filtering data in the pipeline chain. Returns `pipe object`. |
| `.choice()` | [pipe.choice](../docs/observable/26-pipe-choice.md) | `.choice()` | Transition the pipe into switch-case mode; only the first condition that returns a positive result is triggered, and all others are ignored. Returns `SwitchCase object`. |
| `.or(*condition)` | [pipe.or](../docs/observable/27-pipe-or.md) | `.or(*condition)` | Add a condition to the chain of cases; the entire chain operates on the principle of "OR". Returns `PipeCase object`. |
| `.unsubscribeBy(*condition)` | [pipe.unsubscribeBy](../docs/observable/23-pipe-unsubscribeby.md) | `.unsubscribeBy(*condition)` | Send a value to the subscriber as long as the condition is negative; on the first positive result, the subscriber will unsubscribe. Returns `pipe object`. |
| `.subscribe(listener)` | [pipe.subscribe](../docs/observable/40-pipe-subscribe.md) | `.subscribe(listener)` | Terminal: subscribe listener to observable. Returns `subscriber`. |
| `.once()` | [pipe.once](../docs/observable/22-pipe-once.md) | `.once()` | Observable will send a value to the subscriber only once, and the subscriber will unsubscribe. Returns `pipe object`. |
| `.anyOf(*conditions)` | [pipe.anyOf](../docs/observable/28-pipe-anyof.md) | `.anyOf(*conditions)` | Add a group of conditions for filtering cases data in the pipeline chain. Returns `PipeCase object`. |
| `.throttle(ms: number)` | [pipe.throttle](../docs/observable/29-pipe-throttle.md) | `.throttle(ms: number)` | Throttles emissions using leading-edge strategy. First value passes immediately, subsequent values within `ms` interval are dropped. Returns `pipe object`. |
| `.debounce(ms: number)` | [pipe.debounce](../docs/observable/30-pipe-debounce.md) | `.debounce(ms: number)` | Debounces emissions using trailing-edge strategy. Each new value resets the timer. Emits after `ms` milliseconds of silence. Returns `pipe object`. |
| `.distinctUntilChanged(comparator?)` | [pipe.distinctUntilChanged](../docs/observable/31-pipe-distinctuntilchanged.md) | `.distinctUntilChanged(comparator?)` | Suppresses consecutive duplicate values. Optional `comparator(prev, curr) => boolean` for custom equality. Defaults to `===`. Returns `pipe object`. |
| `.tap(fn: ICallback<T>)` | [pipe.tap](../docs/observable/32-pipe-tap.md) | `.tap(fn: ICallback<T>)` | Executes a side-effect function without modifying the value. The value passes through unchanged. Returns `pipe object`. |
| `.take(n: number)` | [pipe.take](../docs/observable/33-pipe-take.md) | `.take(n: number)` | Passes the first N values, then auto-unsubscribes. Generalization of `once()`. Returns `pipe object`. |
| `.skip(n: number)` | [pipe.skip](../docs/observable/34-pipe-skip.md) | `.skip(n: number)` | Ignores the first N values, then passes all subsequent values through. Mirror of `take()`. Returns `pipe object`. |
| `.map<K>(transform: ICallback<T>)` | [pipe.map](../docs/observable/35-pipe-map.md) | `.map<K>(transform: ICallback<T>)` | Transforming payload data in the pipe chain by applying user callback function. `transform` should be a function that takes the current data and returns transformed data of possibly another type. Returns `Observable instance with new data type`. |
| `.scan<K>(fn, seed)` | [pipe.scan](../docs/observable/36-pipe-scan.md) | `.scan<K>(fn, seed)` | Accumulator — each value passes through reducer `fn(acc, val) => newAcc`, emits accumulated result. Like `Array.reduce()` for streams. Returns `pipe object with new type K`. |
| `.toJson()` | [pipe.toJson](../docs/observable/37-pipe-tojson.md) | `.toJson()` | Converts the observers data into a JSON string. Returns `pipe object`. |
| `.fromJson<K>()` | [pipe.fromJson](../docs/observable/38-pipe-fromjson.md) | `.fromJson<K>()` | Converts a JSON string into an object of type K. Returns `pipe object`. |
| `.group()` | [pipe.group](../docs/observable/39-pipe-group.md) | `.group()` | Creates a group subscription for multi-listener optimization. Pipe chain executes once, result is shared with all listeners added via `.add()`. Type finalizer — no further operators can be chained. Returns `IGroupSubscription`. |

_*condition_ - this is a function that should return a value that will affect the behavior of the subscriber 




## Inbound filters

| Operator | Example | Syntax | Description |
|---|---|---|---|
| `.addFilter()` | [inbound.addFilter](../docs/observable/41-inbound-addfilter.md) | `.addFilter()` | Transitions the Observable into the mode of adding inbound filters. Returns `InboundFilter object`. |
| `.and(*condition)` | [inbound.and](../docs/observable/42-inbound-and.md) | `.and(*condition)` | Part of the filter chain that operates on the principle of "AND". If the condition returns `true`, the filter passes the data along the chain. Returns `InboundFilter object`. |
| `.allOf(*conditions)` | [inbound.allOf](../docs/observable/43-inbound-allof.md) | `.allOf(*conditions)` | This method allows you to add a group of conditions for filtering data in the chain. Returns `InboundFilter object`. |
| `.choice()` | [inbound.choice](../docs/observable/44-inbound-choice.md) | `.choice()` | Transitions the filter into switch-case mode. In this mode, only the first condition that returns a positive result is triggered, and all others are ignored. Returns `InboundFilter object`. |
| `.or(*condition)` | [inbound.or](../docs/observable/45-inbound-or.md) | `.or(*condition)` | Adds a condition to the chain of cases that operate on the principle of "OR". This is different from other filter methods which, when chained, operate on the principle of "AND". Returns `InboundFilter object`. |
| `.anyOf(*conditions)` | [inbound.anyOf](../docs/observable/46-inbound-anyof.md) | `.anyOf(*conditions)` | This method allows you to add a group of conditions for filtering cases data in the chain. Returns `InboundFilter object`. |

_*condition_ - this is a function that should return a value that will affect the behavior of the subscriber 

## Subscribers / Ordered

| Operator | Example | Syntax | Description |
|---|---|---|---|
| `.unsubscribe()` | [subscriber.unsubscribe](../docs/observable/47-subscriber-unsubscribe.md) | `.unsubscribe()` | Unsubscribe listener from observable; returns `void`. |
| `.pause()` | [subscriber.pause](../docs/observable/48-subscriber-pause.md) | `.pause()` | Skip new values while the subscription is paused; returns `void`. |
| `.resume()` | [subscriber.resume](../docs/observable/49-subscriber-resume.md) | `.resume()` | Resume delivery of new values; returns `void`. |
| `.order` | [ordered.order](../docs/observable/50-ordered-order.md) | `.order` | Determines the order in which the subscriber is called: the subscriber with the lowest ordinal number is called first, the subscriber with the highest ordinal number is called last. Field of type `number`. |
| `.ascendingSort()` | [ordered.ascendingSort](../docs/observable/51-ordered-ascendingsort.md) | `.ascendingSort()` | Set order by ascending sort; returns `boolean`. |
| `.descendingSort()` | [ordered.descendingSort](../docs/observable/52-ordered-descendingsort.md) | `.descendingSort()` | Set order by descending sort; returns `boolean`. |

Ordered observable: "Has the same methods as Observable." Whether this includes `pipe()` / `addFilter()` is not enumerated (§8.8).

## Group subscriptions

| Operator | Example | Syntax | Description |
|---|---|---|---|
| `.add(listener[, errorHandler])` | [group.add](../docs/observable/53-group-add.md) | `.add(listener[, errorHandler])` | Add a listener to the group subscription returned by `pipe().group()`; multiple listeners are registered via separate `.add()` calls and share the single pipe-chain execution. An optional second argument is a per-listener error handler; a throwing listener does not block other listeners. |

Extras not in §Methods (§8.2; spec §4.1) — flagged, not entries, out of the 49 rows: no `utils` API (absent); `Collector.size()` and `quickDeleteFromArray()` are not §Methods entries.

