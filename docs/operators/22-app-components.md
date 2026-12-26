# `app-*` — компоненты приложения

Каждый компонент — custom element с тегом `app-*`: корневой получает имя
от `APP_TAG_NAME`, остальные — явную строку в `modules.ts`. Регистрация
едина: `getOption` строит конструктор, `registerElements` определяет элемент.

## Syntax

Корневой тег вычисляется один раз при загрузке модуля из `getAppInfo().name`
(`libs/utils/utils.ts:9`):

```typescript
export const APP_TAG_NAME = "app-" + appSuffix; // APP_TAG_NAME.ts:26
```

Цикл `APP_TAG_NAME.ts:7–24`: буква (сравнение через `toLowerCase()`)
сохраняется строчной, любой другой символ — цифра, `_`, `-` — заменяется
на `"-"`. Так `todo_demo` даёт `app-todo-demo`.

Остальные теги задаются буквально в `app/*/src/settings/modules.ts`:

```typescript
getOption(Класс, "app-task_item", "APP_EXAMPLE_____MARKER_TASK_ITEM");
```

`getOption` (`libs/elements/registrator/registrator.ts:44–55`) строит
конструктор через `getCustomElement({template, element, isShadow})`
(`RootHtmlElement.ts:36`); третий аргумент — маркер шаблона. Затем
`registerElements` (`registrator.ts:26–38`): присваивает
`element.qsi_app_tag_name = tagName` (`:28`), для не-custom элементов
добавляет в `ROOT_STYLES` правило
`${tagName}{display: contents !important;}` (`:20, 31`) и после готовности
документа вызывает `customElements.define(tagName, target)` (`:35`).

## Example

`app/todo_demo/src/settings/modules.ts:12,15` и
`app/perfume_store/src/settings/modules.ts:17–18`:

```typescript
getOption(AppRoot, APP_TAG_NAME, "APP_EXAMPLE_____ROOT"),
getOption(Task_item, "app-task_item", "APP_EXAMPLE_____MARKER_TASK_ITEM"),
getOption(Brand_tab, "app-brand_tab", "APP_EXAMPLE_____MARKER_BRAND_TAB"),
getOption(Product_card, "app-product_card", "APP_EXAMPLE_____MARKER_PRODUCT_CARD"),
```

В шаблонах (`tasks_page.html:8`, `catalog_page.html:7,10`):

```html
<app-task_item qsi-for="tasks"></app-task_item>
<app-brand_tab qsi-for="brands"></app-brand_tab>
<app-product_card qsi-for="visibleProducts"></app-product_card>
```

## Edge cases

- `APP_TAG_NAME` действует только на корневой тег: теги из `modules.ts`
  (`app-task_item`, `app-tasks_page`) не преобразуются, `_` сохраняется.
- Не-буквы в имени приложения становятся `"-"`: `todo_demo` → `app-todo-demo`.
- `display: contents !important` добавляется только без флага
  `isCustomElement` (`registrator.ts:30–31`); `customElements.define` и
  `qsi_app_tag_name` выполняются для всех (`:28, 35`).
- `qsi_app_tag_name` выставляется до `customElements.define` (`:28, 35`).

## Common mistakes

- Считать, что все `app-*` идут через `APP_TAG_NAME`: через него — только
  корневой `AppRoot`, остальные — литералы в `modules.ts`.
- Ожидать сохранения `_` или цифр в корневом теге: они → `"-"`
  (`APP_TAG_NAME.ts:19–20`).
- Писать `display: contents` вручную: правило уже даёт `ROOT_STYLES`
  (`registrator.ts:22, 31`).
- Передавать класс напрямую в `customElements.define` вместо
  `getOption(Класс, "tag", "MARKER")`: без `getOption` не создастся
  `getCustomElement({template, element, isShadow})` и не выставится
  `qsi_app_tag_name`.
- Путать маркер шаблона (3-й аргумент `getOption`) с именем файла HTML.
