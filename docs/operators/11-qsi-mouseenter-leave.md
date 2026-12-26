# `qsi-mouseenter` и `qsi-mouseleave`

Вход указателя в элемент и выход из него через один механизм событий:
значение атрибута — только имя метода контроллера, runtime навешивает
handler-свойство.

## Syntax

| Атрибут | Enum | Детектор | Handler-свойство |
|---|---|---|---|
| `qsi-mouseenter` | `ON_MOUSE_ENTER = "mouseenter"` (`libs/enums/E_DATA_MARKER.ts:14`) | `detectMouseEnterHandlers` (`libs/elements/rootElements/rootUtils.ts:554–559`) | `element.onmouseenter` |
| `qsi-mouseleave` | `ON_MOUSE_LEAVE = "mouseleave"` (`libs/enums/E_DATA_MARKER.ts:13`) | `detectMouseLeaveHandlers` (`libs/elements/rootElements/rootUtils.ts:547–552`) | `element.onmouseleave` |

Имя атрибута — `qsi-` + значение enum (`getAttrName`, `rootUtils.ts:121–123`):

```html
<div qsi-mouseenter="onMouseEnter" qsi-mouseleave="onMouseLeave">…</div>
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
`inject_to`/`channel`/`src`; `mouseleave` (`207`) — раньше `mouseenter` (`208`),
`if`/`cls` — после всех событий.

## Example

Единственный живой пример `qsi-mouseenter` и один из двух `qsi-mouseleave` —
`app/zoostore_test_project/src/modules/elements/category_tab/category_tab.html:1`
(счётчики в `app/**/*.html`: `qsi-mouseenter` — 1, `qsi-mouseleave` — 2):

```html
<div class="category_tab" qsi-cls="isActive?category_tab_active:isHovered?category_tab_hover:"
     qsi-mouseenter="onMouseEnter" qsi-mouseleave="onMouseLeave" qsi-click="select">
```

Методы — `app/zoostore_test_project/src/modules/elements/category_tab/category_tab.ts:51`
и `:56`. Второй `qsi-mouseleave` — `app/simple_table/src/modules/elements/cell/cell.html:4`
(без `qsi-mouseenter`), метод `onMouseLeave` —
`app/simple_table/src/modules/elements/cell/cell.ts:65`.

## Edge cases

- **Атрибут снимается при детекте** (`rootUtils.ts:628–629`): в итоговом DOM
  `qsi-mouseenter`/`qsi-mouseleave` нет, handler уже стоит свойством
  `onmouseenter`/`onmouseleave`, а не через `addEventListener`.
- **Пустое значение** — `getFunctionName` возвращает `""`, детектор возвращает
  `""` без handler (`rootUtils.ts:548–549`, `555–556`).
- **Метод отсутствует в `ahe_cmt`** — `bindElementToMethod` молчит
  (`rootUtils.ts:653–655`), но `execute` без проверки вызовет
  `ahe_cmt[functionName](evt)` и упадёт при входе/выходе (`rootUtils.ts:495–497`).
- **Оба атрибута на одном элементе** — независимы; `mouseleave` детектируется
  раньше `mouseenter` (`rootUtils.ts:207–208`), но порядок срабатывания
  задают сами события, а не детекция.
- **Вместе с `qsi-cls`** — события детектируются раньше (`rootUtils.ts:207–208`
  против `220`), но это не гарантирует, что состояние обновится до следующего
  `detectChanges`.

## Common mistakes

- Путать `mouseenter`/`mouseleave` с `mousedown`/`mouseup`: первые — вход и
  выход указателя (`rootUtils.ts:547–559`), вторые — нажатие и отпускание
  кнопки (`rootUtils.ts:561–573`); это отдельные операторы `qsi-mouseup` и
  `qsi-mousedown`.
- Писать вызов вместо имени: `qsi-mouseenter="onMouseEnter()"` — значение
  используется как ключ `ahe_cmt[functionName]` (`rootUtils.ts:495–497`),
  скобки не парсятся и метод не найдётся.
- Ожидать, что `evt` несёт данные из атрибута: передаётся только нативное
  событие (`rootUtils.ts:495–497`).
- Искать handler в готовом HTML: атрибут снимается runtime
  (`rootUtils.ts:628–629`).
