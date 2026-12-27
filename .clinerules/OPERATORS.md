# Operators

Implemented = mechanism exists; Recommended = use in new templates.

## Primitives

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `!` | [02-primitives.md](../docs/operators/02-primitives.md) | `!name` | A leading `!` inversion prefix stripped by `getDetails` and stored/applied only for `qsi-if` and `qsi-cls`, not a separate operator. | true | true | Only for `qsi-if`/`qsi-cls`; no inversion in `qsi-bind`/`txt-val` |
| `{{...}}` | [03-interpolation.md](../docs/operators/03-interpolation.md) | `{{name}}` | A build-time template replacement that converts each `{{name}}` into `<qsi-bind>...</qsi-bind>` before runtime detection. | true | true | No escaping or nesting; unpaired `{{`/`}}` breaks markup |

## Binding

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `<qsi-bind>` | [04-qsi-bind.md](../docs/operators/04-qsi-bind.md) | `<qsi-bind>name</qsi-bind>` | A text-binding tag whose content is a controller field or function name written to `textContent`. | true | true | Content is only a name; written via `textContent` (HTML escaped) |
| `<txt-val>` | [05-txt-val.md](../docs/operators/05-txt-val.md) | — | An internal, deprecated framework text tag for a controller field or function name that should not be used in new templates. | true | false | Writes via `innerHTML` (HTML is interpreted) |
| `qsi-src` | [06-qsi-src.md](../docs/operators/06-qsi-src.md) | `qsi-src="name"` | A resource-source binding attribute writing a controller field or function result to the element's `.src` property rather than the `src` attribute. | true | true | Value is only a name — no expressions or calls with arguments |
| `qsi-if` | [07-qsi-if.md](../docs/operators/07-qsi-if.md) | `qsi-if="name"` or `qsi-if="!name"` | A conditional-display attribute showing or removing an element from the DOM based on a controller field or function value, optionally inverted with `!`. | true | true | False removes the element from the DOM (no `display: none`) |

## Iteration and classes

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `qsi-for` | [08-qsi-for.md](../docs/operators/08-qsi-for.md) | `qsi-for="name"` | A repetition attribute creating one custom app-element instance per item of a controller array. | true | true | Only custom app-elements; plain HTML elements are silently ignored |
| `qsi-cls` | [09-qsi-cls.md](../docs/operators/09-qsi-cls.md) | `qsi-cls="class"`; `qsi-cls="class:condition"`; `qsi-cls="condition?class1:class2"` | A dynamic class-switching attribute using bare, toggle, or conditional-pair forms evaluated against controller fields or functions. | true | true | Condition is only a field/function name (truthiness); no expressions |

## Events

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `qsi-click` | [10-qsi-click-dblclick.md](../docs/operators/10-qsi-click-dblclick.md) | `qsi-click="increment"` | Handles a single click, with the attribute value being only a controller method name and the runtime attaching a handler property. | true | true | Binds `element.onclick`; attribute removed at detect |
| `qsi-dblclick` | [10-qsi-click-dblclick.md](../docs/operators/10-qsi-click-dblclick.md) | `qsi-dblclick="onDblClick"` | Handles a double click, with the attribute value being only a controller method name and the runtime attaching a handler property. | true | true | Binds `element.ondblclick`; attribute removed at detect |
| `qsi-mouseenter` | [11-qsi-mouseenter-leave.md](../docs/operators/11-qsi-mouseenter-leave.md) | `qsi-mouseenter="onMouseEnter"` | Handles the pointer entering an element, with the attribute value being only a controller method name and the runtime attaching a handler property. | true | true | Binds `element.onmouseenter`; attribute removed at detect |
| `qsi-mouseleave` | [11-qsi-mouseenter-leave.md](../docs/operators/11-qsi-mouseenter-leave.md) | `qsi-mouseleave="onMouseLeave"` | Handles the pointer leaving an element, with the attribute value being only a controller method name and the runtime attaching a handler property. | true | true | Binds `element.onmouseleave`; attribute removed at detect |
| `qsi-mousedown` | [12-qsi-mousedown-up.md](../docs/operators/12-qsi-mousedown-up.md) | `qsi-mousedown="onPress"` | Handles pressing a mouse button, with the attribute value being only a controller method name and the runtime attaching a handler property. | true | true | Binds `element.onmousedown`; attribute removed at detect |
| `qsi-mouseup` | [12-qsi-mousedown-up.md](../docs/operators/12-qsi-mousedown-up.md) | `qsi-mouseup="onRelease"` | Handles releasing a mouse button, with the attribute value being only a controller method name and the runtime attaching a handler property. | true | true | Binds `element.onmouseup`; attribute removed at detect |
| `qsi-keydown` | [13-qsi-keydown-keyup.md](../docs/operators/13-qsi-keydown-keyup.md) | `qsi-keydown="onKeyDown"` | Handles a key being pressed down, with the attribute value being only a controller method name and the runtime attaching a handler property. | true | true | Binds `element.onkeydown`; attribute removed at detect |
| `qsi-keyup` | [13-qsi-keydown-keyup.md](../docs/operators/13-qsi-keydown-keyup.md) | `qsi-keyup="onKeyUp"` | Handles a key being released, with the attribute value being only a controller method name and the runtime attaching a handler property. | true | true | Binds `element.onkeyup`; attribute removed at detect |
| `qsi-change` | [14-qsi-change.md](../docs/operators/14-qsi-change.md) | `qsi-change="onChange"` | Handles a change in an element's value, with the attribute value being only a controller method name and the runtime attaching the `onchange` handler property. | true | true | Binds `element.onchange`; attribute removed at detect |
| `qsi-scroll` | [15-qsi-scroll-wheel.md](../docs/operators/15-qsi-scroll-wheel.md) | `qsi-scroll="onScroll"` | Handles scrolling, with the attribute value being only a controller method name and the runtime attaching the `onscroll` handler property. | true | true | No live examples in `app/`; binds `element.onscroll` |
| `qsi-wheel` | [15-qsi-scroll-wheel.md](../docs/operators/15-qsi-scroll-wheel.md) | `qsi-wheel="onWheel"` | Handles a mouse-wheel movement, with the attribute value being only a controller method name and the runtime attaching the `onwheel` handler property. | true | true | No live examples in `app/`; binds `element.onwheel` |
| `qsi-mousemove` | [16-qsi-mousemove.md](../docs/operators/16-qsi-mousemove.md) | `qsi-mousemove="onMouseMove"` | Implemented but unused and undocumented operator whose attribute value is only a controller method name and which the runtime binds via the `onmousemove` handler property. | true | true | No live examples in `app/`; unused/undocumented, binds `element.onmousemove` |

## Access and channels

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `qsi-handle` | [17-qsi-handle.md](../docs/operators/17-qsi-handle.md) | `qsi-handle="handleElement"` | Legacy way to bind an element to a controller method so all such elements can later be retrieved at once, with `qsi-inject_to` as the preferred alternative. | true | false | Legacy: prefer `qsi-inject_to`; no `on*` handler or auto-call |
| `qsi-inject_to` | [18-qsi-inject_to.md](../docs/operators/18-qsi-inject_to.md) | `qsi-inject_to="inputField"` | Direct DOM-element reference from the controller: the attribute registers the element in a controller field by name. | true | true | Value: controller field name only |
| `qsi-channel` | [19-qsi-channel.md](../docs/operators/19-qsi-channel.md) | `qsi-channel="child1Chanel"` | Registers a custom app element as an `IChannel` in the parent controller: the field sends data to the child via `sendMessage`, and the child reads it via `onMessage$`. | true | true | Custom app elements only |

## Routing

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `qsi-route` | [20-qsi-route.md](../docs/operators/20-qsi-route.md) | `<qsi-route></qsi-route>` | Current-page container: on command it shows the route component, replacing the tag's contents. | true | true | No attributes; replaces contents |
| `qsi-subroute` | [21-qsi-subroute.md](../docs/operators/21-qsi-subroute.md) | `<qsi-subroute name="…"></qsi-subroute>` | Subroute container inside a page: on command or URL segment it shows one of the registered subroute pages, replacing the tag's contents. | true | true | Only `name` attribute; must be registered |

## Shell

| Operator | Example | Syntax | Description | Implemented | Recommended | Notes |
|---|---|---|---|---|---|---|
| `app-*` | [22-app-components.md](../docs/operators/22-app-components.md) | `<app-task_item></app-task_item>` | Each component is a custom element with an `app-*` tag: the root gets its name from `APP_TAG_NAME`, the others get an explicit string in `modules.ts`. | true | true | Register via `getOption` in `modules.ts` |
| `html-block` | [23-html-block.md](../docs/operators/23-html-block.md) | — | Not an author tag but an internal wrapper created only by the runtime, and not written in `app/` templates. | true | false | Runtime-created only |
| `qsi-i` | [24-internal-reserved.md](../docs/operators/24-internal-reserved.md) | — | Runtime-only internal attribute, not an author operator. | true | false | Runtime-only; do not write in templates |
