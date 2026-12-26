# Внутреннее и зарезервированное: `qsi-i`, пустые стабы, неизвестные `qsi-*`

Внутренний (internal) и зарезервированный материал: `qsi-i` — runtime-only
атрибут, а не авторский оператор; `appText.ts` и `qsiBind.ts` — пустые
стабы без lifecycle; неизвестные `qsi-*` — только dev-диагностика.
Авторских примеров в `app/` для этих тем нет — не выдумывать.

## Syntax

`qsi-i` — имя атрибута = `qsi-` + значение `E_DATA_MARKER.INFO = "i"`
(`libs/enums/E_DATA_MARKER.ts:2`; `getAttrName` — `qsi-${marker}`,
`libs/elements/rootElements/rootUtils.ts:121–123`). Авторской формы
записи нет: атрибут ставит только runtime через
`setAttr(child, E_DATA_MARKER.INFO, ...)` в `handleInjections`
(`rootUtils.ts:171–227`) — например, `actions + "var]"` (`:194`),
`actions + "bind]"` (`:199`), `actions.trim() + "]"` (`:183`, `:221`),
а также `"[ifp]"` (`:313`) и `` `[for-of]` `` (`:355`).

Пустые стабы — это только объявления классов, по 2 строки каждый:
`QSI_APP_ROOT_AppTxt` в `libs/elements/rootElements/appText.ts` и
`QSI_APP_ROOT_QsiBind` в `libs/elements/rootElements/qsiBind.ts`.
Всё поведение `txt-val` и `qsi-bind` — в `rootUtils.ts`
(`detectVariables` / `detectBindVariables`).

Неизвестные `qsi-*` проверяет `warnUnknownQsiAttrs`
(`rootUtils.ts:129–142`): набор известных — из `E_DATA_MARKER`
(`KNOWN_QSI_ATTRS`, `:125–127`), вызов — из `handleInjections`
(`:174` для каждого ребёнка).

## Example

Живого авторского примера нет: точных вхождений `qsi-i` в
`app/**/*.html` — 0, и в шаблоны его писать нельзя. Единственная
«форма» — код runtime: `handleInjections` после детекта ставит
`qsi-i` со списком выполненных действий (см. Syntax), а
`getFreeChildren` (`rootUtils.ts:445–447`) при этом исключает уже
обработанных потомков:

```typescript
return parent.querySelectorAll(
    `*:not([${getAttrName(E_DATA_MARKER.INFO)}])` // qsi-i
);
```

Для стабов пример тоже только из кода: `export class QSI_APP_ROOT_AppTxt {}`
и `export class QSI_APP_ROOT_QsiBind {}` — без методов и хуков.

## Edge cases

- `qsi-i` — внутренний маркер обработки, а не значение из шаблона:
  его появление означает, что runtime уже прогнал детекторы по
  элементу; `getFreeChildren` (`:445–447`) именно по нему отличает
  свободные потомки от обработанных.
- В `warnUnknownQsiAttrs` (`:130`) первым делом стоит
  `if (!isDevMode) return;`: `isDevMode` =
  `process.env.NODE_ENV !== "production"` (`libs/env/env.ts:19`).
  В dev — `console.warn` с именем атрибута и списком известных
  `qsi-*`; в production — молчание, атрибут игнорируется.
- Проверка неизвестных идёт только на детектируемых детектором
  потомках (`handleInjections`, `:174`); `templateHandler.js`
  атрибуты не валидирует — ошибка опечатки всплывёт только как
  dev-warning в консоли, а не как ошибка сборки.
- Стабы не регистрируют ничего сами: ни `connectedCallback`, ни
  других хуков в `appText.ts` / `qsiBind.ts` нет.

## Common mistakes

- Писать `qsi-i` в шаблонах или считать его одним из 19 публичных
  операторов: это внутренний `INFO = "i"`, runtime-only.
- Описывать `appText.ts` / `qsiBind.ts` как классы с lifecycle
  (например, `connectedCallback`): оба — пустые `export class`,
  поведение — в `rootUtils.ts`.
- Обещать, что неизвестный `qsi-*` «поймается на сборке» или
  упадёт в production: в dev есть только `console.warn`
  (`warnUnknownQsiAttrs`, `:129–142`), в production — тишина.
- Приводить выдуманный шаблон с `qsi-i`: в `app/` точных
  использований нет (0), есть только места, где runtime его ставит.
