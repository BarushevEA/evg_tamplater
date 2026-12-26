# `qsi-mousedown` и `qsi-mouseup`

Нажатие и отпускание кнопки мыши через один механизм событий: значение
атрибута — только имя метода контроллера, runtime навешивает handler-свойство.

## Syntax

| Атрибут | Enum | Детектор | Handler-свойство |
|---|---|---|---|
| `qsi-mousedown` | `ON_MOUSE_DOWN = "mousedown"` (`libs/enums/E_DATA_MARKER.ts:16`) | `detectMouseDownHandlers` (`libs/elements/rootElements/rootUtils.ts:568–573`) | `element.onmousedown` |
| `qsi-mouseup` | `ON_MOUSE_UP = "mouseup"` (`libs/enums/E_DATA_MARKER.ts:15`) | `detectMouseUpHandlers` (`rootUtils.ts:561–566`) | `element.onmouseup` |

Имя атрибута — `qsi-` + значение enum (`getAttrName`, `rootUtils.ts:121–123`):

```html
<button qsi-mousedown="onPress" qsi-mouseup="onRelease">…</button>
```

Детектор вызывает `getFunctionName(rootElement, element, marker)`
(`rootUtils.ts:624–632`): пустое значение → `""`, handler не навешивается;
иначе элемент регистрируется через `bindElementToMethod` и атрибут снимается
(`removeAttr`). `bindElementToMethod` (`rootUtils.ts:652–664`) добавляет
элемент в `method.htmlElements[ahe_nmr]` и сбрасывает его при `beforeDestroy$`;
нет метода в `ahe_cmt` — молча возвращается (`rootUtils.ts:653–655`).

Навешанный handler вызывает `execute(rootElement, functionName, evt)`
(`rootUtils.ts:495–497`): `rootElement.ahe_cmt[functionName](evt)` — событие
передаётся как единственный аргумент `evt`; существование метода не проверяется.
В `handleInjections` (`rootUtils.ts:203–220`) события идут после
`inject_to`/`channel`/`src`; `mouseup` (`209`) — раньше `mousedown` (`210`),
`if`/`cls` — после всех событий.

## Example

Единственные живые примеры обоих операторов — одна кнопка поиска в
`app/zoostore_test_project/src/modules/elements/account_page/account_page.html:83–86`
(счётчики в `app/**/*.html`: `qsi-mousedown` — 1, `qsi-mouseup` — 1):

```html
<button qsi-mousedown="onSearchMousedown"
        qsi-mouseup="onSearchMouseup"
        qsi-keyup="onSearchKeyup"
        class="btn_search">🔍 {{txtSearchBtn}}</button>
```

Методы — `app/zoostore_test_project/src/modules/elements/account_page/account_page.ts:279`
и `:283`; оба принимают `MouseEvent`, `onSearchMouseup` дополнительно
выполняет поиск по `searchQuery` и вызывает `detectChanges()` (`:286–290`).

## Edge cases

- **Атрибут снимается при детекте** (`rootUtils.ts:628–629`): в итоговом DOM
  `qsi-mousedown`/`qsi-mouseup` нет, handler уже стоит свойством
  `onmousedown`/`onmouseup`, а не через `addEventListener`.
- **Пустое значение** — `getFunctionName` возвращает `""`, детектор возвращает
  `""` без handler (`rootUtils.ts:562–563`, `569–570`).
- **Метод отсутствует в `ahe_cmt`** — `bindElementToMethod` молчит
  (`rootUtils.ts:653–655`), но `execute` без проверки вызовет
  `ahe_cmt[functionName](evt)` и упадёт при нажатии/отпускании
  (`rootUtils.ts:495–497`).
- **Оба атрибута на одном элементе** — независимы; `mouseup` детектируется
  раньше `mousedown` (`rootUtils.ts:209–210`), порядок срабатывания задают
  сами события. Pairing «нажатие → отпускание» runtime не проверяет.
- **Вместе с другими событиями** — например, `qsi-keyup` на той же кнопке
  (`account_page.html:85`): каждый детектор навешивает своё свойство
  независимо, порядок детекции — `mouseup`/`mousedown` раньше `keyup`
  (`rootUtils.ts:209–210` против `213`).

## Common mistakes

- Путать `mousedown`/`mouseup` с `mouseenter`/`mouseleave`: первые — нажатие
  и отпускание кнопки (`rootUtils.ts:561–573`), вторые — вход и выход
  указателя (`rootUtils.ts:547–559`); это отдельные операторы.
- Писать вызов вместо имени: `qsi-mousedown="onPress()"` — значение
  используется как ключ `ahe_cmt[functionName]` (`rootUtils.ts:495–497`),
  скобки не парсятся и метод не найдётся.
- Ожидать, что `evt` несёт данные из атрибута: передаётся только нативное
  событие (`rootUtils.ts:495–497`).
- Искать handler в готовом HTML: атрибут снимается runtime (`rootUtils.ts:628–629`).
