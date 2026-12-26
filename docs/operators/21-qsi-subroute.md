# `qsi-subroute`

Контейнер подмаршрута внутри страницы: по команде или по сегменту URL показывает одну из зарегистрированных страниц сабрута, заменяя содержимое тега. Регистрация и переключение — через API `appSubRoute.ts`; от `<qsi-route>` это отдельный механизм, со своим реестром и каналом команд.

## Syntax

| Тег | Enum | Регистрация |
|---|---|---|
| `<qsi-subroute name="…"></qsi-subroute>` | `APP_SUB_ROUTE = "QSI-SUBROUTE"` (`libs/enums/E_ROOT_TAG.ts:5`) | `getOption(QSI_APP_ROOT_SubRoute, E_ROOT_TAG.APP_SUB_ROUTE.toLowerCase(), "")` (`libs/elements/registrator/registerRootElements.ts:13`) |

Единственный читаемый конструктором атрибут — `name`: `QSI_APP_ROOT_SubRoute` (`libs/elements/rootElements/appSubRoute.ts:87–232`) берёт `root.getAttribute('name') || ''` и ищет запись в `subRoutesRegistry` (`:99–101`). Регистрация (`:43–85`):

- `APP_SUB_ROUTE(name, defaultPage)` (`:43–51`) — описание сабрута; `.addPage(name, page)` (`:53–56`) дописывает страницу и возвращает `this` для цепочек; `.getOptions()` (`:58–64`).
- `REGISTER_SUB_ROUTES(...options)` (`:67–85`) строит для каждого сабрута карту `pages[pageName] = компонент` и кладёт её в реестр по `option.name`, с `subRoute: null`.

Переключение: `SUB_ROUTE(subRouteName).SHOW_PAGE(pageName)` (`:228–232`) шлёт `SUB_ROUTE_COMMAND$.next({name: subRouteName, page: pageName})` (`SUB_ROUTE_COMMAND$` — `Observable<SubRouteCommand>`, `:40`; тип `{name, page} | null`, `:9–12`). В `onInit` (`:109–117`) тег подписывается на `SUB_ROUTE_COMMAND$`, но только на команды, где `command.name === this.name`, и на `BROWSER_PATH` (→ `setHistory`).

Страница из URL: `extractPageFromPath` (`:206–213`) разрезает путь на сегменты и берёт сегмент **сразу после** сегмента с именем этого сабрута; если звена нет, страницы нет или она неизвестна — возвращает `null`. При старте берётся страница из URL, иначе `defaultPage` (`:121`). `setPage` (`:143–166`) уничтожает предыдущий дочерний элемент и пишет `<${page.qsi_app_tag_name}></...>` в `root.innerHTML`; затем `syncPageHistory` (`:169–185`) обновляет URL по режиму `BROWSER_ROUTING` (`SHOW` — `BROWSER_PATH.set`, `SHOW_WITHOUT_HISTORY` — `setWithoutHistory`, `HIDDEN` — история не трогается), а `buildPagePath` (`:218–225`) заменяет только сегмент страницы после имени сабрута, отбрасывая всё, что идёт после него.

## Example

`app/test-route/src/modules/elements/root.html:1,3`:

```html
<qsi-subroute name="header" qsi-if="isHeader"></qsi-subroute>
<qsi-subroute name="footer"></qsi-subroute>
```

Имена и страницы — enum'ы `app/test-route/src/settings/subRoutesEnums.ts:1–11` (`E_SUB_ROUTE.HEADER = "header"`, `SUB_ROUTE_PAGE.Header = "Header"` и т. д.). Полный файл регистрации — `app/test-route/src/settings/subRoutes.ts:1–23`:

```typescript
import {APP_SUB_ROUTE, REGISTER_SUB_ROUTES} from "../../../../libs/elements/rootElements/appSubRoute";
import {Header} from "../modules/elements/header/header";
import {Additional_header} from "../modules/elements/additional_header/additional_header";
import {E_SUB_ROUTE, SUB_ROUTE_PAGE} from "./subRoutesEnums";
import {Main_footer} from "../modules/elements/main_footer/main_footer";
import {Additional_footer} from "../modules/elements/additional_footer/additional_footer";

export const START_SUB_ROUTES_REGISTRATION = () => true;

const header = new APP_SUB_ROUTE(E_SUB_ROUTE.HEADER, SUB_ROUTE_PAGE.Header);
header
    .addPage(SUB_ROUTE_PAGE.Header, Header)
    .addPage(SUB_ROUTE_PAGE.AdditionalHeader, Additional_header);

const footer = new APP_SUB_ROUTE(E_SUB_ROUTE.FOOTER, SUB_ROUTE_PAGE.MainFooter);
footer
    .addPage(SUB_ROUTE_PAGE.MainFooter, Main_footer)
    .addPage(SUB_ROUTE_PAGE.AdditionalFooter, Additional_footer);

REGISTER_SUB_ROUTES(header, footer);

// <qsi-subroute name="header"></qsi-subroute>
// <qsi-subroute name="footer"></qsi-subroute>
```

`REGISTER_SUB_ROUTES` здесь выполняется на верхнем уровне модуля; `modules.ts:13,28` импортирует и вызывает `START_SUB_ROUTES_REGISTRATION()` из того же файла (`subRoutes.ts:8`).

Переключение — из контроллера, например `app/test-route/src/modules/elements/header/header.ts:45`: `SUB_ROUTE(E_SUB_ROUTE.HEADER).SHOW_PAGE(SUB_ROUTE_PAGE.AdditionalHeader);` и `app/test-route/src/modules/elements/main_footer/main_footer.ts:27` для футера. В URL это даёт сегмент страницы сразу после имени сабрута, например `…/header/AdditionalHeader` (по `buildPagePath`, `:218–225`).

## Edge cases

- **Незарегистрированное `name` бросает в конструкторе.** Если `subRoutesRegistry[this.name]` пуст, выбрасывается `Error: Subroute with the name "…" not found` (`appSubRoute.ts:99–104`); `name` без значения трактуется как `''`.
- **Неизвестная страница бросает в `setPage`.** Если `registered.pages[pageName]` пуст — `Error: Page with name "…" not found in subroute "…"` (`:149–152`).
- **Дедупликация в `setPage`.** Повторный запрос уже отображаемой страницы возвращается без перерендера (`pageName === this.currentPageName`, `:146–147`); сама `SUB_ROUTE().SHOW_PAGE()` команды не фильтрует и всегда шлёт `next`. Также `setPage` молча выходит, если элемент уничтожен (`isDestroyed`, `:144`).
- **Неизвестный сегмент URL игнорируется.** `extractPageFromPath` возвращает `null` при отсутствии звена сабрута или неизвестной странице (`:209–212`); при старте это даёт `defaultPage` (`:121`), а `setHistory` при `null` просто ничего не делает (`:199–200`).
- **Дублирование экземпляра — только предупреждение.** Если имя уже есть в `QSI_APP_ROOT_SubRoute.names`, `onInit` пишет `WARNING: … already exists. Valid behavior is not guaranteed.` (`:124–128`).
- **Собственное обновление истории не вызывает эхо.** Синхронизация идёт под флагом `isSyncingHistory` (`syncHistory`, `:187–194`), `setHistory` при установленном флаге выходит сразу (`:198`); если новый путь совпадает с текущим `pathname`, запись в историю не создаётся (`:173`).

## Common mistakes

- Путать `SUB_ROUTE().SHOW_PAGE()` (`SUB_ROUTE_COMMAND$`, `appSubRoute.ts:228–232`) с `ROUTE().SHOW_PAGE()` для обычных маршрутов — у них разные реестры и каналы; см. `20-qsi-route.md`.
- Выдумывать атрибуты тега, кроме `name` (конструктор читает только его, `:100`), или сегменты URL вне схемы `/…/<имя сабрута>/<страница>` (`extractPageFromPath`, `:206–213`).
- Считать `defaultPage` страницей из URL: это запасной вариант только когда в `pathname` нет звена сабрута или страница в нём неизвестна (`:121`).
- Задавать `name` в шаблоне строкой, а в `subRoutes.ts` — другим значением (или наоборот): совпадение проверяется строковым ключом реестра (`:101`), а при несовпадении конструктор бросит ошибку.
- Описывать дедупликацию как проверку в `SHOW_PAGE`: она живёт в `setPage` (`:146–147`), поэтому повторная команда через `SUB_ROUTE_COMMAND$` или `BROWSER_PATH` всё равно проходит до неё.

