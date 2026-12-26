# `qsi-keydown` и `qsi-keyup`

Клавиши вниз и вверх через один механизм событий: значение атрибута — только имя метода контроллера, runtime навешивает handler-свойство.

## Syntax

| Атрибут | Enum | Детектор | Handler-свойство |
|---|---|---|---|
| `qsi-keydown` | `ON_KEY_DOWN = "keydown"` (`libs/enums/E_DATA_MARKER.ts:8`) | `detectKeyDownHandlers` (`libs/elements/rootElements/rootUtils.ts:582–587`) | `element.onkeydown` |
| `qsi-keyup` | `ON_KEY_UP = "keyup"` (`libs/enums/E_DATA_MARKER.ts:9`) | `detectKeyUpHandlers` (`rootUtils.ts:589–594`) | `element.onkeyup` |

Имя атрибута — `qsi-` + значение enum (`getAttrName`, `rootUtils.ts:121–123`):

```html
<input qsi-keydown="onKeyDown" qsi-keyup="onKeyUp">
```

Детектор вызывает `getFunctionName(rootElement, element, marker)` (`rootUtils.ts:624–632`): пустое значение → `""`, handler не навешивается; иначе элемент регистрируется через `bindElementToMethod` и атрибут снимается (`removeAttr`). `bindElementToMethod` (`rootUtils.ts:652–664`) добавляет элемент в `method.htmlElements[ahe_nmr]` и сбрасывает его при `beforeDestroy$`; нет метода в `ahe_cmt` — молча возвращается (`rootUtils.ts:653–655`).

Навешанный handler вызывает `execute(rootElement, functionName, evt)` (`rootUtils.ts:495–497`): `rootElement.ahe_cmt[functionName](evt)` — событие передаётся как единственный аргумент `evt`; существование метода не проверяется. Тип `evt` — союз `MouseEvent | KeyboardEvent | Event` (`rootUtils.ts:495`); для клавиатуры в примерах — `KeyboardEvent` и `evt.key`. В `handleInjections` (`rootUtils.ts:203–220`) события идут после `inject_to`/`channel`/`src`; `keydown` (`212`) — раньше `keyup` (`213`), `if`/`cls` — после всех событий.

## Example

Лучший живой пример обоих операторов на одном элементе — `app/zoostore_test_project/src/modules/elements/catalog_page/catalog_page.html:7–8` (счётчики в `app/**/*.html`: `qsi-keydown` — 4, `qsi-keyup` — 2):

```html
<input type="text" placeholder="Поиск товаров..." qsi-inject_to="searchQuery" qsi-keydown="onSearchKeydown" qsi-keyup="onSearchKeyup">
```

Методы — `app/zoostore_test_project/src/modules/elements/catalog_page/catalog_page.ts:66` и `:75`; оба принимают `KeyboardEvent`: `keydown` реагирует только на `event.key === "Enter"`, `keyup` — debounce поиска на 200 мс.

Другие примеры: только `keydown` — `app/simple_table/src/modules/elements/cell/cell.html:10` (`onKeyDown`, `cell.ts:51`, Enter завершает редактирование) и `app/optimized_project/src/modules/elements/main/main_1.html:21` (`keyDownInput`, `main_1.ts:41`); в `account_page.html:81` и `:85` `keydown` стоит на `input`, а `keyup` — на кнопке поиска.

## Edge cases

- **Атрибут снимается при детекте** (`rootUtils.ts:628–629`): в итоговом DOM `qsi-keydown`/`qsi-keyup` нет, handler уже стоит свойством `onkeydown`/`onkeyup`, а не через `addEventListener`.
- **Пустое значение** — `getFunctionName` возвращает `""`, детектор возвращает `""` без handler (`rootUtils.ts:584`, `591`).
- **Метод отсутствует в `ahe_cmt`** — `bindElementToMethod` молчит (`rootUtils.ts:653–655`), но `execute` без проверки вызовет `ahe_cmt[functionName](evt)` и упадёт при нажатии клавиши (`rootUtils.ts:495–497`).
- **Оба атрибута на одном элементе** — независимы; `keydown` детектируется раньше `keyup` (`rootUtils.ts:212–213`), порядок срабатывания задают сами события. Фильтр по клавише (`evt.key`) runtime не делает — только метод.
- **Вместе с другими атрибутами** — `qsi-inject_to` на том же `input` (`catalog_page.html:6`): инъекция детектируется раньше событий (`rootUtils.ts:203` против `212–213`).

## Common mistakes

- Писать вызов вместо имени: `qsi-keydown="onKeyDown()"` — значение используется как ключ `ahe_cmt[functionName]` (`rootUtils.ts:495–497`), скобки не парсятся и метод не найдётся.
- Путать `keydown` и `keyup`: первый срабатывает при нажатии, второй — при отпускании (`rootUtils.ts:582–594`); порядок детекции не равен порядку срабатывания.
- Придумывать `qsi-input` для «на каждое нажатие»: такого члена нет в `libs/enums/E_DATA_MARKER.ts`, поэтому живой поиск в `catalog_page` построен на `keydown`/`keyup` (`catalog_page.ts:66`, `:75`).
- Ожидать, что runtime сам отсеет клавиши или сделает `preventDefault`: передаётся только нативное событие (`rootUtils.ts:495–497`), проверка `evt.key` — в методе.
- Искать handler в готовом HTML: атрибут снимается runtime (`rootUtils.ts:628–629`).
