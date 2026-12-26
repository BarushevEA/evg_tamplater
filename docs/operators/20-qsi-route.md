# `qsi-route`

Контейнер текущей страницы: по команде показывает компонент маршрута, заменяя содержимое тега. Регистрация маршрутов и переключение страниц — через API `appRoute.ts`; сам тег атрибутов не принимает.

## Syntax

| Тег | Enum | Регистрация |
|---|---|---|
| `<qsi-route></qsi-route>` | `APP_ROUTE = "QSI-ROUTE"` (`libs/enums/E_ROOT_TAG.ts:4`) | `getOption(QSI_APP_ROOT_AppRoute, E_ROOT_TAG.APP_ROUTE.toLowerCase(), "")` (`libs/elements/registrator/registerRootElements.ts:12`) |

Регистрация (`libs/elements/rootElements/appRoute.ts`): `REGISTER_ROUTES(defaultCommand, routes)` (`:102–109`) публикует коллекцию в `routes$` и шлёт `ROUTE_COMMAND$.next(defaultCommand)`; при `init()` (`:153–163`) строятся карты `cmd[command]` и `path[path]`, затем вызывается `setCommand(defaultCommand)`. `START_ROUTES_REGISTRATION = () => true` в `routes.ts` — только маркер: регистрация срабатывает побочным эффектом импорта файла, а маркер импортируется и вызывается из `settings/modules.ts` (`app/test-route/src/settings/modules.ts:12, 27`); сам по себе он ничего не регистрирует.

`ROUTE_COLLECTION` (`:37–45`): `.add` (`:47–54`) дописывает `rootRoute.path` к пути маршрута (`:51`); `addCollection` делает то же для коллекции (`:65–70`); `getRoutes()` (`:72–74`) возвращает плоский массив одной коллекции для `REGISTER_ROUTES(cmd, main.getRoutes())` (`app/perfume_store/src/settings/routes.ts:15`, `app/todo_demo/src/settings/routes.ts:15`); `mergeRouteCollections` (`:94–100`) — для нескольких; `makeRoute` (`:26–32`). `validateRoute` (`:76–91`) бросает `Error`, если не заданы `path`, `command` или `component`.

Переключение: `ROUTE().SHOW_PAGE(pageName)` (`:208–215`) шлёт `ROUTE_COMMAND$.next(pageName)` (`ROUTE_COMMAND$` — `Observable<string>`, `:22`) только если текущая команда отличается от запрошенной (`:211–212`).

Прямой вариант: `ROUTE_COMMAND$.next(command)` — например `app/test-route/src/modules/elements/additional_header/additional_header.ts:29, 33, 37, 41`. Защиты от повтора у него нет: повтор той же команды снова выполнит `setCommand`/`setRoute` (уничтожение и переписывание страницы), а пустые значения отсекает фильтр `!!command` в `process()` (`:134–135`).

Режимы истории — `BROWSER_ROUTING` (`:6–10`), по умолчанию `SHOW` (`:12`), меняются через `setBrowserRoutingMode(mode)` (`:14–16`):

| Режим | Поведение в `setCommand` |
|---|---|
| `SHOW` | `BROWSER_PATH.set(path)` — `history.pushState` (`libs/elements/routing/BrowserPath.ts:24–29`; `appRoute.ts:171–172`) |
| `SHOW_WITHOUT_HISTORY` | `BROWSER_PATH.setWithoutHistory(path)` — `history.replaceState` (`BrowserPath.ts:31–36`; `appRoute.ts:174–175`) |
| `HIDDEN` | история не трогается, только `setRoute` (`appRoute.ts:169–170`) |

`QSI_APP_ROOT_AppRoute.process()` (`:132–139`) подписывается на `ROUTE_COMMAND$` (→ `setCommand`) и на `BROWSER_PATH` (→ `setHistory`). `setRoute(routeModel)` (`:194–205`) уничтожает предыдущий дочерний элемент (`destroyElement()`, если он есть) и пишет `<${routeModel.component.qsi_app_tag_name}></...>` в `root.innerHTML`; `setHistory` (`:188–192`) показывает страницу только если путь есть в карте `path` и вызов не идёт от собственной синхронизации истории.

## Example

`app/test-route/src/modules/elements/root.html:2`: `<qsi-route></qsi-route>`.

`app/test-route/src/settings/routes.ts:21–31` (команды — enum `ROUTE_COMMAND`, `:14–19`):

```typescript
REGISTER_ROUTES(ROUTE_COMMAND.MAIN, [
    makeRoute(ROUTE_COMMAND.MAIN, "/main", Main),
    makeRoute(ROUTE_COMMAND.PAGE1, "/page1", Page1),
    makeRoute(ROUTE_COMMAND.PAGE2, "/page2", Page2),
    makeRoute(ROUTE_COMMAND.PAGE3, "/page3", Page3),
]);

setBrowserRoutingMode(BROWSER_ROUTING.HIDDEN);
```

Переключение — из контроллера, например `app/test-route/src/modules/elements/header/header.ts:29, 33, 37, 41`: `ROUTE().SHOW_PAGE(ROUTE_COMMAND.PAGE1);`

С коллекциями: `app/routing_collections/src/settings/routes.ts:20–33` — `new ROUTE_COLLECTION(...)`, цепочки `.add(...)`, `cars.addCollection(popular_cars)` и `REGISTER_ROUTES(MAIN_ROUTES.HOME, mergeRouteCollections(main, cars))` (enum'ы — в отдельном `settings/routesEnums.ts`); режим там тоже `HIDDEN` (`:35`).

## Edge cases

- **Неизвестная команда падает в любом режиме.** `setCommand` (`appRoute.ts:165–177`) сначала вызывает `setRoute(this.cmd[command])` (`:166`), а `setRoute` обращается к `routeModel.component.qsi_app_tag_name` (`:203`) — для незарегистрированной команды значение `undefined`, и обращение бросает ошибку ещё до веток истории; отдельной проверки команды в `setCommand` нет. Прямой `ROUTE_COMMAND$.next(...)` ведёт в тот же `setCommand`.
- **Повтор той же команды — no-op:** `SHOW_PAGE` не шлёт `next`, если `ROUTE_COMMAND$.getValue() === pageName` (`:211–212`).
- **Неизвестный URL из `popstate` игнорируется:** `setHistory` возвращает, если `historyPath` нет в карте `path` (`:190`).
- **Собственный `pushState` не вызывает повторный `setRoute`:** синхронизация идёт под флагом `isSyncingHistory` (`syncHistory`, `:179–186`), а `setHistory` при установленном флаге выходит сразу (`:189`).
- **Неполный маршрут отклоняется при построении коллекции**, а не при навигации: `validateRoute` бросает на пустом `path`/`command`/`component` (`:76–91`).

## Common mistakes

- Описывать `SHOW` / `SHOW_WITHOUT_HISTORY` / `HIDDEN` как отдельные теги: это значения одного enum `BROWSER_ROUTING` (`appRoute.ts:6–10`), выбираются `setBrowserRoutingMode`, а не разметкой.
- Выдумывать атрибуты для `<qsi-route>`: в `app/` встречается только пустой `<qsi-route></qsi-route>` (`test-route/.../root.html:2`).
- Передавать в `ROUTE().SHOW_PAGE()` или `ROUTE_COMMAND$.next()` произвольную строку вместо зарегистрированной команды: это упадёт в любом режиме (`appRoute.ts:165–177, 194–205`); используйте enum команд из `routes.ts`.
- Копировать «начальный вид» из README как рабочую регистрацию: пустой enum и `REGISTER_ROUTES()` без аргументов — это заглушка шаблона (`storage/empty_project_example/src/settings/routes.ts`), а не регистрация; `init()` развернёт `option.routes` (`appRoute.ts:157`) и упадёт.
- Путать `ROUTE().SHOW_PAGE()` (обычные маршруты, `ROUTE_COMMAND$`) с `SUB_ROUTE(...).SHOW_PAGE()` — это API `qsi-subroute` (`appSubRoute.ts`), отдельный файл `21-qsi-subroute.md`.
