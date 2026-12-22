# Plan v1: Localization and Timers

## Goal
Страница-демонстрация локализации с UI-переключением языков и таймеров TickGenerator/GMeter (spec #15, #18, #19).

## Acceptance criteria
- [ ] Реализован свитчер языка (EN/UK) по образцу home_organizer `settings_lang.html`;
      словари вынесены в `src/modules/env/Languages/`; переключение вызывает перерисовку текстов.
- [ ] Использованы GInterval (таймер сессии/обратный отсчёт акции), GTimeout (тост-уведомление),
      GAnimationFrame (анимация индикатора) — образцы `app/tgr_min/src/index.ts`, `app/tick_generator/.../main.ts`.
- [ ] Применён GMeter + @Measure к тяжёлому методу сервиса (образец `app/decorators_test/src/index.ts`).
- [ ] `npm run type-check` проходит.

## Current state
Зависит от account_forms_subroutes (локализация затрагивает все страницы). Примеры: home_organizer Languages/, tgr_min, decorators_test.

## Steps
1. Создать словари Languages/{banner,catalog,cart,account}.ts и сервис локализации.
2. Добавить свитчер языка в шапку приложения.
3. Создать страницу timers_demo с GInterval/GTimeout/GAnimationFrame и GMeter на методе сервиса.

## Verification
- `npx tsc --noEmit -p tsconfig.json` (внутри app) — exit 0.