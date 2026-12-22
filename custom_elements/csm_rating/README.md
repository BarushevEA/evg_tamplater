# Qusi Project

**Qusi** (QuickSimple) — лёгкий веб-фреймворк с нативным рендерингом и минимальным размером бандла.
Вдохновлён Angular, но без виртуального DOM: компоненты рендерятся напрямую через `qsi-*` атрибуты.

## Структура проекта

```
<project>/
├── src/
│   ├── index.ts               # Точка входа (APP_INFO, RENDER_MANAGER)
│   ├── settings/              # Конфигурация
│   │   ├── info.ts            # Информация о приложении
│   │   ├── modules.ts         # Реестр компонентов
│   │   ├── routes.ts          # Маршруты
│   │   └── subRoutes.ts       # Вложенные маршруты
│   └── modules/
│       ├── css/               # Стили (style.scss, переменные, миксины)
│       ├── env/               # Типы, перечисления, мок-данные
│       ├── elements/          # Компоненты (root.html + <name>/<name>.ts + .html)
│       └── services/          # Сервисы и observables
├── buildOptions/              # Флаги сборки (appPath.js, flags.js, templateOptions.js)
├── buildTemplateHandler/      # Обработка HTML/CSS при сборке
├── package.json
├── tsconfig.json
├── webpack.config.js
└── cm.js                      # CLI для создания компонентов внутри приложения
```

## Установка зависимостей

```bash
npm install
```

## Создание компонента

```bash
npm run create_element <component-name>
```

Генератор (`cm.js`) создаст:
- `src/modules/elements/<component-name>/<component-name>.ts` — класс компонента
- `src/modules/elements/<component-name>/<component-name>.html` — шаблон
- `src/modules/elements/<component-name>/<component-name>.scss` — стили

Также автоматически:
- добавит маркер в `buildOptions/templateOptions.js`
- зарегистрирует компонент в `src/settings/modules.ts`

## Добавление custom element

```bash
npm run addCustomElement <element-name>
```

Добавляет переиспользуемый custom element в проект через `addCustomElement.js`.

## Сборка проекта

```bash
npm run build:<project-name>
```

Три этапа сборки:
1. **webpack** — компиляция TS → JS бандл с placeholder-маркерами
2. **templateHandler.js** — минификация HTML, инъекция шаблонов в бандл
3. **cssHandler.js** — компиляция SCSS, (опционально) шифрование классов CSS

Результат: один самодостаточный JS-файл в `builds/<project-name>/`.

## Проверка типов

```bash
npm run type-check
```

Запускает `tsc --noEmit` для проверки TypeScript без генерации файлов.

## Документация

- [Qusi Framework Documentation](https://github.com/BarushevEvgeny/evg_tamplater)
- [Атрибуты qsi-*](https://github.com/BarushevEvgeny/evg_tamplater#attribute-instructions)
- [Рутина (Routing)](https://github.com/BarushevEvgeny/evg_tamplater#routing-functionality)