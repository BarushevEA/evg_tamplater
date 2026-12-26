# Обзор операторов

Оператор — декларативная связка в шаблоне: атрибут `qsi-*` или тег,
который runtime находит при подключении компонента и превращает в
подписку на данные контроллера или обработчик события. Имя атрибута =
`qsi-` + значение enum `E_DATA_MARKER`
(`libs/elements/rootElements/rootUtils.ts:121-123`,
`libs/enums/E_DATA_MARKER.ts:1-22`). В enum 20 членов, но публичных
операторов 19: `INFO = "i"` (`qsi-i`) ставит только runtime и в
шаблонах не пишется. Значение оператора — имя поля или метода в
`ahe_cmt` контроллера; значение/функция, инверсия `!` и кэш `lastData`
описаны в `02-primitives.md`.

## Категории

| Категория | Операторы |
|---|---|
| Binding и отображение | `qsi-src`, `qsi-if`, `qsi-cls`, `<qsi-bind>`, `<txt-val>` (internal/deprecated) |
| Итерация | `qsi-for` |
| События (12) | `qsi-click`, `qsi-change`, `qsi-keydown`, `qsi-keyup`, `qsi-dblclick`, `qsi-scroll`, `qsi-wheel`, `qsi-mouseleave`, `qsi-mouseenter`, `qsi-mouseup`, `qsi-mousedown`, `qsi-mousemove` |
| Элементы и каналы | `qsi-inject_to`, `qsi-channel`, `qsi-handle` (legacy) |
| Маршрутизация | `<qsi-route>`, `<qsi-subroute>` |
| Оболочка компонентов | `app-*`, `html-block` (runtime-only) |
| Примитивы | значение/функция, `!`, `ahe_cmt`, `lastData`, `clsSeparator`, `txtValBuffer` |

Итого: 19 `qsi-*` + 6 тегов + примитивы. `<txt-val>` — internal/deprecated
для автора: в новых шаблонах не писать, использовать `{{}}` или `<qsi-bind>`;
пул `txtValBuffer` для holder'ов `qsi-if`/`qsi-for` — внутренний механизм runtime.

## Source-of-truth по категориям

Приоритет при конфликте: `libs/` > `app/` > `README.md`.

| Категория | Первичный источник |
|---|---|
| Атрибуты `qsi-*`, детекторы, обновления | `libs/enums/E_DATA_MARKER.ts`; `libs/elements/rootElements/rootUtils.ts` (`handleInjections` 171-227, `detect*` 229-650, `change*` 666-882) |
| Теги `qsi-bind`/`qsi-route`/`qsi-subroute`/`txt-val` | `libs/enums/E_ROOT_TAG.ts:1-6`; `libs/elements/registrator/registerRootElements.ts:8-14`; `libs/elements/rootElements/{qsiBind,appRoute,appSubRoute,appText}.ts` |
| Примитивы | `rootUtils.ts:getDetails` 435-443; `libs/env/env.ts` (`clsSeparator` 6, `txtValBufferLength` 13, `isDevMode` 19) |
| `app-*`, `html-block`, регистрация | `libs/elements/registrator/registrator.ts:21-22` (`HTML_BLOCK`, `ROOT_STYLES`); `libs/elements/rootElements/managers/APP_TAG_NAME.ts` |
| `{{}}` | `libs/js/custom_element/getStringFromFile.js:12-13` (см. `03-interpolation.md`) |

Примеры — из `app/*/src/**/*.html`; `README.md` не упоминает, например, `qsi-mousemove`.

## Порядок детекции

Детекция — в `detectInjectedData` → `handleInjections` (`rootUtils.ts:164-227`):

1. `detectForCycle` (`rootUtils.ts:167`) — `qsi-for` обрабатывается
   до `handleInjections`.
2. Для одиночного ребёнка: `detectVariables` (`txt-val`) и `detectBindVariables` (`qsi-bind`) — с early return (`rootUtils.ts:193-201`).
3. Затем в порядке вызовов `rootUtils.ts:203-220`: `qsi-inject_to` →
   `qsi-channel` → `qsi-src` → 12 событий (`click`, `mouseleave`,
   `mouseenter`, `mouseup`, `mousedown`, `mousemove`, `keydown`,
   `keyup`, `dblclick`, `scroll`, `wheel`, `change`) → `qsi-handle`
   → `qsi-if` → `qsi-cls`.
4. При нескольких детях ветка `children.length > 1` детектит только
   `qsi-if` (`rootUtils.ts:178-188`).

Пример: в `app/counter/src/modules/elements/root.html:9` `qsi-if`
детектируется раньше `qsi-cls`, независимо от порядка атрибутов.

## Edge cases

- Неизвестный `qsi-*` в dev — `console.warn` из `warnUnknownQsiAttrs`
  (`rootUtils.ts:129-142`); в production молча игнорируется.
- `qsi-scroll`, `qsi-wheel`, `qsi-mousemove`: детекторы есть, живых
  примеров в `app/` нет.
- Классы `appText.ts` и `qsiBind.ts` — пустые стабы (по 3 строки);
  поведение тегов живёт в `rootUtils.ts`.

## Mistakes

- Выдумывать атрибуты вида `qsi-*`, которых нет в `E_DATA_MARKER`.
- Описывать `qsi-i` как авторский оператор — он внутренний.
- Писать `<txt-val>` в новом шаблоне: тег internal/deprecated — использовать `{{}}` или `<qsi-bind>`; holder'ы `txt-val` для `qsi-if`/`qsi-for` создаёт runtime из пула `txtValBuffer`, а не автор.
- Описывать `{{}}` как runtime-фичу: это build-time замена на
  `<qsi-bind>` (см. `03-interpolation.md`).
- Описывать lifecycle пустых стабов `appText`/`qsiBind`; брать `README.md` за истину при расхождении с `libs/`.
- Рекомендовать `qsi-handle` вместо `qsi-inject_to` (legacy) и писать `html-block` в шаблоны (runtime-only).
