# `<qsi-bind>`

Тег текстовой привязки: содержимое — имя поля или функции контроллера,
значение пишется в `textContent`. Корневой тег
`E_ROOT_TAG.QSI_BIND = "QSI-BIND"` (`libs/enums/E_ROOT_TAG.ts:3`),
регистрируемый как `qsi-bind` (`libs/elements/registrator/registerRootElements.ts:11`).

## Syntax

- Форма: `<qsi-bind>имя</qsi-bind>`, где `имя` — поле или имя функции из `ahe_cmt`.
- Детектор — `detectBindVariables`
  (`libs/elements/rootElements/rootUtils.ts:472-493`): проверяет
  `tagName === E_ROOT_TAG.QSI_BIND` и непустой `innerHTML` (строки 473-474),
  разбирает содержимое через `getDetails` (строка 476).
- `getDetails` (`rootUtils.ts:435-443`) на момент детекта определяет
  `isFunction = typeof ahe_cmt[name] === "function"`. Функция уходит
  в `ahe_bndFns`, обычное значение — в `ahe_bndVls` (строки 478-491).
  Снимок типа делается один раз, при детекте.
- Обновление: `changeBindValues` (`rootUtils.ts:685-702`) для значений
  и `changeBindFunctions` (`rootUtils.ts:763-780`) для функций. Обе
  пишут `textElement.textContent = nestedData` (строки 696, 774) и
  пропускают запись при совпадении с кэшированным `lastData`
  (строки 694, 772). Ошибка — `console.error` `'[Qusi] Binding update failed:'`
  (строки 699, 777).
- В `handleInjections` (`rootUtils.ts:171-227`) `detectBindVariables`
  идёт после `detectVariables` и при успехе делает `return`
  (строки 193-200) — дальше детекторы этого элемента не идут.
- Ручной `<qsi-bind>` и сгенерированный из `{{...}}` эквивалентны:
  `libs/js/custom_element/getStringFromFile.js:12-13` на сборке заменяет
  `{{` на `<qsi-bind>`, а `}}` на `</qsi-bind>`. Runtime источник не отличает.

## Example

Из `app/simple_table/src/modules/elements/cell/cell.html:13`
(ручной вариант; всего `<qsi-bind>` в `app/**/*.html` — 35):

```html
<div qsi-if="!isEdit">
    <qsi-bind>data</qsi-bind>
</div>
```

`data` — поле контроллера: `app/simple_table/src/modules/elements/cell/cell.ts:9`
(`data: string`), присваивается на строках 28, 75. Без изменения поля
`changeBindValues` DOM не трогает (`rootUtils.ts:694`).
Сгенерированный вариант — `{{count}}` в
`app/counter/src/modules/elements/root.html:4` (см. `03-interpolation.md`).

## Edge cases

- **Только текст, без разметки.** Запись через `textContent`
  (строки 696, 774), в отличие от `txt-val` с `innerHTML`
  (`rootUtils.ts:677, 755`). HTML в значении не интерпретируется.
- **Пустой тег не регистрируется.** При пустом `innerHTML` детектор
  возвращает `false` (`rootUtils.ts:474`) — как и `<qsi-bind></qsi-bind>`
  из `{{}}`.
- **Содержимое — только имя.** Детектор берёт `innerHTML` целиком
  как имя (строка 476): выражений, вызовов с аргументами и вложенных
  тегов синтаксис не описывает.
- **`!` не инвертирует значение.** `getDetails` сносит ведущий `!`
  из имени (строки 436-437), но `detectBindVariables` не сохраняет
  `isInversion`, а `changeBind*` его не применяют. Инверсия — задача `qsi-if`.
- **Нет `?? ""`.** В отличие от `qsi-src` (`rootUtils.ts:712, 732`)
  значение записывается как есть (строки 696, 774).
- **Тип фиксируется один раз.** Была функция на детекте — запись
  навсегда в `ahe_bndFns`, и `changeBindFunctions` вызывает
  `handler[name]()` (строка 770).

## Common mistakes

- Думать, что `qsiBind.ts` что-то делает. Это пустой
  `export class QSI_APP_ROOT_QsiBind { }`
  (`libs/elements/rootElements/qsiBind.ts:1-2`) без lifecycle;
  всё поведение — в `rootUtils.ts`.
- Писать `<qsi-bind>` для HTML: `textContent` его экранирует (строки 696, 774). Для разметки — `txt-val`.
- Ожидать различий между `{{...}}` и ручным тегом: различие
  только в авторе — сборка (`getStringFromFile.js:12-13`) или человек.
- Использовать `!имя` как инверсию: `!` только срезается из имени.
- Задавать выражение вида `a + b` или `fn(1)`: в `ahe_cmt` ищется
  именно такая строка целиком (`rootUtils.ts:476, 441`).
