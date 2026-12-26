# Примитивы: значение, функция и `!`

Общие правила разрешения имён для `qsi-bind`, `txt-val`, `qsi-src`,
`qsi-if` и `qsi-cls`. Источник — контроллер компонента в `ahe_cmt`;
ничего из этого не является отдельным оператором.

## Syntax / Mechanics

- `ahe_cmt` — экземпляр контроллера: поле `ahe_cmt: any`
  (`libs/elements/rootElements/RootHtmlElement.ts:52`), создаётся как
  `new options.element(this)` (`RootHtmlElement.ts:72`).
- Детекция: `getDetails` (`libs/elements/rootElements/rootUtils.ts:435-443`)
  снимает один leading `!` (`value.substring(1)`), а
  `isFunction = typeof rootElement.ahe_cmt[name] === "function"`.
  Это снимок на момент детекта: потом записи идут в разные списки —
  функции в `ahe_nFns`/`ahe_bndFns`/`ahe_srcCmsFns`, значения в
  `ahe_nVls`/`ahe_bndVls`/`ahe_srcCms` (`rootUtils.ts:449-493, 504-519`).
- Обновление: `change*` берут `const handler = rootElement.ahe_cmt`
  (`rootUtils.ts:667, 686, 705, 725, 745, 764, 783, 809, 865`);
  значение — `handler[name]`, функция — `handler[name]()` без аргументов
  (`rootUtils.ts:673, 692, 711, 731, 751, 770, 789, 823-825`).
  События: `execute` вызывает `ahe_cmt[functionName](evt)`
  (`rootUtils.ts:495-497`). `qsi-inject_to` пишет в тот же `ahe_cmt`:
  `ahe_cmt[injectionName] = element` (`rootUtils.ts:524-528`).
- `!` хранится и применяется только для `qsi-if` (`rootUtils.ts:305, 789-790`)
  и `qsi-cls` (`rootUtils.ts:250, 264, 827`); для `qsi-bind`/`txt-val`
  `isInversion` в записи не сохраняется (`rootUtils.ts:456-491`).
- Кэш `lastData`: начальное значение `APP_RANDOM_STR`
  (`libs/env/env.ts:5`) для `txt-val`/`qsi-bind` (`rootUtils.ts:459, 467, 482, 490`),
  `""` для `qsi-src` (`rootUtils.ts:508, 517`). `change*` пропускают запись
  при `lastData === новое значение` и обновляют `lastData` после записи
  (`rootUtils.ts:675-678, 694-697, 714-717, 734-737, 753-756, 772-775`).
- Ошибки `change*`: `try/catch` на каждый элемент, затем
  `console.error('[Qusi] Binding update failed:', имя, error)` и переход
  к следующему элементу (`rootUtils.ts:672-681, 802-803, 856-857, 878-879`).
- Константы `libs/env/env.ts`: `clsSeparator = ":"` (строка 6) — разделитель
  в `qsi-cls` (`rootUtils.ts:246, 259-260`); `txtValBuffer`/`txtValBufferLength = 10000`
  (строки 12-13) — пул `txt-val`-холдеров, заполняется в `createTxtValBuffer`
  (`rootUtils.ts:318-322`), берётся через `getTxtValue` (`rootUtils.ts:324-327`);
  `isDevMode = process.env.NODE_ENV !== "production"` (строка 19) — без него
  `warnUnknownQsiAttrs` молча выходит (`rootUtils.ts:130`).

## Example

`app/counter/src/modules/elements/root.html:4`:
`qsi-cls="isEven?counter-value_even:counter-value_odd"` — `isEven` в
`app/counter/src/modules/elements/appRoot.ts:38-40` — функция, поэтому
`changeClsConditions` вызывает её, а не читает поле. Строка 9 того же файла:
`qsi-if="!isZero"` — `!` инвертирует `isZero()` из `appRoot.ts:42-44`.
Поле `count: number` (`appRoot.ts:6`) — значение: читается как `handler.count`.

## Edge cases

- Смена типа после детекта не переклассифицирует запись: значение,
  ставшее функцией, не будет вызвано; функция, ставшая значением,
  попадёт в `handler[name]()` и ошибётся.
- `!!имя`: снимается только первый `!`, второе остаётся в имени
  (`rootUtils.ts:436-437`).
- `qsi-src` нормализует `null`/`undefined` в `""` через `?? ""`
  (`rootUtils.ts:712, 732`); `qsi-if`/`qsi-cls` приводят условие через `!!`
  (`rootUtils.ts:789, 823-825`). В ветке значения `qsi-src` сохраняется
  исходное `fieldName`, а не `details.valueName` (`rootUtils.ts:516`).
- Ошибка в одном элементе не останавливает остальные и не пробрасывается;
  для `change*` значений/функций `lastData` при ошибке не обновлён,
  поэтому следующее обновление попробует снова.

## Common mistakes

- Писать `!` в `qsi-bind`/`txt-val`, ожидая инверсии — она не применяется.
- Передавать аргументы в функцию привязки — вызывается без аргументов.
- Думать, что `lastData` кэширует источник данных: это только последнее
  записанное в DOM значение для сравнения по `===`.
- Заменять `clsSeparator` `":"` на другой символ или полагаться на
  `isDevMode`-диагностику в production-сборке.
- Переопределять имя поля/функции через `qsi-inject_to`: запись идёт
  в тот же `ahe_cmt` (`rootUtils.ts:527`) без проверки конфликтов.
