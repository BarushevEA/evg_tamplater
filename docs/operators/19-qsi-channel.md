# `qsi-channel`

Регистрация custom app-элемента как канала `IChannel` в контроллере
родителя: поле шлёт потомку данные через `sendMessage`, потомок читает
их через `onMessage$`. Только для custom app-элементов.

## Syntax

| Атрибут | Enum | Детектор |
|---|---|---|
| `qsi-channel` | `CHANNEL = "channel"` (`libs/enums/E_DATA_MARKER.ts:5`) | `detectChannel` (`libs/elements/rootElements/rootUtils.ts:531–538`) |

```html
<app-child1 qsi-channel="child1Chanel"></app-child1>
```

Значение — только имя поля контроллера. `detectChannel` читает его через
`getFieldName` и, если элемент custom, делает
`rootElement.ahe_cmt[channelName] = <IChannel>element` (`rootUtils.ts:532, 536`).
В `ahe_cmt` кладётся сам элемент как `IChannel` (`libs/env/types.ts:53–55`):
у типа только `sendMessage<T>(data: T): void`. Вызов детектора — в
`handleInjections` (`rootUtils.ts:204`); `sendMessage` пушит в `ahe_onMsg$`
(`RootHtmlElement.ts:257–259`), а `onMessage$` возвращает поток (`:132–134`).

## Example

`app/test_chanel/src/modules/elements/main/main.html:1–4` — четыре
custom-элемента с именованными каналами. Поле в контроллере объявлено
как `IChildChannel` (`main.ts:7–10`), отправка — через `?.sendMessage`
(`main.ts:91–95`):

```typescript
child1Chanel: IChildChannel;
this.child1Chanel?.sendMessage("Message by main to child1");
```

`IChildChannel` — это `IChannel | undefined` (`libs/env/types.ts:56`).
С `qsi-for` синтаксически встречается:
`app/zoostore_test_project/.../cart_page/cart_page.html:19`
(`qsi-for="items" qsi-channel="itemChannel"`), поле `itemChannel: IChildChannel`
(`cart_page.ts:15`) — но как рабочий пример не годится: клоны `qsi-for` копируют только `qsi-if` (`rootUtils.ts:393–394`), поэтому `qsi-channel` с шаблона к ним не попадает. Всего в `app/**/*.html` — 8 вхождений.

## Edge cases

- **Не-custom элемент — no-op.** Если `ahe_isCustomAppElement` не
  установлен, `detectChannel` возвращает `""` и ничего не регистрирует
  (`rootUtils.ts:534`); ошибки нет. Проверка такая же, как в
  `getChannel` (`RootHtmlElement.ts:269–271`).
- **Атрибут снимается и в no-op.** `getFieldName` вызывается до проверки
  custom (`rootUtils.ts:532, 534`) и снимает атрибут через `removeAttr`
  (`rootUtils.ts:638`); в готовом HTML `qsi-channel` не найти.
- **Пустое значение** — `getFieldName` возвращает `""`, регистрация не
  происходит (`rootUtils.ts:532–533, 636`).
- **Только результат из одного элемента.** `handleInjections` вызывается
  отдельно для каждого свободного ребёнка (`rootUtils.ts:164–168`), а
  `detectChannel` — только в одиночной ветке (`:203–204`). Если `qsi-for`
  вернул >1 клонов, идёт ветка только с `detectIfConditions` (`:178–189`).
- **`qsi-for` без `qsi-channel`.** Элементы массива доставляются
  `handleCirclesChannelData` через `element.sendMessage(data)`
  (`rootUtils.ts:370–372`, вызовы `397, 401, 428`) при условии
  `root.isAppElement(element)` — например,
  `app/todo_demo/src/modules/elements/task_item/task_item.ts:21`
  (`onMessage$<ITask>()` при `qsi-for="tasks"` в `tasks_page.html:8`).

## Common mistakes

- Вешать `qsi-channel` на `<div>`/`<input>`: это молчаливый no-op
  (`rootUtils.ts:534`), поле останется `undefined`.
- Ожидать `HTMLElement`, как у `qsi-inject_to`: здесь в `ahe_cmt`
  кладётся `IChannel` (`rootUtils.ts:536`), доступен только
  `sendMessage`; доступ к DOM — через `qsi-inject_to`.
- Объявлять поле как `HTMLElement`/`IChannel` без `undefined` и вызывать
  без `?.`: в no-op поле не заполняется, а `IChildChannel` включает
  `undefined` (`libs/env/types.ts:56`, пример — `main.ts:7–10`).
- Путать направление: `qsi-channel` — родитель → потомок через
  `sendMessage`; обратный путь у потомка — `sendMessageToParent`
  (`RootHtmlElement.ts:261–265`), а не поле родителя.
- Ожидать реактивного обновления: детектор только регистрирует канал
  (`rootUtils.ts:536–537`), в списки `change*` запись не добавляется.
