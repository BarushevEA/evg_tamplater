# `qsi-scroll` и `qsi-wheel`

Два события одного механизма: значение атрибута — только имя метода контроллера, runtime навешивает handler-свойство `onscroll` / `onwheel`. Живых примеров в `app/` нет — оба оператора реализованы, но помечены фантомами (`spec.md` §6.3).

## Syntax

| Атрибут | Enum | Детектор | Handler-свойство |
|---|---|---|---|
| `qsi-scroll` | `ON_SCROLL = "scroll"` (`libs/enums/E_DATA_MARKER.ts:11`) | `detectScrollHandlers` (`libs/elements/rootElements/rootUtils.ts:603–608`) | `element.onscroll` |
| `qsi-wheel` | `ON_WHEEL = "wheel"` (`libs/enums/E_DATA_MARKER.ts:12`) | `detectWheelHandlers` (`rootUtils.ts:610–615`) | `element.onwheel` |

Имя атрибута — `qsi-` + значение enum (`getAttrName`, `rootUtils.ts:121–123`):

```html
<div qsi-scroll="onScroll"></div>
<div qsi-wheel="onWheel"></div>
```

Общий механизм событий. Детектор вызывает `getFunctionName(rootElement, element, marker)` (`rootUtils.ts:624–632`): пустое значение → `""`, handler не навешивается; иначе элемент регистрируется через `bindElementToMethod` и атрибут снимается (`removeAttr`, `rootUtils.ts:628–629`). `bindElementToMethod` (`rootUtils.ts:652–664`) добавляет элемент в `method.htmlElements[ahe_nmr]` и сбрасывает его при `beforeDestroy$`; нет метода в `ahe_cmt` — молча возвращается (`rootUtils.ts:653–655`).

Навешанный handler вызывает `execute(rootElement, functionName, evt)` (`rootUtils.ts:495–497`): `rootElement.ahe_cmt[functionName](evt)` — событие передаётся как единственный аргумент `evt`; существование метода не проверяется. Тип `evt` в сигнатуре `execute` — союз `MouseEvent | KeyboardEvent | Event` (`rootUtils.ts:495`).

В `handleInjections` (`rootUtils.ts:203–220`) события идут после `inject_to`/`channel`/`src`: `scroll` — `rootUtils.ts:215`, `wheel` — `rootUtils.ts:216`, перед `change` (`217`) и `if`/`cls` (`219–220`). Runtime не добавляет debounce, throttle или `passive` — handler навешивается прямым присваиванием свойству (`rootUtils.ts:606`, `613`).

## Example

**Без примеров в `app/`** — grep-verify: `grep -rn 'qsi-scroll\|qsi-wheel' app --include='*.html'` даёт 0 совпадений для обоих операторов. Пример ниже — **только из `README.md`** (вторичный источник, `README.md:303–304`), это не пример из `app/` и не проверенная живая сборка:

```text
qsi-scroll="functionName": Calls functionName when the element is scrolled.
qsi-wheel="functionName": Calls functionName when the mouse wheel is rolled over the element.
```

Различие по `README.md`: `qsi-scroll` — факт прокрутки элемента, `qsi-wheel` — движение колесика мыши над элементом. Имя `functionName` в `README.md` — placeholder, а не имя реального метода из репозитория.

## Edge cases

- **Атрибут снимается при детекте** (`rootUtils.ts:628–629`): в итоговом DOM `qsi-scroll`/`qsi-wheel` нет, handler уже стоит свойством `onscroll`/`onwheel`, а не через `addEventListener`.
- **Пустое значение** — `getFunctionName` возвращает `""`, детектор возвращает `""` без handler (`rootUtils.ts:604–605`, `611–612`).
- **Метод отсутствует в `ahe_cmt`** — `bindElementToMethod` молчит (`rootUtils.ts:653–655`), но `execute` без проверки вызовет `ahe_cmt[functionName](evt)` и упадёт при событии (`rootUtils.ts:495–497`).
- **Параметр не обязателен**: `execute` всегда передаёт `evt` (`rootUtils.ts:495–497`), но метод может его не принимать — лишнее значение в JS просто игнорируется.
- **Порядок детекции не равен порядку срабатывания**: `scroll` и `wheel` детектируются подряд (`rootUtils.ts:215–216`), а срабатывают по нативным событиям; на одном элементе оба обработчика независимы.

## Common mistakes

- Выдумывать пример из `app/` для `qsi-scroll`/`qsi-wheel`: таких примеров нет (0), единственный источник — `README.md:303–304`.
- Путать `qsi-scroll` и `qsi-wheel`: первый реагирует на прокрутку элемента, второй — на движение колесика над ним (`README.md:303–304`); детекторы и handler-свойства разные (`rootUtils.ts:603–608` против `610–615`).
- Писать вызов вместо имени: `qsi-scroll="onScroll()"` — значение используется как ключ `ahe_cmt[functionName]` (`rootUtils.ts:495–497`), скобки не парсятся и метод не найдётся.
- Ожидать debounce/throttle от runtime: навешивание — прямое присваивание `onscroll`/`onwheel` (`rootUtils.ts:606`, `613`), сдерживание частоты — только в самом методе.
- Искать handler в готовом HTML: атрибут снимается runtime (`rootUtils.ts:628–629`).
