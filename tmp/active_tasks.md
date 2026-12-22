# Active Tasks

Легенда статусов: `planned` → `in-progress` → `done`; при провале — `blocked`;
при отмене юзером — `rejected` (таск переносится в `completed_tasks.md`).
Правило: один чат = один таск (см. epic → Execution order). Агент не переходит
к следующему таску автоматически.
Таблица сгруппирована по эпикам; эпики отсортированы по важности находок из
`FINDINGS.md` (🔴 критично → 🟡 важно → 🟢 мелочь). Внутри эпика таски идут
в порядке исполнения. Колонка Priority — приоритет конкретной находки.

| # | Epic | Task | Priority | Status | Current plan | Last update |
|---|---|---|---|---|---|---|
| | 1 | zoostore_test_project_investigation | capability_inventory | 🔴 критично | done | v1 | 2026-12-22 |
| | 2 | zoostore_test_project | scaffold_project | 🔴 критично | done | v1 | 2026-12-22 |
| | 3 | zoostore_test_project | services_and_reactivity | 🔴 критично | done | v1 | 2026-12-22 |
| | 4 | zoostore_test_project | catalog_page | 🔴 критично | done | v1 | 2026-12-22 |
| | 5 | zoostore_test_project | cart_flow | 🟡 важно | done | v1 | 2026-12-22 |
| | 6 | zoostore_test_project | account_forms_subroutes | 🟡 важно | done | v1 | 2026-12-22 |
| | 7 | zoostore_test_project | localization_and_timers | 🟡 важно | done | v1 | 2026-12-22 |
| | 8 | zoostore_test_project | custom_element_integration | 🟢 мелочь | planned | v1 | 2026-12-22 |
| | 9 | zoostore_test_project | smoke_integration | 🔴 критично | planned | v1 | 2026-12-22 |

Все завершенные задачи переносятся в `completed_tasks.md`.

## Notes

Заметки перенесены в [`tmp/Notes/`](Notes/) — по одному файлу на заметку.

Правило: новая заметка создаётся как файл `tmp/Notes/YYYY-MM-DD_<описание-в-два-слова>.md`
(дата, затем короткое описание в нижнем регистре через дефис; описание уникально
среди всех файлов папки). Тело файла — текст заметки без префикса `- YYYY-MM-DD: `.
