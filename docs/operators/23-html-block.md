# `html-block` — внутренняя обёртка (runtime-only)

`html-block` — не авторский тег, а внутренняя (internal) обёртка,
которую создаёт только runtime. В шаблонах `app/` он не пишется:
в `app/**/*.html` вхождений `html-block` — 0.

## Syntax

Авторского синтаксиса нет: нет формы записи в шаблоне и нет
атрибутов. Есть только константа имени тега в
`libs/elements/registrator/registrator.ts:21`:

```typescript
const ignoreElement = "{display: contents !important;}"; // :20
export const HTML_BLOCK = "html-block"; // :21
export const ROOT_STYLES: string[] = [`${HTML_BLOCK} ${ignoreElement}`]; // :22
```

И фабрика элемента в `libs/elements/rootElements/rootUtils.ts:28–30`
(импорт `HTML_BLOCK` — `:8`):

```typescript
export const getWrapper = (): HTMLElement => {
    return createElement(HTML_BLOCK);
};
```

`createElement` (`rootUtils.ts:14–16`) — это
`AppDocument.createElement(tagName)`. Больше в `libs/` для
`html-block` ничего нет: ни детектора, ни обработчика, ни
регистрации через `getOption` / `customElements.define`.

## Example

Живого примера нет — и это ожидаемо: `html-block` runtime-only,
в `app/**/*.html` он не встречается (счётчик: 0), поэтому
выдуманный шаблон приводить нельзя.

Единственная «форма» — код runtime, приведённый в Syntax:
`getWrapper()` возвращает `createElement(HTML_BLOCK)`, а имя
тега задаётся константой `HTML_BLOCK = "html-block"`
(`registrator.ts:21`). Если нужен пример использования, это
пример внутреннего механизма, а не авторского шаблона.

## Edge cases

- `display: contents !important` задаётся не автором, а
  `ROOT_STYLES`: начальная запись — именно правило для
  `html-block` (`registrator.ts:20, 22`); `getRootStyles()`
  (`registrator.ts:40–42`) склеивает все записи в одну строку.
- Правило для `html-block` уже есть в `ROOT_STYLES` при
  инициализации модуля; `registerElements` (`registrator.ts:26–38`)
  дополнительно добавляет правила только для переданных в `opts`
  не-custom элементов (`:30–31`) — сам `html-block` в `opts`
  не передаётся.
- `getWrapper()` не принимает аргументов и не знает содержимого:
  он только создаёт пустой элемент с именем из `HTML_BLOCK`
  (`rootUtils.ts:28–30`).

## Common mistakes

- Писать `<html-block>` в `*.html`-шаблонах: авторских
  использований нет (0 в `app/**/*.html`), тег создаёт только
  runtime через `getWrapper()`.
- Выдумывать для `html-block` атрибуты, вложенность или
  семантику содержимого: в `libs/` есть только константа
  (`registrator.ts:21`) и фабрика (`rootUtils.ts:28–30`).
- Описывать `html-block` как компонент, регистрируемый через
  `getOption(Класс, "tag", "MARKER")` и `customElements.define`:
  для `HTML_BLOCK` в `registrator.ts` есть только константа
  и запись в `ROOT_STYLES` (`:21–22`).
- Забывать про `display: contents !important`
  (`registrator.ts:20, 22`) и описывать обёртку как обычный
  блочный элемент с собственной коробкой в layout.
