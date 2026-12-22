[![npm version](https://badge.fury.io/js/qusi.svg)](https://badge.fury.io/js/qusi)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Table of Contents

- [Introduction](#introduction)
- [Environment Requirements](#environment-requirements)
  - [Node.js and npm](#nodejs-and-npm)
  - [macOS: using the node bundled with WebStorm](#macos-using-the-node-bundled-with-webstorm)
  - [Finding the path after a WebStorm update](#finding-the-path-after-a-webstorm-update)
- [Installation from npm](#installation-from-npm)
  - [Requirements](#requirements)
  - [Quick Start](#quick-start)
  - [Alternative: create-qusi](#alternative-create-qusi)
  - [Interactive Mode](#interactive-mode)
  - [Custom Elements](#custom-elements)
- [API Reference](#api-reference)
- [Project Instructions](#project-instructions)
  - [Creating Projects and Components](#creating-projects-and-components)
    - [Creating a Project](#creating-a-project)
    - [Creating a Component](#creating-a-component)
- [Attribute Instructions](#attribute-instructions)
  - [Event Handling](#event-handling)
  - [Conditional Rendering and Data Binding](#conditional-rendering-and-data-binding)
    - [qsi-for on plain elements](#qsi-for-on-plain-elements)
    - [Automatic data delivery in qsi-for](#automatic-data-delivery-in-qsi-for)
  - [Other Attributes](#other-attributes)
  - [Class Manipulation (qsi-cls)](#class-manipulation-qsi-cls)
    - [Where the class is applied](#where-the-class-is-applied)
    - [CSS Encryption](#css-encryption)
  - [Unknown qsi-* Attributes (Dev Diagnostics)](#unknown-qsi--attributes-dev-diagnostics)
    - [How dev mode is determined](#how-dev-mode-is-determined)
    - [Differences from production mode](#differences-from-production-mode)
  - [Quotes and Apostrophes in Templates](#quotes-and-apostrophes-in-templates)
  - [Reactivity: Observable (evg_observable)](#reactivity-observable-evgobservable)
- [Routing Functionality](#routing-functionality)
  - [Core Concepts](#core-concepts)
  - [Configuration Files](#configuration-files)
  - [Routing Setup](#routing-setup)
  - [Sub-Routing Setup](#sub-routing-setup)
  - [Navigation](#navigation)
  - [Code Examples](#code-examples)
  - [Routing Collections](#routing-collections)
  - [Example of the routes settings file:](#example-of-the-routes-settings-file)
  - [Routing Collections example](#routing-collections-example)
  - [Known Behavior: 404 on Manual Refresh](#known-behavior-404-on-manual-refresh)
- [Developing Custom Components as Standalone Projects](#developing-custom-components-as-standalone-projects)
  - [Development Modes](#development-modes)
  - [Key Considerations](#key-considerations)
    - [Shadow DOM Encapsulation](#shadow-dom-encapsulation)
    - [Routing within Custom Components](#routing-within-custom-components)
  - [Distribution Process](#distribution-process)
  - [Integration Process](#integration-process)
  - [Example Workflow](#example-workflow)
  - [`addCustomElement.js` Features](#addcustomelementjs-features)
  - [Important Notes](#important-notes)
- [E2E / Visual Demo Verification](#e2e--visual-demo-verification)
  - [What it covers](#what-it-covers)
  - [How to run](#how-to-run)
  - [Where the screenshots are](#where-the-screenshots-are)
  - [Notes](#notes)
- [Contributing](#contributing)

## API Reference

This section documents the key public APIs exposed by the qusi framework libraries. Only stable, user-facing symbols are listed; internal helpers are omitted.

### CLI Commands

| Command | Description |
|---------|-------------|
| `qusi p` / `create-qusi p` | Create a new project (copies template to `app/<name>`) |
| `qusi cstm` / `create-qusi cstm` | Create a standalone custom element |
| `qusi sbs` | Interactive sidebar mode — choose project or custom element |
| `cm.js <ComponentName>` | Create a component inside an existing app (marker, TS stub, HTML, SCSS) |
| `addCustomElement.js` | Register a custom element in `custom_elements/` and wire it into the app |

### Rendering Core (`libs/elements/`)

| Symbol | Kind | Description |
|--------|------|-------------|
| `RENDER_MANAGER.register(options)` | method | Register components via `REG_OPTIONS` before launch |
| `RENDER_MANAGER.run(isComponentMode?)` | method | Start the application (waits for DOMContentLoaded) |
| `RootHtmlElement` | class | Base HTMLElement wrapping a user component; provides lifecycle hooks (`connectedCallback`, `disconnectedCallback`, `detectChanges()`) |

### Routing (`libs/elements/rootElements/appRoute.ts`, `appSubRoute.ts`)

| Symbol | Kind | Description |
|--------|------|-------------|
| `ROUTE().SHOW_PAGE(name)` | function | Navigate to a registered route by command name |
| `SUB_ROUTE(name).SHOW_PAGE(page)` | function | Navigate to a page within a named sub-route |
| `REGISTER_ROUTES(defaultCmd?, routes?)` | function | Register the top-level route collection |
| `REGISTER_SUB_ROUTES(...options)` | function | Register one or more sub-routes |
| `makeRoute(command, path, component)` | function | Create an `IRouteModel` object |
| `ROUTE_COLLECTION` | class | Fluent builder: `new ROUTE_COLLECTION(cmd, path, comp).add(...).addCollection(...)` |
| `APP_SUB_ROUTE` | class | Sub-route definition: `new APP_SUB_ROUTE(name, defaultPage).addPage(name, page)` |
| `mergeRouteCollections(...collections)` | function | Merge multiple `ROUTE_COLLECTION` instances into a flat route array |
| `setBrowserRoutingMode(mode)` | function | Set URL sync mode: `BROWSER_ROUTING.SHOW \| SHOW_WITHOUT_HISTORY \| HIDDEN` |

### Reactivity (`evg_observable`)

| Symbol | Kind | Description |
|--------|------|-------------|
| `Observable<T>` | class | Reactive value container: `next(value)`, `getValue()`, `subscribe(fn)`, `pipe().and(predicate).subscribe(fn)` |
| `Collector` | class | Groups subscriptions and unsubscribes them together via `unsubscribeAll()` |
| `quickDeleteFromArray(arr, item)` | function | Remove first matching element from an array in-place |

### Enums (`libs/enums/`)

| Symbol | Values |
|--------|--------|
| `CONDITION` | `UNDEFINED`, `TRUE`, `FALSE` |
| `E_ROOT_TAG` | `TEXT_VALUE`, `QSI_BIND`, `APP_ROUTE`, `APP_SUB_ROUTE` |
| `E_DATA_MARKER` | Attribute markers: `INFO`, `SOURCE`, `INJECT_TO`, `CHANNEL`, `ON_CLICK`, `FOR`, `CLASS_IF`, etc. |

### TickGenerator (`libs/TickGenerator/`)

| Symbol | Description |
|--------|-------------|
| `GTimeout` | One-shot timer (setTimeout wrapper with Observable output) |
| `GInterval` | Repeating timer (setInterval wrapper) |
| `GAnimationFrame` | requestAnimationFrame wrapper |
| `GMeter` | Performance measurement utility |
| `@Measure` | Decorator that instruments a method with GMeter timing |

### Utilities (`libs/utils/`)

| Symbol | Description |
|--------|-------------|
| `generateId()` | Cryptographically random hex ID (default 32 chars) |
| `getStrongCrypto()` | ID + timestamp concatenation for unique keys |
| `log(...args)` | Prefixed console.log using the app description |
| `isMobile` | Constant boolean — true when running on a mobile user-agent |

## Introduction

This document describes a lightweight web application framework inspired by Angular but focused on performance and minimal final code size. The framework automates many routine development tasks, from project creation to building the final application.

**Key Features:**

* **Component Architecture:** Applications are built from components, each consisting of a JS/TS module, an HTML template, and an SCSS style file.
* **Native Rendering:** Unlike frameworks using a virtual DOM, this framework employs native rendering for optimized performance. Components establish connections during the rendering process, starting from the deepest nodes.
* **Small Size:** The framework ensures a minimal size for the final binary file, which contains compressed JS, HTML, and CSS.
* **Automation:** Scripts like `pm.js`, `cm.js`, `dist.js`, and `addCustomElement.js` automate project creation, component management, and application building.
* **Routing:** A built-in routing system supports primary and nested routes.
* **Data Binding and Conditional Rendering:** Special attributes (`qsi-*`) simplify dynamic component management.
* **Custom Components:**  Supports the development and integration of custom components as standalone projects.

The following sections of this document detail all aspects of working with the framework: creating projects and components, using attributes, configuring routing, and managing custom components.

## Environment Requirements

### Node.js and npm

All tooling in this repository (`pm.js`, `cm.js`, builds, tests) runs on Node.js.
The project is developed and verified against **Node.js v24.x** (npm ships with it).

### macOS: using the node bundled with WebStorm

On macOS, `node`/`npm` may not be present in the system `PATH`. If that is the case,
you can use the Node.js runtime that JetBrains IDEs (WebStorm) keep in their cache:

```
~/Library/Application Support/JetBrains/WebStorm<version>/node/versions/<node-version>/bin
```

Add it to your `PATH` before running any `node`, `npm`, or `npx` command:

```sh
export PATH="$HOME/Library/Application Support/JetBrains/WebStorm2026.3/node/versions/24.19.0/bin:$PATH"
```

### Finding the path after a WebStorm update

The version directory changes whenever WebStorm (or its bundled Node.js) is updated.
If the exact path above is not found, locate the `bin` directory with a glob search:

```sh
ls -d ~/Library/Application\ Support/JetBrains/WebStorm*/node/versions/*/bin
```

Use the path that matches the installed Node.js version (e.g. `v24.x`) and export it
into `PATH` as shown above.

## Installation from npm

The `qusi` package is published to npm and can be installed globally to create and build projects without cloning the monorepo.

### Requirements

* **Node.js >= 22.0.0** (LTS until April 2027)
* npm (ships with Node.js)

### Quick Start

Install the CLI globally:

```sh
npm i -g qusi
```

Create a new project:

```sh
qusi p my-app
```

This generates a complete project in `app/my-app` with all necessary configuration files, build scripts, and a working starter template.

Navigate to the project and install dependencies:

```sh
cd app/my-app
npm install
```

Build the application:

```sh
npm run build:my-app
```

The build produces a self-contained JavaScript bundle in `builds/my-app/` that creates the entire DOM at runtime.

### Alternative: create-qusi

The `create-qusi` command is an alias for `qusi` and works identically:

```sh
create-qusi p my-app
```

### Interactive Mode

Run without arguments to enter interactive mode:

```sh
qusi
```

This guides you through choosing the project type (standard project or custom element) and entering the name.

### Custom Elements

To create a reusable custom component instead of a full project:

```sh
qusi cstm my-component
```

This generates the component in `custom_elements/my-component`.

---

## Project Instructions

### Creating Projects and Components

This section explains how to create new projects and components using command-line arguments or an interactive guided mode.

#### Creating a Project

To create a project, use the `pm.js` script:

```sh
node pm.js [options] <Name>
```

* `<Name>`: The name of your project or component.
* `[options]`:
    * `p`: Creates a standard project.  This is the default option if no other option is provided.
    * `cstm`: Creates a custom reusable component.

If you run `node pm.js` without any arguments, you'll enter an interactive mode where you can choose the project type and enter the name.

#### Creating a Component

To create a component, use the `cm.js` script:

```sh
node cm.js c <ComponentName> [d <ComponentDirectory>]
```

* `<ComponentName>`: The name of your component.
* `[d <ComponentDirectory>]`:  (Optional) The directory for your component. If omitted, the component will be placed in the default directory.


Running `node cm.js` without any arguments starts an interactive mode to guide you through component creation. You can choose to specify only the component name or both the name and directory.

---
## Attribute Instructions

This section describes the available attributes and their usage.

### Event Handling

* `qsi-click="functionName"`: Calls `functionName` when the element is clicked.
* `qsi-dblclick="functionName"`: Calls `functionName` when the element is double-clicked.
* `qsi-mousedown="functionName"`: Calls `functionName` when the mouse button is pressed down on the element.
* `qsi-mouseup="functionName"`: Calls `functionName` when the mouse button is released over the element.
* `qsi-mouseenter="functionName"`: Calls `functionName` when the mouse pointer enters the element.
* `qsi-mouseleave="functionName"`: Calls `functionName` when the mouse pointer leaves the element.
* `qsi-scroll="functionName"`: Calls `functionName` when the element is scrolled.
* `qsi-wheel="functionName"`: Calls `functionName` when the mouse wheel is rolled over the element.
* `qsi-keydown="functionName"`: Calls `functionName` when a key is pressed down on the element.
* `qsi-keyup="functionName"`: Calls `functionName` when a key is released over the element.
* `qsi-change="functionName"`: Calls `functionName` when the element's value changes.

### Conditional Rendering and Data Binding

* `qsi-if="variableName or functionName"`: Shows the element if the value of `variableName` or the result of `functionName` is true.
* `qsi-for="arrName"`: Iterates over the array `arrName`. Works **only on custom elements** — see [qsi-for on plain elements](#qsi-for-on-plain-elements) below.
* `qsi-bind` or `{{...}}`:  Binds the element's content to the specified field name. For example:  `<qsi-bind>fieldName</qsi-bind>` or `{{fieldName}}`.
* `<txt-val>fieldName</txt-val>`: Binds the value of `fieldName` to an HTML text field.
* `qsi-src="urlLink"`: Sets the `src` attribute of the element to the value of `urlLink`.

#### qsi-for on plain elements

`qsi-for` is supported **only on custom (app) elements** — components
registered through the framework registrator (`<app-*>` / `<csm-*>` tags).
On a plain element such as `<div qsi-for="items">` the cycle is silently
ignored: no children are rendered, and no error or warning is logged.

**Why:** the compiler (`detectForCycle` in
`libs/elements/rootElements/rootUtils.ts`) checks `isAppElement` *before*
reading the `for` attribute, so a non-custom element never reaches the cycle
logic. The behavior is pinned by `test/rootUtilsFor.unit.test.ts` — it is a
deliberate contract, not a bug.

**What to do:** wrap the repeated content in a custom component and put
`qsi-for` on it:

```html
<!-- silently ignored -->
<div qsi-for="items">{{item.name}}</div>

<!-- works -->
<app-item qsi-for="items"></app-item>
```

Support for `qsi-for` on plain elements is a possible future extension, but
it is not implemented (see epic `render-core-hardening`).

#### Automatic data delivery in qsi-for

Every element created by `qsi-for` automatically receives the corresponding
array item through the component channel. The compiler
(`updateForOfChildren` → `handleCirclesChannelData` in
`libs/elements/rootElements/rootUtils.ts`) calls `sendMessage(item)` on each
created child element, and the child component receives it in one of two ways:

* **Explicit subscription:** subscribe to `this.root.onMessage$<T>()` — the
  usual way, done in `onCreate()` or `onInit()`.
* **Lifecycle hook:** implement an `onMessage(message)` method in the
  component class — the framework subscribes it to the channel automatically
  during `connectedCallback`.

Data is re-sent to every child on each list update (additions, removals,
reordering), so the child always reflects the current array item.

Delivery works **only for custom (app) elements** — plain elements such as
`<div>` never receive the data (the same `isAppElement` restriction as
[qsi-for on plain elements](#qsi-for-on-plain-elements)).

**Example** (from `todo_demo`):

```html
<app-task_item qsi-for="tasks"></app-task_item>
```

```typescript
// task_item.ts — each created item automatically receives its task
onCreate(): void {
    this.root.onMessage$<ITask>().subscribe((data: ITask) => {
        this.applyTask(data);
    });
}
```

###  Other Attributes

* `qsi-handle="functionName"`: Calls `functionName` and allows access to related elements for processing.
* `qsi-inject_to="variableName"`: Injects the HTML element into the specified variable.
* `qsi-channel="variableName"`: Injects the `IChildChannel` element into the specified variable.

**qsi-handle="functionName"**

This attribute binds an HTML element to the specified function (`functionName`) in the component's controller class. `qsi-handle` provides a way to access all elements associated with this function via the `this.root.getElementsBoundToMethod(this.functionName)` method.

**How it works:**

During component rendering, the framework registers all elements with the `qsi-handle` attribute and links them to the corresponding functions. Calling `this.root.getElementsBoundToMethod(this.functionName)` inside the `functionName` function returns an array of all HTML elements that have `qsi-handle="functionName"`. This allows you to perform operations on a group of elements.

**Example:**

```html
<div qsi-handle="handleDivs">Div 1</div>
<div qsi-handle="handleDivs">Div 2</div>
```

```typescript
handleDivs(): void {
    const elements = this.root.getElementsBoundToMethod(this.handleDivs);
    for (const element of elements) {
        element.style.color = 'red';
    }
}
```

**When to use:**

`qsi-handle` can be useful for performing group operations on elements, especially if these elements are created dynamically. However, for most scenarios, it is recommended to use `qsi-inject_to`, which provides more direct and convenient access to elements.

**Alternatives:**

* **qsi-inject_to="variableName":** This attribute allows you to directly inject an HTML element into the specified variable (`variableName`) of the controller class.  This is the preferred way to access individual elements, as it provides cleaner and more understandable code.

**Note:** `qsi-handle` is part of the framework's legacy functionality. For new projects, it is recommended to use `qsi-inject_to` and other more modern methods.

### Class Manipulation (qsi-cls)

The `qsi-cls` attribute allows dynamic class manipulation based on conditions.

* **Simple Class Toggle:** `qsi-cls="class1"` adds `class1` to the element's class list.
* **Conditional Class Toggle:** `qsi-cls="class1:condition"` adds `class1` if `condition` is true, and removes it if false.  Multiple conditions can be chained: `qsi-cls="class1:condition1 class2:condition2 class3:condition3"`.
* **Ternary Class Toggle:** `qsi-cls="condition?class1:class2"` adds `class1` if `condition` is true and `class2` if false.  The opposing class is removed.

```html
<div qsi-cls="class1"></div>
<div qsi-cls="class1:condition class2:condition class3:condition"></div>
<div qsi-cls="class1:condition1 class2:condition2 class3:condition3"></div>
<div class="class0" qsi-cls="class1:condition1 class2:condition2 class3:condition3"></div>
<div qsi-cls="condition?class1:class2"></div>
```

#### Where the class is applied

`qsi-cls` is applied to **the element that carries the attribute itself**, not
to its descendants. The compiler (`changeClsConditions` in
`libs/elements/rootElements/rootUtils.ts`) stores the element with the
attribute in the class-conditions list and toggles classes on that exact
element during `detectChanges()`.

A common mistake is putting the attribute on a wrapper and expecting the class
to land on an inner element:

```html
<!-- WRONG: the class is added to the whole row, not to the icon -->
<div class="row" qsi-cls="row_active:isActive">
    <span class="icon"></span>
</div>

<!-- RIGHT: put qsi-cls on the element that should get the class -->
<div class="row">
    <span class="icon" qsi-cls="icon_active:isActive"></span>
</div>
```

Real example from `perfume_store` — the ternary form is applied to the tab
element itself:

```html
<div class="brand_tab" qsi-cls="isActive?brand_tab_active:">{{brandName}}</div>
```

#### CSS Encryption

CSS encryption (class-name obfuscation) is controlled by two flags in
`buildOptions/flags.js`:

* **`isCssEncrypt`** (default `false`) — enables encryption of CSS class names.
* **`isJsCssProcess`** (default `true`) — enables replacement of class-name
  literals in the JS bundle, but only in explicit class contexts
  (`className =`, `classList.add/remove/toggle/contains`,
  `setAttribute("class", …)`); both quote styles are supported.

The class lists are configured in `buildOptions/cssEncryptList.js`:

* **`cssIncludeList`** — preset classes that are ALWAYS encrypted, even if no
  `class`/`qsi-cls` marker with them exists in the bundle (e.g. classes added
  dynamically by third-party code).
* **`cssExcludeList`** — classes that are NEVER encrypted: third-party
  (bootstrap etc.), global utility classes, marker classes.
  **Exclude wins:** a name from `cssExcludeList` is not encrypted even if it
  is also present in `cssIncludeList`.
* **`jsProcessExcludeList`** — words that are never replaced in the
  `isJsCssProcess` branch, even when they appear in an explicit class context.

When encryption is on, the build also writes `builds/<app>/css-classes-map.json`
— a plain `original name → alias` mapping of every encrypted class.

**Warnings:**

1. **Dynamic class names are not supported.** Class names built at runtime
   (concatenation, variables, template strings) are NOT encrypted — the
   replacement works on static literals only.
2. **`cssIncludeList` can affect every similar name in the project.** A preset
   class is encrypted wherever it appears, so be careful with the exclusion
   lists before enabling encryption.
3. If using CSS encryption, ensure that `className` is not equal to
   `conditionName`.

### Unknown qsi-* Attributes (Dev Diagnostics)

The framework recognizes a fixed set of `qsi-*` attributes (see `E_DATA_MARKER`).
A typo such as `qsi-source` instead of `qsi-src` is silently ignored at runtime —
the attribute is simply not compiled, which makes such bugs hard to debug.

To catch these mistakes, in **dev mode** the compiler logs a `console.warn` for
every `qsi-*` attribute that is not in the known set:

```
[qusi] Unknown attribute "qsi-source" on <img> — ignored. Known qsi-* attributes: qsi-i, qsi-src, qsi-inject_to, qsi-channel, qsi-click, qsi-change, qsi-keydown, qsi-keyup, qsi-dblclick, qsi-scroll, qsi-wheel, qsi-mouseleave, qsi-mouseenter, qsi-mouseup, qsi-mousedown, qsi-mousemove, qsi-handle, qsi-if, qsi-cls, qsi-for
```

The element is still compiled normally — the warning does not interrupt rendering.

**This is a runtime check, not a build-time one.** The warning is emitted in the
browser console when the component renders — the template attributes are scanned
during `detectInjectedData` / `changeForOf`. The build pipeline (webpack,
`templateHandler.js`) does not validate `qsi-*` attributes: a typo passes the
build silently and only shows up at runtime.

#### How dev mode is determined

**Dev mode is off by default.** The `build:<app>` scripts pass
`--mode=production` explicitly, and webpack's own default mode is `production`
as well, so a regular build never includes diagnostics. To enable them, build
explicitly with `--mode=development`.

Dev mode is controlled by `isDevMode` (`libs/env/env.ts`):

```ts
export const isDevMode = process.env.NODE_ENV !== "production";
```

webpack 5 replaces `process.env.NODE_ENV` with a literal based on the build mode
(DefinePlugin), so:

* **Production build** (`webpack --mode=production`, the default for `build:<app>`
  scripts): the check becomes `"production" !== "production"` — dead code that the
  minifier strips out. The production bundle contains no diagnostics and pays no
  runtime cost.
* **Development build** (`webpack --mode=development` or any mode other than
  `production`): diagnostics are active.
* **Tests** (mocha/ts-node): `NODE_ENV` is not set, so diagnostics are active.

#### Differences from production mode

| | Dev mode | Production mode |
|---|---|---|
| Unknown `qsi-*` attribute | `console.warn` with the attribute name and the known list | silently ignored |
| Bundle size | diagnostics code included | diagnostics stripped by the minifier |
| Rendering behavior | identical | identical |

Note: the library is always consumed through webpack (ts-loader in applications),
so the bare `process` reference is safe in every supported build path.

### Quotes and Apostrophes in Templates

HTML templates are minified at build time (`getStringFromFile.js` in
`libs/js/custom_element/`) and injected into the JS bundle as string literals.
During minification, apostrophes (`'`) in the template are escaped to `&#39;`
and double quotes (`"`) are converted to single quotes, so attribute values
like `title="L'Oréal"` survive the build and render correctly.

Still, for **dynamic data** that may contain quotes or apostrophes (user input,
API responses), prefer binding through `qsi-bind` or `textContent` rather than
writing values into static template attributes — bound values are inserted at
runtime and are never affected by template minification.

### Reactivity: Observable (evg_observable)

State in services is held in `Observable` from the [`evg_observable`](https://www.npmjs.com/package/evg_observable)
npm package. Two behaviors are worth knowing:

* **No replay of the current value.** `subscribe()` delivers only *future*
  `next()` calls — a new subscriber does not receive the value that was set
  before it subscribed. To read the current state, use `getValue()`; this is
  the standard pattern in the framework's own code (`libs/` and the demo apps).
* **Replay is out of scope for this framework.** If a replaying observable
  (similar to RxJS `BehaviorSubject`) is ever needed, it belongs to the
  `evg_observable` package (a separate repository), not to this framework.

---
## Routing Functionality

This document explains how to implement routing and sub-routing in your project.

### Core Concepts

* `<qsi-route></qsi-route>`:  The main tag that enables routing within your application.
* `<qsi-subroute name="yourSubRoutName"></qsi-subroute>`: Enables nested routing within a specific section of your application.  The `name` attribute corresponds to a defined sub-route name.

### Configuration Files

* **routes.ts:**  (<projectName>/src/settings/routes.ts) - Defines the main application routes.
* **subRoutes.ts:** (<projectName>/src/settings/subRoutes.ts) - Defines sub-routes.
* **subRoutesEnums.ts:** (<projectName>/src/settings/subRoutesEnums.ts) -  Defines enums used for sub-routing configuration.


### Routing Setup

1. **ROUTE_COMMAND Enum:** Define an enum in `routes.ts`  (e.g., `ROUTE_COMMAND`) to represent your main routes.  This provides a user-friendly way to manage and reference your routes.

2. **REGISTER_ROUTES Function:** Use the `REGISTER_ROUTES` function to register your routes. This function takes two arguments:
    * The starting route (a value from your `ROUTE_COMMAND` enum).
    * An array of routes, each defined using `makeRoute(routeCommand, path, component)`.  `routeCommand` is a value from the `ROUTE_COMMAND` enum, `path` is the URL path, and `component` is the component to render for that route.

3. **setBrowserRoutingMode Function:**  Set the routing mode using `setBrowserRoutingMode()`.  Available modes:
    * `BROWSER_ROUTING.SHOW`: Routes are displayed in the browser's address bar, and browser history (back/forward buttons) works as expected.
    * `BROWSER_ROUTING.SHOW_WITHOUT_HISTORY`: Routes are displayed in the address bar, but browser history is disabled for routing.
    * `BROWSER_ROUTING.HIDDEN`: Routing is internal; the address bar only reflects the initial route.


### Sub-Routing Setup

1. **Sub-Route Enums:** Define enums in `subRoutesEnums.ts` to represent your sub-routes and their parent sections (e.g., `E_SUB_ROUTE` for parent sections and `SUB_ROUTE_PAGE` for routes within those sections).

2. **APP_SUB_ROUTE Class:**  Create instances of `APP_SUB_ROUTE` for each parent section, providing the parent section name (`E_SUB_ROUTE` value) and the default sub-route (`SUB_ROUTE_PAGE` value).

3. **addPage Method:** Use the `addPage()` method on `APP_SUB_ROUTE` instances to add sub-routes to each parent section.  Provide the sub-route name (`SUB_ROUTE_PAGE` value) and the corresponding component.

4. **REGISTER_SUB_ROUTES Function:**  Register your sub-routes using the `REGISTER_SUB_ROUTES` function, passing in the `APP_SUB_ROUTE` instances.


### Navigation

* **Main Routes:** Use `ROUTE_COMMAND$.next(routeCommand)` or `ROUTE().SHOW_PAGE(routeCommand)` to navigate between main routes.  `routeCommand` is a value from the `ROUTE_COMMAND` enum.

* **Sub-Routes:**  Use `SUB_ROUTE(parentRoute).SHOW_PAGE(subRoute)` to navigate between sub-routes. `parentRoute` is a value from `E_SUB_ROUTE`, and `subRoute` is a value from `SUB_ROUTE_PAGE`.

### Code Examples

See the provided examples for initial and configured versions of `routes.ts`, `subRoutes.ts`, and `subRoutesEnums.ts`.  The examples demonstrate how to set up both basic routing and more complex nested routing using route collections.


### Routing Collections

For more complex scenarios, you can organize your routes into collections.  This helps manage large numbers of routes and create hierarchical structures.  See the "Routing Collections Example" for a demonstration of how to define, configure, and merge route collections using the `ROUTE_COLLECTION` class and the `mergeRouteCollections` function.

### Example of the routes settings file:

Initial look:

```typescript
import {BROWSER_ROUTING, REGISTER_ROUTES, setBrowserRoutingMode} from "../../../../libs/elements/rootElements/appRoute";

export const START_ROUTES_REGISTRATION = () => true;

export enum ROUTE_COMMAND {

}

REGISTER_ROUTES(

);

setBrowserRoutingMode(BROWSER_ROUTING.SHOW);
```

```typescript
import {REGISTER_SUB_ROUTES} from "../../../../libs/elements/rootElements/appSubRoute";

export const START_SUB_ROUTES_REGISTRATION = () => true;

REGISTER_SUB_ROUTES(

);
```

Configured look:

```typescript
import {
    BROWSER_ROUTING,
    makeRoute,
    REGISTER_ROUTES,
    setBrowserRoutingMode
} from "../../../../libs/elements/rootElements/appRoute";
import {Main} from "../modules/elements/main/main";
import {Page1} from "../modules/elements/page1/page1";
import {Page2} from "../modules/elements/page2/page2";
import {Page3} from "../modules/elements/page3/page3";

export const START_ROUTES_REGISTRATION = () => true;

export enum ROUTE_COMMAND {
    MAIN = "MAIN",
    PAGE1 = "PAGE1",
    PAGE2 = "PAGE2",
    PAGE3 = "PAGE3",
}

REGISTER_ROUTES(
    ROUTE_COMMAND.MAIN,
    [
        makeRoute(ROUTE_COMMAND.MAIN, "/main", Main),
        makeRoute(ROUTE_COMMAND.PAGE1, "/page1", Page1),
        makeRoute(ROUTE_COMMAND.PAGE2, "/page2", Page2),
        makeRoute(ROUTE_COMMAND.PAGE3, "/page3", Page3),
    ]
);

setBrowserRoutingMode(BROWSER_ROUTING.SHOW);
```
```typescript
export enum E_SUB_ROUTE {
    HEADER = "header",
    FOOTER = "footer"
}

export enum SUB_ROUTE_PAGE {
    Header = "Header",
    AdditionalHeader = "AdditionalHeader",
    MainFooter = "MainFooter",
    AdditionalFooter = "AdditionalFooter"
}
```
```typescript
import {REGISTER_SUB_ROUTES} from "../../../../libs/elements/rootElements/appSubRoute";
import {Header} from "../modules/elements/header/header";
import {Additional_header} from "../modules/elements/additional_header/additional_header";
import {E_SUB_ROUTE, SUB_ROUTE_PAGE} from "./subRoutesEnums";
import {Main_footer} from "../modules/elements/main_footer/main_footer";
import {Additional_footer} from "../modules/elements/additional_footer/additional_footer";

export const START_SUB_ROUTES_REGISTRATION = () => true;

const header = new APP_SUB_ROUTE(E_SUB_ROUTE.HEADER, SUB_ROUTE_PAGE.Header);
header
    .addPage(SUB_ROUTE_PAGE.Header, Header)
    .addPage(SUB_ROUTE_PAGE.AdditionalHeader, Additional_header);

const footer = new APP_SUB_ROUTE(E_SUB_ROUTE.FOOTER, SUB_ROUTE_PAGE.MainFooter);
footer
    .addPage(SUB_ROUTE_PAGE.MainFooter, Main_footer)
    .addPage(SUB_ROUTE_PAGE.AdditionalFooter, Additional_footer);

REGISTER_SUB_ROUTES(header, footer);

// <qsi-subroute name="header"></qsi-subroute>
// <qsi-subroute name="footer"></qsi-subroute>
```

### Routing Collections example

Define Enums
```typescript
export enum MAIN_ROUTES {
    HOME = "HOME",
    ABOUT = "ABOUT",
    CONTACT = "CONTACT",
}

export enum CARS_ROUTES {
    OLD_CARS = "OLD_CARS",
    NEW_CARS = "NEW_CARS",
    POPULAR_CARS = "POPULAR_CARS",
}

export enum POPULAR_CARS_ROUTES {
    POPULAR_CARS_LIST = "POPULAR_CARS_LIST",
    POPULAR_CARS_DETAILS = "POPULAR_CARS_DETAILS",
}
```

Configure Routes
```typescript
import {
    BROWSER_ROUTING,
    mergeRouteCollections,
    REGISTER_ROUTES,
    ROUTE_COLLECTION,
    setBrowserRoutingMode
} from "../../../../libs/elements/rootElements/appRoute";
import {CARS_ROUTES, MAIN_ROUTES, POPULAR_CARS_ROUTES} from "./routesEnums";
import {Home} from "../modules/elements/main/home/home";
import {About} from "../modules/elements/main/about/about";
import {Contact} from "../modules/elements/main/contact/contact";
import {Popular_cars} from "../modules/elements/cars/popular_cars/popular_cars";
import {New_cars} from "../modules/elements/cars/new_cars/new_cars";
import {Old_cars} from "../modules/elements/cars/old_cars/old_cars";
import {Popular_cars_list} from "../modules/elements/cars/popular_cars/popular_cars_list/popular_cars_list";
import {Popular_cars_details} from "../modules/elements/cars/popular_cars/popular_cars_details/popular_cars_details";

export const START_ROUTES_REGISTRATION = () => true;

const main = new ROUTE_COLLECTION(MAIN_ROUTES.HOME, "/main", Home);
main.add(MAIN_ROUTES.ABOUT, "/about", About)
    .add(MAIN_ROUTES.CONTACT, "/contact", Contact);

const cars = new ROUTE_COLLECTION(CARS_ROUTES.POPULAR_CARS, "/cars", Popular_cars);
cars.add(CARS_ROUTES.NEW_CARS, "/new", New_cars)
    .add(CARS_ROUTES.OLD_CARS, "/old", Old_cars);

const popular_cars = new ROUTE_COLLECTION(POPULAR_CARS_ROUTES.POPULAR_CARS_LIST, "/popular/list", Popular_cars_list);
popular_cars.add(POPULAR_CARS_ROUTES.POPULAR_CARS_DETAILS, "/popular/details", Popular_cars_details);

cars.addCollection(popular_cars);

REGISTER_ROUTES(MAIN_ROUTES.HOME, mergeRouteCollections(main, cars));

setBrowserRoutingMode(BROWSER_ROUTING.SHOW);
```

### Known Behavior: 404 on Manual Refresh

The routing system is client-side only — there is no server-side routing. If you
manually refresh the browser (or open a deep link) on an arbitrary route such as
`/page2`, the server receives a request for that path and, knowing nothing about
the client-side routes, typically responds with **404 Not Found**.

This is expected behavior for an SPA without server-side routing and is not
treated as a bug. Ways to deal with it:

* Configure your hosting/server to rewrite all unknown paths to `index.html`
  (a common SPA fallback), so the application loads and the router takes over.
* Avoid sharing deep links to internal routes if server configuration is not
  available.

---
## Developing Custom Components as Standalone Projects

This document explains how to develop, distribute, and integrate custom components as independent projects. These reusable modules enhance code organization and maintainability.

### Development Modes

Two primary modes govern custom component development:

1. **Development Mode:**  Focuses on building and refining the component's functionality within its own project.  This mode allows for iterative development and testing before distribution.

2. **Distribution Mode:**  Prepares the component for seamless integration into other projects. This involves packaging the component into a distributable format, ensuring only necessary files are included.

### Key Considerations

#### Shadow DOM Encapsulation

Custom components reside within a Shadow DOM created by the `AppRoot` container.  Direct interaction with the Shadow DOM's contents from the host application is prohibited.  Employ indirect communication methods like services or emitted messages.

#### Routing within Custom Components

Standard routing is disabled to prevent conflicts with the host application's routing.  However, *sub-routing* is permitted within the component using a specific naming convention:  Prefix sub-route names with the full component name followed by a descriptive suffix. For example:

```html
<qsi-subroute name="custom_component_example_view"></qsi-subroute>
<qsi-subroute name="custom_component_example_settings"></qsi-subroute>
```

### Distribution Process

1. Open your terminal.
2. Navigate to the custom component project's root directory.
3. Execute the `dist.js` script:

   ```bash
   node dist.js
   ```

### Integration Process

Use the `addCustomElement.js` script to integrate the distributed custom component into another project:

1. Place the custom component's distribution folder into your host project (usually handled automatically).
2. Run the following script from the host project's root directory:

   ```bash
   node addCustomElement.js
   ```

**`addCustomElement.js` Actions:**

* Prompts you to select the desired component using `selectCustomElement`.
* Modifies `flags.js` to disable CSS encryption (`isCssEncrypt: false`) and CSS/JS processing (`isJsCssProcess: false`).
* Updates `modules.ts`:
    * Imports the custom component.
    * Adds the component to the `MODULES` export.
    * Includes component metadata using a descriptor comment.
* Copies necessary assets from the distribution package to the host project.


### Example Workflow

1. **Creation:**  Create a new custom component project:

   ```bash
   node pm.js cstm custom_example
   ```

   This generates a project in the `custom_elements/custom_example` directory.

2. **Development:**  Implement the component's logic within the project's `src` directory.

3. **Distribution:**  Prepare the component for distribution:

   ```bash
   node dist.js
   ```

4. **Integration:**  Add the distributed component to your host project:

   ```bash
   node addCustomElement.js
   ```

### `addCustomElement.js` Features

* **Automated Selection:** Uses `selectCustomElement` for component selection.
* **Configuration Updates:** Disables CSS encryption and processing in `flags.js`.
* **Module Integration:**  Adds necessary imports and exports in `modules.ts`.
* **Asset Management:**  Handles the copying of required assets.


### Important Notes

* Always use `dist.js` to prepare your component for integration.
* Use `addCustomElement.js` within the *host* project.
* Automatic disabling of CSS encryption ensures smooth integration.

## E2E / Visual Demo Verification

The framework's demos are verified end-to-end in a real browser via the
Chrome DevTools Protocol (zero-dependency: no Playwright/Puppeteer, headless
Chrome is launched directly from Node).

### What it covers

Five key demos are smoke-tested: `counter`, `todo_demo`, `perfume_store`,
`home_organizer`, `routing_collections`. For each one the harness checks that
the page loads over `file://`, the app tag renders with content, and the
browser console reports zero errors. Experimental test demos are excluded.

### How to run

```bash
npm run smoke
```

The script first rebuilds all five demos from source (`e2e/buildDemos.ts`
runs `build:<name>` in each `app/<name>`), so the smoke run catches regressions
in the current code rather than stale `builds/` artifacts. It then executes
the e2e specs (`mocha --config .mocharc.e2e.json`).

### Where the screenshots are

Screenshots of each demo are saved to `tmp/e2e-screenshots/` (gitignored).

### Notes

* Chromium only; the Chrome binary defaults to
  `/Applications/Google Chrome.app/Contents/MacOS/Google Chrome` and can be
  overridden via the `CHROME_PATH` environment variable.
* E2E specs live in `e2e/` (not `test/`) and are not picked up by the default
  `npm test` run.

## Contributing

Please read our [Contributing guide](CONTRIBUTING.md) for details on how to contribute to this project.
