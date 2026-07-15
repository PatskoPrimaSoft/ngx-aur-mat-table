# Демо: страничная навигация вместо mat-tab + view-source

**Дата:** 2026-07-15
**Статус:** Design (одобрен к реализации)
**Тип изменения:** реорганизация демо-приложения `aur-demo`. Библиотека
`ngx-aur-mat-table` **не меняется**. В npm ничего не публикуется.
**Ветка:** `feat/demo-pages`. **Коммиты:** `feat(demo): …` / `docs(demo): …`.
**Новые зависимости (dev-приложение):** `highlight.js` (прямой импорт; обёртку `ngx-highlightjs` НЕ используем — она требует `@angular/cdk≥19` и роняет `npm ci`).

## Контекст и проблема

Сейчас все ~40 демо втиснуты в один `<mat-tab-group>` в `app.component.html`
(229 строк, вкладка = `<mat-tab>` + `<ng-template matTabContent>`). Минусы:

- Нет прямых ссылок на пример (нельзя открыть/расшарить конкретное демо).
- Нет заголовка и пояснения «что демонстрируется» — только короткий лейбл вкладки.
- 40 вкладок в одну строку — тяжело искать; часть вкладок несёт инлайновые
  `<h3>`-подписи и по два компонента сразу.
- Нельзя посмотреть исходник примера, не открывая репозиторий.

Инфраструктура роутинга уже есть: `RouterModule.forRoot(DEMO_ROUTES, { useHash: true })`
в `app.module.ts:156`, один вложенный роут `rl-detail/:id` (деталь ссылочной строки).

## Решения (зафиксированы с пользователем)

| Вопрос | Решение |
|---|---|
| Навигация | **Индекс-страница `#/` + полные страницы `#/demo/<slug>`.** Клик по пункту индекса открывает пример на всю ширину; на странице — «← К списку». Без постоянного сайдбара. |
| Где живут title + description | **Центральный манифест** `demos.ts` — единственный источник. Из него генерятся роуты, список индекса и заголовок страницы примера. Демо-компоненты метаданные не хранят. |
| Индекс | Поле быстрого фильтра (client-side по title/description) + группировка по категориям; пункт = title + одна строка описания, `routerLink` на демо. |
| Описания | Драфчу я (читаю каждый компонент, одна строка RU), пользователь правит в манифесте. |
| View-source | Под живым примером — свёрнутый блок «▸ Показать код» с табами **TS \| HTML \| SCSS**, подсветка **highlight.js**, кнопка «Копировать». Таб показывается только если файл существует. |
| Подача исходников | glob в `angular.json` копирует `.ts/.html/.scss` демо в `assets → demo-src/`; вьюер тянет их `HttpClient`'ом как текст. Без кодогенерации, самообновляемо. |

## Архитектура

Четыре новых юнита + манифест; демо-компоненты не трогаются (кроме вычистки
дублирующих внутренних `<h3>`, см. Чистку).

```
demos/
  demos.model.ts        — DemoEntry, DemoCategory, DEMO_CATEGORIES
  demos.ts              — DEMOS: DemoEntry[] (единственный источник)
  demos.routes.ts       — Routes из DEMOS
demo-index/             — DemoIndexComponent   (path '')
demo-layout/            — DemoLayoutComponent   (path 'demo', дочерние роуты из DEMOS)
demo-code/              — DemoCodeViewerComponent (standalone, блок кода)
```

Поток данных: `DEMOS` → (1) `demos.routes.ts` строит роуты; (2) `DemoIndexComponent`
рендерит сгруппированный отфильтрованный список; (3) `DemoLayoutComponent` читает
`data.demo` активного дочернего роута → заголовок/описание + `<app-demo-code
[sources]="demo.sources">`.

### Контракт — `demos/demos.model.ts`

```ts
import { Type } from '@angular/core';

export type DemoCategory =
  | 'Basics' | 'Columns' | 'Pagination' | 'Sorting'
  | 'Selection' | 'Actions & menu' | 'Filtering' | 'Rows & layout';

/** Порядок вывода категорий на индексе. */
export const DEMO_CATEGORIES: DemoCategory[] = [
  'Basics', 'Columns', 'Pagination', 'Sorting',
  'Selection', 'Actions & menu', 'Filtering', 'Rows & layout',
];

export interface DemoSources {
  /** Путь к .ts относительно demo-src/ (всегда есть). */
  ts: string;
  /** Путь к .html (когда компонент использует templateUrl). */
  html?: string;
  /** Путь к .scss (есть не у всех демо). */
  scss?: string;
}

export interface DemoEntry {
  /** URL-slug (= имя папки компонента), уникален. */
  slug: string;
  /** Заголовок страницы и пункта индекса (RU). */
  title: string;
  /** Одна строка: что демонстрирует пример (RU). */
  description: string;
  category: DemoCategory;
  /** Компонент, рендерящийся в router-outlet страницы. */
  component: Type<unknown>;
  sources: DemoSources;
}
```

### Контракт — `demos/demos.ts`

`export const DEMOS: DemoEntry[]` — по записи на демо (полный перечень в Приложении).
`sources`-пути указываются явно (папки вложенные и не всегда равны slug); наличие
`html`/`scss` — по факту существования файла у компонента. Пример записи:

```ts
{
  slug: 'table-with-pagination',
  title: 'С пагинацией FULL',
  description: 'Клиентская пагинация: весь набор на входе, mat-paginator режет страницы.',
  category: 'Pagination',
  component: TableWithPaginationComponent,
  sources: {
    ts:   'table-with-pagination/table-with-pagination.component.ts',
    html: 'table-with-pagination/table-with-pagination.component.html',
    scss: 'table-with-pagination/table-with-pagination.component.scss',
  },
},
```

### Контракт — `demos/demos.routes.ts`

```ts
export const DEMO_ROUTES: Routes = [
  { path: '', component: DemoIndexComponent },
  {
    path: 'demo',
    component: DemoLayoutComponent,
    children: DEMOS.map(d => ({ path: d.slug, component: d.component, data: { demo: d } })),
  },
  { path: 'rl-detail/:id', component: RowLinkDetailComponent }, // сохранён top-level
  { path: '**', redirectTo: '' },
];
```

`rl-detail/:id` остаётся top-level: ссылочная строка навигирует **абсолютным**
`['/rl-detail', id]` (`table-row-link.component.ts:23`) — перенос демо под `/demo`
её не ломает. `useHash: true` сохраняется. `forRoot(DEMO_ROUTES)` в `app.module.ts`
заменяет текущий `DEMO_ROUTES`.

### Контракт — `DemoIndexComponent` (path `''`)

- Поле фильтра (`[(ngModel)]`), client-side: пункт видим, если запрос (case-insensitive)
  входит в `title` или `description`.
- Рендер: для каждой категории из `DEMO_CATEGORIES` — заголовок + её примеры
  (`DEMOS.filter(category)` после фильтра); пустые категории скрыты.
- Пункт — `<a routerLink="/demo/{{slug}}">`: title + описание одной строкой.

### Контракт — `DemoLayoutComponent` (path `demo`)

Шелл над `<router-outlet>`. Заголовок/описание берёт из `data.demo` активного
дочернего роута:

```ts
demo?: DemoEntry;
constructor(router: Router, route: ActivatedRoute) {
  router.events.pipe(
    filter(e => e instanceof NavigationEnd),
    startWith(null),
    map(() => {
      let r = route; while (r.firstChild) r = r.firstChild;
      return r.snapshot.data['demo'] as DemoEntry | undefined;
    }),
  ).subscribe(d => this.demo = d);
}
```

Шаблон:

```html
<a routerLink="/" class="demo-back">← К списку</a>
<h1>{{ demo?.title }}</h1>
<p class="demo-desc">{{ demo?.description }}</p>
<hr>
<router-outlet></router-outlet>
<app-demo-code *ngIf="demo" [sources]="demo.sources"></app-demo-code>
```

### Контракт — `DemoCodeViewerComponent` (standalone)

```ts
@Input() sources!: DemoSources;
```

- Свёрнут по умолчанию: кнопка «▸ Показать код / ▾ Скрыть код».
- Табы строятся из присутствующих ключей `sources` (`ts` всегда; `html`/`scss` — если
  заданы). Активный таб — первый доступный.
- При смене `sources`/раскрытии — `HttpClient.get('demo-src/' + path, {responseType:'text'})`
  для нужного файла, кэш в `Map<path, string>` внутри компонента.
- Рендер: `<pre><code class="hljs" [innerHTML]="highlighted">`, где `highlighted =
  hljs.highlight(code, {language}).value` (прямой highlight.js, без обёртки);
  `language`: ts→`typescript`, html→`xml`, scss→`scss`.
- Кнопка «Копировать» → `navigator.clipboard.writeText(code)`.
- Состояния: «Загрузка…», ошибка запроса — короткий текст (файл не найден).

### Подача исходников — `angular.json`

В `projects.aur-demo.architect.build.options.assets` добавить:

```json
{ "glob": "**/*.{ts,html,scss}", "input": "projects/aur-demo/src/app",
  "output": "demo-src", "ignore": ["**/*.spec.ts"] }
```

Копирует исходники демо в `dist/.../demo-src/` (и раздаётся `ng serve`). Пути стабильны
(ассеты не хэшируются). Достаточно правки блока `build` — `serve` наследует ассеты.

### highlight.js — интеграция

- Пакет: `highlight.js` (без обёртки `ngx-highlightjs` — та требует `@angular/cdk≥19`,
  а в репо cdk 18, из-за чего `npm ci` во всех воркфлоу падает с ERESOLVE). `highlight.js`
  peer-зависимостей не имеет.
- Тема: подключить `highlight.js/styles/github.css` (или иную) через
  `angular.json … build.options.styles` (и `test.options.styles`).
- Подсветка — прямой импорт в `DemoCodeViewerComponent`: `hljs` из `highlight.js/lib/core`
  + `registerLanguage` для `typescript`/`xml`/`scss` (компактный бандл, без DI-провайдера).
- `provideHttpClient()` добавить в провайдеры `AppModule`.

## Чистка `app.component` и модуля

- `app.component.html`: весь `<mat-tab-group>` → `<router-outlet></router-outlet>`.
- `app.module.ts`: убрать `MatTabsModule` из `imports`; добавить `provideHttpClient()`,
  `provideHighlightOptions(...)` в `providers`; объявить `DemoIndexComponent`,
  `DemoLayoutComponent` (standalone `DemoCodeViewerComponent` — в `imports`).
- Инлайновые `<h3>`-подписи, жившие в `app.component.html` (External paginator, Ручная
  server-пагинация, Server + filter), уходят в `description`.
- Внутренние `<h3>`-заголовки в шаблонах демо, дублирующие заголовок шелла (напр.
  `table-row-link.component.html:1`), удалить.
- Мёртвый `id="drag-boundary"` исчезает вместе с tab-group (на него ничего не ссылается;
  `app.component.scss` пуст).

## Разбивка составной вкладки

Вкладка «С действиями» рендерила **два** компонента (`app-table-with-actions` +
`<h3>Действия в начале</h3>` + `app-actions-before`). Разбивается на **два** демо:
`actions` (TableWithActionsComponent) и `actions-before` (ActionsBeforeComponent) —
по одному на страницу.

## Осиротевшие компоненты

Компоненты, объявленные в `AppModule`, но отсутствующие во вкладках (напр.
`TableEmptyComponent`), включаются в манифест как полноценные демо. Перечень
формируется по фактически объявленным демо-компонентам, а не по старым вкладкам —
ничего не теряется.

## Edge cases

- **Демо без `.scss`** (напр. `table-pagination-matrix`, `table-with-multiple-actions`,
  `table-row-link`, server-pagination-*): `sources.scss` отсутствует → таб SCSS не
  показывается.
- **Демо с inline-шаблоном** (без `.html`): `sources.html` отсутствует → таб HTML скрыт.
  (Среди текущих демо все используют `templateUrl`; ветка — на будущее.)
- **Демо из нескольких файлов** (expanding-row + row-details, drag-drop + preview,
  filter-actions + filter-string/min-max): в v1 показываем исходник **главного**
  компонента демо; вспомогательные — вне рамок (см. Follow-up).
- **Неизвестный slug** (`#/demo/xxx`): `**` → redirect на индекс.
- **Fetch источника упал** (файл не скопирован/переименован): вьюер показывает текст
  ошибки вместо кода, страница не падает.
- **`ng test` и glob**: `ignore: **/*.spec.ts` не копирует спеки в ассеты.

## Верификация

- `npx ng build aur-demo` — собирается чисто (ассеты `demo-src` на месте, highlight
  подключён).
- `npm start` (smoke вручную):
  1. `#/` — индекс открывается, категории видны, фильтр сужает список.
  2. Клик по пункту → `#/demo/<slug>`, заголовок + описание + живой пример.
  3. «▸ Показать код» разворачивает; табы TS/HTML/SCSS переключаются, подсветка есть,
     «Копировать» кладёт в буфер.
  4. Демо без scss — таб SCSS отсутствует.
  5. «← К списку» возвращает на индекс; deep-link на `#/demo/<slug>` открывается напрямую.
  6. Ссылочная строка (`#/demo/table-row-link`) → клик по строке ведёт на `#/rl-detail/:id`.
- `npx ng test aur-demo --watch=false --browsers=ChromeHeadless` — `app.component.spec.ts`
  переписан под `router-outlet` (старый тест дефолтного CLI-шаблона удалить), зелёный.

## Вне рамок (follow-up)

- Постоянный сайдбар вместо «индекс → пример → назад» (рассматривался, отклонён в пользу
  явной индекс-страницы).
- Исходники вспомогательных компонентов демо (несколько файлов на страницу) — сейчас
  только главный компонент.
- prev/next между примерами, хлебные крошки, тёмная тема блока кода.
- Кодоген вместо fetch (если понадобится офлайн-бандл исходников).

## Приложение: инвентаризация демо → категории

Заголовки — текущие лейблы вкладок (описания драфчу при реализации). 40 записей.

**Basics:** simple-table (Минимальная), table-with-icons (С иконками),
table-with-wrapped-icon (Wrapped icons), complex-object (Сложный объект. Поиск),
table-big (Большая таблица), table-empty (Пустая таблица).

**Columns:** table-with-index (С индексом), table-with-top-column (Доп. колонка над
названием), table-with-custom-columns (CustomColumns), table-custom-header
(Custom header), table-with-cell-template (Шаблон ячейки),
table-with-header-cell-template (Шаблон заголовка).

**Pagination:** table-with-pagination (FULL), table-with-external-paginator (External
paginator), table-with-server-pagination (BATCH), table-with-manual-server-pagination
(Ручная server-пагинация), table-with-server-pagination-and-select (BATCH + Select),
table-with-server-filters (Server pagination + filter + reload), table-pagination-matrix
(Pagination matrix).

**Sorting:** table-with-sort (С сортировкой).

**Selection:** table-with-selection (С чекбоксами), table-with-pagination-and-checkboxes
(Расширенные чекбоксы).

**Actions & menu:** table-with-actions (С действиями), actions-before (Действия в
начале), table-with-menu (С меню), table-with-multiple-actions (Несколько действий),
table-with-settings-button (Кнопка настройки).

**Filtering:** table-with-filter-actions (FilterActions), table-with-filter-custom-buttons
(Фильтр с допом).

**Rows & layout:** tables-drag-drop (Drag), table-with-sticky-header (Sticky),
table-editable (Редактируемая), table-highlight-clicked-row (Highlight),
table-with-row-style (Row style), table-with-total (Итого), expanding-row (ExpandedRow),
table-with-sub-footer (SubFooter), table-hide-show-body (Hide/show table body),
table-timeline (Timeline), table-row-link (Ссылочная строка).
