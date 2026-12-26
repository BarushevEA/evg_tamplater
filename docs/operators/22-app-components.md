# `app-*` — компоненты приложения

Каждый компонент — custom element с тегом `app-*`: корневой получает имя от `APP_TAG_NAME`, остальные — явную строку в `modules.ts`.

Регистрация автоматическая: автор не вызывает `customElements.define` и `registerElements` сам и не регистрирует компоненты отдельно. Достаточно одной записи `getOption(...)` в `MODULES` — единственный вызов `RENDER_MANAGER.register(MODULES)` в `src/index.ts` регистрирует все записи сразу. При создании через `cm.js` генератор сам добавляет эту запись в `modules.ts`; ручной регистрации после этого не нужно.

## Syntax

В `src/index.ts` регистрация делается один раз для всего приложения:

```typescript
RENDER_MANAGER.register(MODULES);
RENDER_MANAGER.run();
```

`register` (`libs/elements/rootElements/managers/RenderManager.ts:14–16`) передаёт массив в `registerElements` (`registrator.ts:26–38`): выставляет `element.qsi_app_tag_name = tagName` (`:28`), для не-custom элементов добавляет в `ROOT_STYLES` правило `${tagName}{display: contents !important;}` (`:20, 31`) и после готовности document вызывает `customElements.define(tagName, target)` (`:34–35`). Это делает фреймворк, а не автор компонента.

Корневой тег вычисляется из `getAppInfo().name` (`libs/utils/utils.ts:9`):

```typescript
export const APP_TAG_NAME = "app-" + appSuffix; // APP_TAG_NAME.ts:26
```

Цикл `APP_TAG_NAME.ts:7–24`: буква (сравнение через `toLowerCase()`) сохраняется строчной, любой другой символ — цифра, `_`, `-` — заменяется на `"-"`, так `todo_demo` даёт `app-todo-demo`.

Остальные теги задаются буквально в `app/*/src/settings/modules.ts`:

```typescript
getOption(Класс, "app-task_item", "APP_EXAMPLE_____MARKER_TASK_ITEM");
```

`getOption` (`registrator.ts:44–55`) строит конструктор через `getCustomElement({template, element, isShadow})` (`RootHtmlElement.ts:36`); третий аргумент — маркер шаблона. При создании через `cm.js` запись в `MODULES` добавляет `registerOnModules()` (`app/*/cm.js:286–303`): вставляет `getOption(Класс, "tag", "marker")` перед `];` — без вызова `define`.

## Example

`app/todo_demo/src/settings/modules.ts:12,15` и `app/perfume_store/src/settings/modules.ts:17–18`:

```typescript
getOption(AppRoot, APP_TAG_NAME, "APP_EXAMPLE_____ROOT"),
getOption(Task_item, "app-task_item", "APP_EXAMPLE_____MARKER_TASK_ITEM"),
getOption(Brand_tab, "app-brand_tab", "APP_EXAMPLE_____MARKER_BRAND_TAB"),
```

В шаблонах (`tasks_page.html:8`, `catalog_page.html:7`):

```html
<app-task_item qsi-for="tasks"></app-task_item>
<app-brand_tab qsi-for="brands"></app-brand_tab>
```

## Edge cases

- `APP_TAG_NAME` действует только на корневой тег: теги из `modules.ts` (`app-task_item`) не преобразуются, `_` сохраняется.
- Не-буквы в имени приложения становятся `"-"`: `todo_demo` → `app-todo-demo`.
- `display: contents !important` добавляется только без флага `isCustomElement` (`registrator.ts:30–31`); `define` и `qsi_app_tag_name` — для всех (`:28, 35`), `define` — после готовности document.
- Запись в `MODULES` попадает в регистрацию без правок `index.ts`: `register(MODULES)` проходит по всему массиву.

## Common mistakes

- Регистрировать компонент отдельно — вызывать `customElements.define`, `registerElements` или `RENDER_MANAGER.register` на каждый компонент. Отдельной регистрации нет: запись в `MODULES` + один `register(MODULES)` покрывают все компоненты.
- Считать, что все `app-*` идут через `APP_TAG_NAME`: через него — только корневой `AppRoot`, остальные — литералы в `modules.ts`.
- Ожидать сохранения `_` или цифр в корневом теге: они → `"-"` (`APP_TAG_NAME.ts:19–20`).
- Писать `display: contents` вручную: правило уже даёт `ROOT_STYLES` (`registrator.ts:22, 31`).
- Передавать класс напрямую в `customElements.define` вместо `getOption(Класс, "tag", "MARKER")`: без `getOption` не создастся `getCustomElement(...)` и не выставится `qsi_app_tag_name`.
- Путать маркер шаблона (3-й аргумент `getOption`) с именем файла HTML.
