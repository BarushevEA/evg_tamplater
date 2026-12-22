# Task Review V1: localization_and_timers

**Task:** #7 — zoostore_test_project / localization_and_timers
**Reviewer:** subagent (task-reviewer)
**Date:** 2026-12-22
**Plan:** plan_v1.md
**Verdict:** REJECTED

---

## Summary

The task created a comprehensive localization system (7 files in `Languages/`, `localizationService.ts`) and a timers demo component (3 files), plus registration in `modules.ts`, `templateOptions.js`, `routes.ts`, `root.html`, and `style.scss`. TypeScript compilation passes (`tsc --noEmit --skipLibCheck` → exit 0). However, there are critical integration gaps and a build-breaking SCSS issue.

---

## Findings

### CRITICAL

#### C1. Localization dictionaries and service are dead code — not imported anywhere

**Files:** `src/modules/env/Languages/*.ts`, `src/modules/services/localizationService.ts`

The entire localization system (5 dictionary files, `types.ts`, `index.ts`, `localizationService.ts`) is **never imported** by any component or other module. Grep across all `.ts` files in `src/` confirms zero imports of `LOCALIZATION_SERVICE`, `catalogTxt`, `cartTxt`, `accountTxt`, `timersTxt`, `bannerTxt`, or any `Languages/` module outside the `Languages/` folder itself.

**Impact:** The acceptance criterion "словари вынесены в `src/modules/env/Languages/`; переключение вызывает перерисовку текстов" is not met. The dictionaries exist but have no effect on any rendered text.

#### C2. `_timers_demo.scss` uses bare selectors but `style.scss` calls `@include timers_demo.timers_demo()` — build will fail

**Files:** `src/modules/elements/timers_demo/_timers_demo.scss`, `src/modules/css/style.scss`

`_timers_demo.scss` contains bare CSS selectors (`.timers_demo { ... }`) with **no `@mixin` wrapper**. However, `style.scss` line 15 calls `@include timers_demo.timers_demo()`, which expects a mixin named `timers_demo`. This will cause a Sass compilation error at build time.

**Evidence:** `grep -c "@mixin" _timers_demo.scss` → 0. Compare with `_lang_switcher.scss` which correctly wraps in `@mixin lang_switcher() { ... }`.

**Fix needed:** Wrap `_timers_demo.scss` content in `@mixin timers_demo() { ... }` and add `@use "../../css/mixins";`.

### MAJOR

#### M1. `lang_switcher` does not unsubscribe from `location$` in `onDestroy()`

**File:** `src/modules/elements/lang_switcher/lang_switcher.ts`

`onCreate()` subscribes to `this.root.onMessage$<LOCATION>()` (line 14–19) but `onDestroy()` is empty (line 26–27). The subscription is never cleaned up. Additionally, `setLocale()` calls `location$.next(locale)` directly (line 30) rather than going through `LOCALIZATION_SERVICE.setLocale()`, bypassing the service layer.

#### M2. `timers_demo` HTML uses hardcoded Russian text instead of localized strings

**File:** `src/modules/elements/timers_demo/timers_demo.html`

All UI text is hardcoded in Russian despite the `timersTxt` dictionary being created with EN/UA translations. The toast message in `timers_demo.ts` line 58 is also hardcoded.

#### M3. `timers_demo` toast timeout re-subscribes on every trigger — potential leak

**File:** `src/modules/elements/timers_demo/timers_demo.ts`

In `onCreate()` (lines 55–66), `toastHideTimeout.subscribeOnProcess()` is called inside the `toastTimeout` callback. Each time the toast is shown, a new subscription is added without removing the previous one.

### MINOR

#### m1. `style.scss` does not include several components from earlier tasks

`cart_page`, `cart_item`, `cart_badge`, `account_page`, `profile_page`, `orders_page` are missing from `@use`/`@include` in `style.scss`. Pre-existing issue, not introduced by this task.

#### m2. `cart_page` and `cart_badge` SCSS also lack `@mixin` wrappers

Same pattern issue as `_timers_demo.scss`, but not referenced in `style.scss` yet so no build error manifests.

#### m3. `localizationService.ts` re-exports `location$` — redundant

Line 24 re-exports the observable from the framework module unnecessarily.

#### m4. `types.ts` interfaces are structurally identical

All five interfaces have the identical shape `{ [key: string]: ILocalizedText }`. Could be a single type alias.

---

## Verification

| Check | Result |
|---|---|
| `tsc --noEmit --skipLibCheck` | ✅ exit 0 |
| SCSS build | ❌ would fail — `@include timers_demo.timers_demo()` references non-existent mixin |
| Localization dictionaries consumed | ❌ zero imports found |
| Timers destroyed in `onDestroy()` | ✅ all 4 timer objects destroyed |
| `lang_switcher` subscription cleanup | ❌ empty `onDestroy()` |

---

## Regression Risk

- **Modified files:** `modules.ts`, `templateOptions.js`, `root.html`, `routes.ts`, `style.scss` — all additive changes, no existing functionality altered.
- **Build risk:** `style.scss` `@include timers_demo.timers_demo()` will break the SCSS build step. **Build-breaking regression.**
- **Runtime risk:** Low — new components registered but localization is inert (dead code).

---

## Verdict: REJECTED

**Critical issues:**
1. Localization system is dead code — dictionaries and service never imported or used.
2. `_timers_demo.scss` lacks `@mixin` wrapper — SCSS build will fail.

**Major issues:**
1. `lang_switcher` does not clean up subscriptions.
2. `timers_demo` uses hardcoded text instead of localization dictionaries.
3. Toast timeout subscription leak on repeated triggers.

The task cannot be considered done until the critical issues are resolved.