# `qsi-route`

Контейнер текущей страницы: по команде показывает компонент маршрута, заменяя содержимое тега. Регистрация маршрутов и переключение страниц — через API `appRoute.ts`; сам тег атрибутов не принимает.

## Syntax

| Тег | Enum | Регистрация |
|---|---|---|
| `<qsi-route></qsi-route>` | `APP_ROUTE = "QSI-ROUTE"` (`libs/enums/E_ROOT_TAG.ts:4`) | `getOption(QSI_APP_ROOT_AppRoute, E_ROOT_TAG.APP_ROUTE.toLowerCase(), "")` (`libs/elements/registrator/registerRootElements.ts:12`) |

`REGISTER_ROUTES(defaultCommand, routes)` (`libs/elements/rootElements/appRoute.ts:102–109`) публикует коллекцию в `routes$` и шлёт `ROUTE_COMMAND$.next(defaultCommand)`; при `init()` (`:153–163`) строятся карты `cmd[command]` и `path[path]`, затем `setCommand(defaultCommand)`. `START_ROUTES_REGISTRATION = () => true` — только маркер: регистрация срабатывает побочным эффектом импорта `routes.ts`, а маркер импортируется и вызывается из `settings/modules.ts` (`app/routing_collections/src/settings/modules.ts:17, 37`); сам по себе он ничего не регистрирует. `ROUTE_COLLECTION` (`:37–45`): конструктор сам добавляет корневой маршрут; `.add` (`:47–54`) дописывает `rootRoute.path` к пути маршрута (`:51`); `addCollection` (`:56–63`) делает то же через `addRouteModel` (`:65–70`); `getRoutes()` (`:72–74`) возвращает плоский массив одной коллекции; `mergeRouteCollections` (`:94–100`) — для нескольких; `makeRoute` (`:26–32`). `validateRoute` (`:76–91`) бросает `Error`, если не заданы `path`, `command` или `component`. Переключение: `ROUTE().SHOW_PAGE(pageName)` (`:208–215`) шлёт `ROUTE_COMMAND$.next(pageName)` только если текущая команда отличается (`:211–212`). Прямой `ROUTE_COMMAND$.next(command)` защиты от повтора не имеет; пустые значения отсекает фильтр `!!command` в `process()` (`:132–139`). Режимы истории — `BROWSER_ROUTING` (`:6–10`), по умолчанию `SHOW` (`:12`), меняются через `setBrowserRoutingMode(mode)` (`:14–16`): `SHOW` — `history.pushState`, `SHOW_WITHOUT_HISTORY` — `history.replaceState`, `HIDDEN` — история не трогается (`:169–175`; `libs/elements/routing/BrowserPath.ts:24–36`). `setRoute(routeModel)` (`:194–205`) уничтожает предыдущий дочерний элемент и пишет `<${routeModel.component.qsi_app_tag_name}></...>` в `root.innerHTML`; `setHistory` (`:188–192`) показывает страницу только если путь есть в карте `path` и вызов не идёт от собственной синхронизации истории.

## Example

Полный пример — `app/routing_collections/src/settings/routes.ts` (дословно):

```typescript
import {
    BROWSER_ROUTING,
    mergeRouteCollections,
    REGISTER_ROUTES,
    ROUTE_COLLECTION,
    setBrowserRoutingMode
} from "../../../../libs/elements/rootElements/appRoute";
import {CARS_ROUTES, MAIN_ROUTES, POPULAR_CARS_ROUTES} from "./routesEnums";
import {Home} from "../modules/elements/main/home/home";
import {About} from "../modules/elements/main/about/about";
import {Contact} from "../modules/elements/main/contact/contact";
import {Popular_cars} from "../modules/elements/cars/popular_cars/popular_cars";
import {New_cars} from "../modules/elements/cars/new_cars/new_cars";
import {Old_cars} from "../modules/elements/cars/old_cars/old_cars";
import {Popular_cars_list} from "../modules/elements/cars/popular_cars/popular_cars_list/popular_cars_list";
import {Popular_cars_details} from "../modules/elements/cars/popular_cars/popular_cars_details/popular_cars_details";

export const START_ROUTES_REGISTRATION = () => true;

const main = new ROUTE_COLLECTION(MAIN_ROUTES.HOME, "/main", Home);
main.add(MAIN_ROUTES.ABOUT, "/about", About)
    .add(MAIN_ROUTES.CONTACT, "/contact", Contact);

const cars = new ROUTE_COLLECTION(CARS_ROUTES.POPULAR_CARS, "/cars", Popular_cars);
cars.add(CARS_ROUTES.NEW_CARS, "/new", New_cars)
    .add(CARS_ROUTES.OLD_CARS, "/old", Old_cars);

const popular_cars = new ROUTE_COLLECTION(POPULAR_CARS_ROUTES.POPULAR_CARS_LIST, "/popular", Popular_cars_list);
popular_cars.add(POPULAR_CARS_ROUTES.POPULAR_CARS_DETAILS, "/details", Popular_cars_details);

cars.addCollection(popular_cars);

REGISTER_ROUTES(MAIN_ROUTES.HOME, mergeRouteCollections(main, cars));

setBrowserRoutingMode(BROWSER_ROUTING.HIDDEN);
```

Enum'ы — `app/routing_collections/src/settings/routesEnums.ts` (сжато: одна строка на enum, значения и порядок как в источнике):

```typescript
export enum MAIN_ROUTES { HOME = "HOME", ABOUT = "ABOUT", CONTACT = "CONTACT" }
export enum CARS_ROUTES { OLD_CARS = "OLD_CARS", NEW_CARS = "NEW_CARS", POPULAR_CARS = "POPULAR_CARS" }
export enum POPULAR_CARS_ROUTES { POPULAR_CARS_LIST = "POPULAR_CARS_LIST", POPULAR_CARS_DETAILS = "POPULAR_CARS_DETAILS" }
```

Эффективные пути после префиксов: `/main`, `/main/about`, `/main/contact`, `/cars`, `/cars/new`, `/cars/old`, `/cars/popular`, `/cars/popular/details`. Режим в файле — `HIDDEN`, а не `SHOW`: `SHOW` — лишь значение по умолчанию, если `setBrowserRoutingMode` не вызван.

## Edge cases

- **Неизвестная команда падает в любом режиме.** `setCommand` (`appRoute.ts:165–177`) вызывает `setRoute(this.cmd[command])`, а `setRoute` обращается к `routeModel.component.qsi_app_tag_name` (`:203`) — для незарегистрированной команды значение `undefined`; отдельной проверки нет.
- **Повтор той же команды — no-op:** `SHOW_PAGE` не шлёт `next`, если `ROUTE_COMMAND$.getValue() === pageName` (`:211–212`).
- **Неизвестный URL из `popstate` игнорируется:** `setHistory` возвращает, если `historyPath` нет в карте `path` (`:190`).
- **Собственный `pushState` не вызывает повторный `setRoute`:** синхронизация идёт под флагом `isSyncingHistory` (`:179–186`), а `setHistory` при установленном флаге выходит сразу (`:189`).
- **Неполный маршрут отклоняется при построении коллекции**, а не при навигации: `validateRoute` бросает на пустом `path`/`command`/`component` (`:76–91`).

## Common mistakes

- Описывать `SHOW` / `SHOW_WITHOUT_HISTORY` / `HIDDEN` как отдельные теги: это значения одного enum `BROWSER_ROUTING` (`appRoute.ts:6–10`), выбираются `setBrowserRoutingMode`, а не разметкой.
- Выдумывать атрибуты для `<qsi-route>`: в `app/` встречается только пустой `<qsi-route></qsi-route>` (`test-route/.../root.html:2`).
- Передавать в `ROUTE().SHOW_PAGE()` или `ROUTE_COMMAND$.next()` произвольную строку вместо зарегистрированной команды: это упадёт в любом режиме (`appRoute.ts:165–177, 194–205`); используйте enum'ы из `routesEnums.ts`.
- Копировать «начальный вид» из README как рабочую регистрацию: пустой enum и `REGISTER_ROUTES()` без аргументов — заглушка шаблона (`storage/empty_project_example/src/settings/routes.ts`), а не регистрация.
- Путать `ROUTE().SHOW_PAGE()` (обычные маршруты, `ROUTE_COMMAND$`) с `SUB_ROUTE(...).SHOW_PAGE()` — это API `qsi-subroute` (`appSubRoute.ts`), отдельный файл `21-qsi-subroute.md`.
