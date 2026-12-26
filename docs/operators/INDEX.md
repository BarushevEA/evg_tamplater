# Операторы: индекс
## Navigation
### 1. Основы
- [01 — Обзор операторов](01-overview.md)
- [02 — Примитивы: значение, функция и `!`](02-primitives.md)
- [03 — Интерполяция `{{...}}`](03-interpolation.md)
### 2. Binding
- [04 — `<qsi-bind>`](04-qsi-bind.md)
- [05 — `<txt-val>` (internal)](05-txt-val.md)
- [06 — `qsi-src`](06-qsi-src.md)
- [07 — `qsi-if`](07-qsi-if.md)
### 3. Итерация и классы
- [08 — `qsi-for`](08-qsi-for.md)
- [09 — `qsi-cls`](09-qsi-cls.md)
### 4. События
- [10 — `qsi-click`, `qsi-dblclick`](10-qsi-click-dblclick.md)
- [11 — `qsi-mouseenter`, `qsi-mouseleave`](11-qsi-mouseenter-leave.md)
- [12 — `qsi-mousedown`, `qsi-mouseup`](12-qsi-mousedown-up.md)
- [13 — `qsi-keydown`, `qsi-keyup`](13-qsi-keydown-keyup.md)
- [14 — `qsi-change`](14-qsi-change.md)
- [15 — `qsi-scroll`, `qsi-wheel` (без живых примеров в приложениях)](15-qsi-scroll-wheel.md)
- [16 — `qsi-mousemove` (без живых примеров в приложениях)](16-qsi-mousemove.md)
### 5. Доступ и каналы
- [17 — `qsi-handle` (legacy)](17-qsi-handle.md)
- [18 — `qsi-inject_to`](18-qsi-inject_to.md)
- [19 — `qsi-channel`](19-qsi-channel.md)
### 6. Маршрутизация
- [20 — `qsi-route`](20-qsi-route.md)
- [21 — `qsi-subroute`](21-qsi-subroute.md)
### 7. Оболочка
- [22 — `app-*` — компоненты приложения](22-app-components.md)
- [23 — `html-block` (runtime-only)](23-html-block.md)
- [24 — Внутреннее и зарезервированное: `qsi-i`, стабы, неизвестные `qsi-*`](24-internal-reserved.md)
## Source priority
- 1. `libs/` — источник истины по поведению.
- 2. `app/` — живые примеры использования.
- 3. `README.md` — только сверка; при расхождении верить `libs/`.
## Edge cases
- `txt-val` — internal; `qsi-handle` — legacy.
- `qsi-i` и `html-block` — runtime-only.
- `qsi-scroll`, `qsi-wheel`, `qsi-mousemove` — без живых примеров в приложениях.
## Common mistakes
- Ссылаться на несуществующие файлы или выдуманные операторы.
- Группировать события не по 1–2 оператора в файл.
