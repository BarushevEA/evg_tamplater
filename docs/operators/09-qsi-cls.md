# `qsi-cls`

Динамическое переключение классов по условиям из `ahe_cmt` контроллера.
Имя атрибута — `qsi-` + значение enum `CLASS_IF = "cls"`
(`libs/enums/E_DATA_MARKER.ts:20`).

## Syntax

Значение — блоки через пробел (`split(" ")`,
`libs/elements/rootElements/rootUtils.ts:233`). Три формы:

- **Bare:** `qsi-cls="класс"` — без условия, класс всегда добавляется (`isConditionDisabled: true`, 274–282).
- **Toggle:** `qsi-cls="класс:условие"` — класс при истинном условии, снимается при ложном (259–270).
- **Пара:** `qsi-cls="условие?класс1:класс2"` — при истинном условии добавляется `класс1` и снимается `класс2`, при ложном — наоборот (243–255).

Разделитель `:` — `clsSeparator = ":"` (`libs/env/env.ts:6`, импорт `rootUtils.ts:1`): в toggle отделяет класс от условия, в паре — `класс1` от `класс2`. Детектор `detectClsConditions` (229–289, из `handleInjections`, 220) раскладывает блоки в `ahe_ClsIfLst`, снимает атрибут (286). Обновление — `changeClsConditions` (808–861).

Условие — имя поля или функции в `ahe_cmt`. `getDetails` (435–443) при детекте фиксирует `!` (инверсия) и `isFunction` по `typeof ahe_cmt[name] === "function"` — снимок на момент детекта; при обновлении функция вызывается, поле читается как `!!handler[...]`, затем применяется инверсия (823–828). Повторное одинаковое состояние пропускается по `oldCondition` (831–832); ошибка — в `console.error` (856–858). `README.md:422–426` описывает только три формы, без `!` и функций.

Build-time: при шифровании классов `app/*/buildTemplateHandler/encryptClasses.js` (пример: `counter`, 254 строки) собирает классы из `qsi-cls` (`QSI_CLS_ATTR_RE`, 40) через `parseClsBlock` (71–82: `?` → оба класса, `:` → только левый, иначе сам блок) и заменяет имена в `mapClsValue` (84–104), сохраняя `?`, `:` и условия. Вызывается из `cssHandler.js:28` только при `isCssEncrypt` (`buildOptions/flags.js:2` в `counter`).

## Example

`app/counter/src/modules/elements/root.html:4` (27 использований
`qsi-cls` в `app/**/*.html`):

```html
<div class="counter-value" qsi-cls="isEven?counter-value_even:counter-value_odd">{{count}}</div>
```

`isEven` — метод контроллера (`app/counter/src/modules/elements/appRoot.ts:38–40`),
поэтому вызывается при каждом обновлении. Toggle и bare:

```html
<div qsi-cls="cursor_pointer:isPointer"></div>
<div qsi-cls="footer"></div>
```

(`app/simple_table/src/modules/elements/cell/cell.html:2`,
`app/test_custom-element-subroute/src/modules/elements/footer/footer.html:1`.)

## Edge cases

- **Пустая вторая ветка** `условие?класс:` (`app/perfume_store/src/modules/elements/brand_tab/brand_tab.html:1`):
  `secondClassName` — `""` (246, 254), ветка пары (835) не срабатывает,
  работает toggle первого класса (846–852); `parseClsBlock` отбрасывает
  пустые через `filter(Boolean)` (75).
- **Несколько блоков** — только через пробел:
  `app/todo_demo/src/modules/elements/task_item/task_item.html:1` —
  две пары в одном значении.
- **Лишние `?`/`:` игнорируются:** берутся только `args[0]`/`args[1]`
  и `classes[0]`/`classes[1]` (244–254, 260–268).
- **Функция определяется один раз** — при детекте (435–443); позднее
  изменение типа значения в `ahe_cmt` не переопределяет режим.

## Common mistakes

- Писать значение без `?`/`:` в надежде на «умный» парсер: без
  разделителей это bare-класс (274–282).
- Ожидать, что `qsi-cls` выведет значение поля: берётся только его
  истинность/ложность (823–828).
- Повторять пробел `README.md:422–426` и забывать про `!` и функции:
  `qsi-cls="!isDone?task_done:task_active"` допустим, `!` снимает
  `getDetails` (435–438).
- Менять имена классов в `qsi-cls` при включённом `isCssEncrypt`
  без учёта шифрования: build-time парсер мапит именно эти имена
  (71–104).
