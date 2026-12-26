# `qsi-mousemove`

Реализованный, но не используемый и не задокументированный оператор: значение атрибута — только имя метода контроллера, runtime навешивает handler-свойство `onmousemove`. Живых примеров в `app/` нет — фантом (`spec.md` §6.3).

## Syntax

| Атрибут | Enum | Детектор | Handler-свойство |
|---|---|---|---|
| `qsi-mousemove` | `ON_MOUSE_MOVE = "mousemove"` (`libs/enums/E_DATA_MARKER.ts:17`) | `detectMouseMoveHandlers` (`libs/elements/rootElements/rootUtils.ts:575–580`) | `element.onmousemove` |

Имя атрибута — `qsi-` + значение enum (`getAttrName`, `rootUtils.ts:121–123`):

```html
<div qsi-mousemove="onMouseMove"></div>
```

Общий механизм событий. Детектор вызывает `getFunctionName(rootElement, element, marker)` (`rootUtils.ts:624–632`): пустое значение → `""`, handler не навешивается; иначе элемент регистрируется через `bindElementToMethod` и атрибут снимается (`removeAttr`, `rootUtils.ts:628–629`). `bindElementToMethod` (`rootUtils.ts:652–664`) добавляет элемент в `method.htmlElements[ahe_nmr]` и сбрасывает его при `beforeDestroy$`; нет метода в `ahe_cmt` — молча возвращается (`rootUtils.ts:653–655`).

Навешанный handler вызывает `execute(rootElement, functionName, evt)` (`rootUtils.ts:495–497`): `rootElement.ahe_cmt[functionName](evt)` — событие передаётся как единственный аргумент `evt`; существование метода не проверяется. Тип `evt` в сигнатуре `execute` — союз `MouseEvent | KeyboardEvent | Event` (`rootUtils.ts:495`). Детектор возвращает маркер `"mmv "` (`rootUtils.ts:579`).

В `handleInjections` (`rootUtils.ts:203–220`) события идут после `inject_to`/`channel`/`src`: `mousemove` — `rootUtils.ts:211`, после `mousedown` (`210`) и перед `keydown` (`212`). Runtime не добавляет debounce, throttle или `passive` — handler навешивается прямым присваиванием свойству (`rootUtils.ts:578`).

## Example

**Без примеров в `app/`** — grep-verify: `grep -rho 'qsi-mousemove' app --include='*.html' | wc -l` даёт 0, а `grep -rn 'qsi-mousemove' app` — тоже 0. В `README.md` оператор как обработчик не документирован и примера с ним нет: единственное упоминание — `README.md:513`, строка известных `qsi-*` в примере dev-диагностики неизвестных атрибутов, а не описание `qsi-mousemove`.

Ниже — **только реконструкция из механизма, не пример из репозитория**: как выглядел бы шаблон, если бы оператор применяли. Метод `onMouseMove` в репозитории не существует, это имя-заглушка:

```html
<div qsi-mousemove="onMouseMove"></div>
```

```ts
onMouseMove(evt: MouseEvent) {
  // evt — тот самый аргумент, который передаёт execute (rootUtils.ts:495–497)
}
```

## Edge cases

- **Атрибут снимается при детекте** (`rootUtils.ts:628–629`): в итоговом DOM `qsi-mousemove` нет, handler уже стоит свойством `onmousemove`, а не через `addEventListener`.
- **Пустое значение** — `getFunctionName` возвращает `""`, детектор возвращает `""` без handler (`rootUtils.ts:576–577`).
- **Метод отсутствует в `ahe_cmt`** — `bindElementToMethod` молчит (`rootUtils.ts:653–655`), но `execute` без проверки вызовет `ahe_cmt[functionName](evt)` и упадёт при событии (`rootUtils.ts:495–497`).
- **Параметр не обязателен**: `execute` всегда передаёт `evt` (`rootUtils.ts:495–497`), но метод может его не принимать — лишнее значение в JS просто игнорируется.
- **Имя метода резолвится при событии**: handler захватывает только имя (`rootUtils.ts:578`), а `ahe_cmt[functionName]` читается в момент вызова, а не при детекте.
- **Порядок детекции не равен порядку срабатывания**: `mousemove` детектируется один раз при компиляции (`rootUtils.ts:211`), а срабатывает по каждому нативному движению мыши над элементом; сдерживания частоты в runtime нет.

## Common mistakes

- Выдумывать пример из `app/` или `README.md` для `qsi-mousemove`: таких примеров нет (0), а `README.md:513` — лишь список известных атрибутов.
- Путать `qsi-mousemove` с `qsi-mouseenter`/`qsi-mouseleave` (срабатывают при входе в элемент и выходе из него, детекторы `rootUtils.ts:554–559` и `547–552`) и с `qsi-mousedown`/`qsi-mouseup` (нажатие/отпускание кнопки, `rootUtils.ts:568–573` и `561–566`): `mousemove` срабатывает при каждом движении над элементом.
- Писать вызов вместо имени: `qsi-mousemove="onMouseMove()"` — значение используется как ключ `ahe_cmt[functionName]` (`rootUtils.ts:495–497`), скобки не парсятся и метод не найдётся.
- Ожидать debounce/throttle от runtime: навешивание — прямое присваивание `onmousemove` (`rootUtils.ts:578`), сдерживание частоты — только в самом методе.
- Искать handler в готовом HTML: атрибут снимается runtime (`rootUtils.ts:628–629`).
