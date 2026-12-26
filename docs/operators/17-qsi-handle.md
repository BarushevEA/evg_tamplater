# `qsi-handle` (legacy)

Legacy-способ привязать элемент к методу контроллера, чтобы потом
получить все такие элементы сразу. Предпочтительный аналог — `qsi-inject_to` (`README.md:382–418`).

## Syntax

| Атрибут | Enum | Детектор |
|---|---|---|
| `qsi-handle` | `ON_HANDLE = "handle"` (`libs/enums/E_DATA_MARKER.ts:18`) | `detectElementHandlers` (`libs/elements/rootElements/rootUtils.ts:643–650`) |

```html
<div qsi-handle="handleElement">1</div>
<div qsi-handle="handleElement">2</div>
```

Значение — только имя метода. Детектор читает его через `getAttr`, вызывает
`bindElementToMethod` и снимает атрибут (`rootUtils.ts:644–648`); в
`handleInjections` он после детекторов событий (`rootUtils.ts:218`).

В отличие от событий (`qsi-click` и др.), `detectElementHandlers` **не**
навешивает `on*`-handler и **не** вызывает метод: нет `element.onclick = …`
и нет `execute(...)`. Привязка — только регистрация: `bindElementToMethod`
(`rootUtils.ts:652–664`) кладёт элемент в `method.htmlElements[ahe_nmr]`
(`rootUtils.ts:656–657, 663`). Группа достаётся вручную через
`this.root.getElementsBoundToMethod(this.<метод>)` (`RootHtmlElement.ts:235–241`).

## Example

Живой пример — `app/optimized_project/src/modules/elements/main/main_1.html:10–18`
(счётчик в `app/**/*.html`: `qsi-handle` — 5):

```html
<div qsi-handle="handleElement">1</div>
<div qsi-handle="handleElement">2</div>
<div qsi-handle="handleElementExtra">3</div>
<span qsi-handle="handleElementExtra"></span>
```

Метод вызывается явно из контроллера (`main_1.ts:27–28`):

```typescript
handleElement() {
    const elements = this.root.getElementsBoundToMethod(this.handleElement);
    for (const element of elements) {
        element.innerHTML = ` handled ${this.counter}`;
    }
}
```

Это `main_1.ts:53–59`; `handleElementExtra` — аналогично, `main_1.ts:61–67`.
Передаётся ссылка на функцию (`this.handleElement`), а не строка.

## Edge cases

- **Пустое значение** — детектор возвращает `""`, ничего не регистрирует
  (`rootUtils.ts:644–645`).
- **Метод отсутствует в `ahe_cmt`** — `bindElementToMethod` молча
  возвращается (`rootUtils.ts:653–655`); атрибут при этом уже снят.
- **Группировка по методу и экземпляру**: элементы накапливаются в
  порядке детекта в `htmlElements[ahe_nmr]` (`rootUtils.ts:657, 663`);
  другой `ahe_nmr` или отсутствие записи дадут `[]`
  (`RootHtmlElement.ts:236–239`).
- **Сброс при уничтожении**: подписка на `beforeDestroy$` обнуляет
  `method.htmlElements = {}` (`rootUtils.ts:659–661`); атрибут при
  детекте снимается (`rootUtils.ts:648`).

## Common mistakes

- Представлять `qsi-handle` предпочтительным способом: это legacy,
  предпочтителен `qsi-inject_to` (`README.md:382–418`); ожидать, что метод
  вызовется сам по событию — детектор не навешивает `on*` и не вызывает
  `execute` (`rootUtils.ts:643–650`), метод вызывается вручную (`main_1.ts:27–28`).
- Передавать строку вместо ссылки на метод:
  `getElementsBoundToMethod("handleElement")` не найдёт `htmlElements`
  и вернёт `[]` (`RootHtmlElement.ts:236–237`).
- Писать вызов вместо имени: `qsi-handle="handleElement()"` — значение
  используется как ключ `ahe_cmt[functionName]` (`rootUtils.ts:653`),
  скобки не парсятся; искать привязку в готовом HTML тоже нельзя —
  атрибут снимается runtime (`rootUtils.ts:648`).
