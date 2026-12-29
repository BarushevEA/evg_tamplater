# evg_observable

Overview of `evg_observable` usage.

## Browser-global usage

In a browser, `Observable` can be used without an import after loading
the library from unpkg:

```html
<script src="https://unpkg.com/evg_observable/repo/evg_observable.js"></script>
```

`Observable` is then available as a browser global:

```js
const observable$ = new Observable('Some typed data (not only string)');
```

No `import {Observable} from "evg_observable"` is needed in this form.
The browser example then uses `.subscribe()`, `.getValue()`, `.next()`,
`subscriber.unsubscribe()`, and `observable$.destroy()`, with
`observable$.unsubscribeAll()` covered in prose.

There is no import or `exports` table for this usage. Elsewhere, the
only import form shown is the Node/TypeScript form:

```ts
import {Observable} from "evg_observable";
```

## Advanced routing

The advanced example combines inbound filters, pipes, fan-out, and
switch-case on three observables: `personal$`, `men$`, and `women$`.
This is claims/examples only, and it is the sole code evidence for
`allOf`, `choice`, and `or` in both pipes and inbound filters.

- Reusable named filters: `youngAgeFilter`, `oldAgeFilter`, `menFilter`,
  `womenFilter`, `blondFilter`, `blackFilter`, and the shared
  `personValidationFilters` array.
- Inbound: `men$.addFilter().allOf(personValidationFilters).and(menFilter)`
  and `women$.addFilter().allOf(personValidationFilters).and(womenFilter)`.
- Pipe: `men$.pipe().allOf(personValidationFilters).subscribe(manReadyToWork)`
  and the same for `women$`.
- Age fan-out:
  `personal$.pipe().and(youngAgeFilter).and(oldAgeFilter).subscribe([men$, women$])`.
- Hair branch:
  `personal$.pipe().choice().or(blackFilter).or(blondFilter).subscribe(blondAndBlack)`.
- Source stream: `personal$.of([...])` with ten `Person` records; the
  commented expected output shows the ready-to-work and black/blond
  callbacks firing per person.

## Intro-only claims

Claims only — no code example backs them; do not treat them as examples:

- Dual filtering: inbound (`addFilter`) + outbound (`pipe`) filters.
- OR-logic in pipes: `choice().or()` for branching logic.
- OR-logic in inbound filters: `addFilter().choice().or()`.
- Observable-to-Observable subscription: direct subscription without
  adapters; the multi-observable form is claimed as well.
- Hot-observable / dual-filter claims: hot-observable architecture in
  the comparison/prose and the feature list — multi-observable
  subscription, multi-subscriber capability, extended pipe chain,
  inbound and outbound filters, and flexible switch-case in pipes.
- Other intro claims: batch emission via `.of()`/`.in()`, `.group()`,
  `Collector`, and `OrderedObservable` — likewise intro claims, not
  examples.

## How these docs are organised

The per-operator files use global numbers `01`–`53`, in the order of the
source `## Details` section. `00-overview.md` comes first, followed by:

- `01`–`03` — Core
- `04`–`07` — Collector
- `08`–`21` — Observable
- `22`–`40` — Pipe
- `41`–`46` — Inbound
- `47`–`49` — Subscriber
- `50`–`52` — Ordered
- `53` — Group

Filenames follow the pattern `NN-<context>-<name>.md` and are all
lowercase. The context is one of: `core`, `collector`, `observable`,
`pipe`, `inbound`, `subscriber`, `ordered`, or `group`.

Every per-operator file contains exactly these sections, in this order:
`## Syntax`, `## Example`, and `## Notes`. The files are written in
English, with a layout following `docs/operators/04-qsi-bind.md`.

`.unSubscribe` keeps its capital `S` everywhere — in the file title,
`## Syntax`, `## Example`, and `## Notes` — and is never normalised.

