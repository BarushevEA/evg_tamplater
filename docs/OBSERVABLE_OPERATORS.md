# Observable Operators

Per-operator details (implementation status, recommendation, usage evidence) live in the per-operator docs under `docs/observable/`; this table lists operators, examples, syntax, and descriptions only.

## Core

| Operator | Example | Syntax | Description |
|---|---|---|---|
| `Observable` | [Observable](observable/01-core-observable.md) | `new Observable(...)` | Constructor creating an observable, optionally with an initial value returned by `getValue()` before any emission. |
| `OrderedObservable` | [OrderedObservable](observable/02-core-orderedobservable.md) | `new OrderedObservable()` | Ordered variant of `Observable`; has the same methods as `Observable`. |
| `Collector` | [Collector](observable/03-core-collector.md) | `new Collector()` | Constructor creating a `Collector` for collecting subscribers. |

| Operator | Example | Description |
|---|---|---|
| `.collect(...subscribers)` | [collector.collect](observable/04-collector-collect.md) | Collects subscribers. |
| `.unsubscribe(subscriber)` | [collector.unsubscribe](observable/05-collector-unsubscribe.md) | Unsubscribe a subscriber from its observable. |
| `.unsubscribeAll()` | [collector.unsubscribeAll](observable/06-collector-unsubscribeall.md) | Unsubscribe all subscribers from their observables. |
| `.destroy()` | [collector.destroy](observable/07-collector-destroy.md) | Unsubscribe all subscribers and destroy collector. |

Convention (usage evidence): prefer `this.root.collect(...)` over direct `Collector` calls — 55 indirect vs 8 direct, `libs/elements/rootElements/RootHtmlElement.ts:291-292`.

## Observable

| Operator | Example | Description |
|---|---|---|
| `.subscribe(listener)` | [observable.subscribe](observable/08-observable-subscribe.md) | Subscribe listener to observable; returns subscriber. The argument may also be another Observable, or an array `[observable, listener...]` (multi-observable subscription). |
| `.next(value)` | [observable.next](observable/09-observable-next.md) | Emit data to listeners; returns `void`. |
| `.of(values: T[])` | [observable.of](observable/10-observable-of.md) | Passes each array element to `next()` on the existing observable, in array order; returns `void`. |
| `.getValue()` | [observable.getValue](observable/11-observable-getvalue.md) | Returns the value: last accepted value, initial value before any accepted emission, or `undefined` after `destroy()` (correct; `destroy()` nulls the stored value). Stored value is preserved/updated only with no subscribers, while `disable()`d, or when an inbound filter drops the value; `next()` updates it before the enabled/subscribers/inbound-filter checks. |
| `.pipe()` | [observable.pipe](observable/12-observable-pipe.md) | Returns a pipe condition object with which you can customize the subscriber's behavior. |
| `.unsubscribeAll()` | [observable.unsubscribeAll](observable/13-observable-unsubscribeall.md) | Unsubscribe all listeners from the current observable; returns `void`. |
| `.destroy()` | [observable.destroy](observable/14-observable-destroy.md) | Unsubscribe all listeners from the current observable and destroy it; returns `void`. |
| `.isDestroyed` | [observable.isDestroyed](observable/15-observable-isdestroyed.md) | Read-only field showing kill state of the observer; returns `boolean`. |
| `.unSubscribe(subscriber)` | [observable.unSubscribe](observable/16-observable-unsubscribe.md) | Unsubscribe listener from observable; returns `void`. |
| `.in(obj)` | [observable.in](observable/17-observable-in.md) | Passes each own enumerable string-keyed property to `next()` as a `[key, value]` tuple; returns `void`. |
| `.size()` | [observable.size](observable/18-observable-size.md) | Current number of subscribers; returns `number`. |
| `.disable()` | [observable.disable](observable/19-observable-disable.md) | Disable emission; returns `void`. |
| `.enable()` | [observable.enable](observable/20-observable-enable.md) | Enable emission; returns `void`. |
| `.isEnable` | [observable.isEnable](observable/21-observable-isenable.md) | Read-only field showing state of the observer; returns `boolean`. |

## Pipe operators

| Operator | Example | Description |
|---|---|---|
| `.and(*condition)` | [pipe.and](observable/24-pipe-and.md) | Send a value to the listener only if condition returns "true"; no automatic unsubscription. Returns `pipe object`. |
| `.allOf(*conditions)` | [pipe.allOf](observable/25-pipe-allof.md) | Add a group of conditions for filtering data in the pipeline chain. Returns `pipe object`. |
| `.choice()` | [pipe.choice](observable/26-pipe-choice.md) | Transition the pipe into switch-case mode; only the first condition that returns a positive result is triggered, and all others are ignored. Returns `SwitchCase object`. |
| `.or(*condition)` | [pipe.or](observable/27-pipe-or.md) | Add a condition to the chain of cases; the entire chain operates on the principle of "OR". Returns `PipeCase object`. |
| `.unsubscribeBy(*condition)` | [pipe.unsubscribeBy](observable/23-pipe-unsubscribeby.md) | Send a value to the subscriber as long as the condition is negative; on the first positive result, the subscriber will unsubscribe. Returns `pipe object`. |
| `.subscribe(listener)` | [pipe.subscribe](observable/40-pipe-subscribe.md) | Terminal: subscribe listener to observable. Returns `subscriber`. |
| `.once()` | [pipe.once](observable/22-pipe-once.md) | Observable will send a value to the subscriber only once, and the subscriber will unsubscribe. Returns `pipe object`. |
| `.anyOf(*conditions)` | [pipe.anyOf](observable/28-pipe-anyof.md) | Add a group of conditions for filtering cases data in the pipeline chain. Returns `PipeCase object`. |
| `.throttle(ms: number)` | [pipe.throttle](observable/29-pipe-throttle.md) | Throttles emissions using leading-edge strategy. First value passes immediately, subsequent values within `ms` interval are dropped. Returns `pipe object`. |
| `.debounce(ms: number)` | [pipe.debounce](observable/30-pipe-debounce.md) | Debounces emissions using trailing-edge strategy. Each new value resets the timer. Emits after `ms` milliseconds of silence. Returns `pipe object`. |
| `.distinctUntilChanged(comparator?)` | [pipe.distinctUntilChanged](observable/31-pipe-distinctuntilchanged.md) | Suppresses consecutive duplicate values. Optional `comparator(prev, curr) => boolean` for custom equality. Defaults to `===`. Returns `pipe object`. |
| `.tap(fn: ICallback<T>)` | [pipe.tap](observable/32-pipe-tap.md) | Executes a side-effect function without modifying the value. The value passes through unchanged. Returns `pipe object`. |
| `.take(n: number)` | [pipe.take](observable/33-pipe-take.md) | Passes the first N values, then auto-unsubscribes. Generalization of `once()`. Returns `pipe object`. |
| `.skip(n: number)` | [pipe.skip](observable/34-pipe-skip.md) | Ignores the first N values, then passes all subsequent values through. Mirror of `take()`. Returns `pipe object`. |
| `.map<K>(transform: ICallback<T>)` | [pipe.map](observable/35-pipe-map.md) | Transforming payload data in the pipe chain by applying user callback function. `transform` should be a function that takes the current data and returns transformed data of possibly another type. Returns `Observable instance with new data type`. |
| `.scan<K>(fn, seed)` | [pipe.scan](observable/36-pipe-scan.md) | Accumulator — each value passes through reducer `fn(acc, val) => newAcc`, emits accumulated result. Like `Array.reduce()` for streams. Returns `pipe object with new type K`. |
| `.toJson()` | [pipe.toJson](observable/37-pipe-tojson.md) | Converts the observers data into a JSON string. Returns `pipe object`. |
| `.fromJson<K>()` | [pipe.fromJson](observable/38-pipe-fromjson.md) | Converts a JSON string into an object of type K. Returns `pipe object`. |
| `.group()` | [pipe.group](observable/39-pipe-group.md) | Creates a group subscription for multi-listener optimization. Pipe chain executes once, result is shared with all listeners added via `.add()`. Type finalizer — no further operators can be chained. Returns `IGroupSubscription`. |

_*condition_ - this is a function that should return a value that will affect the behavior of the subscriber 




## Inbound filters

| Operator | Example | Description |
|---|---|---|
| `.addFilter()` | [inbound.addFilter](observable/41-inbound-addfilter.md) | Transitions the Observable into the mode of adding inbound filters. Returns `InboundFilter object`. |
| `.and(*condition)` | [inbound.and](observable/42-inbound-and.md) | Part of the filter chain that operates on the principle of "AND". If the condition returns `true`, the filter passes the data along the chain. Returns `InboundFilter object`. |
| `.allOf(*conditions)` | [inbound.allOf](observable/43-inbound-allof.md) | This method allows you to add a group of conditions for filtering data in the chain. Returns `InboundFilter object`. |
| `.choice()` | [inbound.choice](observable/44-inbound-choice.md) | Transitions the filter into switch-case mode. In this mode, only the first condition that returns a positive result is triggered, and all others are ignored. Returns `InboundFilter object`. |
| `.or(*condition)` | [inbound.or](observable/45-inbound-or.md) | Adds a condition to the chain of cases that operate on the principle of "OR". This is different from other filter methods which, when chained, operate on the principle of "AND". Returns `InboundFilter object`. |
| `.anyOf(*conditions)` | [inbound.anyOf](observable/46-inbound-anyof.md) | This method allows you to add a group of conditions for filtering cases data in the chain. Returns `InboundFilter object`. |

_*condition_ - this is a function that should return a value that will affect the behavior of the subscriber 

## Subscribers / Ordered

| Operator | Example | Description |
|---|---|---|
| `.unsubscribe()` | [subscriber.unsubscribe](observable/47-subscriber-unsubscribe.md) | Unsubscribe listener from observable; returns `void`. |
| `.pause()` | [subscriber.pause](observable/48-subscriber-pause.md) | Skip new values while the subscription is paused; returns `void`. |
| `.resume()` | [subscriber.resume](observable/49-subscriber-resume.md) | Resume delivery of new values; returns `void`. |
| `.order` | [ordered.order](observable/50-ordered-order.md) | Determines the order in which the subscriber is called: the subscriber with the lowest ordinal number is called first, the subscriber with the highest ordinal number is called last. Field of type `number`. |
| `.ascendingSort()` | [ordered.ascendingSort](observable/51-ordered-ascendingsort.md) | Set order by ascending sort; returns `boolean`. |
| `.descendingSort()` | [ordered.descendingSort](observable/52-ordered-descendingsort.md) | Set order by descending sort; returns `boolean`. |

Ordered observable: "Has the same methods as Observable." Whether this includes `pipe()` / `addFilter()` is not enumerated (§8.8).

## Group subscriptions

| Operator | Example | Description |
|---|---|---|
| `.add(listener[, errorHandler])` | [group.add](observable/53-group-add.md) | Add a listener to the group subscription returned by `pipe().group()`; multiple listeners are registered via separate `.add()` calls and share the single pipe-chain execution. An optional second argument is a per-listener error handler; a throwing listener does not block other listeners. |

Extras not in §Methods (§8.2; spec §4.1) — flagged, not entries, out of the 49 rows: no `utils` API (absent); `Collector.size()` and `quickDeleteFromArray()` are not §Methods entries.

