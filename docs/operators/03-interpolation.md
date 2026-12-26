# Интерполяция `{{...}}`

`{{имя}}` в шаблоне — не runtime-фича, а build-time-замена:
на сборке каждый `{{...}}` превращается в ручной `<qsi-bind>...</qsi-bind>`,
и дальше работает обычный детектор `qsi-bind`.

## Syntax

- Форма в исходном HTML: `{{имя}}`, где `имя` — поле или имя функции
  контроллера (как в `<qsi-bind>имя</qsi-bind>`).
- Замена — в `libs/js/custom_element/getStringFromFile.js:12-13`:
  `replaceAll("{{", "<qsi-bind>")` и `replaceAll("}}", "</qsi-bind>")`
  (перед этим нормализует кавычки и пробелы, строки 6-11).
- Вызывается из `libs/js/custom_element/injectTemplates.js:28-31`:
  маркер шаблона в бандле заменяется содержимым файла.
  Инъекция — один проход по всем маркерам, longest-first
  (`injectTemplates.js:19, 26-28`).
- Per-app точка входа — `buildTemplateHandler/templateHandler.js`:
  импорт `injectTemplates` на строке 5, вызов — на строке 28
  (проверено для `app/counter/buildTemplateHandler/templateHandler.js`).
- После инъекции `{{...}}` в бандле не остаётся: runtime видит
  только `<qsi-bind>`. Детекция — `detectBindVariables`
  (`libs/elements/rootElements/rootUtils.ts:472-493`): `innerHTML`
  разбирается через `getDetails`, функция — в `ahe_bndFns`,
  значение — в `ahe_bndVls`; обновление — `changeBindValues`
  (685-702) и `changeBindFunctions` (763-780) через `textContent`
  (строки 696, 774), с пропуском неизменных значений (`lastData`).

## Example

Из `app/counter/src/modules/elements/root.html:4`:

```html
<div class="counter-value" qsi-cls="isEven?counter-value_even:counter-value_odd">{{count}}</div>
```

На сборке это становится `<qsi-bind>count</qsi-bind>` внутри того же
`<div>`. Другие живые примеры: `{{brandName}}` и `{{priceLabel}}` в
`app/perfume_store/src/modules/elements/product_card/product_card.html:4,14`.

Эквивалентный ручной вариант —
`app/simple_table/src/modules/elements/cell/cell.html:13`:

```html
<qsi-bind>data</qsi-bind>
```

Оба варианта проходят один и тот же `detectBindVariables`
(`rootUtils.ts:472-493`); разница — кто написал тег: сборка или автор.

## Edge cases

- **Наивный `replaceAll`.** Каждая пара `{{`/`}}` заменяется
  независимо, без парсинга и проверки парности
  (`getStringFromFile.js:12-13`): непарный `{{` даёт незакрытый
  `<qsi-bind>`, непарный `}}` — бездомный `</qsi-bind>`.
- **Нет вложенности.** `{{a {{b}} }}` превращается во вложенные
  `<qsi-bind>`, а детектор берёт `innerHTML` целиком как имя
  (`rootUtils.ts:476`) и не разбирает вложенные теги.
- **Нет экранирования.** Механизма «буквальный `{{` в тексте» в
  `getStringFromFile.js` нет: любая встреча `{{`/`}}` будет заменена.
- **Пустая интерполяция.** `{{}}` → `<qsi-bind></qsi-bind>`, а
  `detectBindVariables` возвращает `false` при пустом `innerHTML`
  (`rootUtils.ts:474`) — тег не регистрируется.
- **Содержимое — только имя** поля/функции из `ahe_cmt`; выражений
  и вызовов с аргументами синтаксис не описывает (`rootUtils.ts:476`).

## Common mistakes

- Описывать `{{...}}` как runtime-синтаксис: в `libs/elements/` такой
  обработки нет, есть только build-time замена (`getStringFromFile.js:12-13`).
- Думать, что `{{...}}` отличается от ручного `<qsi-bind>`: после
  инъекции это один тег и один детектор (`rootUtils.ts:472-493`).
- Писать `{{...}}` там, где `{{`/`}}` нужны буквально: `replaceAll`
  не различает контекст (`getStringFromFile.js:12-13`).
- Ожидать вложенности или экранирования: в замене нет ни стека
  вложенности, ни escape-последовательностей.
- Заменять `{{...}}` на `<txt-val>`: другой тег, запись через
  `innerHTML`, а не `textContent` (`rootUtils.ts:696, 774`).
