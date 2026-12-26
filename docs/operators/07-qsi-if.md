# `qsi-if`

Условное отображение: элемент показывается или убирается из DOM в зависимости
от значения поля или вызова функции контроллера.

## Syntax

- Форма: `qsi-if="имя"` или `qsi-if="!имя"`, где `имя` — поле или имя
  функции из `ahe_cmt`. Выражений нет: только имя (см. Edge cases).
- Имя атрибута: `qsi-` + значение enum `ON_IF = "if"`
  (`libs/enums/E_DATA_MARKER.ts:19`).
- Детектор — `detectIfConditions` (`libs/elements/rootElements/rootUtils.ts:291-316`),
  вызывается из `handleInjections` (182, 219). Пустое значение — детектор
  возвращает `""` и ничего не регистрирует (292-293).
- `getDetails` (`rootUtils.ts:435-443`) разбирает значение один раз на
  детекте: ведущий `!` — инверсия, имя — остаток строки (436-437);
  `isFunction = typeof ahe_cmt[name] === "function"` (441) — снимок типа
  на момент детекта.
- Запись в `ahe_IfLst` (300-307): `ifElement`, `valueName`, `ifParent`,
  `oldCondition: false`, `isInversion`, `isFunction`.
- Обновление: `changeIfConditions` (`rootUtils.ts:782-806`), вызывается из
  `detectChanges` (`libs/elements/rootElements/RootHtmlElement.ts:246`).
  Функция → `handler[valueName]()`, поле → `handler[valueName]` (789);
  результат приводится через `!!`, затем применяется инверсия (790).
  Ошибка — `console.error('[Qusi] Binding update failed:', …)` (802-804).

## Example

`app/counter/src/modules/elements/root.html:9` (всего 39 использований
`qsi-if` в `app/**/*.html`):

```html
<div class="counter-reset" qsi-if="!isZero" qsi-click="reset">Reset</div>
```

`isZero()` — метод контроллера (`app/counter/src/modules/elements/appRoot.ts:42-44`):
`return this.count === 0`. С `!` кнопка видна, когда `count !== 0`, и
убирается при `count === 0`. Тот же элемент обрабатывает `qsi-click="reset"`.

## Edge cases

- **Скрытие = удаление из DOM.** На детекте элемент вырезается
  (`removeElement`, 310) и на его месте ставится `txt-val`-holder
  `ifParent` (309); атрибут `qsi-if` снимается (311). При истинном
  условии элемент добавляется в holder (`appendChild`, 797-798), при
  ложном — удаляется (799-800). `display: none` и скрытые атрибуты
  не используются.
- **Holder из пула `txt-val`.** `ifParent` берётся через `getTxtValue()`
  (295, 324-327): `pop()` из `txtValBuffer`, при пустом пуле — новый
  `createElement(E_ROOT_TAG.TEXT_VALUE)`. Пул предзаполнен 10000
  элементами (`createTxtValBuffer`, 318-322; `txtValBufferLength` —
  `libs/env/env.ts:13`). Holder помечается `qsi-i="[ifp]"` (313), поэтому
  `getFreeChildren` (445-447) его не пересканирует.
- **Начальное состояние.** `oldCondition: false` (304), а элемент уже
  удалён на детекте: при первом `changeIfConditions` ложное условие
  ничего не меняет, истинное — вставляет элемент (792-798).
- **Без изменений — без DOM-операций.** Если вычисленное условие
  совпало с `oldCondition`, цикл делает `continue` (792).
- **Правда — это truthiness.** Приведение `!!` (789) принимает любое
  значение: `0`, `""`, `null`, `undefined` — скрыто; непустая строка
  или число — показано. Пример: `qsi-if="productImage"` на `<img>`
  (`app/zoostore_test_project/src/modules/elements/product_card/product_card.html:2`).
- **Тип фиксируется на детекте.** Поле, ставшее функцией позже, всё
  равно читается как поле, и наоборот (441, 789).
- **Выражения не поддерживаются.** `qsi-if="meterCalls > 0"`
  (`app/zoostore_test_project/src/modules/elements/timers_demo/timers_demo.html:39`)
  ищется как имя `ahe_cmt["meterCalls > 0"]` — такого нет, условие
  ложно. Нужен метод контроллера, возвращающий `boolean`.

## Common mistakes

- Писать `qsi-if="isZero()"` или `qsi-if="count > 0"`: вызов с
  скобками и сравнения не разбираются, ищется строка как имя (435-443).
- Думать, что скрытый элемент остаётся в DOM с `display: none`: он
  физически удалён (310, 800); обработчики на нём не срабатывают.
- Оставлять `qsi-if` после детекта в разметке: атрибут снимается (311),
  в DOM остаётся только holder `txt-val`.
- Смешивать `!` с `qsi-cls`: у `qsi-if` инверсия — только ведущий `!`
  перед именем (436-437), без `?`/`:` и без классов.
