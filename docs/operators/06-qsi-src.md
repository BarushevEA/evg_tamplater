# `qsi-src`

Атрибут привязки источника ресурса: значение поля или вызов функции из `ahe_cmt` пишется в свойство `.src`, а не в атрибут `src`.

## Syntax

- Форма: `qsi-src="имя"`, где `имя` — поле или имя функции контроллера.
- Имя атрибута: `qsi-` + значение enum `SOURCE = "src"`
  (`libs/enums/E_DATA_MARKER.ts:3`, `getAttrName` — `rootUtils.ts:121-123`).
- Детектор — `detectSource` (`rootUtils.ts:499-522`), вызывается из
  `handleInjections` после `detectInjections`/`detectChannel` (203-205).
- `getFieldName` (`rootUtils.ts:634-641`) читает значение атрибута и тут же
  снимает сам атрибут с элемента (`removeAttr`, 638). Пустое значение —
  детектор возвращает `""` и ничего не регистрирует (500-501).
- Тип источника определяется один раз на детекте через `getDetails`
  (`rootUtils.ts:435-443`): `isFunction = typeof ahe_cmt[name] === "function"`.
  Функция → `ahe_srcCmsFns` (505-510), поле → `ahe_srcCms` (513-519);
  в обеих ветках начальный `lastData` — `""`.
- Обновление: `changeSource` (704-722) и `changeSourceFunctions` (724-742);
  вызов из `libs/elements/rootElements/RootHtmlElement.ts:249-250`.
- `changeSource` берёт `handler[valueName]` (711), `changeSourceFunctions` —
  `handler[valueName]()` (731), где `handler` — `ahe_cmt` (705, 725).
  В обоих случаях `value = nestedData ?? ""` (712, 732).
- Запись — только в свойство: `(<any>textElement).src = value` (716, 736).
  Если значение совпало с `lastData`, запись пропускается (714, 734);
  ошибка глотается в `console.error('[Qusi] Binding update failed:', …)`
  (718-719, 738-739).

## Example

`app/perfume_store/src/modules/elements/product_card/product_card.html:2`
(всего 8 использований `qsi-src` в `app/**/*.html`):

```html
<img class="card_img" qsi-src="imgSrc">
```

Поле `imgSrc: string` объявлено в `product_card.ts:8`, инициализируется `""`
(`product_card.ts:21`) и присваивается в `applyPerfume`
(`product_card.ts:50`).

## Edge cases

- **Свойство, а не атрибут.** Только `.src = value` (716, 736).
  Детектор не проверяет `tagName`
  (499-522), поэтому по коду атрибут не привязан к `<img>`, хотя все 8
  примеров в `app/` — именно `<img>`.
- **`?? ""`.** `null`/`undefined` от поля или функции превращаются в `""`
  (712, 732), а не в строку `"null"`/`"undefined"`.
- **Первый пустой кадр.** Начальный `lastData` равен `""` (508, 517), поэтому
  если первое значение тоже `""`, запись пропускается (714, 734).
- **Тип фиксируется на детекте.** Стало функцией на момент `detectSource` —
  запись навсегда в `ahe_srcCmsFns` и вызов `handler[name]()` (731); поле —
  в `ahe_srcCms` и чтение `handler[valueName]` (711).
- **Функций в примерах нет.** Все 8 вхождений в `app/` — имена полей
  (`imgSrc`, `image`, `photo`, `productImage`); функциональная ветка
  (505-510, 724-742) реализована, но живого примера в `app/` не найдено.
- **`!` не инвертирует.** `getDetails` сносит ведущий `!` из имени
  (436-437), но `detectSource` не сохраняет `isInversion` (499-522);
  функциональная ветка хранит `details.valueName` (507), нефункциональная —
  `fieldName` как есть (516).
- **Комбинируется с `qsi-if`.** Например,
  `app/zoostore_test_project/src/modules/elements/product_card/product_card.html:2`:
  `<img … qsi-src="productImage" qsi-if="productImage">`.

## Common mistakes

- Писать фантомный `qsi-source`: такого члена нет в `E_DATA_MARKER`
  (`libs/enums/E_DATA_MARKER.ts:1-22`), вхождений `qsi-source` в `app/` и
  `libs/` — 0. В dev-сборке неизвестный `qsi-*` только предупреждает
  (`warnUnknownQsiAttrs`, `rootUtils.ts:129-142`), привязки не будет.
  Правильно — `qsi-src`.
- Писать выражение или вызов с аргументами (`qsi-src="getImg(1)"`,
  `qsi-src="a + b"`): значение — имя, в `ahe_cmt` ищется строка целиком,
  а вызов без аргументов делает runtime (731).
- Ожидать, что атрибут `qsi-src` останется в DOM после детекта:
  `getFieldName` снимает его (638).
- Задавать статичный `src="…"` рядом и ждать, что он победит: обновление
  через `detectChanges` перезаписывает свойство `.src` (716, 736).
- Ожидать `src="null"` при пустом поле: подстановка — `?? ""` (712, 732).
