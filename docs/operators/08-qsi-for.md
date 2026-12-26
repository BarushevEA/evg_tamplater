# `qsi-for`

Повторение custom app-элемента по массиву: один экземпляр на элемент массива.

## Syntax

- Форма: `qsi-for="имя"`, где `имя` — имя массива из `ahe_cmt`
  контроллера родителя. Выражений, индексов и параметра имени item нет.
- Имя атрибута: `qsi-` + значение enum `FOR = "for"`
  (`libs/enums/E_DATA_MARKER.ts:21`).
- Детектор — `detectForCycle` (`libs/elements/rootElements/rootUtils.ts:329-368`),
  вызывается из `handleInjections` (167). Без атрибута или без найденного
  массива возвращает `[element]` и ничего не делает (339-343).
- Gate — только custom app-элементы: `!rootElement.isAppElement(element)`
  → возврат `[element]` (337). `isAppElement` проверяет
  `!!element?.ahe_isCustomAppElement` (`libs/elements/rootElements/RootHtmlElement.ts:287-289`);
  флаг ставится в конструкторе корневого элемента (79).
- Исходный элемент становится `template`, `qsi-for` с него снимается, на
  его месте ставится `txt-val`-holder `cycleParent` (`qsi-i="[for-of]"`,
  345, 355-358), запись уходит в `ahe_ForOfLst` (360-365).
- Экземпляры создаёт `updateForOfChildren` (`rootUtils.ts:374-433`):
  каждый новый — `createElement(template.tagName)` (389), тег берётся
  у шаблона. `qsi-if` с шаблона копируется на новый элемент (393-394).
- Обновление — `changeForOf` (`rootUtils.ts:863-882`): берёт
  `handler[forOf.valueName]` (874), вызывает `updateForOfChildren`, затем
  `handleInjections` для новых (877); ошибка — в `console.error` (878-880).
- Элемент массива доставляется через канал, а не свойство:
  `handleCirclesChannelData` (`rootUtils.ts:370-372`) при `isAppElement`
  вызывает `element.sendMessage(data)`; приёмник читает его через
  `onMessage$`. Отдельного параметра имени item в синтаксисе нет.

## Example

`app/todo_demo/src/modules/elements/tasks_page/tasks_page.html:8` (всего
19 использований `qsi-for` в `app/**/*.html`):

```html
<app-task_item qsi-for="tasks"></app-task_item>
```

`tasks: ITask[]` — поле контроллера (`tasks_page.ts:7`), перезаписывается
из сервиса (13, 20). Каждый экземпляр получает свой `ITask` через канал:

```ts
this.root.onMessage$<ITask>().subscribe((data: ITask) => {
    this.applyTask(data);
});
```

(`app/todo_demo/src/modules/elements/task_item/task_item.ts:21-23`).

## Edge cases

- **Только custom app-элементы.** `qsi-for` на обычном HTML-элементе
  молча игнорируется: детектор возвращает элемент как есть (337).
- **Массив не найден в `ahe_cmt` — молча ничего.** Если
  `ahe_cmt[arrName]` ложно (342-343), шаблон остаётся одиночным, запись
  в `ahe_ForOfLst` не создаётся.
- **Пустой массив при детекте — не отказ.** `updateForOfChildren`
  возвращает пустой список (385), но holder и запись в `ahe_ForOfLst`
  создаются (345, 360-365): заполнение массива подхватит `changeForOf`.
- **Обновление — по дельте.** При росте создаются только недостающие
  экземпляры (387-398), при уменьшении лишние снимаются (403-424).
  Каждому существующему потомку элемент переотправляется через канал
  при каждом обновлении (400-402, 427-429), а не только новому.
- **На обновлении нет проверки на `undefined`.** `changeForOf` передаёт
  `handler[forOf.valueName]` напрямую (874); если поле стало
  `undefined`, `injectedArr.length` (382) бросит исключение, которое
  перехватит и залогирует `changeForOf` (878-880).

## Common mistakes

- Выдумывать параметр item: `qsi-for="item of tasks"` или
  `qsi-for="tasks as item"`. Значение — только имя массива (339-342).
- Ставить `qsi-for` на обычный HTML-тег и ждать повторения: без
  `ahe_isCustomAppElement` детектор возвращает элемент (337).
- Искать элемент массива в свойстве компонента или в `qsi-bind`: он
  приходит только через `sendMessage` → `onMessage$` (370-372).
- Забывать, что атрибут после детекта исчезает: `qsi-for` снимается с
  шаблона (358), в DOM остаются экземпляры и holder.
