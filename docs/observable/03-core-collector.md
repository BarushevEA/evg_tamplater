# `Collector`

Constructor creating a `Collector` for collecting subscribers.

## Syntax

- Form: `new Collector()`.

## Example

```ts
import {Collector} from "evg_observable";

const collector = new Collector();
```

## Notes

- No `§Methods` row (README:753–754); named only via a README example/import.
- Implemented: true. Recommended: true.
- Marking: `used`; 4 hits (app 1, libs 3).
- No representative path:line is cited in spec §4.1/§4.2.
- Convention (usage evidence, not a README claim): prefer
  `this.root.collect(...)` over direct `Collector` calls — 55 indirect vs
  8 direct, `libs/elements/rootElements/RootHtmlElement.ts:291-292`.
