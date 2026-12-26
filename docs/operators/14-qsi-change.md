# `qsi-change`

Изменение значения элемента через один механизм событий: значение атрибута — только имя метода контроллера, runtime навешивает handler-свойство `onchange`.

## Syntax

| Атрибут | Enum | Детектор | Handler-свойство |
|---|---|---|---|
| `qsi-change` | `ON_CHANGE = "change"` (`libs/enums/E_DATA_MARKER.ts:7`) | `detectChangeHandlers` (`libs/elements/rootElements/rootUtils.ts:617–622`) | `element.onchange` |

Имя атрибута — `qsi-` + значение enum (`getAttrName`, `rootUtils.ts:121–123`):

```html
<input qsi-change="onChange">
```

Детектор вызывает `getFunctionName(rootElement, element, marker)` (`rootUtils.ts:624–632`): пустое значение → `""`, handler не навешивается; иначе элемент регистрируется через `bindElementToMethod` и атрибут снимается (`removeAttr`). `bindElementToMethod` (`rootUtils.ts:652–664`) добавляет элемент в `method.htmlElements[ahe_nmr]` и сбрасывает его при `beforeDestroy$`; нет метода в `ahe_cmt` — молча возвращается (`rootUtils.ts:653–655`).

Навешанный handler вызывает `execute(rootElement, functionName, evt)` (`rootUtils.ts:495–497`): `rootElement.ahe_cmt[functionName](evt)` — событие передаётся как единственный аргумент `evt`; существование метода не проверяется. Тип `evt` — союз `MouseEvent | KeyboardEvent | Event` (`rootUtils.ts:495`); в примерах для `change` используется `Event` и `evt.target.value`.

В `handleInjections` (`rootUtils.ts:203–220`) события идут после `inject_to`/`channel`/`src`; `change` (`217`) — последнее событие, перед `detectElementHandlers` (`218`) и `if`/`cls` (`219–220`). Runtime не добавляет фильтрации или debounce: срабатывает нативное событие `change`.

## Example

Живой пример — `app/zoostore_test_project/src/modules/elements/account_page/account_page.html:82` (счётчик в `app/**/*.html`: `qsi-change` — 4):

```html
<input type="text" placeholder="Введите номер заказа или дату..."
       qsi-inject_to="searchQuery"
       qsi-keydown="onSearchKeydown"
       qsi-change="onSearchChange">
```

Метод — `app/zoostore_test_project/src/modules/elements/account_page/account_page.ts:273`: принимает `Event`, берёт `event.target as HTMLInputElement` и читает `target.value`. На том же элементе `qsi-inject_to` детектируется раньше события (`rootUtils.ts:203` против `217`).

Другие примеры: `app/tick_generator/src/modules/elements/main/main.html:58` (`setCustomFps`, `main.ts:91` — `+evt.target.value` и `setFPS`); `app/optimized_project/src/modules/elements/main/main_1.html:21` (`changeInput`, `main_1.ts:47`, рядом `qsi-keydown="keyDownInput"`); `app/simple_table/src/modules/elements/cell/cell.html:8` (`onChange`, `cell.ts:59` — без параметра, завершает редактирование через `setData()` и `detectChanges()`).

## Edge cases

- **Атрибут снимается при детекте** (`rootUtils.ts:628–629`): в итоговом DOM `qsi-change` нет, handler уже стоит свойством `onchange`, а не через `addEventListener`.
- **Пустое значение** — `getFunctionName` возвращает `""`, детектор возвращает `""` без handler (`rootUtils.ts:618–619`).
- **Метод отсутствует в `ahe_cmt`** — `bindElementToMethod` молчит (`rootUtils.ts:653–655`), но `execute` без проверки вызовет `ahe_cmt[functionName](evt)` и упадёт при изменении значения (`rootUtils.ts:495–497`).
- **Параметр не обязателен**: `execute` всегда передаёт `evt` (`rootUtils.ts:495–497`), но метод может его не принимать — как `onChange()` в `cell.ts:59`; лишнее значение в JS просто игнорируется.
- **Порядок детекции не равен порядку срабатывания**: `change` детектируется последним среди событий (`rootUtils.ts:217`), а срабатывает по нативному событию; вместе с `qsi-keydown`/`qsi-keyup` на одном элементе обработчики независимы.

## Common mistakes

- Писать вызов вместо имени: `qsi-change="onChange()"` — значение используется как ключ `ahe_cmt[functionName]` (`rootUtils.ts:495–497`), скобки не парсятся и метод не найдётся.
- Ожидать срабатывание при каждом вводе символа: runtime навешивает только нативное `onchange` (`rootUtils.ts:620`); для ввода посимвольно в примерах используется `qsi-keydown` (`account_page.html:81`, `cell.html:10`).
- Читать значение из поля контроллера вместо `evt.target`: в примерах значение берётся из события — `event.target.value` (`account_page.ts:273–275`, `main.ts:91–92`), а не из `qsi-inject_to`.
- Искать handler в готовом HTML: атрибут снимается runtime (`rootUtils.ts:628–629`).
