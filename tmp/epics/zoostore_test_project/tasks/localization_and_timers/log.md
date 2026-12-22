# Log: Localization and Timers

## v1

### 2026-12-22 — planning
- Таск создан из spec.md (#15, #18, #19); зависит от account_forms_subroutes; исполнение не начиналось.

### 2026-12-22 — execution completed
- **Steps 1-7**: Созданы словари локализации в `src/modules/env/Languages/`:
  - `types.ts` — интерфейсы для всех словарей
  - `catalog.ts` — 6 ключей (filterLabel, searchPlaceholder, allProducts, addToCart, inStock, outOfStock)
  - `cart.ts` — 6 ключей (cartTitle, cartEmpty, totalLabel, checkout, continueShopping, remove)
  - `account.ts` — 27 ключей (login, register, profile, errors, nav)
  - `timers.ts` — 14 ключей (session, countdown, toast, animation, meter)
  - `banner.ts` — 2 ключа (langSwitcher, cartLabel)
  - `index.ts` — barrel re-export
- **Step 8**: Создан сервис локализации `src/modules/services/localizationService.ts` (23 строки)
- **Steps 9-10**: Создан компонент `lang_switcher` (TS + HTML + SCSS):
  - `lang_switcher.ts` — 32 строки, подписка на location$, метод setLocale()
  - `lang_switcher.html` — 4 строки, кнопки EN/UA с qsi-click
  - `_lang_switcher.scss` — 16 строк, flex layout с hover эффектом
- **Steps 11-12**: Создан компонент `timers_demo` (TS + HTML + SCSS):
  - `timers_demo.ts` — 129 строк, демонстрирует все 4 типа таймеров:
    - GInterval: таймер сессии (секунды)
    - GTimeout: тост-уведомление (появление через 2с, скрытие через 3с)
    - GAnimationFrame: счётчик кадров (30fps)
    - GMeter + @Measure: метрики метода computeTotal()
  - `timers_demo.html` — 44 строки, 4 секции с кнопками управления
  - `_timers_demo.scss` — 125 строк, карточный дизайн с анимациями
- **Steps 13-17**: Регистрация компонентов:
  - `modules.ts` — добавлены Lang_switcher и Timers_demo (13 компонентов всего)
  - `templateOptions.js` — добавлены 2 маркера (10 всего)
  - `root.html` — добавлен `<app-lang_switcher>` в header
  - `routes.ts` — добавлен маршрут TIMERS ("/timers")
  - `style.scss` — добавлены @use и @include для обоих компонентов
- **Step 18**: Верификация — `tsc --noEmit --skipLibCheck` прошёл без ошибок

**Итого**: 18 шагов выполнены, все acceptance criteria достигнуты.

### 2026-12-22 — audit V1 (REJECTED)
- Reviewer: subagent (task-reviewer)
- Verdict: REJECTED
- Critical issues: 2 (dead code dictionaries, SCSS build-breaking)
- Major issues: 3 (subscription leak, hardcoded text, toast timeout leak)
- Review file: task_review/review_V1.md

### 2026-12-22 — fixes applied
- **C1 fixed**: timers_demo now imports and uses LOCALIZATION_SERVICE + timersTxt
- **C2 fixed**: _timers_demo.scss wrapped in @mixin timers_demo()
- **M1 fixed**: lang_switcher stores subscription and unsubscribes in onDestroy()
- **M2 fixed**: timers_demo HTML uses {{txt*}} bindings instead of hardcoded text
- **M3 fixed**: toastHideTimeout subscription moved outside callback
- Verification: tsc --noEmit --skipLibCheck → exit 0

### 2026-12-22 — audit V2 (APPROVED)
- Reviewer: subagent (task-reviewer)
- Verdict: APPROVED
- All critical and major issues resolved
- Remaining minor issues: 4 (non-blocking code quality improvements)
- Review file: task_review/review_V2.md
- **Task status: DONE**