# Observable Operators

Implemented = listed in README §Methods for installed 3.1.12; Recommended = README-documented, i.e. available for use in new code (no restrictions — everything in the README may be used, even without demo examples in `app/`/`libs/`); the `unused` marking is usage evidence only, not a recommendation ban.

## Core

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `Observable` | `new Observable('...')` | `new Observable(...)` | Constructor creating an observable, optionally with an initial value returned by `getValue()` before any emission. | true | true | README:199; no §Methods row; named only via README example/import; marking `used`; 38 hits (app 22, libs 16); representative `app/home_organizer/src/modules/services/observables.ts:7-9` (also `todoService.ts:4`, `RootHtmlElement.ts:82-89`) |
| `OrderedObservable` | `new OrderedObservable()` | `new OrderedObservable()` | Ordered variant of `Observable`; has the same methods as `Observable`. | true | true | README:707; no §Methods row; named only via README example/import; marking `used-outside-apps`; 1 hit, libs only; representative `libs/TickGenerator/AbstractOrderedGenerator.ts:7` |
| `Collector` | `new Collector()` | `new Collector()` | Constructor creating a `Collector` for collecting subscribers. | true | true | README:753–754; no §Methods row; named only via README example/import; marking `used`; 4 hits (app 1, libs 3); no representative path:line cited in spec §4.1/§4.2 — do not invent |

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `.collect(...subscribers)` | `collector.collect(subscriber)` | `.collect(...subscribers)` | Collects subscribers. | true | true | README:1179; marking `used`; 8 direct + 55 indirect; representative `app/zoostore_test_project/src/modules/services/subscriptionManager.ts:27,40,53` (+ `libs/elements/rootElements/RootHtmlElement.ts:291-292` indirect) |
| `.unsubscribe(subscriber)` | `collector.unsubscribe(subscriber)` | `.unsubscribe(subscriber)` | Unsubscribe a subscriber from its observable. | true | true | README:1180; marking `unused`; 0 hits; 2 no-arg subscriber `.unsubscribe()` hits excluded |
| `.unsubscribeAll()` | `collector.unsubscribeAll()` | `.unsubscribeAll()` | Unsubscribe all subscribers from their observables. | true | true | README:1181; marking `used`; 4 hits (app 1, libs 3); no representative path:line cited in spec §4.1/§4.2 — do not invent |
| `.destroy()` | `collector.destroy()` | `.destroy()` | Unsubscribe all subscribers and destroy collector. | true | true | README:1182; marking `used`; 2 hits (app 1, libs 1); no representative path:line cited in spec §4.1/§4.2 — do not invent |

Convention (usage evidence, not a README claim): prefer `this.root.collect(...)` over direct `Collector` calls — 55 indirect vs 8 direct, `libs/elements/rootElements/RootHtmlElement.ts:291-292`.

## Observable

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `.subscribe(listener)` | `observable.subscribe(listener)` | `.subscribe(listener)` | Subscribe listener to observable; returns subscriber. The argument may also be another Observable, or an array `[observable, listener...]` (multi-observable subscription). | true | true | README:1094; overloads: README:163–168 (multi-observable subscription feature) + README:250,896 (`.subscribe([men$, women$])` array form); mixed `[observable, listener...]` array is user-confirmed (not shown in README examples); marking `used`; 94 hits = 57 same-line + 37 pipe-terminal (subset, not additional); representative `app/perfume_store/src/modules/elements/cart_page/cart_page.ts:21`; terminal: `libs/elements/rootElements/rootUtils.ts:103,109` |
| `.next(value)` | `observable.next(value)` | `.next(value)` | Emit data to listeners; returns `void`. | true | true | README:1097; marking `used`; 106 hits; representative `app/todo_demo/src/modules/services/todoService.ts:11`; `libs/TickGenerator/GInterval.ts:20,26,29,37` |
| `.of(values: T[])` | `observable.of(values)` | `.of(values: T[])` | Passes each array element to `next()` on the existing observable, in array order; returns `void`. | true | true | README:1098; marking `used`; 1 hit, app only; representative `app/observable_tests/src/index.ts:109` |
| `.getValue()` | `observable.getValue()` | `.getValue()` | Returns the value: last accepted value, initial value before any accepted emission, or `undefined` after `destroy()` (README:1100 correct; `destroy()` nulls the stored value). Stored value is preserved/updated only with no subscribers, while `disable()`d, or when an inbound filter drops the value; `next()` updates it before the enabled/subscribers/inbound-filter checks. | true | true | README:1100; marking `used`; 19 hits; representative `app/home_organizer/src/modules/services/taskService.ts:12,16`; `libs/elements/rootElements/appRoute.ts:141,154,211`; §6.1 applied — README:1109 conditions inaccurate, not the rule |
| `.pipe()` | `observable.pipe()` | `.pipe()` | Returns a pipe condition object with which you can customize the subscriber's behavior. | true | true | README:1107; marking `used`; 28 hits; representative `app/zoostore_test_project/src/modules/services/subscriptionManager.ts:22,35,48`; `libs/elements/rootElements/RootHtmlElement.ts:276` |
| `.unsubscribeAll()` | `observable.unsubscribeAll()` | `.unsubscribeAll()` | Unsubscribe all listeners from the current observable; returns `void`. | true | true | README:1096; marking `used-outside-apps`; 8 hits, all libs (not 12); representative `libs/elements/rootElements/RootHtmlElement.ts:215-222` |
| `.destroy()` | `observable.destroy()` | `.destroy()` | Unsubscribe all listeners from the current observable and destroy it; returns `void`. | true | true | README:1105; marking `used-outside-apps`; 11 hits on `Observable`, all libs (not 22; +2 Collector, +9 non-evg excluded); representative `libs/elements/rootElements/RootHtmlElement.ts:298-305`; `libs/elements/routing/BrowserPath.ts:45` |
| `.isDestroyed` | `observable.isDestroyed` | `.isDestroyed` | Read-only field showing kill state of the observer; returns `boolean`. | true | true | README:1106; marking `used-outside-apps`; 1 hit on `Observable` (other 8 are local flags); representative `libs/TickGenerator/AbstractGenerator.ts:10` |
| `.unSubscribe(subscriber)` | `observable.unSubscribe(subscriber)` | `.unSubscribe(subscriber)` | Unsubscribe listener from observable; returns `void`. | true | true | README:1095; marking `unused`; 0 hits (bare word also 0); preserve capital `S` — only README:1095, never normalise; no representative path:line cited in spec §4.1/§4.2 — do not invent |
| `.in(obj)` | `observable.in(obj)` | `.in(obj)` | Passes each own enumerable string-keyed property to `next()` as a `[key, value]` tuple; returns `void`. | true | true | README:1099; marking `unused`; 0 hits; `in` operator syntax is not a call; no representative path:line cited in spec §4.1/§4.2 — do not invent |
| `.size()` | `observable.size()` | `.size()` | Current number of subscribers; returns `number`. | true | true | README:1101; marking `unused`; 0 hits on `Observable`; the 1 hit is `Collector.size()` (`app/zoostore_test_project/src/modules/services/subscriptionManager.ts:60`), not counted; no representative path:line cited in spec §4.1/§4.2 — do not invent |
| `.disable()` | `observable.disable()` | `.disable()` | Disable emission; returns `void`. | true | true | README:1102; marking `unused`; 0 hits; no example; no representative path:line cited in spec §4.1/§4.2 — do not invent |
| `.enable()` | `observable.enable()` | `.enable()` | Enable emission; returns `void`. | true | true | README:1103; marking `unused`; 0 hits; no example (README:518 is a `tap` debug-flag pattern, not `enable()`); no representative path:line cited in spec §4.1/§4.2 — do not invent |
| `.isEnable` | `observable.isEnable` | `.isEnable` | Read-only field showing state of the observer; returns `boolean`. | true | true | README:1104; marking `unused`; 0 hits; no example; no representative path:line cited in spec §4.1/§4.2 — do not invent |

## Pipe operators

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `.and(*condition)` | `observable.pipe().and(condition)` | `.and(*condition)` | Send a value to the listener only if condition returns "true"; no automatic unsubscription. Returns `pipe object`. | true | true | README:1117; marking `used`; 24 pipe-context hits; representative `app/home_organizer/src/modules/elements/header/menu/menu.ts:49`, `app/test_chanel/src/modules/elements/child2/child2.ts:15`, `libs/elements/rootElements/appRoute.ts:135,146` |
| `.allOf(*conditions)` | `observable.pipe().allOf(condition1, condition2)` | `.allOf(*conditions)` | Add a group of conditions for filtering data in the pipeline chain. Returns `pipe object`. | true | true | README:1118; marking `used`; 2 hits, app only; representative `app/observable_tests/src/index.ts:89,92` |
| `.choice()` | `observable.pipe().choice()` | `.choice()` | Transition the pipe into switch-case mode; only the first condition that returns a positive result is triggered, and all others are ignored. Returns `SwitchCase object`. | true | true | README:1119; marking `used`; 1 hit, app only; representative `app/observable_tests/src/index.ts:103`; thin semantics, no dedicated example (§8.9) |
| `.or(*condition)` | `observable.pipe().or(condition)` | `.or(*condition)` | Add a condition to the chain of cases; the entire chain operates on the principle of "OR". Returns `PipeCase object`. | true | true | README:1120; marking `used`; 2 hits, app only; representative `app/observable_tests/src/index.ts:104,105`; thin semantics (§8.9) |
| `.unsubscribeBy(*condition)` | `observable.pipe().unsubscribeBy(condition)` | `.unsubscribeBy(*condition)` | Send a value to the subscriber as long as the condition is negative; on the first positive result, the subscriber will unsubscribe. Returns `pipe object`. | true | true | README:1116; marking `used`; 2 hits; representative `app/test_observable/src/modules/elements/listener1/listener1.ts:18`, `libs/elements/rootElements/rootUtils.ts:107` |
| `.subscribe(listener)` | `observable.pipe().subscribe(listener)` | `.subscribe(listener)` | Terminal: subscribe listener to observable. Returns `subscriber`. | true | true | README:1133; marking `used`; 37 hits — subset of the 94 total, not additional; overloads: listener / Observable / array form (README:163–168, 250, 896; mixed `[observable, listener...]` array user-confirmed); representative `libs/elements/rootElements/rootUtils.ts:103,109` |
| `.once()` | `observable.pipe().once()` | `.once()` | Observable will send a value to the subscriber only once, and the subscriber will unsubscribe. Returns `pipe object`. | true | true | README:1115; marking `used-outside-apps`; 3 hits, libs only; representative `libs/elements/rootElements/appRoute.ts:147`, `libs/elements/rootElements/rootUtils.ts:102,108`; `once() ≡ take(1)` (README:557) |
| `.anyOf(*conditions)` | `observable.pipe().anyOf(condition1, condition2)` | `.anyOf(*conditions)` | Add a group of conditions for filtering cases data in the pipeline chain. Returns `PipeCase object`. | true | true | README:1121; marking `unused`; 0 hits; no example anywhere (§8.9); no representative — do not invent |
| `.throttle(ms: number)` | `observable.pipe().throttle(ms)` | `.throttle(ms: number)` | Throttles emissions using leading-edge strategy. First value passes immediately, subsequent values within `ms` interval are dropped. Returns `pipe object`. | true | true | README:1122; marking `unused`; 0 hits; no representative — do not invent |
| `.debounce(ms: number)` | `observable.pipe().debounce(ms)` | `.debounce(ms: number)` | Debounces emissions using trailing-edge strategy. Each new value resets the timer. Emits after `ms` milliseconds of silence. Returns `pipe object`. | true | true | README:1123; marking `unused`; 0 hits; 1 comment-only hit excluded; no representative — do not invent |
| `.distinctUntilChanged(comparator?)` | `observable.pipe().distinctUntilChanged(comparator)` | `.distinctUntilChanged(comparator?)` | Suppresses consecutive duplicate values. Optional `comparator(prev, curr) => boolean` for custom equality. Defaults to `===`. Returns `pipe object`. | true | true | README:1124; marking `unused`; 0 hits; no representative — do not invent |
| `.tap(fn: ICallback<T>)` | `observable.pipe().tap(fn)` | `.tap(fn: ICallback<T>)` | Executes a side-effect function without modifying the value. The value passes through unchanged. Returns `pipe object`. | true | true | README:1125; marking `unused`; 0 hits; no representative — do not invent |
| `.take(n: number)` | `observable.pipe().take(n)` | `.take(n: number)` | Passes the first N values, then auto-unsubscribes. Generalization of `once()`. Returns `pipe object`. | true | true | README:1126; marking `unused`; 0 hits; no representative — do not invent |
| `.skip(n: number)` | `observable.pipe().skip(n)` | `.skip(n: number)` | Ignores the first N values, then passes all subsequent values through. Mirror of `take()`. Returns `pipe object`. | true | true | README:1127; marking `unused`; 0 hits; no representative — do not invent |
| `.map<K>(transform: ICallback<T>)` | `observable.pipe().map(transform)` | `.map<K>(transform: ICallback<T>)` | Transforming payload data in the pipe chain by applying user callback function. `transform` should be a function that takes the current data and returns transformed data of possibly another type. Returns `Observable instance with new data type`. | true | true | README:1128; marking `unused`; 0 pipe-context hits; 15 hits are `Array.prototype.map` false positives; flag §8.6 return-vs-chaining ambiguity — Usage chains `.and()`/`.once()` after `.map()` (README:955–958); no representative — do not invent |
| `.scan<K>(fn, seed)` | `observable.pipe().scan(fn, seed)` | `.scan<K>(fn, seed)` | Accumulator — each value passes through reducer `fn(acc, val) => newAcc`, emits accumulated result. Like `Array.reduce()` for streams. Returns `pipe object with new type K`. | true | true | README:1129; marking `unused`; 0 hits; no representative — do not invent |
| `.toJson()` | `observable.pipe().toJson()` | `.toJson()` | Converts the observers data into a JSON string. Returns `pipe object`. | true | true | README:1130; marking `unused`; 0 hits; flag §8.7 vs Usage `ISetup<string>` (README:653); no representative — do not invent |
| `.fromJson<K>()` | `observable.pipe().fromJson()` | `.fromJson<K>()` | Converts a JSON string into an object of type K. Returns `pipe object`. | true | true | README:1131; marking `unused`; 0 hits; flag §8.7 vs Usage `ISetup<K>` (README:678); no representative — do not invent |
| `.group()` | `observable.pipe().group()` | `.group()` | Creates a group subscription for multi-listener optimization. Pipe chain executes once, result is shared with all listeners added via `.add()`. Type finalizer — no further operators can be chained. Returns `IGroupSubscription`. | true | true | README:1132; marking `unused`; 0 hits; `group().add()` also 0; finalizer, no further chaining; no representative — do not invent |

_*condition_ - this is a function that should return a value that will affect the behavior of the subscriber (README:1135)




## Inbound filters

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `.addFilter()` | `observable.addFilter()` | `.addFilter()` | Transitions the Observable into the mode of adding inbound filters. Returns `InboundFilter object`. | true | true | README:1141; marking `used`; 2 hits, app only; representative `app/observable_tests/src/index.ts:79,83` |
| `.and(*condition)` | `observable.addFilter().and(condition)` | `.and(*condition)` | Part of the filter chain that operates on the principle of "AND". If the condition returns `true`, the filter passes the data along the chain. Returns `InboundFilter object`. | true | true | README:1142; marking `used`; 2 inbound-context hits, app only; representative `app/observable_tests/src/index.ts:81,85` |
| `.allOf(*conditions)` | `observable.addFilter().allOf(condition1, condition2)` | `.allOf(*conditions)` | This method allows you to add a group of conditions for filtering data in the chain. Returns `InboundFilter object`. | true | true | README:1143; marking `used`; 2 inbound-context hits, app only; representative `app/observable_tests/src/index.ts:80,84` |
| `.choice()` | `observable.addFilter().choice()` | `.choice()` | Transitions the filter into switch-case mode. In this mode, only the first condition that returns a positive result is triggered, and all others are ignored. Returns `InboundFilter object`. | true | true | README:1144; marking `unused`; 0 inbound-context hits; intro claim only README:91, no example (§8.9); no representative — do not invent |
| `.or(*condition)` | `observable.addFilter().or(condition)` | `.or(*condition)` | Adds a condition to the chain of cases that operate on the principle of "OR". This is different from other filter methods which, when chained, operate on the principle of "AND". Returns `InboundFilter object`. | true | true | README:1145; marking `unused`; 0 inbound-context hits; intro claim only README:91 (§8.9); no representative — do not invent |
| `.anyOf(*conditions)` | `observable.addFilter().anyOf(condition1, condition2)` | `.anyOf(*conditions)` | This method allows you to add a group of conditions for filtering cases data in the chain. Returns `InboundFilter object`. | true | true | README:1146; marking `unused`; 0 hits; no example anywhere (§8.9); no representative — do not invent |

_*condition_ - this is a function that should return a value that will affect the behavior of the subscriber (README:1148)

## Subscribers / Ordered

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `.unsubscribe()` | `subscriber.unsubscribe()` | `.unsubscribe()` | Unsubscribe listener from observable; returns `void`. | true | true | README:1154; marking `used`; 2 hits: `app/tick_generator/src/modules/elements/main/main.ts:133`, `libs/TickGenerator/GMeter.ts:293` |
| `.pause()` | `subscriber.pause()` | `.pause()` | Skip new values while the subscription is paused; returns `void`. | true | true | README:1155; marking `unused`; 0 hits; no example (only prose mention: README:1109 "a paused subscription") (§8.10); no representative — do not invent |
| `.resume()` | `subscriber.resume()` | `.resume()` | Resume delivery of new values; returns `void`. | true | true | README:1156; marking `unused`; 0 hits; no example anywhere (§8.10); no representative — do not invent |
| `.order` | `subscriber.order` | `.order` | Determines the order in which the subscriber is called: the subscriber with the lowest ordinal number is called first, the subscriber with the highest ordinal number is called last. Field of type `number`. | true | true | README:1168; default `0` (README:723); marking `unused`; 0 hits (17 bare `order` hits are domain objects, not subscriber `.order`); no representative — do not invent |
| `.ascendingSort()` | `subscriber.ascendingSort()` | `.ascendingSort()` | Set order by ascending sort; returns `boolean`. | true | true | README:1172; marking `unused`; 0 hits; flag §8.5 sort ownership — §Methods places it on the Ordered observable subscriber, but the only Usage mention writes it on the observable (`observable$.ascendingSort()`, README:743); no representative — do not invent |
| `.descendingSort()` | `subscriber.descendingSort()` | `.descendingSort()` | Set order by descending sort; returns `boolean`. | true | true | README:1173; marking `unused`; 0 hits; flag §8.5 sort ownership — §Methods places it on the Ordered observable subscriber, but the only Usage mention writes it on the observable (`observable$.descendingSort()`, README:743); no representative — do not invent |

Ordered observable (README:1158–1160): "Has the same methods as Observable." Whether this includes `pipe()` / `addFilter()` is not enumerated (§8.8).

## Group subscriptions

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `.add(listener[, errorHandler])` | `group.add(listener, errorHandler)` | `.add(listener[, errorHandler])` | Add a listener to the group subscription returned by `pipe().group()`; multiple listeners are registered via separate `.add()` calls and share the single pipe-chain execution. An optional second argument is a per-listener error handler; a throwing listener does not block other listeners. | true | true | Usage-only: no §Methods entry — only mentioned inside the `group()` row (README:1132, "added via `.add()`"); Usage 1027–1086 (variadic registration 1054–1056; per-listener error handler 1072–1078; throwing listener 1 does not block listener 2, 1084–1085); marking `unused`; 0 hits (13 `.add(` hits are non-group receivers); outside the 49 §Methods rows; no representative — do not invent |

Non-README extras (§8.2; spec §4.1) — flagged, not entries, out of the 49 rows: no `utils` API (absent from the README); `Collector.size()` and `quickDeleteFromArray()` are not README §Methods entries.

## Details

### Core — Observable

Constructor creating an observable, optionally with an initial value. No §Methods row (README:199). Forms shown in Usage: `new Observable('Some typed data (not only string)')` (201, 282, 319), no-arg `new Observable<Worker>()` (238), typed object `new Observable<ISomeData>({message: "some message", isNeedUnsubscribe: false})` (355), and `null` initial value `new Observable<IPoint>(null)` (666) / `new Observable<[string, User]>(null)` (998, 1013). `getValue()` before any emission returns the initial value (212–213, 329–330, 367):

```ts
const observable$ = new Observable('Some typed data (not only string)');
console.log(observable$.getValue());
// Print to console - Some typed data (not only string)
```

### Core — OrderedObservable

Ordered variant of `Observable` (README:707). No §Methods row. Usage example passes an initial value: `new OrderedObservable('Some typed data (not only string)')` (709). The README states it has the same methods as `Observable` (1158–1160) without enumerating them.

### Core — Collector

Constructor creating a `Collector` for collecting subscribers (README:753–754). No §Methods row. Example (756):

```ts
import {Collector} from "evg_observable";

const collector = new Collector();
```

Convention (usage evidence, not a README claim): prefer `this.root.collect(...)` over direct `Collector` calls — 55 indirect vs 8 direct, `libs/elements/rootElements/RootHtmlElement.ts:291-292`.

### Collector — .collect(...subscribers)

Collects subscribers; returns `void` (README:1179). Example (764–770):

```ts
collector.collect(
    observable$.subscribe(listener1),
    observable$.subscribe(listener2),
    observable$.subscribe(listener3),
    observable$.subscribe(listener4),
    observable$.subscribe(listener5)
);
```

### Collector — .unsubscribe(subscriber)

Unsubscribe a subscriber from its observable; returns `void` (README:1180). No example. §Methods only; prose mention only at README:790: `collector.unsubscribe(subscriber)`.

### Collector — .unsubscribeAll()

Unsubscribe all subscribers from their observables; returns `void` (README:1181). No example. §Methods only; prose mention only at README:789: use `collector.unsubscribeAll()` instead of destroying the collector when it is needed further.

### Collector — .destroy()

Unsubscribe all subscribers and destroy collector; returns `void` (README:1182). Example (784–788):

```ts
collector.destroy();
observable$.next('SOME DATA');
// NOTHING Print to console
// All subscribers automatically unsubscribes
```

Distinct from `Observable — .destroy()`.


### Observable — .subscribe(listener)

Returns subscriber (README:1094). Examples: `const subscriber1 = observable$.subscribe(listener1, errorHandler1);` (207; Usage-only 2-arg form) and `const subscriber2 = observable$.subscribe(listener2);` (210). Array form is Usage-only: `workers$.pipe().and(worker => worker.age >= 18 && worker.age < 60).subscribe([men$, women$]);` (248–250, 893–896); its return value is unstated.

### Observable — .next(value)

Returns `void` (README:1097). Example: `observable$.next('Next typed data');` (215) emits to listeners.

### Observable — .of(values: T[])

Returns `void` (README:1098). Passes each array element to `next()` on the existing observable, in array order. Example: `workers$.of([{name: "Alex", age: 35, gender: "man"}, {name: "Alice", age: 30, gender: "woman"}, {name: "Emily", age: 17, gender: "woman"}]);` (252–256).

### Observable — .getValue()

Returns the last accepted value, the initial value before any accepted emission, or `undefined` after `destroy()`. Stored value is preserved/updated only with no subscribers, while `disable()`d, or when an inbound filter drops the value; `next()` updates it before the enabled/subscribers/inbound-filter checks (README:1100, §6.1 — README:1109 conditions are not the rule). Example: `console.log(observable$.getValue()); // Some typed data (not only string)` (212–213).

### Observable — .pipe()

Returns a pipe condition object (README:1107). Example: `const subscriber1 = observable$.pipe().once().subscribe(listener1);` (323–327).

### Observable — .unsubscribeAll()

Returns `void` (README:1096). Prose only (226, 304): use when the observable needs further use but subscribers are not needed. Distinct from `Collector — .unsubscribeAll()`.

### Observable — .destroy()

Returns `void` (README:1105). Example: `observable$.destroy(); // all subscribers have automatically unsubscribed` (224). Distinct from `Collector — .destroy()`.

### Observable — .isDestroyed
Read-only field showing kill state of the observer; returns `boolean` (README:1106). No example. §Methods only.

### Observable — .unSubscribe(subscriber)
Returns `void` (README:1095). Capital `S` — preserve it, never normalise. No example. §Methods only.

### Observable — .in(obj)

Returns `void` (README:1099). Emits a `[key, value]` tuple for each own enumerable string-keyed property, passing each tuple to `next()` on the existing observable; inherited properties and symbol keys are skipped (982–984). Example: `observable$.in<string, User>(users);` (1002) on `new Observable<[string, User]>(null)` (998) emits `[key, value]` tuples one by one, delivered as `entry[0]` / `entry[1]` (999–1007). The generic form is also used at 1020 in the pipe example. Pipe operators can be applied to the emitted tuples (1010–1018): `.pipe().and(([key, user]) => user.age > 28).subscribe(([key, user]) => console.log('Name:', user.name))` keeps only Alice and Charlie (1022–1024).

### Observable — .size()
Current number of subscribers; returns `number` (README:1101). No example. §Methods only.

### Observable — .disable()
Disable emission; returns `void` (README:1102). No example. §Methods only.

### Observable — .enable()
Enable emission; returns `void` (README:1103). No example. §Methods only (README:518 is a `tap` debug-flag pattern, not `enable()`).

### Observable — .isEnable
Read-only field showing state of the observer; returns `boolean` (README:1104). No example. §Methods only.

### Pipe — .once()
Returns `pipe object` (README:1115). Sends a value only once, then the subscriber unsubscribes (312–340): `observable$.pipe().once().subscribe(listener1)` receives `Next1` with a plain subscriber, but only the plain subscriber receives `Next2`. `once() ≡ take(1)` (README:557).

### Pipe — .unsubscribeBy(*condition)
Returns `pipe object` (README:1116). Sends values while the condition is negative; on the first positive result the subscriber unsubscribes (342–380): `.unsubscribeBy((data: ISomeData) => data.isNeedUnsubscribe)` drops `listener1` on `isNeedUnsubscribe: true`, while a plain subscriber still receives it.

### Pipe — .and(*condition)
Returns `pipe object` (README:1117). Sends a value only if the condition returns `"true"`; no automatic unsubscription (382–384). No dedicated code example — prose only.

### Pipe — .allOf(*conditions)
Returns `pipe object` (README:1118). Adds a group of conditions for filtering data in the pipeline chain. Advanced example only (886–890): `men$.pipe().allOf(personValidationFilters).subscribe(manReadyToWork)` (and the same for `women$`).

### Pipe — .choice()
Returns `SwitchCase object` (README:1119). Transitions the pipe into switch-case mode; only the first condition returning a positive result is triggered, others are ignored. Advanced example only (900–903): `.choice().or(blackFilter).or(blondFilter).subscribe(blondAndBlack)`; thin semantics (§8.9).

### Pipe — .or(*condition)
Returns `PipeCase object` (README:1120). Adds a condition to the chain of cases, which operates on the principle of `"OR"`. Advanced example only (901–902): `.choice().or(blackFilter).or(blondFilter).subscribe(blondAndBlack)`; thin semantics (§8.9).

### Pipe — .anyOf(*conditions)
Returns `PipeCase object` (README:1121). Adds a group of conditions for filtering cases data in the pipeline chain. No example anywhere (§8.9) — §Methods only.

### Pipe — .throttle(ms: number)
Returns `pipe object` (README:1122). Leading-edge strategy (README:388): the first value passes immediately, subsequent values within the interval are dropped (386–417): `.throttle(300)` passes `"first"`, drops `"second"`/`"third"`, then passes `"fourth"` after 300ms.

### Pipe — .debounce(ms: number)
Returns `pipe object` (README:1123). Trailing-edge strategy (README:421): each new value resets the timer and the value is emitted after `ms` of silence (419–449): `.debounce(300)` emits only `"hello"` after `"h"`/`"he"`/`"hello"`.

### Pipe — .distinctUntilChanged(comparator?)
Returns `pipe object` (README:1124). Suppresses consecutive duplicate values; the first value always passes (451–487): `.distinctUntilChanged()` yields `[1, 2, 1]` from `1, 1, 2, 2, 1`. Optional `comparator(prev, curr)` for custom equality (e.g. by `id`), defaults to `===`.

### Pipe — .tap(fn: ICallback<T>)
Returns `pipe object` (README:1125). Executes a side-effect without modifying the value; the value passes through unchanged (489–491). Example (498–513): `.tap(value => console.log('before filter:', value)).and(value => value > 0).tap(value => console.log('after filter:', value))` logs both taps and `Result: 5` for `next(5)`, but only the first tap for `next(-1)`.

Usage-only patterns (not §Methods behaviour): debug-flag pattern (516–537) — a global `const DEBUG = true` gates every tap with `DEBUG && console.log('[filter-in]:', value)` / `[filter-out]` / `[mapped]` (527–531), so `next(5)` logs `5 → 5 → 10` when enabled and nothing when `DEBUG` is `false` (534–536); named-tap pattern (539–553) — a `tap_log(name)` factory returning `(value) => DEBUG && console.log(`[${name}]:`, value)` (542–543), used as `.tap(tap_log('raw'))`, `.tap(tap_log('filtered'))`, `.tap(tap_log('unique'))` around `.and()` / `.distinctUntilChanged()` (545–552). Neither pattern adds a §Methods entry.

### Pipe — .take(n: number)
Returns `pipe object` (README:1126). Passes the first N values, then auto-unsubscribes; generalization of `once()` — `once() ≡ take(1)` (557). Example (565–573): `.take(3)` receives `"a"`, `"b"`, `"c"` and drops `"d"`. Combined with filters (578–583): `.and(str => str.length > 2).take(2)` takes the first 2 values that pass.

### Pipe — .skip(n: number)
Returns `pipe object` (README:1127). Ignores the first N values, then passes all subsequent values through; mirror of `take(n)` (588). Example (596–604): `.skip(2)` skips `"a"`/`"b"`, then receives `"c"`, `"d"`. Window slicing (607–615): `.skip(2).take(3)` skips the first 2, then takes the next 3 and unsubscribes.

### Pipe — .map<K>(transform: ICallback<T>)
Returns `Observable instance with new data type` (README:1128) per §Methods. No dedicated section; prose (941–942) and advanced example (952–974): `.and(str => str.includes("2")).map<number>(str => str.length).and(num => num > 4).map<number>(num => num * 2).once().subscribe(targetListener)`. Note (§8.6, unresolved): §Methods return “Observable instance” (1128) vs chaining `.and()`/`.once()` after `.map()` (955–958).

### Pipe — .scan<K>(fn, seed)
Returns `pipe object with new type K` (README:1129). Accumulator: each value passes through reducer `fn(acc, val)`, accumulated result is emitted — like `Array.reduce()` for streams (617–619). Example (627–634): `.scan<number>((acc, val) => acc + val, 0)` yields `[1, 3, 6]` for `1, 2, 3`. Type-changing (639–647): `.scan<number>((acc, str) => acc + str.length, 0).and(total => total > 5)`.

### Pipe — .toJson()
Returns `pipe object` (README:1130) per §Methods. Turns input data into a JSON string before sending to subscribers (651–653). Example (658–671): `IPoint {x: 10, y: 20}` via `.toJson().subscribe(listener)` delivers `{"x":10,"y":20}`. Note (§8.7, unresolved): Usage return `ISetup<string>` (653) vs §Methods “pipe object” (1130).

### Pipe — .fromJson<K>()
Returns `pipe object` (README:1131) per §Methods. Converts a JSON string back into a JavaScript object of type K (676–678). Example (683–698): `JSON.stringify({x: 10, y: 20})` via `.fromJson<IPoint>().subscribe(listener)` delivers `data.x: 10`, `data.y: 20`. Note (§8.7, unresolved): Usage return `ISetup<K>` (678) vs §Methods “pipe object” (1131).

### Pipe — .group()
Returns `IGroupSubscription` (README:1132). Type finalizer — no further operators can be chained. Pipe chain executes once and the result is shared with all listeners added via `.add()` (1029–1031, 1132). Example (1047–1064): `.and(x => x > 0).map<number>(expensiveTransform).group()` with 3 listeners — `next(5)` gives `25` to all and `transformCount = 1`. Per-listener error handling (1067–1085): `next(5)` reaches both listeners; `next(-1)` makes listener 1 throw while listener 2 still receives.

### Pipe — .subscribe(listener)
Returns `subscriber` (README:1133). Terminal — terminates every pipe chain. Same overloads as `Observable — .subscribe(listener)`: listener (optionally with an error handler), another Observable, or an array form such as `.subscribe([men$, women$])` (248–250, 893–896; multi-observable subscription, 163–168); the array form's return value is unstated. Distinct from `Observable — .subscribe(listener)`.

### Inbound filter — .addFilter()

Returns `InboundFilter object` (README:1141). Transitions the Observable into the mode of adding inbound filters. Examples: `men$.addFilter().and(worker => worker.gender === "man");` and `women$.addFilter().and(worker => worker.gender === "woman");` (242–243); Advanced (876–882): `men$.addFilter().allOf(personValidationFilters).and(menFilter);` and `women$.addFilter().allOf(personValidationFilters).and(womenFilter);`. Distinct from `Observable — .pipe()`, which returns a pipe condition object.

### Inbound filter — .and(*condition)

Returns `InboundFilter object` (README:1142). Part of the filter chain that operates on the principle of "AND". If the condition returns `true`, the filter passes the data along the chain. Examples: `men$.addFilter().and(worker => worker.gender === "man");` and `women$.addFilter().and(worker => worker.gender === "woman");` (242–243), and in the Advanced example after `.allOf(personValidationFilters)`: `.and(menFilter)` (878) and `.and(womenFilter)` (882). Distinct from `Pipe — .and(*condition)`, which returns a `pipe object`.

### Inbound filter — .allOf(*conditions)

Returns `InboundFilter object` (README:1143). This method allows you to add a group of conditions for filtering data in the chain. Advanced example only (876–882): `men$.addFilter().allOf(personValidationFilters).and(menFilter);` and `women$.addFilter().allOf(personValidationFilters).and(womenFilter);`. Distinct from `Pipe — .allOf(*conditions)`, which returns a `pipe object`.

### Inbound filter — .choice()

Returns `InboundFilter object` (README:1144). Transitions the filter into switch-case mode. In this mode, only the first condition that returns a positive result is triggered, and all others are ignored. No example; §Methods only. Intro claim only at README:91: `addFilter().choice().or()`. Thin semantics (§8.9). Distinct from `Pipe — .choice()`, which returns a `SwitchCase object`.

### Inbound filter — .or(*condition)

Returns `InboundFilter object` (README:1145). Adds a condition to the chain of cases that operate on the principle of "OR". This is different from other filter methods which, when chained, operate on the principle of "AND". No example; §Methods only. Intro claim only at README:91: `addFilter().choice().or()`. Thin semantics (§8.9). Distinct from `Pipe — .or(*condition)`, which returns a `PipeCase object`.

### Inbound filter — .anyOf(*conditions)

Returns `InboundFilter object` (README:1146). This method allows you to add a group of conditions for filtering cases data in the chain. No example anywhere (§8.9) — §Methods only. Thin semantics (§8.9): no example to disambiguate from `allOf` or `or`. Distinct from `Pipe — .anyOf(*conditions)`, which returns a `PipeCase object`.

### Subscriber — .unsubscribe()

Returns `void` (README:1154). Unsubscribe listener from observable. Examples under `// if subscribers are not needed` (220–221, 298–299): `subscriber1.unsubscribe();` and `subscriber2.unsubscribe();` after `next()`. Distinct from `Observable — .unSubscribe(subscriber)` (README:1095, capital `S`) and `Observable — .unsubscribeAll()` (README:1096).

### Subscriber — .pause()

Returns `void` (README:1155). Skip new values while the subscription is paused. No example; §Methods only. Only prose mention: README:1109 — `a paused subscription can skip delivery`. Flagged as a no-example method (§8.10).

### Subscriber — .resume()

Returns `void` (README:1156). Resume delivery of new values. No example anywhere; §Methods only (§8.10).

### Ordered — .order

Field of type `number` (README:1168). Determines the order in which the subscriber is called: the subscriber with the lowest ordinal number is called first, the subscriber with the highest ordinal number is called last. Default `0` for all subscribers (README:723), giving emission order listener1–listener5 (724–728). Example (731–735): `subscriber1.order = 50;` through `subscriber5.order = 10;`, then `next('SOME DATA')` yields listener5, listener4, listener3, listener2, listener1 (736–741). Ordered observable (README:1158–1160) is stated to have the same methods as `Observable`, without enumerating them — whether this includes `pipe()` / `addFilter()` is not stated (§8.8).

### Ordered — .ascendingSort()

Returns `boolean` (README:1172). Set order by ascending sort. Flag §8.5 (sort ownership, unresolved): §Methods places it on the Ordered observable subscriber (README:1162–1173), but the only Usage mention writes it on the observable — `observable$.ascendingSort()` at README:743, comment only (`// Also we can use observable$.descendingSort() or observable$.ascendingSort()`). Receiver and effect are not resolved; no dedicated example.

### Ordered — .descendingSort()

Returns `boolean` (README:1173). Set order by descending sort. Flag §8.5 (sort ownership, unresolved): §Methods places it on the Ordered observable subscriber (README:1162–1173), but the only Usage mention writes it on the observable — `observable$.descendingSort()` at README:743, comment only (`// Also we can use observable$.descendingSort() or observable$.ascendingSort()`). Receiver and effect are not resolved; no dedicated example.

### Group subscriptions — .add(listener[, errorHandler])

No §Methods entry — only mentioned inside the `group()` row (README:1132, `added via .add()`); outside the 49 §Methods rows. Adds a listener to the group subscription returned by `pipe().group()`; the return value is not stated in the README. Usage (1027–1086): multiple listeners are registered via separate `.add()` calls and share the single pipe-chain execution — `group.add(...)` for Listener 1, Listener 2 and Listener 3 (1054–1056), so `next(5)` gives `25` to all three with `transformCount = 1` (1058–1064). An optional second argument is a per-listener error handler (1072–1078): listener 1 throws on `x < 0` and its handler receives `(data, err)`. `next(5)` reaches both listeners; `next(-1)` makes listener 1 throw while listener 2 still receives (1084–1085).


### Browser-global usage

Browser usage without an import: after loading the unpkg script `<script src="https://unpkg.com/evg_observable/repo/evg_observable.js"></script>` (Installation, 191; example page, 278), `Observable` is used as a browser global — `const observable$ = new Observable('Some typed data (not only string)');` (282) with no `import {Observable} from "evg_observable"`. The example (270–308) then uses `.subscribe()`, `.getValue()`, `.next()`, `subscriber.unsubscribe()`, `observable$.destroy()`, and prose for `observable$.unsubscribeAll()` (304). No import/`exports` table exists in the README (§8.8); the only import form shown elsewhere is the Node/TS form `import {Observable} from "evg_observable"` (e.g. 494, 800, 989).

### Advanced routing

Advanced Usage example (793–933) combining inbound filters, pipes, fan-out, and switch-case on three observables — `personal$`, `men$`, `women$` (840–842). Claims/examples only; this is the sole code evidence for `allOf`, `choice`, and `or` (pipe and inbound) (§8.9):

- Reusable named filters (845–858): `youngAgeFilter`, `oldAgeFilter`, `menFilter`, `womenFilter`, `blondFilter`, `blackFilter`, and the shared `personValidationFilters` array.
- Inbound: `men$.addFilter().allOf(personValidationFilters).and(menFilter)` and `women$.addFilter().allOf(personValidationFilters).and(womenFilter)` (876–882).
- Pipe: `men$.pipe().allOf(personValidationFilters).subscribe(manReadyToWork)` and the same for `women$` (885–890).
- Age fan-out: `personal$.pipe().and(youngAgeFilter).and(oldAgeFilter).subscribe([men$, women$])` (893–896).
- Hair branch: `personal$.pipe().choice().or(blackFilter).or(blondFilter).subscribe(blondAndBlack)` (899–903).
- Source stream: `personal$.of([...])` with ten `Person` records (906–917); the commented expected output (919–932) shows the ready-to-work and black/blond callbacks firing per person.

### Intro-only claims

Claims only — no code example backs them in the README; do not treat them as examples:

- Dual filtering (89): inbound (`addFilter`) + outbound (`pipe`) filters.
- OR-logic in pipes (90): `choice().or()` for branching logic.
- OR-logic in inbound filters (91): `addFilter().choice().or()`.
- Observable-to-Observable subscription (92): direct subscription without adapters; the multi-observable form is claimed at 164–168 as well.
- Hot-observable / dual-filter claims (89–97, 160–177): hot-observable architecture in the comparison/prose (117, 140–146) and the feature list — multi-observable subscription (164–165), multi-subscriber capability (167–168), extended pipe chain (170–171), inbound and outbound filters (173–174), flexible switch-case in pipes (176–177). Other intro claims in 89–97 (batch emission via `.of()`/`.in()`, `.group()`, `Collector`, `OrderedObservable`) are likewise intro claims, not examples.

