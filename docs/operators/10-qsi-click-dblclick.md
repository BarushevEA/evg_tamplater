# `qsi-click` и `qsi-dblclick`

Обработчики обычного и двойного клика через один механизм событий: значение
атрибута — только имя метода контроллера, runtime навешивает handler-свойство.

## Syntax

| Атрибут | Enum | Детектор | Handler-свойство |
|---|---|---|---|
| `qsi-click` | `ON_CLICK = "click"` (`libs/enums/E_DATA_MARKER.ts:6`) | `detectClickHandlers` (`libs/elements/rootElements/rootUtils.ts:540–545`) | `element.onclick` |
| `qsi-dblclick` | `ON_KEY_DBL_CLICK = "dblclick"` (`libs/enums/E_DATA_MARKER.ts:10`) | `detectDblClickHandlers` (`libs/elements/rootElements/rootUtils.ts:596–601`) | `element.ondblclick` |

Имя атрибута собирается как `qsi-` + значение enum (`getAttrName`,
`rootUtils.ts:121–123`). Пример:

```html
<div qsi-click="increment">+</div>
<div qsi-dblclick="onDblClick">ячейка</div>
```

Общий механизм. Детектор вызывает `getFunctionName(rootElement, element, marker)` (`rootUtils.ts:624–632`): читает значение через `getAttr`, при пустом значении возвращает `""` и handler не навешивается; иначе регистрирует элемент через `bindElementToMethod` и снимает атрибут (`removeAttr`) — регистрация, затем снятие. `bindElementToMethod` (`rootUtils.ts:652–664`) добавляет элемент в `method.htmlElements[ahe_nmr]` и сбрасывает `method.htmlElements` при `beforeDestroy$`; если метода в `ahe_cmt` нет, она молча возвращается (`rootUtils.ts:653–655`).

Навешанный handler вызывает `execute(rootElement, functionName, evt)` (`rootUtils.ts:495–497`): `rootElement.ahe_cmt[functionName](evt)` — событие передаётся методу как единственный аргумент `evt`. `execute` не проверяет существование метода. Порядок детекции в `handleInjections` (`rootUtils.ts:203–220`): сначала `inject_to`/`channel`/`src`, затем события — `click` (`206`) раньше `dblclick` (`214`), а `if`/`cls` — после всех событий.

## Example

`qsi-click` — `app/counter/src/modules/elements/root.html:6–7` (98 использований
`qsi-click` в `app/**/*.html`):

```html
<div class="counter-btn" qsi-click="decrement">-</div>
<div class="counter-btn" qsi-click="increment">+</div>
```

Методы `decrement`/`increment` определены в контроллере
`app/counter/src/modules/elements/appRoot.ts:28` и `:23`.

Единственный живой пример `qsi-dblclick` — `app/simple_table/src/modules/elements/cell/cell.html:3`
(1 использование в `app/**/*.html`):

```html
<div class="cell v-center h-center" qsi-dblclick="onDblClick">
```

Метод `onDblClick` — `app/simple_table/src/modules/elements/cell/cell.ts:42`.

## Edge cases

- **Атрибут снимается при детекте** (`getFunctionName`, `rootUtils.ts:628–629`),
  поэтому после инициализации `qsi-click`/`qsi-dblclick` в DOM нет; handler
  уже стоит свойством `onclick`/`ondblclick`, а не `addEventListener`.
- **Пустое значение** — `getFunctionName` возвращает `""`, детектор возвращает
  `""` без навешивания handler (`rootUtils.ts:541–542`, `597–598`).
- **Метод отсутствует в `ahe_cmt`** — `bindElementToMethod` молчит
  (`rootUtils.ts:653–655`), но `execute` без проверки вызовет
  `ahe_cmt[functionName](evt)` и упадёт уже при клике (`rootUtils.ts:495–497`).
- **Оба атрибута на одном элементе** — обрабатываются независимо и в порядке
  `handleInjections` (`rootUtils.ts:206`, `214`); двойной клик браузера
  сначала порождает два отдельных `click`, поэтому `qsi-click` сработает дважды,
  а затем один раз сработает `qsi-dblclick`.
- **`qsi-click` вместе с `qsi-if`/`qsi-cls`** — click детектируется раньше
  (`rootUtils.ts:206` против `219–220`), но это порядок детекции, а не
  гарантии видимости элемента в момент клика.

## Common mistakes

- Писать вызов вместо имени: `qsi-click="increment()"` — значение используется
  как ключ `ahe_cmt[functionName]` (`rootUtils.ts:495–497`), скобки и аргументы
  не парсятся; такой ключ не найден, и клик упадёт.
- Путать `qsi-dblclick` с двумя `qsi-click`: двойной клик — отдельное событие
  `ondblclick` (`rootUtils.ts:596–601`), а не счётчик кликов в методе.
- Ожидать, что `evt` — это аргументы из атрибута: в метод передаётся только
  нативное событие (`rootUtils.ts:495–497`), дополнительные данные передаются
  не через атрибут.
- Оставлять handler в готовом HTML: атрибут снимается runtime
  (`rootUtils.ts:628–629`), искать `qsi-click` в итоговом DOM бесполезно.
