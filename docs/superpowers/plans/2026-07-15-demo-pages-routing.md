# Demo Pages Routing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Заменить единый `<mat-tab-group>` в демо-приложении `aur-demo` страничной навигацией: индекс-страница со списком примеров + отдельная страница на каждое демо (заголовок, описание, живой пример, свёрнутый блок исходников TS/HTML/SCSS).

**Architecture:** Центральный манифест `demos.ts` (массив `DemoEntry`) — единственный источник для роутов, индекса и заголовков страниц. Три новых standalone-компонента: `DemoIndexComponent` (список с фильтром), `DemoLayoutComponent` (шелл над `router-outlet`, читает `data.demo` активного роута), `DemoCodeViewerComponent` (блок кода). Исходники демо копируются glob'ом `angular.json` в ассет `demo-src/` и тянутся `HttpClient`'ом как текст; подсветка — `ngx-highlightjs`.

**Tech Stack:** Angular 19.2.17 (NgModule-based app, esbuild `application` builder), `@angular/router` (hash-роутинг, уже подключён), `highlight.js` (новая dev-зависимость, без Angular peer'ов — прямой импорт в `DemoCodeViewerComponent`; обёртку `ngx-highlightjs` НЕ используем, т.к. она требует `@angular/cdk≥19` и роняет `npm ci`), Karma/Jasmine.

## Global Constraints

- Библиотека `projects/ngx-aur-mat-table` **не изменяется**. Все правки — только в `projects/aur-demo`.
- В npm ничего не публикуется; бамп версии библиотеки не требуется.
- Роутинг остаётся hash-based: `RouterModule.forRoot(..., { useHash: true })`.
- Роут `rl-detail/:id` остаётся **top-level** (ссылочная строка навигирует абсолютным `['/rl-detail', id]`).
- Коммиты — conventional commits, текст на русском: `feat(demo): …`, `docs(demo): …`, `test(demo): …`.
- Ветка: `feat/demo-pages` (уже создана; спека закоммичена).
- JSDoc/комментарии публичного кода — на русском (по конвенции репозитория).
- Демо-тесты: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`. Сборка: `npx ng build aur-demo`.
- Пути `sources` в манифесте указываются относительно `demo-src/` (т.е. относительно `projects/aur-demo/src/app/`).

---

## File Structure

**Создаются:**
- `projects/aur-demo/src/app/demos/demos.model.ts` — типы `DemoCategory`, `DemoSources`, `DemoEntry`, константа `DEMO_CATEGORIES`.
- `projects/aur-demo/src/app/demos/demos.ts` — `export const DEMOS: DemoEntry[]` (40 записей).
- `projects/aur-demo/src/app/demos/demos.spec.ts` — тест целостности манифеста.
- `projects/aur-demo/src/app/demos/demos.routes.ts` — `DEMO_ROUTES` из `DEMOS`.
- `projects/aur-demo/src/app/demo-code/demo-code-viewer.component.ts` — standalone блок кода.
- `projects/aur-demo/src/app/demo-code/demo-code-viewer.component.spec.ts`.
- `projects/aur-demo/src/app/demo-layout/demo-layout.component.ts` — standalone шелл.
- `projects/aur-demo/src/app/demo-layout/demo-layout.component.spec.ts`.
- `projects/aur-demo/src/app/demo-index/demo-index.component.ts` — standalone индекс.
- `projects/aur-demo/src/app/demo-index/demo-index.component.spec.ts`.

**Модифицируются:**
- `angular.json` — ассет-glob `demo-src` + тема highlight.js (в `build` и — тема — в `test`).
- `projects/aur-demo/src/app/app.module.ts` — убрать `MatTabsModule`; добавить `provideHttpClient()`; заменить `DEMO_ROUTES`. (Подсветка — прямой `highlight.js` в `DemoCodeViewerComponent`, DI-провайдер не нужен.)
- `projects/aur-demo/src/app/app.component.html` — `<mat-tab-group>…` → `<router-outlet>`.
- `projects/aur-demo/src/app/app.component.spec.ts` — переписать под `router-outlet`.
- 4 демо-шаблона — снять дублирующий заголовок (см. Task 7).

---

### Task 1: Инфраструктура — зависимости, HttpClient, highlight.js, ассет-glob

Ставит пакеты и подключает всё необходимое для последующих задач, **не меняя** структуру приложения (mat-tab пока на месте — сборка должна оставаться зелёной). Тестируется сборкой + фактом копирования исходников в ассеты.

**Files:**
- Modify: `angular.json` (блок `projects.aur-demo.architect.build.options.assets`, `…build.options.styles`, `…test.options.styles`)
- Modify: `projects/aur-demo/src/app/app.module.ts`

**Interfaces:**
- Produces: ассет-путь `demo-src/**` (раздаётся `ng serve` и попадает в `dist`); DI-провайдер `HttpClient` доступен всему дереву — его потребляет Task 3. (`highlight.js` — прямой импорт в компоненте Task 3, без DI.)

- [ ] **Step 1: Установить зависимости**

Run:
```bash
npm install highlight.js@^11.11.1
```
Expected: `highlight.js` добавлен в `dependencies` корневого `package.json`, установка без ошибок. `highlight.js` не имеет peer-зависимостей, поэтому `npm ci` во всех воркфлоу остаётся зелёным. Обёртку `ngx-highlightjs` НЕ ставим — она требует `@angular/cdk≥19` (в репо cdk 18) и роняет `npm ci`.

- [ ] **Step 2: Добавить ассет-glob исходников в `angular.json`**

В `projects.aur-demo.architect.build.options.assets` заменить массив на:

```json
"assets": [
  "projects/aur-demo/src/favicon.ico",
  "projects/aur-demo/src/assets",
  {
    "glob": "**/*.{ts,html,scss}",
    "input": "projects/aur-demo/src/app",
    "output": "demo-src",
    "ignore": ["**/*.spec.ts"]
  }
]
```

- [ ] **Step 3: Подключить тему highlight.js (глобальные стили)**

В `projects.aur-demo.architect.build.options.styles` **и** в `projects.aur-demo.architect.test.options.styles` добавить первым элементом:

```json
"node_modules/highlight.js/styles/github.css",
```

(в `build` перед `@angular/material/prebuilt-themes/indigo-pink.css`; в `test` перед `projects/aur-demo/src/styles.scss`).

- [ ] **Step 4: Добавить провайдеры в `AppModule`**

В `app.module.ts` добавить импорт и провайдер `HttpClient`. Подсветка highlight.js подключается прямым импортом внутри `DemoCodeViewerComponent` (Task 3) — отдельный DI-провайдер не нужен.

Импорт сверху файла:

```ts
import { provideHttpClient } from '@angular/common/http';
```

Заменить `providers: []` на:

```ts
providers: [
  provideHttpClient(),
],
```

- [ ] **Step 5: Собрать приложение — проверить, что инфраструктура не сломала build**

Run:
```bash
npx ng build aur-demo
```
Expected: BUILD SUCCESS. В выводе — успешная генерация; каталог `dist/aur-demo/browser/demo-src/` создан.

- [ ] **Step 6: Проверить, что исходники скопированы в ассеты**

Run:
```bash
ls dist/aur-demo/browser/demo-src/simple-table/
```
Expected: присутствуют `simple-table.component.ts`, `simple-table.component.html`, `simple-table.component.scss`; спек-файлов нет.

- [ ] **Step 7: Commit**

```bash
git add angular.json package.json package-lock.json projects/aur-demo/src/app/app.module.ts
git commit -m "feat(demo): инфраструктура view-source (highlight.js, HttpClient, ассет-glob demo-src)"
```

---

### Task 2: Манифест демо — модель + данные + тест целостности

**Files:**
- Create: `projects/aur-demo/src/app/demos/demos.model.ts`
- Create: `projects/aur-demo/src/app/demos/demos.ts`
- Test: `projects/aur-demo/src/app/demos/demos.spec.ts`

**Interfaces:**
- Produces:
  - `type DemoCategory = 'Basics' | 'Columns' | 'Pagination' | 'Sorting' | 'Selection' | 'Actions & menu' | 'Filtering' | 'Rows & layout'`
  - `const DEMO_CATEGORIES: DemoCategory[]` — порядок вывода.
  - `interface DemoSources { ts: string; html?: string; scss?: string }`
  - `interface DemoEntry { slug: string; title: string; description: string; category: DemoCategory; component: Type<unknown>; sources: DemoSources }`
  - `const DEMOS: DemoEntry[]` — 40 записей.
- Consumes: 40 демо-компонент-классов (те же, что импортирует `app.module.ts`).

- [ ] **Step 1: Написать модель `demos.model.ts`**

```ts
import { Type } from '@angular/core';

/** Тематическая категория примера (для группировки на индексе). */
export type DemoCategory =
  | 'Basics' | 'Columns' | 'Pagination' | 'Sorting'
  | 'Selection' | 'Actions & menu' | 'Filtering' | 'Rows & layout';

/** Порядок вывода категорий на индекс-странице. */
export const DEMO_CATEGORIES: DemoCategory[] = [
  'Basics', 'Columns', 'Pagination', 'Sorting',
  'Selection', 'Actions & menu', 'Filtering', 'Rows & layout',
];

/** Пути к исходникам примера относительно ассета demo-src/. */
export interface DemoSources {
  /** .ts — есть всегда. */
  ts: string;
  /** .html — когда компонент использует templateUrl. */
  html?: string;
  /** .scss — есть не у всех примеров. */
  scss?: string;
}

/** Одна запись каталога демо. */
export interface DemoEntry {
  /** URL-slug (уникальный), сегмент /demo/<slug>. */
  slug: string;
  /** Заголовок страницы и пункта индекса. */
  title: string;
  /** Одна строка: что демонстрирует пример. */
  description: string;
  category: DemoCategory;
  /** Компонент, рендерящийся в router-outlet страницы. */
  component: Type<unknown>;
  sources: DemoSources;
}
```

- [ ] **Step 2: Написать данные `demos.ts`**

```ts
import { DemoEntry } from './demos.model';

import { SimpleTableComponent } from '../simple-table/simple-table.component';
import { TableWithIconsComponent } from '../table-with-icons/table-with-icons.component';
import { TableWithWrappedIconComponent } from '../table-with-wrapped-icon/table-with-wrapped-icon.component';
import { ComplexObjectComponent } from '../complex-object/complex-object.component';
import { TableBigComponent } from '../table-big/table-big.component';
import { TableEmptyComponent } from '../table-empty/table-empty.component';
import { TableWithIndexComponent } from '../table-with-index/table-with-index.component';
import { TableWithTopColumnComponent } from '../table-with-top-column/table-with-top-column.component';
import { TableWithCustomColumnsComponent } from '../table-with-custom-columns/table-with-custom-columns.component';
import { TableCustomHeaderComponent } from '../table-custom-header/table-custom-header.component';
import { TableWithCellTemplateComponent } from '../table-with-cell-template/table-with-cell-template.component';
import { TableWithHeaderCellTemplateComponent } from '../table-with-header-cell-template/table-with-header-cell-template.component';
import { TableWithPaginationComponent } from '../table-with-pagination/table-with-pagination.component';
import { TableWithExternalPaginatorComponent } from '../table-with-external-paginator/table-with-external-paginator.component';
import { TableWithServerPaginationComponent } from '../table-with-server-pagination-component/table-with-server-pagination.component';
import { TableWithManualServerPaginationComponent } from '../table-with-manual-server-pagination/table-with-manual-server-pagination.component';
import { TableWithServerPaginationAndSelectComponent } from '../table-with-server-pagination-component/table-with-server-pagination-and-select/table-with-server-pagination-and-select.component';
import { TableWithServerFiltersComponent } from '../table-with-server-filters/table-with-server-filters.component';
import { TablePaginationMatrixComponent } from '../table-pagination-matrix/table-pagination-matrix.component';
import { TableWithSortComponent } from '../table-with-sort/table-with-sort.component';
import { TableWithSelectionComponent } from '../table-with-selection/table-with-selection.component';
import { TableWithPaginationAndCheckboxesComponent } from '../table-with-pagination-and-checkboxes/table-with-pagination-and-checkboxes.component';
import { TableWithActionsComponent } from '../with-actions/table-with-actions/table-with-actions.component';
import { ActionsBeforeComponent } from '../with-actions/actions-before/actions-before.component';
import { TableWithMenuComponent } from '../table-with-menu/table-with-menu.component';
import { TableWithMultipleActionsComponent } from '../table-with-multiple-actions/table-with-multiple-actions.component';
import { TableWithSettingsButtonComponent } from '../table-with-settings-button/table-with-settings-button.component';
import { TableWithFilterActionsComponent } from '../table-with-filter-actions/table-with-filter-actions.component';
import { TableWithFilterCustomButtonsComponent } from '../table-with-filter-custom-buttons/table-with-filter-custom-buttons.component';
import { TablesDragDropComponent } from '../table-drag/tables-drag-drop/tables-drag-drop.component';
import { TableWithStickyHeaderComponent } from '../table-with-sticky-header/table-with-sticky-header.component';
import { TableEditableComponent } from '../table-editable/table-editable.component';
import { TableHighlightClickedRowComponent } from '../table-highlight-clicked-row/table-highlight-clicked-row.component';
import { TableWithRowStyleComponent } from '../table-with-row-style/table-with-row-style.component';
import { TableWithTotalComponent } from '../table-with-total/table-with-total.component';
import { ExpandingRowComponent } from '../table-expanding-row/expanding-row.component';
import { TableWithSubFooterComponent } from '../table-with-sub-footer/table-with-sub-footer.component';
import { TableHideShowBodyComponent } from '../table-hide-show-body/table-hide-show-body.component';
import { TableTimelineComponent } from '../table-timeline/table-timeline.component';
import { TableRowLinkComponent } from '../table-row-link/table-row-link.component';

export const DEMOS: DemoEntry[] = [
  // ── Basics ──────────────────────────────────────────────
  { slug: 'simple-table', title: 'Минимальная', category: 'Basics',
    description: 'Минимальная конфигурация: columnsCfg + dataSource, ничего лишнего.',
    component: SimpleTableComponent,
    sources: { ts: 'simple-table/simple-table.component.ts', html: 'simple-table/simple-table.component.html', scss: 'simple-table/simple-table.component.scss' } },
  { slug: 'table-with-icons', title: 'С иконками', category: 'Basics',
    description: 'Значок в ячейке через valueView (иконочный рендер значения).',
    component: TableWithIconsComponent,
    sources: { ts: 'table-with-icons/table-with-icons.component.ts', html: 'table-with-icons/table-with-icons.component.html', scss: 'table-with-icons/table-with-icons.component.scss' } },
  { slug: 'table-with-wrapped-icon', title: 'Wrapped icons', category: 'Basics',
    description: 'Иконка в ячейке, обёрнутая дополнительной вёрсткой.',
    component: TableWithWrappedIconComponent,
    sources: { ts: 'table-with-wrapped-icon/table-with-wrapped-icon.component.ts', html: 'table-with-wrapped-icon/table-with-wrapped-icon.component.html', scss: 'table-with-wrapped-icon/table-with-wrapped-icon.component.scss' } },
  { slug: 'complex-object', title: 'Сложный объект. Поиск', category: 'Basics',
    description: 'Вложенные поля объекта по key-пути + текстовый поиск по таблице.',
    component: ComplexObjectComponent,
    sources: { ts: 'complex-object/complex-object.component.ts', html: 'complex-object/complex-object.component.html', scss: 'complex-object/complex-object.component.scss' } },
  { slug: 'table-big', title: 'Большая таблица', category: 'Basics',
    description: 'Много колонок и строк — проверка плотной таблицы.',
    component: TableBigComponent,
    sources: { ts: 'table-big/table-big.component.ts', html: 'table-big/table-big.component.html', scss: 'table-big/table-big.component.scss' } },
  { slug: 'table-empty', title: 'Пустая таблица', category: 'Basics',
    description: 'Поведение при пустом dataSource (нет строк).',
    component: TableEmptyComponent,
    sources: { ts: 'table-empty/table-empty.component.ts', html: 'table-empty/table-empty.component.html', scss: 'table-empty/table-empty.component.scss' } },

  // ── Columns ─────────────────────────────────────────────
  { slug: 'table-with-index', title: 'С индексом', category: 'Columns',
    description: 'Служебная колонка порядкового номера строки (index).',
    component: TableWithIndexComponent,
    sources: { ts: 'table-with-index/table-with-index.component.ts', html: 'table-with-index/table-with-index.component.html', scss: 'table-with-index/table-with-index.component.scss' } },
  { slug: 'table-with-top-column', title: 'Доп. колонка над названием', category: 'Columns',
    description: 'Группирующая колонка-шапка над несколькими колонками.',
    component: TableWithTopColumnComponent,
    sources: { ts: 'table-with-top-column/table-with-top-column.component.ts', html: 'table-with-top-column/table-with-top-column.component.html', scss: 'table-with-top-column/table-with-top-column.component.scss' } },
  { slug: 'table-with-custom-columns', title: 'CustomColumns', category: 'Columns',
    description: 'Программное скрытие и показ колонок.',
    component: TableWithCustomColumnsComponent,
    sources: { ts: 'table-with-custom-columns/table-with-custom-columns.component.ts', html: 'table-with-custom-columns/table-with-custom-columns.component.html', scss: 'table-with-custom-columns/table-with-custom-columns.component.scss' } },
  { slug: 'table-custom-header', title: 'Custom header', category: 'Columns',
    description: 'Кастомная разметка строки заголовка таблицы.',
    component: TableCustomHeaderComponent,
    sources: { ts: 'table-custom-header/table-custom-header.component.ts', html: 'table-custom-header/table-custom-header.component.html', scss: 'table-custom-header/table-custom-header.component.scss' } },
  { slug: 'table-with-cell-template', title: 'Шаблон ячейки', category: 'Columns',
    description: 'Кастомный шаблон тела ячейки через директиву ngxAurCellDef.',
    component: TableWithCellTemplateComponent,
    sources: { ts: 'table-with-cell-template/table-with-cell-template.component.ts', html: 'table-with-cell-template/table-with-cell-template.component.html', scss: 'table-with-cell-template/table-with-cell-template.component.scss' } },
  { slug: 'table-with-header-cell-template', title: 'Шаблон заголовка', category: 'Columns',
    description: 'Кастомный шаблон ячейки заголовка через ngxAurHeaderCellDef.',
    component: TableWithHeaderCellTemplateComponent,
    sources: { ts: 'table-with-header-cell-template/table-with-header-cell-template.component.ts', html: 'table-with-header-cell-template/table-with-header-cell-template.component.html', scss: 'table-with-header-cell-template/table-with-header-cell-template.component.scss' } },

  // ── Pagination ──────────────────────────────────────────
  { slug: 'table-with-pagination', title: 'С пагинацией FULL', category: 'Pagination',
    description: 'Клиентская пагинация: весь набор на входе, mat-paginator режет страницы.',
    component: TableWithPaginationComponent,
    sources: { ts: 'table-with-pagination/table-with-pagination.component.ts', html: 'table-with-pagination/table-with-pagination.component.html', scss: 'table-with-pagination/table-with-pagination.component.scss' } },
  { slug: 'table-with-external-paginator', title: 'External paginator', category: 'Pagination',
    description: 'Пагинатор, размещённый и управляемый хостом (вне таблицы).',
    component: TableWithExternalPaginatorComponent,
    sources: { ts: 'table-with-external-paginator/table-with-external-paginator.component.ts', html: 'table-with-external-paginator/table-with-external-paginator.component.html' } },
  { slug: 'table-with-server-pagination', title: 'С пагинацией BATCH', category: 'Pagination',
    description: 'Серверная (batch) пагинация через pageSource.',
    component: TableWithServerPaginationComponent,
    sources: { ts: 'table-with-server-pagination-component/table-with-server-pagination.component.ts', html: 'table-with-server-pagination-component/table-with-server-pagination.component.html', scss: 'table-with-server-pagination-component/table-with-server-pagination.component.scss' } },
  { slug: 'table-with-manual-server-pagination', title: 'Ручная server-пагинация', category: 'Pagination',
    description: "mode:'server' + [paginatorState] + (pageChange), без pageSource.",
    component: TableWithManualServerPaginationComponent,
    sources: { ts: 'table-with-manual-server-pagination/table-with-manual-server-pagination.component.ts', html: 'table-with-manual-server-pagination/table-with-manual-server-pagination.component.html' } },
  { slug: 'table-with-server-pagination-and-select', title: 'BATCH + Select', category: 'Pagination',
    description: 'Серверная пагинация вместе с выделением строк между страницами.',
    component: TableWithServerPaginationAndSelectComponent,
    sources: { ts: 'table-with-server-pagination-component/table-with-server-pagination-and-select/table-with-server-pagination-and-select.component.ts', html: 'table-with-server-pagination-component/table-with-server-pagination-and-select/table-with-server-pagination-and-select.component.html', scss: 'table-with-server-pagination-component/table-with-server-pagination-and-select/table-with-server-pagination-and-select.component.scss' } },
  { slug: 'table-with-server-filters', title: 'Server pagination + filter + reload', category: 'Pagination',
    description: 'Серверная пагинация с внешним фильтром и вызовом reload().',
    component: TableWithServerFiltersComponent,
    sources: { ts: 'table-with-server-filters/table-with-server-filters.component.ts', html: 'table-with-server-filters/table-with-server-filters.component.html' } },
  { slug: 'table-pagination-matrix', title: 'Pagination matrix', category: 'Pagination',
    description: 'Матрица режимов: встроенный/внешний пагинатор × client/server данные.',
    component: TablePaginationMatrixComponent,
    sources: { ts: 'table-pagination-matrix/table-pagination-matrix.component.ts', html: 'table-pagination-matrix/table-pagination-matrix.component.html' } },

  // ── Sorting ─────────────────────────────────────────────
  { slug: 'table-with-sort', title: 'С сортировкой', category: 'Sorting',
    description: 'Сортировка колонок (matSort).',
    component: TableWithSortComponent,
    sources: { ts: 'table-with-sort/table-with-sort.component.ts', html: 'table-with-sort/table-with-sort.component.html', scss: 'table-with-sort/table-with-sort.component.scss' } },

  // ── Selection ───────────────────────────────────────────
  { slug: 'table-with-selection', title: 'С чекбоксами', category: 'Selection',
    description: 'Выбор строк чекбоксами (selection).',
    component: TableWithSelectionComponent,
    sources: { ts: 'table-with-selection/table-with-selection.component.ts', html: 'table-with-selection/table-with-selection.component.html', scss: 'table-with-selection/table-with-selection.component.scss' } },
  { slug: 'table-with-pagination-and-checkboxes', title: 'Расширенные чекбоксы', category: 'Selection',
    description: 'Выделение чекбоксами вместе с пагинацией (состояние между страницами).',
    component: TableWithPaginationAndCheckboxesComponent,
    sources: { ts: 'table-with-pagination-and-checkboxes/table-with-pagination-and-checkboxes.component.ts', html: 'table-with-pagination-and-checkboxes/table-with-pagination-and-checkboxes.component.html', scss: 'table-with-pagination-and-checkboxes/table-with-pagination-and-checkboxes.component.scss' } },

  // ── Actions & menu ──────────────────────────────────────
  { slug: 'table-with-actions', title: 'С действиями', category: 'Actions & menu',
    description: 'Колонка действий (кнопки-иконки) в конце строки.',
    component: TableWithActionsComponent,
    sources: { ts: 'with-actions/table-with-actions/table-with-actions.component.ts', html: 'with-actions/table-with-actions/table-with-actions.component.html', scss: 'with-actions/table-with-actions/table-with-actions.component.scss' } },
  { slug: 'actions-before', title: 'Действия в начале', category: 'Actions & menu',
    description: 'Колонка действий, размещённая в начале строки.',
    component: ActionsBeforeComponent,
    sources: { ts: 'with-actions/actions-before/actions-before.component.ts', html: 'with-actions/actions-before/actions-before.component.html', scss: 'with-actions/actions-before/actions-before.component.scss' } },
  { slug: 'table-with-menu', title: 'С меню', category: 'Actions & menu',
    description: 'Действие-меню (mat-menu) в колонке действий.',
    component: TableWithMenuComponent,
    sources: { ts: 'table-with-menu/table-with-menu.component.ts', html: 'table-with-menu/table-with-menu.component.html', scss: 'table-with-menu/table-with-menu.component.scss' } },
  { slug: 'table-with-multiple-actions', title: 'Несколько действий', category: 'Actions & menu',
    description: 'Несколько action-колонок: начало + якорь после колонки + перед выделением (меню).',
    component: TableWithMultipleActionsComponent,
    sources: { ts: 'table-with-multiple-actions/table-with-multiple-actions.component.ts', html: 'table-with-multiple-actions/table-with-multiple-actions.component.html' } },
  { slug: 'table-with-settings-button', title: 'Кнопка настройки', category: 'Actions & menu',
    description: 'Кнопка настроек таблицы в шапке.',
    component: TableWithSettingsButtonComponent,
    sources: { ts: 'table-with-settings-button/table-with-settings-button.component.ts', html: 'table-with-settings-button/table-with-settings-button.component.html', scss: 'table-with-settings-button/table-with-settings-button.component.scss' } },

  // ── Filtering ───────────────────────────────────────────
  { slug: 'table-with-filter-actions', title: 'FilterActions', category: 'Filtering',
    description: 'Кастомные фильтры-компоненты в шапке (string contains, min/max).',
    component: TableWithFilterActionsComponent,
    sources: { ts: 'table-with-filter-actions/table-with-filter-actions.component.ts', html: 'table-with-filter-actions/table-with-filter-actions.component.html', scss: 'table-with-filter-actions/table-with-filter-actions.component.scss' } },
  { slug: 'table-with-filter-custom-buttons', title: 'Фильтр с допом', category: 'Filtering',
    description: 'Панель фильтра с дополнительными кнопками действий.',
    component: TableWithFilterCustomButtonsComponent,
    sources: { ts: 'table-with-filter-custom-buttons/table-with-filter-custom-buttons.component.ts', html: 'table-with-filter-custom-buttons/table-with-filter-custom-buttons.component.html', scss: 'table-with-filter-custom-buttons/table-with-filter-custom-buttons.component.scss' } },

  // ── Rows & layout ───────────────────────────────────────
  { slug: 'tables-drag-drop', title: 'Drag', category: 'Rows & layout',
    description: 'Перетаскивание строк (drag&drop) между таблицами.',
    component: TablesDragDropComponent,
    sources: { ts: 'table-drag/tables-drag-drop/tables-drag-drop.component.ts', html: 'table-drag/tables-drag-drop/tables-drag-drop.component.html', scss: 'table-drag/tables-drag-drop/tables-drag-drop.component.scss' } },
  { slug: 'table-with-sticky-header', title: 'Sticky', category: 'Rows & layout',
    description: 'Залипающая шапка при прокрутке.',
    component: TableWithStickyHeaderComponent,
    sources: { ts: 'table-with-sticky-header/table-with-sticky-header.component.ts', html: 'table-with-sticky-header/table-with-sticky-header.component.html', scss: 'table-with-sticky-header/table-with-sticky-header.component.scss' } },
  { slug: 'table-editable', title: 'Редактируемая', category: 'Rows & layout',
    description: 'Инлайн-редактирование значений ячеек.',
    component: TableEditableComponent,
    sources: { ts: 'table-editable/table-editable.component.ts', html: 'table-editable/table-editable.component.html', scss: 'table-editable/table-editable.component.scss' } },
  { slug: 'table-highlight-clicked-row', title: 'Highlight', category: 'Rows & layout',
    description: 'Управляемая подсветка выбранной строки (highlightCfg + two-way).',
    component: TableHighlightClickedRowComponent,
    sources: { ts: 'table-highlight-clicked-row/table-highlight-clicked-row.component.ts', html: 'table-highlight-clicked-row/table-highlight-clicked-row.component.html', scss: 'table-highlight-clicked-row/table-highlight-clicked-row.component.scss' } },
  { slug: 'table-with-row-style', title: 'Row style', category: 'Rows & layout',
    description: 'Кастомные стили и классы строки через styleCfg.',
    component: TableWithRowStyleComponent,
    sources: { ts: 'table-with-row-style/table-with-row-style.component.ts', html: 'table-with-row-style/table-with-row-style.component.html', scss: 'table-with-row-style/table-with-row-style.component.scss' } },
  { slug: 'table-with-total', title: 'Итого', category: 'Rows & layout',
    description: 'Строка итогов (total) под таблицей.',
    component: TableWithTotalComponent,
    sources: { ts: 'table-with-total/table-with-total.component.ts', html: 'table-with-total/table-with-total.component.html', scss: 'table-with-total/table-with-total.component.scss' } },
  { slug: 'expanding-row', title: 'ExpandedRow', category: 'Rows & layout',
    description: 'Разворачиваемая detail-строка + маркеры типов строк + controlled/multiple.',
    component: ExpandingRowComponent,
    sources: { ts: 'table-expanding-row/expanding-row.component.ts', html: 'table-expanding-row/expanding-row.component.html', scss: 'table-expanding-row/expanding-row.component.scss' } },
  { slug: 'table-with-sub-footer', title: 'SubFooter', category: 'Rows & layout',
    description: 'Дополнительный футер под основным.',
    component: TableWithSubFooterComponent,
    sources: { ts: 'table-with-sub-footer/table-with-sub-footer.component.ts', html: 'table-with-sub-footer/table-with-sub-footer.component.html', scss: 'table-with-sub-footer/table-with-sub-footer.component.scss' } },
  { slug: 'table-hide-show-body', title: 'Hide/show table body', category: 'Rows & layout',
    description: 'Сворачивание и разворачивание тела таблицы.',
    component: TableHideShowBodyComponent,
    sources: { ts: 'table-hide-show-body/table-hide-show-body.component.ts', html: 'table-hide-show-body/table-hide-show-body.component.html', scss: 'table-hide-show-body/table-hide-show-body.component.scss' } },
  { slug: 'table-timeline', title: 'Timeline', category: 'Rows & layout',
    description: 'Timeline-колонка маршрута: маркеры, цвет сегмента, кастомный шаблон маркера.',
    component: TableTimelineComponent,
    sources: { ts: 'table-timeline/table-timeline.component.ts', html: 'table-timeline/table-timeline.component.html', scss: 'table-timeline/table-timeline.component.scss' } },
  { slug: 'table-row-link', title: 'Ссылочная строка', category: 'Rows & layout',
    description: 'Строка-ссылка: bodyRowCfg.rowLinkCfg + routerLink, нативная навигация.',
    component: TableRowLinkComponent,
    sources: { ts: 'table-row-link/table-row-link.component.ts', html: 'table-row-link/table-row-link.component.html' } },
];
```

- [ ] **Step 3: Написать тест целостности `demos.spec.ts` (падающий)**

```ts
import { DEMOS } from './demos';
import { DEMO_CATEGORIES } from './demos.model';

describe('DEMOS манифест', () => {
  it('содержит 40 записей', () => {
    expect(DEMOS.length).toBe(40);
  });

  it('slug-и уникальны', () => {
    const slugs = DEMOS.map(d => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('у каждой записи заполнены title, description, component и sources.ts', () => {
    for (const d of DEMOS) {
      expect(d.title).toBeTruthy();
      expect(d.description).toBeTruthy();
      expect(d.component).toBeTruthy();
      expect(d.sources.ts).toBeTruthy();
    }
  });

  it('category каждой записи входит в DEMO_CATEGORIES', () => {
    for (const d of DEMOS) {
      expect(DEMO_CATEGORIES).toContain(d.category);
    }
  });
});
```

- [ ] **Step 4: Запустить тест — убедиться, что падает до создания файлов данных**

Порядок: если `demos.ts`/`demos.model.ts` ещё не созданы, тест падает на импорте. Если создаёте Step 1–2 раньше — тест сразу зелёный (данные статичны). Запуск:
```bash
npx ng test aur-demo --watch=false --browsers=ChromeHeadless --include='**/demos.spec.ts'
```
Expected при отсутствии данных: FAIL (модуль не найден). После Step 1–2: см. Step 5.

- [ ] **Step 5: Запустить тест — зелёный**

Run:
```bash
npx ng test aur-demo --watch=false --browsers=ChromeHeadless --include='**/demos.spec.ts'
```
Expected: 4 спека PASS.

- [ ] **Step 6: Commit**

```bash
git add projects/aur-demo/src/app/demos/
git commit -m "feat(demo): манифест DEMOS (40 примеров, категории) + тест целостности"
```

---

### Task 3: DemoCodeViewerComponent — блок исходников

**Files:**
- Create: `projects/aur-demo/src/app/demo-code/demo-code-viewer.component.ts`
- Test: `projects/aur-demo/src/app/demo-code/demo-code-viewer.component.spec.ts`

**Interfaces:**
- Consumes: `DemoSources` (из `demos.model.ts`); DI `HttpClient` (из Task 1); подсветка — прямой импорт `highlight.js/lib/core` + языки ts/xml/scss в самом компоненте.
- Produces: standalone-компонент `DemoCodeViewerComponent`, селектор `app-demo-code`, `@Input() sources: DemoSources`. Публичное состояние для тестов: `tabs: Array<'ts'|'html'|'scss'>`, `active`, `expanded`, `code`, метод `toggle()`, `select(tab)`.

- [ ] **Step 1: Написать спек `demo-code-viewer.component.spec.ts` (падающий)**

```ts
import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { DemoCodeViewerComponent } from './demo-code-viewer.component';

// highlight.js подключён прямым импортом в компоненте (без DI/директивы) — заглушка не нужна.

describe('DemoCodeViewerComponent', () => {
  let http: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemoCodeViewerComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();
    http = TestBed.inject(HttpTestingController);
  });

  it('строит табы только из присутствующих исходников', () => {
    const fixture = TestBed.createComponent(DemoCodeViewerComponent);
    fixture.componentInstance.sources = { ts: 'a/a.component.ts', html: 'a/a.component.html' };
    fixture.detectChanges();
    expect(fixture.componentInstance.tabs).toEqual(['ts', 'html']);
    expect(fixture.componentInstance.active).toBe('ts');
  });

  it('при раскрытии тянет активный файл из demo-src/ и показывает код', () => {
    const fixture = TestBed.createComponent(DemoCodeViewerComponent);
    fixture.componentInstance.sources = { ts: 'a/a.component.ts', scss: 'a/a.component.scss' };
    fixture.detectChanges();

    fixture.componentInstance.toggle();
    const req = http.expectOne('demo-src/a/a.component.ts');
    expect(req.request.responseType).toBe('text');
    req.flush('export class A {}');
    fixture.detectChanges();

    expect(fixture.componentInstance.expanded).toBeTrue();
    expect(fixture.componentInstance.code).toBe('export class A {}');
  });

  it('select(tab) переключает и грузит соответствующий файл', () => {
    const fixture = TestBed.createComponent(DemoCodeViewerComponent);
    fixture.componentInstance.sources = { ts: 'a/a.component.ts', scss: 'a/a.component.scss' };
    fixture.detectChanges();
    fixture.componentInstance.toggle();
    http.expectOne('demo-src/a/a.component.ts').flush('TS');

    fixture.componentInstance.select('scss');
    http.expectOne('demo-src/a/a.component.scss').flush('.x{}');
    fixture.detectChanges();

    expect(fixture.componentInstance.active).toBe('scss');
    expect(fixture.componentInstance.code).toBe('.x{}');
  });

  afterEach(() => http.verify());
});
```

- [ ] **Step 2: Запустить спек — убедиться, что падает**

Run:
```bash
npx ng test aur-demo --watch=false --browsers=ChromeHeadless --include='**/demo-code-viewer.component.spec.ts'
```
Expected: FAIL (компонент не найден / не создан).

- [ ] **Step 3: Реализовать компонент `demo-code-viewer.component.ts`**

```ts
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, Input, OnChanges } from '@angular/core';
import hljs from 'highlight.js/lib/core';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';
import scss from 'highlight.js/lib/languages/scss';
import { DemoSources } from '../demos/demos.model';

// Регистрируем только нужные языки (core-сборка highlight.js — компактный бандл, без DI-провайдера).
hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('scss', scss);

type Tab = 'ts' | 'html' | 'scss';

/** Свёрнутый блок исходников примера: табы TS/HTML/SCSS, подсветка, копирование. */
@Component({
  selector: 'app-demo-code',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="demo-code">
      <button type="button" class="demo-code__toggle" (click)="toggle()">
        {{ expanded ? '▾ Скрыть код' : '▸ Показать код' }}
      </button>

      <div class="demo-code__body" *ngIf="expanded">
        <div class="demo-code__bar">
          <button type="button"
                  *ngFor="let t of tabs"
                  class="demo-code__tab"
                  [class.demo-code__tab--active]="t === active"
                  (click)="select(t)">{{ t | uppercase }}</button>
          <span class="demo-code__spacer"></span>
          <button type="button" class="demo-code__copy" (click)="copy()">Копировать</button>
        </div>

        <p *ngIf="loading" class="demo-code__msg">Загрузка…</p>
        <p *ngIf="error" class="demo-code__msg demo-code__msg--err">{{ error }}</p>
        <pre *ngIf="!loading && !error"><code class="hljs" [innerHTML]="highlighted"></code></pre>
      </div>
    </div>
  `,
  styles: [`
    .demo-code { margin-top: 16px; }
    .demo-code__toggle { cursor: pointer; background: none; border: 1px solid #ccc; border-radius: 4px; padding: 4px 10px; }
    .demo-code__bar { display: flex; align-items: center; gap: 4px; margin: 8px 0 0; }
    .demo-code__tab { cursor: pointer; background: #f3f3f3; border: 1px solid #ccc; border-bottom: none; padding: 4px 12px; }
    .demo-code__tab--active { background: #fff; font-weight: 600; }
    .demo-code__spacer { flex: 1; }
    .demo-code__copy { cursor: pointer; background: none; border: 1px solid #ccc; border-radius: 4px; padding: 4px 10px; }
    .demo-code pre { margin: 0; max-height: 480px; overflow: auto; border: 1px solid #ccc; }
    .demo-code__msg { padding: 8px; }
    .demo-code__msg--err { color: #b00; }
  `],
})
export class DemoCodeViewerComponent implements OnChanges {
  @Input() sources!: DemoSources;

  expanded = false;
  active: Tab = 'ts';
  tabs: Tab[] = [];
  code = '';
  loading = false;
  error = '';

  private cache = new Map<string, string>();
  private readonly langMap: Record<Tab, string> = { ts: 'typescript', html: 'xml', scss: 'scss' };

  constructor(private readonly http: HttpClient) {}

  ngOnChanges(): void {
    this.tabs = (['ts', 'html', 'scss'] as Tab[]).filter(t => !!this.sources?.[t]);
    this.active = this.tabs[0] ?? 'ts';
    this.cache.clear();
    this.code = '';
    if (this.expanded) this.load();
  }

  get lang(): string { return this.langMap[this.active]; }

  /** HTML с подсветкой highlight.js. Безопасен для [innerHTML]: hljs экранирует ввод, Angular-санитайзер сохраняет span.class токенов. */
  get highlighted(): string {
    return this.code ? hljs.highlight(this.code, { language: this.lang }).value : '';
  }

  toggle(): void {
    this.expanded = !this.expanded;
    if (this.expanded) this.load();
  }

  select(tab: Tab): void {
    this.active = tab;
    this.load();
  }

  copy(): void {
    navigator.clipboard?.writeText(this.code);
  }

  private load(): void {
    const path = this.sources?.[this.active];
    if (!path) { this.code = ''; return; }
    const cached = this.cache.get(path);
    if (cached !== undefined) { this.code = cached; return; }

    this.loading = true;
    this.error = '';
    this.http.get('demo-src/' + path, { responseType: 'text' }).subscribe({
      next: txt => { this.cache.set(path, txt); this.code = txt; this.loading = false; },
      error: () => { this.error = 'Не удалось загрузить исходник'; this.loading = false; },
    });
  }
}
```

- [ ] **Step 4: Запустить спек — зелёный**

Run:
```bash
npx ng test aur-demo --watch=false --browsers=ChromeHeadless --include='**/demo-code-viewer.component.spec.ts'
```
Expected: 3 спека PASS.

- [ ] **Step 5: Commit**

```bash
git add projects/aur-demo/src/app/demo-code/
git commit -m "feat(demo): DemoCodeViewerComponent (табы TS/HTML/SCSS, highlight, копирование)"
```

---

### Task 4: DemoLayoutComponent — шелл страницы примера

**Files:**
- Create: `projects/aur-demo/src/app/demo-layout/demo-layout.component.ts`
- Test: `projects/aur-demo/src/app/demo-layout/demo-layout.component.spec.ts`

**Interfaces:**
- Consumes: `DemoEntry` из `data.demo` активного дочернего роута; `DemoCodeViewerComponent` (Task 3).
- Produces: standalone `DemoLayoutComponent` — рендерит «← К списку», `<h1>`, описание, `<router-outlet>`, `<app-demo-code>`. Используется как `component` роута `demo` (Task 6).

- [ ] **Step 1: Написать спек `demo-layout.component.spec.ts` (падающий)**

```ts
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { DemoLayoutComponent } from './demo-layout.component';
import { DemoEntry } from '../demos/demos.model';

@Component({ standalone: true, template: 'STUB' })
class StubDemoComponent {}

const DEMO: DemoEntry = {
  slug: 'x', title: 'Заголовок X', description: 'Описание X',
  category: 'Basics', component: StubDemoComponent, sources: { ts: 'x/x.component.ts' },
};

describe('DemoLayoutComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(), provideHttpClientTesting(),
        provideRouter([
          { path: 'demo', component: DemoLayoutComponent, children: [
            { path: 'x', component: StubDemoComponent, data: { demo: DEMO } },
          ] },
        ]),
      ],
    }).compileComponents();
  });

  it('показывает title и description активного демо и рендерит вложенный компонент', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/demo/x');
    const el: HTMLElement = harness.routeNativeElement!;
    expect(el.querySelector('h1')?.textContent).toContain('Заголовок X');
    expect(el.textContent).toContain('Описание X');
    expect(el.textContent).toContain('STUB');
    expect(el.querySelector('a')?.getAttribute('href')).toContain('/'); // «← К списку»
  });
});
```

- [ ] **Step 2: Запустить спек — убедиться, что падает**

Run:
```bash
npx ng test aur-demo --watch=false --browsers=ChromeHeadless --include='**/demo-layout.component.spec.ts'
```
Expected: FAIL (компонент не создан).

- [ ] **Step 3: Реализовать `demo-layout.component.ts`**

```ts
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { ActivatedRoute, NavigationEnd, Router, RouterLink, RouterOutlet } from '@angular/router';
import { Subscription, filter, startWith } from 'rxjs';
import { DemoEntry } from '../demos/demos.model';
import { DemoCodeViewerComponent } from '../demo-code/demo-code-viewer.component';

/** Шелл страницы примера: заголовок/описание из data активного роута + живой пример + исходники. */
@Component({
  selector: 'app-demo-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, DemoCodeViewerComponent],
  template: `
    <a routerLink="/" class="demo-back">← К списку</a>
    <h1 class="demo-title">{{ demo?.title }}</h1>
    <p class="demo-desc" *ngIf="demo?.description">{{ demo?.description }}</p>
    <hr>
    <router-outlet></router-outlet>
    <app-demo-code *ngIf="demo" [sources]="demo.sources"></app-demo-code>
  `,
  styles: [`
    .demo-back { display: inline-block; margin: 8px 0; text-decoration: none; }
    .demo-title { margin: 8px 0 4px; }
    .demo-desc { margin: 0 0 8px; color: #555; }
  `],
})
export class DemoLayoutComponent {
  demo?: DemoEntry;
  private sub: Subscription;

  constructor(router: Router, route: ActivatedRoute) {
    this.sub = router.events.pipe(
      filter(e => e instanceof NavigationEnd),
      startWith(null),
    ).subscribe(() => {
      let r = route;
      while (r.firstChild) r = r.firstChild;
      this.demo = r.snapshot.data['demo'] as DemoEntry | undefined;
    });
  }

  ngOnDestroy(): void { this.sub.unsubscribe(); }
}
```

- [ ] **Step 4: Запустить спек — зелёный**

Run:
```bash
npx ng test aur-demo --watch=false --browsers=ChromeHeadless --include='**/demo-layout.component.spec.ts'
```
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add projects/aur-demo/src/app/demo-layout/
git commit -m "feat(demo): DemoLayoutComponent (шелл: заголовок/описание/пример/код)"
```

---

### Task 5: DemoIndexComponent — индекс с фильтром и группами

**Files:**
- Create: `projects/aur-demo/src/app/demo-index/demo-index.component.ts`
- Test: `projects/aur-demo/src/app/demo-index/demo-index.component.spec.ts`

**Interfaces:**
- Consumes: `DEMOS`, `DEMO_CATEGORIES`, `DemoEntry`, `DemoCategory`.
- Produces: standalone `DemoIndexComponent` — поле `demos: DemoEntry[]` (по умолчанию `DEMOS`, переопределяемо в тесте), `query: string`, метод `visible(cat): DemoEntry[]`. Используется как `component` роута `''` (Task 6).

- [ ] **Step 1: Написать спек `demo-index.component.spec.ts` (падающий)**

```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoIndexComponent } from './demo-index.component';
import { DemoEntry } from '../demos/demos.model';

const FIXTURE: DemoEntry[] = [
  { slug: 'a', title: 'Альфа', description: 'первый', category: 'Basics', component: class {}, sources: { ts: 'a.ts' } },
  { slug: 'b', title: 'Бета', description: 'второй', category: 'Pagination', component: class {}, sources: { ts: 'b.ts' } },
];

describe('DemoIndexComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DemoIndexComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  function make() {
    const fixture = TestBed.createComponent(DemoIndexComponent);
    fixture.componentInstance.demos = FIXTURE;
    fixture.detectChanges();
    return fixture;
  }

  it('рендерит все примеры по ссылкам', () => {
    const fixture = make();
    const links = fixture.nativeElement.querySelectorAll('a[href]');
    expect(links.length).toBe(2);
  });

  it('фильтр по названию сужает список', () => {
    const fixture = make();
    fixture.componentInstance.query = 'бет';
    fixture.detectChanges();
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('a[href]'));
    expect(links.length).toBe(1);
    expect(links[0].textContent).toContain('Бета');
  });

  it('visible() возвращает только записи своей категории под фильтром', () => {
    const fixture = make();
    expect(fixture.componentInstance.visible('Basics').map(d => d.slug)).toEqual(['a']);
    expect(fixture.componentInstance.visible('Pagination').map(d => d.slug)).toEqual(['b']);
  });
});
```

- [ ] **Step 2: Запустить спек — убедиться, что падает**

Run:
```bash
npx ng test aur-demo --watch=false --browsers=ChromeHeadless --include='**/demo-index.component.spec.ts'
```
Expected: FAIL (компонент не создан).

- [ ] **Step 3: Реализовать `demo-index.component.ts`**

```ts
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DEMOS } from '../demos/demos';
import { DEMO_CATEGORIES, DemoCategory, DemoEntry } from '../demos/demos.model';

/** Индекс примеров: быстрый фильтр + группировка по категориям. */
@Component({
  selector: 'app-demo-index',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <h1 class="idx-title">ngx-aur-mat-table — примеры</h1>
    <input class="idx-filter" type="search" placeholder="Фильтр…" [(ngModel)]="query">

    <ng-container *ngFor="let cat of categories">
      <section *ngIf="visible(cat).length" class="idx-group">
        <h2 class="idx-group__title">{{ cat }}</h2>
        <ul class="idx-list">
          <li *ngFor="let d of visible(cat)">
            <a [routerLink]="['/demo', d.slug]" class="idx-item">
              <span class="idx-item__title">{{ d.title }}</span>
              <span class="idx-item__desc">{{ d.description }}</span>
            </a>
          </li>
        </ul>
      </section>
    </ng-container>
  `,
  styles: [`
    .idx-title { margin: 16px 0 8px; }
    .idx-filter { display: block; width: 100%; max-width: 420px; padding: 6px 10px; margin: 0 0 16px; }
    .idx-group { margin: 0 0 20px; }
    .idx-group__title { margin: 0 0 8px; font-size: 1.1rem; }
    .idx-list { list-style: none; margin: 0; padding: 0; }
    .idx-item { display: flex; flex-direction: column; padding: 8px 10px; border: 1px solid #eee; border-radius: 6px; margin: 0 0 6px; text-decoration: none; color: inherit; }
    .idx-item:hover { background: #f7f7f7; }
    .idx-item__title { font-weight: 600; }
    .idx-item__desc { color: #666; font-size: .9rem; }
  `],
})
export class DemoIndexComponent {
  readonly categories = DEMO_CATEGORIES;
  demos: DemoEntry[] = DEMOS;
  query = '';

  visible(cat: DemoCategory): DemoEntry[] {
    const q = this.query.trim().toLowerCase();
    return this.demos.filter(d =>
      d.category === cat &&
      (!q || d.title.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)));
  }
}
```

- [ ] **Step 4: Запустить спек — зелёный**

Run:
```bash
npx ng test aur-demo --watch=false --browsers=ChromeHeadless --include='**/demo-index.component.spec.ts'
```
Expected: 3 спека PASS.

- [ ] **Step 5: Commit**

```bash
git add projects/aur-demo/src/app/demo-index/
git commit -m "feat(demo): DemoIndexComponent (фильтр + группировка по категориям)"
```

---

### Task 6: Роутинг, замена mat-tab на router-outlet, переписанный app.component.spec

Собирает всё вместе: генерирует роуты из манифеста, подключает их в `AppModule`, заменяет tab-group на `router-outlet`, убирает `MatTabsModule`, переписывает спек `AppComponent`. Здесь приложение впервые запускается в новой навигации.

**Files:**
- Create: `projects/aur-demo/src/app/demos/demos.routes.ts`
- Modify: `projects/aur-demo/src/app/app.module.ts`
- Modify: `projects/aur-demo/src/app/app.component.html`
- Modify: `projects/aur-demo/src/app/app.component.spec.ts`

**Interfaces:**
- Consumes: `DEMOS` (Task 2), `DemoIndexComponent` (Task 5), `DemoLayoutComponent` (Task 4), `RowLinkDetailComponent` (существующий).
- Produces: `DEMO_ROUTES: Routes` — `''`→index, `demo`→layout с детьми из `DEMOS`, `rl-detail/:id`, `**`→redirect.

- [ ] **Step 1: Создать `demos/demos.routes.ts`**

```ts
import { Routes } from '@angular/router';
import { DEMOS } from './demos';
import { DemoIndexComponent } from '../demo-index/demo-index.component';
import { DemoLayoutComponent } from '../demo-layout/demo-layout.component';
import { RowLinkDetailComponent } from '../table-row-link/row-link-detail.component';

/** Роуты демо: индекс, страницы примеров (из манифеста), деталь ссылочной строки. */
export const DEMO_ROUTES: Routes = [
  { path: '', component: DemoIndexComponent },
  {
    path: 'demo',
    component: DemoLayoutComponent,
    children: DEMOS.map(d => ({ path: d.slug, component: d.component, data: { demo: d } })),
  },
  { path: 'rl-detail/:id', component: RowLinkDetailComponent },
  { path: '**', redirectTo: '' },
];
```

- [ ] **Step 2: Подключить роуты в `app.module.ts` и убрать `MatTabsModule`**

В `app.module.ts`:
1. Удалить `import { MatTabsModule } from "@angular/material/tabs";` и `MatTabsModule` из массива `imports`.
2. Удалить старую константу `DEMO_ROUTES` (с `rl-detail` и no-op) и импорты `Routes`, `RowLinkDetailComponent`, если они использовались только ею.
3. Добавить импорт: `import { DEMO_ROUTES } from './demos/demos.routes';` и `import { DemoIndexComponent } from './demo-index/demo-index.component';` и `import { DemoLayoutComponent } from './demo-layout/demo-layout.component';`.
4. `RouterModule.forRoot(DEMO_ROUTES, { useHash: true })` оставить как есть (ссылается на новую константу).
5. `DemoIndexComponent` и `DemoLayoutComponent` — standalone → добавить их в массив `imports` (НЕ в `declarations`). `RowLinkDetailComponent` остаётся в `declarations` (используется роутом `rl-detail`).

Примечание: демо-компоненты остаются в `declarations` без изменений — они рендерятся как `component` роутов из `AppModule`.

- [ ] **Step 3: Заменить содержимое `app.component.html`**

Полностью заменить файл на:

```html
<router-outlet></router-outlet>
```

- [ ] **Step 4: Переписать `app.component.spec.ts`**

Полностью заменить файл на:

```ts
import { TestBed } from '@angular/core/testing';
import { RouterOutlet, provideRouter } from '@angular/router';
import { AppComponent } from './app.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterOutlet],
      declarations: [AppComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('создаётся', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('рендерит router-outlet', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector('router-outlet')).toBeTruthy();
  });
});
```

- [ ] **Step 5: Запустить весь тест-сьют демо**

Run:
```bash
npx ng test aur-demo --watch=false --browsers=ChromeHeadless
```
Expected: все спеки PASS (AppComponent, demos, demo-code-viewer, demo-layout, demo-index).

- [ ] **Step 6: Собрать приложение**

Run:
```bash
npx ng build aur-demo
```
Expected: BUILD SUCCESS (роуты и standalone-компоненты резолвятся).

- [ ] **Step 7: Commit**

```bash
git add projects/aur-demo/src/app/demos/demos.routes.ts projects/aur-demo/src/app/app.module.ts projects/aur-demo/src/app/app.component.html projects/aur-demo/src/app/app.component.spec.ts
git commit -m "feat(demo): роуты из манифеста, router-outlet вместо mat-tab-group"
```

---

### Task 7: Чистка дублирующих заголовков в демо-шаблонах

4 демо-шаблона начинаются с заголовка, который лишь повторяет название демо (теперь его показывает шелл). Убираем дубли; уточняющие детали уже перенесены в `description` манифеста.

**Files:**
- Modify: `projects/aur-demo/src/app/table-row-link/table-row-link.component.html:1`
- Modify: `projects/aur-demo/src/app/table-with-cell-template/table-with-cell-template.component.html:1`
- Modify: `projects/aur-demo/src/app/table-with-header-cell-template/table-with-header-cell-template.component.html:1`
- Modify: `projects/aur-demo/src/app/table-with-multiple-actions/table-with-multiple-actions.component.html:1`

**Interfaces:** нет (косметика шаблонов).

- [ ] **Step 1: Удалить дублирующие заголовки**

Удалить ровно эти строки (первая строка каждого файла):
- `table-row-link.component.html`: `<h3>Ссылочная строка (bodyRowCfg.rowLinkCfg + routerLink)</h3>`
- `table-with-cell-template.component.html`: `<h2>Кастомный шаблон ячейки (ngxAurCellDef)</h2>`
- `table-with-header-cell-template.component.html`: `<h2>Кастомный шаблон заголовка (ngxAurHeaderCellDef)</h2>`
- `table-with-multiple-actions.component.html`: `<h3>Несколько action-колонок: start + anchor(after age) + before-selection (меню)</h3>`

Прочие `<h2>/<h3>` в демо (pagination-matrix — 4 подкейса, expanding-row — 3 секции, timeline — 2 варианта, custom-columns — «Скрыть/Показать колонку», drag — `{{tableName}}`, sticky — «Paginator bottom») — **оставить**: они размечают под-секции, а не дублируют заголовок.

- [ ] **Step 2: Собрать — убедиться, что шаблоны валидны**

Run:
```bash
npx ng build aur-demo
```
Expected: BUILD SUCCESS.

- [ ] **Step 3: Commit**

```bash
git add projects/aur-demo/src/app/table-row-link/table-row-link.component.html projects/aur-demo/src/app/table-with-cell-template/table-with-cell-template.component.html projects/aur-demo/src/app/table-with-header-cell-template/table-with-header-cell-template.component.html projects/aur-demo/src/app/table-with-multiple-actions/table-with-multiple-actions.component.html
git commit -m "docs(demo): снять дублирующие заголовки примеров (их показывает шелл)"
```

---

### Task 8: Ручная проверка (smoke) в браузере

Финальная верификация живого приложения. Не автоматизируется; выполнить и зафиксировать результат.

**Files:** нет.

- [ ] **Step 1: Запустить dev-сервер**

Run:
```bash
npm start
```
Открыть выведенный URL (обычно `http://localhost:4200/#/`).

- [ ] **Step 2: Индекс**

Проверить: открывается список, видны все 8 категорий с примерами; ввод в поле фильтра сужает список (напр. «пагинац» оставляет только Pagination-примеры).

- [ ] **Step 3: Страница примера**

Кликнуть пример (напр. «С пагинацией FULL»): URL `#/demo/table-with-pagination`, виден заголовок + описание + живая таблица; «← К списку» возвращает на индекс.

- [ ] **Step 4: View-source**

На странице примера нажать «▸ Показать код»: разворачивается блок; переключение TS/HTML/SCSS работает, код подсвечен; «Копировать» кладёт текст в буфер. Открыть демо без scss (напр. «Pagination matrix», `#/demo/table-pagination-matrix`) — таба SCSS нет.

- [ ] **Step 5: Deep-link и ссылочная строка**

Открыть `#/demo/table-row-link` напрямую (перезагрузкой): страница рендерится. Клик по строке ведёт на `#/rl-detail/<id>`; кнопка-действие в строке (если есть) не навигирует. Ввести несуществующий `#/demo/zzz` — редирект на индекс.

- [ ] **Step 6: Зафиксировать результат**

Если всё зелёное — smoke пройден. Любое отклонение — завести как отдельную правку (не в этом плане).

---

## Self-Review

**1. Spec coverage** (спека → задача):
- Навигация «индекс + полные страницы» → Task 5 (index), Task 4 (layout), Task 6 (routes). ✓
- Центральный манифест → Task 2. ✓
- Индекс: фильтр + группы по категориям → Task 5. ✓
- Описания драфчу я → Task 2 (40 описаний в `demos.ts`). ✓
- View-source (свёрнутый, табы TS/HTML/SCSS, highlight, копирование) → Task 3, встроен в Task 4. ✓
- Подача исходников (glob → demo-src + HttpClient) → Task 1 (glob), Task 3 (fetch). ✓
- highlight.js → Task 1 (тема + пакет), Task 3 (прямой `hljs.highlight` в компоненте, без обёртки/DI). ✓
- Убрать mat-tab-group / MatTabsModule → Task 6. ✓
- Разбивка «С действиями» на два демо → Task 2 (записи `table-with-actions` + `actions-before`). ✓
- Осиротевшие компоненты (`table-empty`) → Task 2 (запись есть). ✓
- `rl-detail/:id` top-level, `**`→redirect, `useHash` → Task 6 (`demos.routes.ts`). ✓
- Демо без scss / inline-шаблон → Task 3 (табы из присутствующих ключей), Task 2 (у 6 демо `sources` без scss). ✓
- Переписать `app.component.spec.ts` → Task 6 Step 4. ✓
- Вычистить дублирующие `<h3>` → Task 7. ✓
- Верификация (build + smoke) → Task 6 Step 5–6, Task 8. ✓

**2. Placeholder scan:** плейсхолдеров нет — весь код и все команды приведены полностью; 40 описаний заданы явно.

**3. Type consistency:** `DemoEntry`/`DemoSources`/`DemoCategory`/`DEMO_CATEGORIES`/`DEMOS` определены в Task 2 и одинаково используются в Task 3–6. `DemoCodeViewerComponent` (селектор `app-demo-code`, `@Input() sources`) из Task 3 используется в Task 4. `DemoLayoutComponent`/`DemoIndexComponent` из Task 4/5 подключаются в Task 6. `visible(cat)`, `tabs`, `toggle()`, `select()` — согласованы между спеком и реализацией. Пути `sources` в Task 2 совпадают с фактическим деревом файлов и с ассет-выводом `demo-src/` из Task 1.
