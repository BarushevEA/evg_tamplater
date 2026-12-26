# `qsi-inject_to`

Прямая ссылка на DOM-элемент из контроллера: атрибут регистрирует
элемент в поле контроллера по имени. Предпочтительнее legacy `qsi-handle`
для одиночных элементов (`README.md:412, 416–418`).

## Syntax

| Атрибут | Enum | Детектор |
|---|---|---|
| `qsi-inject_to` | `INJECT_TO = "inject_to"` (`libs/enums/E_DATA_MARKER.ts:4`) | `detectInjections` (`libs/elements/rootElements/rootUtils.ts:524–529`) |

```html
<input qsi-inject_to="inputField">
<app-main qsi-inject_to="main"></app-main>
```

Значение — только имя поля контроллера, без скобок и `!`.
`detectInjections` читает имя через `getFieldName` и, если имя непустое,
делает `rootElement.ahe_cmt[injectionName] = element` (`rootUtils.ts:525–527`).
`ahe_cmt` — экземпляр контроллера, созданный как `new options.element(this)`
(`libs/elements/rootElements/RootHtmlElement.ts:72`), поэтому значение
перезаписывает объявленное поле класса. В `handleInjections` детектор
вызывается первым среди детекторов одного элемента (`rootUtils.ts:203`),
после early return для `txt-val`/`qsi-bind` (`rootUtils.ts:193–201`).
Это только регистрация ссылки: обработчики не навешиваются
(`rootUtils.ts:524–529`).

## Example

`app/todo_demo/src/modules/elements/tasks_page/tasks_page.html:3`:

```html
<input class="tasks_input" qsi-inject_to="inputField" placeholder="New task...">
```

Поле объявлено в контроллере (`tasks_page.ts:9`) и читается напрямую
(`tasks_page.ts:34, 36`):

```typescript
inputField!: HTMLInputElement;
const value = this.inputField ? this.inputField.value : "";
```

Второй пример — custom-элемент: `app/home_organizer/src/modules/elements/root.html:4`
(`<app-main qsi-inject_to="main">`), поле `main!: HTMLElement`
(`appRoot.ts:13`), затем `this.root.getChannel(this.main)` (`appRoot.ts:41–42`).
Всего в `app/**/*.html` — 22 вхождения `qsi-inject_to`.

## Edge cases

- **Пустое значение** — `getFieldName` возвращает `""`, детектор
  возвращает `""` и ничего не регистрирует (`rootUtils.ts:634–636, 526`).
- **Атрибут снимается** при детекте: `getFieldName` вызывает `removeAttr(element, marker)`
  (`rootUtils.ts:638`); в готовом HTML `qsi-inject_to` не найти.
- **Без ограничения на custom-элементы**: проверки `ahe_isCustomAppElement`
  в `detectInjections` нет (в отличие от `qsi-channel`, `rootUtils.ts:534`)
  — подходят и `<input>`, и `<app-*>`.
- **Дубликат имени** — защита отсутствует: второе вхождение перезаписывает
  первое (`rootUtils.ts:527`), порядок — обход `detectInjectedData` (`rootUtils.ts:164–168`).
- **Только элемент, не значение**: для `<input>` читать `.value` нужно вручную,
  как в `tasks_page.ts:34, 36`.
- **Совместно с `qsi-for`** на том же элементе не работает как ожидают: клоны
  копируют только `qsi-if` (`rootUtils.ts:393–394`), а при нескольких детях
  `handleInjections` идёт веткой только с `detectIfConditions`
  (`rootUtils.ts:178–189`).

## Common mistakes

- Писать вызов вместо имени: `qsi-inject_to="inputField()"` — скобки
  не парсятся, ключ берётся как есть (`rootUtils.ts:525, 527`).
- Путать с `qsi-handle` (группа элементов по методу) и с `qsi-channel`
  (custom-only, в `ahe_cmt` кладётся `IChannel`, а не элемент,
  `rootUtils.ts:534–536`): `qsi-inject_to` даёт сам `HTMLElement`.
- Ожидать реактивного обновления при `detectChanges`: детектор только
  регистрирует ссылку и не добавляет запись в списки `change*`
  (`rootUtils.ts:524–529`).
- Забывать объявить поле в контроллере с типом и `!`
  (`tasks_page.ts:9`, `appRoot.ts:13`) или пользоваться другим именем,
  чем в шаблоне.
