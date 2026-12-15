# PROJECT MAP — карта проекта `evg_tamplater` (Qusi)

Лёгкий веб-фреймворк, вдохновлённый Angular, но с **нативным рендерингом** (без virtual DOM) и упором
на минимальный размер бандла. Репозиторий — моно-репо с CLI-генератором проектов/компонентов, рантайм-
библиотеками и набором демо-приложений.

Пакет: `qusi` (QuickSimple). Автор: Barushev Evgeny.

---

## 1. Структура репозитория

```
evg_tamplater/
├── pm.js                      ← CLI-точка входа (bin: qusi / create-qusi)
├── consoleHelper.js           ← интерактивные вопросы + нормализация имён
├── package.json               ← зависимости: webpack 5, TS 5.4, babel, sass
├── README.md                  ← документация фреймворка (атрибуты qsi-*, роутинг)
├── FINDINGS.md                ← находки и будущие задачи (см. отдельный файл)
│
├── storage/
│   └── empty_project_example/ ← ЭТАЛОН-ШАБЛОН нового проекта (копируется pm.js)
│
├── libs/                      ← рантайм-библиотеки фреймворка (TS)
│
├── app/                       ← приложения (сгенерированы из шаблона)
├── custom_elements/           ← переиспользуемые кастом-элементы + реестр csmReg.json
└── builds/                    ← артефакты сборки (index.html + бандл JS)
```

---

## 2. Рантайм-библиотеки (`../libs`)

| Директория | Содержимое |
|---|---|
| `Observables/` | Реактивность: `Observable`, `OrderedObservable`, `Pipe`, `Collector`, `SubscribeObject` |
| `TickGenerator/` | Тики/таймеры: `GInterval`, `GTimeout`, `GAnimationFrame`, `GMeter`, декораторы |
| `elements/` | Ядро рендеринга: `rootElements/` (appRoute, appSubRout, qsiBind, RenderManager), `registrator/`, `routing/BrowserPath`, `AppLocalization/` |
| `enums/` | `CONDITION`, `E_ROOT_TAG`, `E_DATA_MARKER` |
| `utils/` | cssParser, idGenerator, isMobile, appInfo |
| `env/` | Окружение: env.ts, browserVariables, types.ts |
| `js/custom_element/` | JS-утилиты для CLI: копирование/удаление файлов, регистрация кастом-элементов |

### Ядро рендеринга (`../libs/elements`)

- **`rootElements/RootHtmlElement.ts`** — generic-класс `HTMLElement`, обёртка над компонентом пользователя.
  Lifecycle (`connectedCallback`/`disconnectedCallback`), `detectChanges()`, каналы сообщений.
- **`rootElements/rootUtils.ts`** — «компилятор»: сканирует DOM, находит `qsi-*`-атрибуты и компилирует их
  в списки наблюдений; функции дельта-обновления (`changeForOf`, `changeIfConditions`, `changeClsConditions`,
  `changeBindValues`, `changeSource`, ...).
- **`rootElements/managers/RenderManager.ts`** — точка запуска (`RENDER_MANAGER` singleton), создаёт тег
  приложения и вставляет стили.
- **`rootElements/managers/APP_TAG_NAME.ts`** — имя тега приложения (используется в `modules.ts`).
- **`rootElements/appRoute.ts`** — роутинг: `ROUTE_COLLECTION`, `REGISTER_ROUTES`, `ROUTE().SHOW_PAGE()`.
- **`rootElements/appSubRout.ts`** — вложенные роуты: `SUB_ROUTE().SHOW_PAGE()`.
- **`rootElements/appText.ts`** — `QSI_APP_ROOT_AppTxt`, корневой элемент текстовых значений (пока заглушка).
- **`registrator/registrator.ts`** — регистрация компонентов через `customElements.define()`.
- **`registrator/registerRootElements.ts`** — регистрация встроенных корневых элементов
  (`qsi-bind`, `app-route`, `app-subroute`, text-value).
- **`routing/BrowserPath.ts`** — обёртка над History API + `popstate` как Observable.

---

## 3. Анатомия приложения (`app/<name>/`)

```
<app>/
├── cm.js                      ← CLI создания компонента внутри приложения
├── addCustomElement.js        ← CLI добавления кастом-элемента
├── webpack.config.js + .babelrc + tsconfig.json
├── buildOptions/              ← flags.js, appPath.js, cssEncryptList.js, templateOptions.js
├── buildTemplateHandler/      ← tamplateHandler.js, cssHandler.js, utils.js (обработка HTML/SCSS при билде)
└── src/
    ├── index.ts               ← точка входа (APP_INFO, RENDER_MANAGER.register/run)
    ├── settings/              ← info.ts, modules.ts, routes.ts, subRoutes.ts, subRoutesEnums.ts
    └── modules/
        ├── css/               ← style.scss, _variables, _mixins, _fonts, assets/
        ├── env/               ← types.ts, enums, mockData
        ├── elements/          ← компоненты: root.html, appRoot.ts + <name>/<name>.ts + <name>.html
        └── services/          ← сервисы + observables
```

**Ключевые файлы:**
- `src/settings/modules.ts` — реестр всех компонентов (`getOption(ClassName, "tag", "MARKER")`).
- `buildOptions/templateOptions.js` — карта «маркер → файл шаблона» + `CSS_Marker`.
- `buildOptions/flags.js` — флаги сборки (`isCssEncrypt`, `isJsCssProcess`).

---

## 4. Пайплайн сборки (`npm run build:<name>`)

Три шага подряд (см. `../package.json` приложения):

```
1. webpack (--mode=production)
   → TS компилируется (ts-loader + babel-loader), бандл с маркерами-заглушками
   → builds/<name>/<name>.js

2. tamplateHandler.js (инъекция HTML)
   → копирует assets/
   → для каждого маркера: читает HTML, минифицирует, {{x}} → <qsi-bind>x</qsi-bind>
   → заменяет маркер в бандле

3. cssHandler.js (SCSS + шифрование классов)
   → компилирует style.scss через sass
   → (опционально) шифрует имена CSS-классов
   → заменяет CSS_Marker на реальный CSS
```

**Итог:** один самодостаточный JS-файл (обычно ~20–50 КБ в зависимости от состава приложения;
минимальные тестовые — от 5 КБ), который сам создаёт весь DOM. `index.html` в `../builds`
создаётся вручную (пайплайн его не генерирует).

---

## 5. Поток рантайма

```
index.ts
  → APP_INFO.init()
  → RENDER_MANAGER.register(MODULES)   // customElements.define для каждого компонента
  → RENDER_MANAGER.run()               // ждёт DOMContentLoaded, создаёт <app-xxx>, вставляет стили
      → connectedCallback корневого элемента
          → innerHTML = template (root.html)
          → detectInjectedData()       // компиляция qsi-* в списки
          → onInit()
          → detectChanges()            // дельта-обновление
```

**Реактивность:** сервисы хранят состояние в `Observable`; мутации → `next()` → подписчики → `detectChanges()`.
**Связь компонентов:** каналы (`qsi-channel`/`sendMessage`/`onMessage$`); `qsi-for` автоматически шлёт
элемент массива каждому созданному потомку.

---

## 6. CLI-генераторы

- **`../pm.js`** — создание проекта/кастом-элемента. Копирует `../storage/empty_project_example` →
  `app/<name>` или `custom_elements/<name>`, подставляет имя в `appPath.js`, `package.json`, `info.ts`.
  Команды: `p` (проект), `cstm` (кастом-элемент), `sbs` (интерактив).
- **`cm.js`** (внутри приложения) — создание компонента: маркер в `templateOptions.js`, регистрация в
  `modules.ts`, заготовка `.ts`/`.html`/`.scss`. **ВНИМАНИЕ: шаблон устарел** (см. FINDINGS.md).

---

## 7. Демо-приложения

| Приложение | Что демонстрирует |
|---|---|
| `counter` | Базовый счётчик: `qsi-bind`, `qsi-click`, `qsi-cls`, `qsi-if` |
| `todo_demo` | Todo-лист: роутинг (`qsi-route`), `qsi-for` + каналы, `qsi-inject_to`, реактивность |
| `perfume_store` | Демо-магазин: каталог + фильтр бренда, `qsi-for`/`qsi-src` (SVG-картинки), общая корзина, роутинг |
| `home_organizer` | Полный пример: роутинг, каналы, локализация, сервисы |
| `routing_collections` | Живой пример роутинга с коллекциями маршрутов |
| остальные | Тестовые: `iframe-test`, `decorators_test`, `test-route`, `observable_tests` и др. |