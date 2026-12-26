# `<txt-val>` — внутренний / deprecated

> ⚠️ **Внутренний тег фреймворка, deprecated для автора.**
> Не использовать в новых шаблонах. Для текстовой привязки пишите
> `{{имя}}` или `<qsi-bind>имя</qsi-bind>` — см. `04-qsi-bind.md`.
> Этот файл — только описание внутреннего механизма runtime: как тег
> детектируется, обновляется и переиспользуется пулом для `qsi-if`/`qsi-for`.

Корневой тег `E_ROOT_TAG.TEXT_VALUE = "TXT-VAL"`
(`libs/enums/E_ROOT_TAG.ts:2`), регистрируемый как `txt-val`
(`libs/elements/registrator/registerRootElements.ts:10`). Поведение задаёт
не класс, а `rootUtils.ts`: класс `QSI_APP_ROOT_AppTxt` — пустой стаб
(`libs/elements/rootElements/appText.ts:1-2`) без lifecycle.

## Syntax (internal)

- Форма в runtime: `<txt-val>имя</txt-val>`, где `имя` — поле или имя
  функции из `ahe_cmt`. Это не авторский синтаксис: сборка `{{...}}`
  превращает только в `<qsi-bind>`
  (`libs/js/custom_element/getStringFromFile.js:12-13`).
- Детектор — `detectVariables` (`libs/elements/rootElements/rootUtils.ts:449-470`):
  `tagName === E_ROOT_TAG.TEXT_VALUE` и непустой `innerHTML` (450-451),
  содержимое разбирается через `getDetails` (453).
- `getDetails` (`rootUtils.ts:435-443`) на детекте: `isFunction = typeof ahe_cmt[name] === "function"`.
  Функция → `ahe_nFns`, значение → `ahe_nVls` (455-468); снимок типа — один раз.
- Обновление: `changeNestedValues` (`rootUtils.ts:666-683`) и `changeNestedFunctions`
  (`rootUtils.ts:744-761`) пишут `textElement.innerHTML = nestedData` (677, 755),
  пропуск при совпадении с `lastData` (675, 753), ошибка — `console.error`
  `'[Qusi] Binding update failed:'` (680, 758). Вызов — `RootHtmlElement.ts:252-253`.
- В `handleInjections` (`rootUtils.ts:193-196`) `detectVariables` идёт первым; при успехе — `return`.

## Example (historical)

Исторический пример из раннего демо — **не рекомендация и не образец
для копирования**. Ручные `<txt-val>` есть только в `app/optimized_project` —
всего 21 в `app/**/*.html`. Пример:
`app/optimized_project/src/modules/elements/main/main.html:2`

```html
<txt-val>name</txt-val>
```

Соседи по шаблону: `<txt-val>appInfo</txt-val>` (строка 4),
`<txt-val>currentReceipt</txt-val>` (строка 19, внутри `<pre>`).
Сейчас такой код заменяется на `{{name}}` / `<qsi-bind>name</qsi-bind>`.

## Edge cases

- **Разметка интерпретируется.** Запись через `innerHTML` (677, 755), в отличие от
  `qsi-bind` с `textContent` (`rootUtils.ts:696`): HTML в значении станет DOM.
- **Пустой тег не регистрируется.** При пустом `innerHTML` детектор возвращает `false` (451).
- **Содержимое — только имя.** Детектор берёт `innerHTML` целиком как имя (453):
  выражений, вызовов с аргументами и вложенных тегов синтаксис не описывает.
- **`!` не инвертирует значение.** `getDetails` сносит ведущий `!` из имени (436-437),
  но `detectVariables` не сохраняет `isInversion`, а `changeNested*` его не применяют.
- **Нет `?? ""`.** Значение пишется как есть (677, 755), в отличие от `qsi-src` (712, 732).
- **Тип фиксируется один раз.** Была функция на детекте — запись навсегда в `ahe_nFns`,
  и `changeNestedFunctions` вызывает `handler[name]()` (751).
- **Holder для `qsi-if`/`qsi-for`.** В runtime `<txt-val>` создаётся
  не автором, а как holder: `detectIfConditions` — через
  `getTxtValue()` в `ifParent` (`rootUtils.ts:295`), `detectForCycle`
  — в `cycleParent` (`rootUtils.ts:345`). Пул `txtValBuffer` на 10000:
  `libs/env/env.ts:12-13`, `createTxtValBuffer` (`rootUtils.ts:318-322`),
  `getTxtValue` (`rootUtils.ts:324-327` — `pop()` или новый элемент).
  Пустой (`innerHTML == ""`) `<txt-val>` возвращается в пул в
  `disconnectedCallback` (`RootHtmlElement.ts:168-175`).

## Common mistakes

- Писать `<txt-val>` в новом шаблоне вместо `<qsi-bind>` / `{{...}}`:
  тег deprecated, а `innerHTML` (677, 755) интерпретирует разметку,
  тогда как `<qsi-bind>` через `textContent` (696) её экранирует.
- Копировать ранний `app/optimized_project` как образец: это исторический
  пример, а не рекомендованный стиль.
- Ожидать, что `{{...}}` превращается в `<txt-val>`: сборка делает только `<qsi-bind>` (12-13).
- Писать свои `<txt-val>`-holder'ы для `qsi-if`/`qsi-for`: их создаёт runtime из пула
  (`rootUtils.ts:295, 345`); автор пишет сам элемент с `qsi-if`/`qsi-for`.
- Думать, что `appText.ts` что-то делает: пустой `export class QSI_APP_ROOT_AppTxt { }`
  (`libs/elements/rootElements/appText.ts:1-2`) без lifecycle; поведение — в `rootUtils.ts`.
- Задавать выражение `a + b` или `fn(1)`: в `ahe_cmt` ищется именно такая строка целиком (453, 441).
