# Демо: витринная индекс-страница (hero + каталог) и общая шапка

**Дата:** 2026-07-16
**Статус:** Design (одобрен к реализации)
**Тип изменения:** редизайн демо-приложения `aur-demo` (индекс + общий шелл).
Библиотека `ngx-aur-mat-table` **не меняется**. В npm ничего не публикуется.
**Ветка:** `feat/demo-showcase`. **Коммиты:** `feat(demo): …` / `docs(demo): …`.
**Новые зависимости:** нет (SCSS + уже подключённый Roboto; моноширинный —
системный стек `"Cascadia Code", Consolas, monospace`).

## Контекст и проблема

После перевода демо на роут-страницы (спека 2026-07-15) индекс `#/` — это
голый список: `<h1>`, input-фильтр и 8 групп ссылок без оформления. Для
GitHub Pages это «лицо» библиотеки, а оно ничего не продаёт: нет таглайна,
версии, install-команды, ссылок на npm/GitHub; выглядит как черновик.
Демо-страницы тоже без шапки — попав по прямой ссылке на `#/demo/<slug>`,
посетитель не видит ни названия пакета, ни выхода на npm/GitHub.

## Решения (зафиксированы с пользователем)

| Вопрос | Решение |
|---|---|
| Охват | **Индекс + общая шапка.** Hero-блок на индексе; компактная sticky-шапка (название, version-чип, npm/GitHub) — глобальная, видна и на демо-страницах. Плюс глобальный футер. |
| Язык | **Английский целиком:** hero, шапка/футер, категории и заголовки+описания всех 40 демо в `demos.ts` переводятся на EN. |
| Version-бейдж | **Из `projects/ngx-aur-mat-table/package.json` при сборке** (`resolveJsonModule`). Без рантайм-запросов и внешних сервисов; чип ведёт на npm-страницу пакета. |
| Визуальный стиль | **B · Градиентный лендинг** (выбран по макетам): тёмный hero с градиентом `#1a1a2e → #2d1b4e → #4527a0`, акцент `#7c4dff`, терминальная install-строка; светлый каталог ниже. |
| Структура каталога | **Секции по категориям + чипы-фильтры** (вариант 1 по макетам): поиск + чипы категорий со счётчиками, ниже — секции с карточной сеткой. |
| Таглайн | **«Config-driven tables for Angular Material»**; строкой ниже — `pagination · sorting · selection · actions · filtering — 40 live demos`. |
| Финальный макет | Полноразмерный HTML-макет утверждён пользователем в visual-companion сессии (файл `.superpowers/brainstorm/1476-1784185545/content/final-index.html`, в git не попадает — вся визуальная спецификация продублирована ниже). |

## Архитектура

Два новых юнита + переработка двух существующих; манифест `DEMOS` остаётся
единственным источником данных (переводится контент, не структура).

```
site-header/  — SiteHeaderComponent (standalone) — глобальная sticky-шапка
site-footer/  — SiteFooterComponent (standalone) — глобальный футер
demo-index/   — DemoIndexComponent — hero + каталог (переработка)
demo-layout/  — DemoLayoutComponent — контейнер/типографика (полиш)
version.ts    — реэкспорт версии библиотеки из package.json (одно место с
                некрасивым относительным путём)
styles.scss   — CSS-переменные палитры + базовая типографика
```

`app.component.html`:

```html
<app-site-header></app-site-header>
<router-outlet></router-outlet>
<app-site-footer></app-site-footer>
```

### Версия библиотеки — `version.ts`

```ts
import pkg from '../../../ngx-aur-mat-table/package.json';
export const LIB_VERSION: string = pkg.version;
```

- В `projects/aur-demo/tsconfig.app.json` включается `"resolveJsonModule": true`
  (при необходимости — `"allowSyntheticDefaultImports": true`; либо
  `import * as pkg`).
- Fallback, если билдер откажется тянуть JSON извне `src/`: prebuild-скрипт,
  генерирующий `version.ts`. По умолчанию — простой импорт, без кодогенерации.

### Внешние ссылки (константы рядом с `version.ts`)

| Назначение | URL |
|---|---|
| npm (чип версии, ссылка npm) | `https://www.npmjs.com/package/ngx-aur-mat-table` |
| GitHub | `https://github.com/NikolayNN/ngx-aur-mat-table` |
| Changelog (футер) | `https://github.com/NikolayNN/ngx-aur-mat-table/releases` |

## Визуальная спецификация

### Палитра (CSS-переменные в `styles.scss`)

```
--accent: #7c4dff;   --accent-soft: #c5aeff;  --accent-blue: #82b1ff;
--dark-1: #14141f;   --dark-2: #1a1a2e;       --dark-3: #2d1b4e;  --dark-4: #4527a0;
--light-bg: #f7f7fc; --card-border: #e8e6f2;  --text: #23232e;    --text-soft: #61616e;
```

### Шапка (`SiteHeaderComponent`)

- `position: sticky; top: 0`, фон `rgba(20,20,31,.78)` + `backdrop-filter: blur(10px)`,
  нижняя граница `rgba(255,255,255,.06)`.
- Слева: лого-марка (22×22, скруглённый квадрат с градиентом accent→accent-blue,
  глиф «▦») + название `ngx-aur-mat-table` — вместе это `routerLink="/"`.
- Рядом: чип `v{{LIB_VERSION}}` (pill, фон `rgba(124,77,255,.22)`, текст
  `--accent-soft`, рамка `rgba(124,77,255,.45)`) — внешняя ссылка на npm.
- Справа: текстовые ссылки `npm` и `GitHub` (`target="_blank" rel="noopener"`).
- Одна и та же шапка на индексе и демо-страницах; на индексе визуально
  сливается с hero (тот же тёмный тон, hero уходит под шапку).

### Hero (верх `DemoIndexComponent`)

- Фон: два radial-свечения (accent/accent-blue) поверх
  `linear-gradient(150deg, --dark-2 0%, --dark-3 55%, --dark-4 130%)`;
  декоративная CSS-сетка 44×44 из линий `rgba(255,255,255,.04)` с radial-mask.
- Контент по центру: бейдж-pill `Angular 19 · Material 19` (число из мажора
  `LIB_VERSION`, не хардкод) → `h1` «ngx-aur-mat-table» (clamp 34–54px,
  градиентный текст `#dcd2ff → --accent-soft → --accent-blue`) → таглайн
  «Config-driven tables for Angular Material» → строка фич
  `pagination · sorting · selection · actions · filtering — 40 live demos`
  (счётчик = `DEMOS.length`).
- Install-строка: тёмный бокс `rgba(10,10,18,.55)`, моноширинный
  `$ npm install ngx-aur-mat-table`, кнопка copy (см. Поведение).
- CTA: `Browse 40 demos ↓` (filled `--accent`, мягкая тень, плавный скролл к
  каталогу) и `GitHub ★` (outline, внешняя ссылка).

### Каталог (низ `DemoIndexComponent`, фон `--light-bg`)

- Контейнер `max-width: 1060px`.
- Тулбар: поиск (pill с иконкой, живой фильтр по title+description) + чипы:
  `All · 40`, затем 8 категорий со счётчиками из `DEMOS` (Basics 6, Columns 6,
  Pagination 7, Sorting 1, Selection 2, Actions & menu 5, Filtering 2,
  Rows & layout 11 — считаются, не хардкодятся).
- Секция категории: заголовок + счётчик + тонкая линия; сетка
  `repeat(auto-fill, minmax(240px, 1fr))`, gap 12px.
- Карточка = `routerLink` на демо: белая, рамка `--card-border`, радиус 11px,
  title (14.5px, 600) + описание (12.8px, `--text-soft`); hover —
  `translateY(-2px)`, рамка `rgba(124,77,255,.55)`, тень, стрелка «→» в углу.

### Футер (`SiteFooterComponent`)

Тёмная полоса `--dark-1`: `ngx-aur-mat-table v{{LIB_VERSION}}` + ссылки
GitHub · npm · Changelog. Глобальный (и на демо-страницах).

### Демо-страницы (`DemoLayoutComponent`, полиш)

- Контейнер `max-width: 1060px`, отступы как у каталога.
- Ссылка назад: `← All demos`, цвет `--accent`.
- Типографика заголовка/описания согласована с индексом (размеры/цвета из
  палитры). Живой пример и view-source блок не меняются.

## Поведение

- **Чипы:** выбран ровно один; чип категории показывает только её секцию,
  `All` — все. Поиск фильтрует карточки во всех видимых секциях; секция без
  совпадений скрывается. Чип и поиск комбинируются (AND). Состояние — в
  компоненте, в URL не пишется (YAGNI).
- **Пустой результат:** если совпадений нет вообще — строка
  «No demos match “<query>”».
- **Copy:** `navigator.clipboard.writeText('npm install ngx-aur-mat-table')`,
  fallback на скрытый textarea + `document.execCommand('copy')`; после успеха
  подпись «✓ copied» на ~1.5 с, затем возврат.
- **Browse demos ↓:** плавный скролл (`scrollIntoView({behavior:'smooth'})`)
  к тулбару каталога.
- **Внешние ссылки** абсолютные (`https://…`) — на GitHub Pages c base-href
  работают как есть; внутренняя навигация — только `routerLink`.

## Перевод на EN

- `demos.ts`: title + description всех 40 записей → EN (title карточки =
  заголовок демо-страницы). Slug'и и категории не меняются (категории уже EN).
- `demo-index` / `demo-layout` / `site-header` / `site-footer`: весь UI-текст EN.
- `index.html`: `<title>` «TestAurTable» → «ngx-aur-mat-table — demos».
- Комментарии в коде демо остаются русскими (конвенция репо).

## Тестирование

Команды: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless` и
(регресс, библиотека не тронута) `npx ng test ngx-aur-mat-table --watch=false
--browsers=ChromeHeadless`. Оба сьюта зелёные перед мержем.

- `site-header.component.spec.ts` (новый): рендер версии = `LIB_VERSION`;
  href чипа/ссылок (npm, GitHub); `routerLink="/"` на названии.
- `demo-index.component.spec.ts`: адаптация к новому DOM + новые кейсы —
  фильтр чипом, чип+поиск (AND), счётчики категорий, «No demos match»,
  рендер install-строки и `DEMOS.length` в hero.
- `app.component.spec.ts`: шапка и футер присутствуют вместе с `router-outlet`.
- `demo-layout.component.spec.ts`: текст ссылки назад «← All demos».
- Copy-кнопка: unit-тест со стабом `navigator.clipboard`.

## Критерии приёмки

1. `npx ng build aur-demo` и dev-конфигурация (используется Pages-деплоем)
   собираются; `npx ng build ngx-aur-mat-table` не затронут.
2. Индекс: hero с бейджем, таглайном, install+copy, CTA; каталог с поиском,
   чипами и 8 секциями карточек; версия в шапке/футере совпадает с
   `projects/ngx-aur-mat-table/package.json`.
3. Демо-страницы: та же шапка/футер, контейнер, «← All demos»; live-пример и
   view-source работают как раньше.
4. Витринная оболочка — EN: hero, шапка/футер, каталог, заголовки+описания
   всех 40 демо и вьюер кода, `<title>`. Текст **внутри** самих демо-примеров
   (компоненты примеров — соседние папки в `projects/aur-demo/src/app/`, напр.
   `table-big/`, `with-actions/`; в `app/demos/` лежит только манифест) в этот
   скоуп не входит и остаётся русским — см. «Вне скоупа».
5. Оба тестовых сьюта зелёные.

## Вне скоупа (зафиксировано как наблюдение)

- У пакета нет LICENSE-файла и поля `license` в `package.json` — npm
  показывает «none». Добавить (обычно MIT) отдельной работой.
- Тёмная тема каталога, анимации появления, скриншоты/превью в карточках —
  не делаем (YAGNI).
- **Follow-up:** внутри отдельных демо-примеров остаётся русский текст —
  переводом на EN эта работа не занимается (отдельный, ещё не запланированный
  скоуп). Известные места: заголовки колонок (`'Имя'`/`'Фамилия'` и т.п.) в
  `table-big/table-big.component.ts`; подписи действий (`'редактировать'`/
  `'удалить'`) в `with-actions/table-with-actions/table-with-actions.component.ts`
  (и родственных `table-with-multiple-actions`, `table-with-filter-actions`,
  `with-actions/actions-before`, `table-drag/tables-drag-drop`); поясняющие
  заголовки/абзацы в шаблонах `table-expanding-row/expanding-row.component.html`,
  `table-pagination-matrix/table-pagination-matrix.component.html`,
  `table-with-custom-columns/table-with-custom-columns.component.html`,
  `table-row-link/table-row-link.component.html`,
  `table-with-cell-template/table-with-cell-template.component.html`.
