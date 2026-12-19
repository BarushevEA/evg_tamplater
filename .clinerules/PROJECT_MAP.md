# PROJECT MAP — `evg_tamplater` (Qusi)

A lightweight web framework inspired by Angular, but with **native rendering** (no virtual DOM) and an
emphasis on minimal bundle size. The repository is a monorepo with a CLI generator for
projects/components, runtime libraries, and a set of demo applications.

Package: `qusi` (QuickSimple). Author: Barushev Evgeny.

---

## 1. Repository structure

```
evg_tamplater/
├── pm.js                      ← CLI entry point (bin: qusi / create-qusi)
├── consoleHelper.js           ← interactive prompts + name normalization
├── package.json               ← dependencies: webpack 5, TS 5.4, babel, sass
├── README.md                  ← framework documentation (qsi-* attributes, routing)
├── tmp/
│   └── FINDINGS.md            ← findings and future tasks (see separate file)
│
├── storage/
│   └── empty_project_example/ ← REFERENCE TEMPLATE for a new project (copied by pm.js)
│
├── libs/                      ← framework runtime libraries (TS)
│
├── app/                       ← applications (generated from the template)
├── custom_elements/           ← reusable custom elements + csmReg.json registry
├── e2e/                       ← CDP e2e smoke harness (npm run smoke)
└── builds/                    ← build artifacts (index.html + JS bundle)
```

---

## 2. Runtime libraries (`../libs`)

| Directory | Contents |
|---|---|
| (npm) `evg_observable@^3.1.12` | Reactivity: `Observable`, `Collector`, pipes — external package (replaces the former `libs/Observables/`) |
| `TickGenerator/` | Ticks/timers: `GInterval`, `GTimeout`, `GAnimationFrame`, `GMeter`, decorators |
| `elements/` | Rendering core: `rootElements/` (appRoute, appSubRoute, qsiBind, RenderManager), `registrator/`, `routing/BrowserPath`, `AppLocalization/` |
| `enums/` | `CONDITION`, `E_ROOT_TAG`, `E_DATA_MARKER` |
| `utils/` | cssParser, idGenerator, isMobile, appInfo |
| `env/` | Environment: env.ts, browserVariables, types.ts |
| `js/custom_element/` | JS utilities for the CLI: file copy/delete, custom element registration |

### Rendering core (`../libs/elements`)

- **`rootElements/RootHtmlElement.ts`** — a generic `HTMLElement` class wrapping the user component.
  Lifecycle (`connectedCallback`/`disconnectedCallback`), `detectChanges()`, message channels.
- **`rootElements/rootUtils.ts`** — the "compiler": scans the DOM, finds `qsi-*` attributes and compiles
  them into observation lists; delta-update functions (`changeForOf`, `changeIfConditions`,
  `changeClsConditions`, `changeBindValues`, `changeSource`, ...).
- **`rootElements/managers/RenderManager.ts`** — the launch point (`RENDER_MANAGER` singleton), creates the
  application tag and injects styles.
- **`rootElements/managers/APP_TAG_NAME.ts`** — the application tag name (used in `modules.ts`).
- **`rootElements/appRoute.ts`** — routing: `ROUTE_COLLECTION`, `REGISTER_ROUTES`, `ROUTE().SHOW_PAGE()`.
- **`rootElements/appSubRoute.ts`** — nested routes: `SUB_ROUTE().SHOW_PAGE()`.
- **`rootElements/appText.ts`** — `QSI_APP_ROOT_AppTxt`, the root element for text values (currently a stub).
- **`registrator/registrator.ts`** — component registration via `customElements.define()`.
- **`registrator/registerRootElements.ts`** — registration of built-in root elements
  (`qsi-bind`, `app-route`, `app-subroute`, text-value).
- **`routing/BrowserPath.ts`** — a wrapper over the History API + `popstate` as an Observable.

---

## 3. Application anatomy (`app/<name>/`)

```
<app>/
├── cm.js                      ← CLI for creating a component inside the application
├── addCustomElement.js        ← CLI for adding a custom element
├── webpack.config.js + .babelrc + tsconfig.json
├── buildOptions/              ← flags.js, appPath.js, cssEncryptList.js, templateOptions.js
├── buildTemplateHandler/      ← templateHandler.js, cssHandler.js, utils.js (HTML/SCSS processing at build)
└── src/
    ├── index.ts               ← entry point (APP_INFO, RENDER_MANAGER.register/run)
    ├── settings/              ← info.ts, modules.ts, routes.ts, subRoutes.ts, subRoutesEnums.ts
    └── modules/
        ├── css/               ← style.scss, _variables, _mixins, _fonts, assets/
        ├── env/               ← types.ts, enums, mockData
        ├── elements/          ← components: root.html, appRoot.ts + <name>/<name>.ts + <name>.html
        └── services/          ← services + observables
```

**Key files:**
- `src/settings/modules.ts` — the registry of all components (`getOption(ClassName, "tag", "MARKER")`).
- `buildOptions/templateOptions.js` — the "marker → template file" map + `CSS_Marker`.
- `buildOptions/flags.js` — build flags (`isCssEncrypt`, `isJsCssProcess`).

---

## 4. Build pipeline (`npm run build:<name>`)

Three steps in a row (see the application's `../package.json`):

```
1. webpack (--mode=production)
   → TS is compiled (ts-loader + babel-loader), a bundle with placeholder markers
   → builds/<name>/<name>.js

2. templateHandler.js (HTML injection)
   → copies assets/
   → for each marker: reads the HTML, minifies it, {{x}} → <qsi-bind>x</qsi-bind>
   → replaces the marker in the bundle

3. cssHandler.js (SCSS + class encryption)
   → compiles style.scss via sass
   → (optionally) encrypts CSS class names
   → replaces CSS_Marker with the real CSS
```

**Result:** one self-contained JS file (usually ~20–50 KB depending on the application's composition;
minimal test ones — from 5 KB) that creates the entire DOM itself. `index.html` in `../builds`
is created manually (the pipeline does not generate it).

**Visual verification:** `npm run smoke` rebuilds the demo apps and drives them over the
Chrome DevTools Protocol (zero-dependency CDP harness in `e2e/` — no Playwright), capturing
screenshots into `tmp/e2e-screenshots/`. Mandatory after changes to the rendering core,
build pipeline, or generators (see RULES §4).

---

## 5. Runtime flow

```
index.ts
  → APP_INFO.init()
  → RENDER_MANAGER.register(MODULES)   // customElements.define for each component
  → RENDER_MANAGER.run()               // waits for DOMContentLoaded, creates <app-xxx>, injects styles
      → connectedCallback of the root element
          → innerHTML = template (root.html)
          → detectInjectedData()       // compiles qsi-* into lists
          → onInit()
          → detectChanges()            // delta update
```

**Reactivity:** services store state in an `Observable`; mutations → `next()` → subscribers → `detectChanges()`.
**Component communication:** channels (`qsi-channel`/`sendMessage`/`onMessage$`); `qsi-for` automatically
sends the array element to each created descendant.

---

## 6. CLI generators

- **`../pm.js`** — creating a project/custom element. Copies `../storage/empty_project_example` →
  `app/<name>` or `custom_elements/<name>`, substitutes the name into `appPath.js`, `package.json`, `info.ts`.
  Commands: `p` (project), `cstm` (custom element), `sbs` (interactive).
- **`cm.js`** (inside the application) — creating a component: a marker in `templateOptions.js`,
  registration in `modules.ts`, a `.ts`/`.html`/`.scss` stub. **WARNING: the template is outdated**
  (see `tmp/FINDINGS.md`).

---

## 7. Demo applications

| Application | What it demonstrates |
|---|---|
| `counter` | Basic counter: `qsi-bind`, `qsi-click`, `qsi-cls`, `qsi-if` |
| `todo_demo` | Todo list: routing (`qsi-route`), `qsi-for` + channels, `qsi-inject_to`, reactivity |
| `perfume_store` | Demo store: catalog + brand filter, `qsi-for`/`qsi-src` (SVG images), shared cart, routing |
| `home_organizer` | Full example: `qsi-for` lists (menu/tasks), `qsi-inject_to`, localization (`Languages`), services; **no routing** |
| `routing_collections` | Live routing example with route collections |
| others | Test ones: `iframe-test`, `decorators_test`, `test-route`, `observable_tests`, etc. |

---

## 8. Node environment

If `node`/`npm` is not in the shell `PATH`, look for it in the WebStorm directories.
Current location (WebStorm 2026.3, node v24.19.0):

```
/Users/Yevhen.Barushev/Library/Application Support/JetBrains/WebStorm2026.3/node/versions/24.19.0/bin
```

Add it to PATH before running npm/tsc/mocha commands:

```bash
export PATH="/Users/Yevhen.Barushev/Library/Application Support/JetBrains/WebStorm2026.3/node/versions/24.19.0/bin:$PATH"
```

The version directory may change with WebStorm updates — if the path is not found, search for
`node` under `~/Library/Application Support/JetBrains/WebStorm*/node/versions/*/bin`.
