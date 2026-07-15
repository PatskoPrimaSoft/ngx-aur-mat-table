# Row link / routerLink support (ссылочная строка)

**Дата:** 2026-07-15
**Статус:** Design (одобрен к реализации)
**Тип изменения:** новая фича, additive. Строка получает нативное link-поведение через
настоящие `<a routerLink>` в data-ячейках. Без нового конфига поведение 1:1 как сегодня.
**Релиз:** 19.18.0 (minor). **Ветка:** `feat/row-link`.
**Новая зависимость:** `@angular/router` → `peerDependencies`; `RouterModule` → в `imports`
NgModule. У всех Angular-потребителей роутер уже есть.
**Контекст:** feature request «row link / routerLink support» — заменить app-side workaround
(`(rowClick)` + `router.navigate()`, либо `<a routerLink>` в одной ячейке) штатной ссылочной
строкой с нативным поведением браузера.

## Проблема

Переход по строке сегодня делается синтетически, поэтому теряется нативное поведение ссылки.
Подтверждено в коде:

| Факт | Где |
|---|---|
| Строка рендерится как `<tr mat-row>` — обернуть её (или группу `<td>`) в один `<a>` нельзя (невалидный HTML) | `ngx-aur-mat-table.component.html:463-475` |
| Переход синтетический: `(click)="handleRowClick(row)"` → `(rowClick)`, хост зовёт `router.navigate()` | `ts:990-1016`, `ts:233` |
| Библиотека НЕ зависит от `@angular/router` (нет в peerDeps, не импортируется; `#rowLink` — лишь ref для scroll-into-view) | `package.json:8-17`, `module.ts:1-56`, `ts:178`, `ts:981-988` |
| selection-ячейка гасит клик `$event.stopPropagation()` | `html:217-218`, `html:225` |
| action-ячейка гасит клик `<td … (click)="$event.stopPropagation()">` | `html:251` |
| кастомная ячейка — авторский контент (`ngxAurCellDef`), приоритет над встроенной | `html:392-395`, `ts:144`, `ts:425-434` |
| встроенная data-ячейка: `lib-column-view` (valueView) либо `<span class="aur-plain-cell">` | `html:384-406` |
| строки интерактивны через `_rowsInteractive`; `[attr.tabindex]="_rowsInteractive ? 0 : null"` | `ts:133,661`, `html:469` |
| клавиатурная активация Enter/Space → `handleRowClick` (только с самой строки) | `handleRowKeydown` `ts:1024-1030` |
| `:focus-visible` outline на `tr.mat-mdc-row` | `scss:161-164` |

Следствия (все подтверждены; каждое разрешимо ТОЛЬКО настоящим `<a href>`):

1. **Ctrl/⌘+click и middle-click не открывают запись в новой вкладке** — синтетический
   `(click)` этого не воспроизводит.
2. **Браузер не показывает целевой URL** (нет превью в статус-баре, нет контекстного меню
   «Открыть в новой вкладке») — нет элемента `<a href>`.
3. **Нельзя декларативно задать `routerLink`/`state` для строки.** App-side workaround —
   `<a routerLink>` в основной колонке — работает, но ссылка занимает **одну ячейку**, а не
   всю строку.

## Решение (зафиксировано с пользователем)

Рендерить настоящие `<a>` с `RouterLink` в навигационных data-ячейках; «полнострочность»
достигается тем, что нав-ячейки покрыты якорями с одной целью. Additive: без `rowLinkCfg`
поведение 1:1 как сегодня.

| Решение | Выбор |
|---|---|
| Механизм ссылки | **RouterLink** на настоящих `<a>` в нав. data-ячейках. `@angular/router` → peerDep. Native new-tab / URL preview / SPA-переход даёт сам RouterLink. |
| Дом конфига | Новый `bodyRowCfg.rowLinkCfg` — семейство `bodyRowCfg` рядом с `clickCfg`/`highlightCfg`/`hoverCfg`. Строго opt-in. |
| Сигнатура callback'ов | **Все принимают `TableRow<T>`** (консистентно с `hoverCfg`/`highlightCfg`/`bodyStyleCfg`); до исходного объекта — через `row.rowSrc`. |
| Клик vs навигация | **Строка = ссылка.** Обычный клик навигирует (якорь). Side-effect'ы клика по строке (`rowClick`, highlight/expand в режиме `row-click`) **подавляются** ранним `return` в `handleRowClick` для строк с активной ссылкой. |
| Навигационные ячейки | По умолчанию **встроенные data-ячейки** (колонки `columnsCfg` без `ngxAurCellDef`) минус `excludeColumns`, плюс `includeColumns` (кастомные data-колонки — автор ручается за не-интерактивность). selection/action/drag — **никогда**. index/timeline — **вне рамок v1**. |
| Рендер якоря | **Wrap** контента ячейки в `<a>` (`display:block; color:inherit`). Сохраняет выделение текста; overlay/programmatic отклонены (см. ниже). |
| A11y | **Одна фокусируемая ссылка на строку**: первая нав-ячейка `tabindex=0` + `aria-label`; прочие `tabindex=-1` (НЕ `aria-hidden` — текст ячеек остаётся доступен скринридеру). |
| Per-row disable | `routerLink(row)` → `null`/`undefined`/`[]` → строка **без ссылки** (обычная строка со штатным поведением клика). |
| Совместимость с подсистемами | selection независим (своя ячейка, `stopPropagation`); highlight/expand — через `controlled`/`manual` (хост ставит активную строку по роуту); действия/чекбоксы/кастом не навигируют (нет якоря). |

Отклонённые подходы к рендеру якоря:

- **Overlay** (пустой `<a position:absolute; inset:0>` над `<td position:relative>`): даёт
  клик по всей ячейке (включая padding), но `pointer-events` overlay перехватывает выделение
  текста — регресс copy-paste для data-таблицы. Отклонён.
- **Programmatic** (`(click)`/`(auxclick)` + `window.open`/`router.navigate`): не даёт превью
  URL и нативного контекстного меню — ровно те пробелы, что чинит фича. Отклонён.

## Контракт — `model/ColumnConfig.ts`

```ts
export interface BodyRowConfig<T> {
  clickCfg?: ClickConfig<T>;
  hoverCfg?: HoverConfig<T>;
  styleCfg?: BodyStyleConfig<T>;
  highlightCfg?: HighlightConfig<T>;
  rowLinkCfg?: RowLinkConfig<T>;                 // NEW
}

/**
 * Ссылочная строка: строка ведёт себя как настоящая ссылка (`<a routerLink>`).
 * Рендерится в навигационных data-ячейках; поддерживает Ctrl/middle-click (новая вкладка),
 * превью URL и SPA-переход через Angular RouterLink. Строго opt-in: без rowLinkCfg строка
 * ведёт себя как сегодня.
 * Требует `@angular/router` (peerDependency).
 */
export interface RowLinkConfig<T = any> {
  /**
   * RouterLink-команды для строки (как первый аргумент router.navigate / [routerLink]).
   * Вычисляется от row.rowSrc.
   * Возврат null | undefined | [] → строка БЕЗ ссылки (обычная строка со штатным поведением
   * клика: rowClick/highlight/expand работают как без rowLinkCfg).
   */
  routerLink: (row: TableRow<T>) => any[] | string | null | undefined;

  /** Router state ([state] на якоре). Вычисляется от row.rowSrc. */
  state?: (row: TableRow<T>) => Record<string, any>;

  /** queryParams ([queryParams] на якоре). Вычисляется от row.rowSrc. */
  queryParams?: (row: TableRow<T>) => Record<string, any>;

  /**
   * Добавить кастомные data-колонки (с ngxAurCellDef) в навигационные по ключу.
   * Автор ручается, что контент такой ячейки НЕ интерактивен (внутри нет кнопок/ссылок/
   * контролов) — иначе получится вложенный интерактив (невалидный HTML). Спец-колонки
   * (index/timeline/selection/action/drag) через includeColumns в v1 не поддерживаются.
   */
  includeColumns?: string[];

  /** Убрать конкретные встроенные data-колонки из навигационных по ключу. */
  excludeColumns?: string[];

  /**
   * aria-label единственной фокусируемой ссылки строки. Вычисляется от row.rowSrc.
   * По умолчанию accessible name берётся из текста первой навигационной ячейки.
   */
  ariaLabel?: (row: TableRow<T>) => string;

  /** Включить. По умолчанию включено, когда задан rowLinkCfg; false выключает. */
  enable?: boolean;
}
```

Пример (почти дословно из запроса):

```ts
bodyRowCfg: {
  rowLinkCfg: {
    routerLink: row => ['/', 'main', 'units', row.rowSrc.id],
    state:      row => ({ transition: true }),
  }
}
```

## Контракт — `providers/RowLinkProvider.ts` (новый)

Логика навигационности инкапсулирована в провайдер — как `SelectionProvider`/`RowActionProvider`/
`IndexProvider` (create + dummy), чтобы компонент остался тонким. Провайдер **не добавляет
колонку** (декорирует существующие data-ячейки), поэтому `addColumn`-шага нет.

```ts
export class RowLinkProvider<T> {
  static create<T>(tableConfig: TableConfig<T>): RowLinkProvider<T> | RowLinkProviderDummy<T>;

  /** Активен, когда bodyRowCfg.rowLinkCfg задан и enable !== false. */
  readonly isEnabled: boolean;

  /**
   * Пересчитывает набор навигационных ключей и «первую» нав-колонку (для a11y).
   * Вызывается там же, где меняются входные: prepareTableData(), rebuildCellTemplates()
   * (ngAfterContentInit + cellDefs.changes) — чтобы учитывать актуальные кастомные ключи.
   * @param displayColumns порядок колонок (_displayColumns) — для выбора первой нав-колонки
   * @param cellTemplateKeys ключи колонок с ngxAurCellDef (_cellTemplates.keys())
   */
  init(displayColumns: string[], cellTemplateKeys: Set<string>): this;

  /** Колонка навигационная (столбцовый признак, от строки не зависит). */
  isNav(key: string): boolean;

  /** Первая навигационная колонка в порядке отображения (единственный tab-стоп строки). */
  isPrimary(key: string): boolean;

  /** У строки есть активная ссылка (routerLink(row) непустой). */
  hasLink(row: TableRow<T>): boolean;

  /** Нормализованные RouterLink-команды (только когда hasLink). */
  target(row: TableRow<T>): any[] | string;

  state(row: TableRow<T>): Record<string, any> | undefined;
  queryParams(row: TableRow<T>): Record<string, any> | undefined;
  ariaLabel(row: TableRow<T>): string | undefined;
}
```

Набор навигационных ключей:
`nav = (columnsCfg.keys ∖ cellTemplateKeys ∖ excludeColumns) ∪ (includeColumns ∩ columnsCfg.keys)`.
`primaryKey` = первый ключ из `displayColumns`, для которого `isNav === true` (или `null`).

`RowLinkProviderDummy`: `isEnabled = false`, `init()` → `this` (no-op), `isNav`/`isPrimary`/
`hasLink` → `false`, резолверы → `undefined` — таблица без `rowLinkCfg` работает через dummy
(паттерн как у прочих провайдеров).

## Контракт — `ngx-aur-mat-table.component.ts`

Поле провайдера (зеркало прочих):

```ts
rowLinkProvider: RowLinkProvider<T> = new RowLinkProviderDummy<T>();
```

Создание в `prepareTableData()` (рядом с остальными провайдерами, `ts:591-625`):

```ts
this.rowLinkProvider = RowLinkProvider.create(this.tableConfig)
  .init(this._displayColumns, new Set(this._cellTemplates.keys()));
```

Пересчёт при смене кастомных шаблонов (`rebuildCellTemplates`, `ts:425-434`, вызывается в
`ngAfterContentInit` и по `cellDefs.changes`) — добавить `this.rowLinkProvider.init(...)` после
пересборки `_cellTemplates`, чтобы `includeColumns`-кастом учитывался после проекции контента.

Ранний `return` в `handleRowClick` (сразу после гейта `clickCfg.enable === false`, `ts:993`):

```ts
handleRowClick(row: TableRow<T>) {
  if (this.tableConfig.bodyRowCfg?.clickCfg?.enable === false) return;   // без изменений
  if (this.rowLinkProvider.hasLink(row)) return;                        // NEW: строка — ссылка;
  // навигацию делает якорь, side-effect'ы клика (rowClick/highlight/expand) подавляем.
  // Строки без ссылки (routerLink→null) сюда доходят и ведут себя штатно.
  … (существующая логика режимов highlight/expand без изменений)
}
```

Per-row tabindex у `<tr>`: когда строка ссылочная, фокус-цель — якорь, а не `<tr>`:

```ts
/** tabindex строки: у ссылочной строки фокус держит якорь (null на <tr>); иначе штатно. */
rowTabindex(row: TableRow<T>): 0 | null {
  if (this.rowLinkProvider.hasLink(row)) return null;
  return this._rowsInteractive ? 0 : null;
}
```

`handleRowKeydown` (`ts:1024`) НЕ меняется: у ссылочной строки target события — якорь
(`event.target !== event.currentTarget`) → ранний `return`; Enter активирует якорь нативно.

## Контракт — шаблон `ngx-aur-mat-table.component.html`

Data-ячейка `#builtinCell` (`html:396-405`): контент выносится в общий `#builtinInner`, чтобы
не дублировать при обёртке в якорь.

```html
<td mat-cell *matCellDef="let element;" …>
  <!-- кастомный шаблон ячейки (ngxAurCellDef) имеет приоритет; якорь для includeColumns-кастома
       рендерится вокруг него (см. ниже) -->
  <ng-container *ngIf="_cellTemplates.get(columnConfig.key) as cellTpl; else builtinCell">
    <ng-container *ngIf="rowLinkProvider.isNav(columnConfig.key) && rowLinkProvider.hasLink(element); else customPlain">
      <a class="aur-row-link"
         [routerLink]="rowLinkProvider.target(element)"
         [state]="rowLinkProvider.state(element)"
         [queryParams]="rowLinkProvider.queryParams(element)"
         [attr.tabindex]="rowLinkProvider.isPrimary(columnConfig.key) ? 0 : -1"
         [attr.aria-label]="rowLinkProvider.isPrimary(columnConfig.key) ? rowLinkProvider.ariaLabel(element) : null">
        <ng-container *ngTemplateOutlet="cellTpl; context: cellCtx(element, columnConfig.key)"></ng-container>
      </a>
    </ng-container>
    <ng-template #customPlain>
      <ng-container *ngTemplateOutlet="cellTpl; context: cellCtx(element, columnConfig.key)"></ng-container>
    </ng-template>
  </ng-container>

  <ng-template #builtinCell>
    <a *ngIf="rowLinkProvider.isNav(columnConfig.key) && rowLinkProvider.hasLink(element); else builtinPlain"
       class="aur-row-link"
       [routerLink]="rowLinkProvider.target(element)"
       [state]="rowLinkProvider.state(element)"
       [queryParams]="rowLinkProvider.queryParams(element)"
       [attr.tabindex]="rowLinkProvider.isPrimary(columnConfig.key) ? 0 : -1"
       [attr.aria-label]="rowLinkProvider.isPrimary(columnConfig.key) ? rowLinkProvider.ariaLabel(element) : null"
       [attr.aria-hidden]="rowLinkProvider.isPrimary(columnConfig.key) ? null : true">
      <ng-container *ngTemplateOutlet="builtinInner; context: {$implicit: element}"></ng-container>
    </a>
    <ng-template #builtinPlain>
      <ng-container *ngTemplateOutlet="builtinInner; context: {$implicit: element}"></ng-container>
    </ng-template>
  </ng-template>

  <ng-template #builtinInner let-element>
    <lib-column-view *ngIf="columnConfig.valueView; else plainCell"
                     [config]="tableView[element.rowId]?.get(columnConfig.key)"
                     [value]="element | dataPropertyGetter: columnConfig.key"></lib-column-view>
    <ng-template #plainCell>
      <span class="aur-plain-cell"
      >{{ element | dataPropertyGetter: columnConfig.key }}</span>
    </ng-template>
  </ng-template>
</td>
```

Примечание: обёртка кастомной ячейки рендерится ТОЛЬКО когда колонка входит в `includeColumns`
(иначе `isNav` = false для кастома → `#customPlain`, контент как сегодня). Обычные кастомные
ячейки якоря не получают → интерактив внутри не ломается.

A11y-примечание: не-первичные якоря НЕ помечаются `aria-hidden` — они оборачивают видимый текст
ячейки, который должен оставаться доступным скринридеру. Единственный tab-стоп обеспечивает
`tabindex=-1` (в отличие от `aria-hidden`, он не прячет контент из дерева доступности). Итог:
одна фокусируемая клавиатурой ссылка на строку; в browse-режиме нав-ячейки остаются
настоящими ссылками со своим текстом как accessible name — стандартный компромисс для
кликабельных строк.

Строка `<tr mat-row>` (`html:463-475`): `[attr.tabindex]="_rowsInteractive ? 0 : null"` →
`[attr.tabindex]="rowTabindex(row)"`.

## Контракт — SCSS `ngx-aur-mat-table.component.scss`

```scss
/* ссылочная строка: якорь невизуален — строка выглядит как раньше */
.aur-mat-table a.aur-row-link {
  display: block;
  color: inherit;
  text-decoration: none;
  outline: none;                 /* фокус показываем на :focus-visible ниже */
}
/* видимый фокус клавиатурной навигации переносится на фокусируемый якорь (WCAG 2.4.7) */
.aur-mat-table a.aur-row-link:focus-visible {
  outline: 2px solid currentColor;
  outline-offset: -2px;
}
```

Существующий `tr.mat-mdc-row:focus-visible` (`scss:161-164`) остаётся для не-ссылочных
интерактивных строк.

## Контракт — `module.ts` + `package.json`

```ts
// ngx-aur-mat-table.module.ts — imports:
import { RouterModule } from '@angular/router';
// … imports: [ …, RouterModule ]
```

```jsonc
// projects/ngx-aur-mat-table/package.json — peerDependencies:
"@angular/router": "^19.2.17"
```

RouterLink инстанцируется только при рендере `<a [routerLink]>` (т.е. при заданном `rowLinkCfg`);
потребители без ссылочных строк роутер-провайдеры предоставлять не обязаны, но пакет
устанавливается с `@angular/router` (build-time peer).

## Семантика (матрица поведения — доказательство совместимости)

| Конфиг | Обычный клик по строке | Ctrl/⌘/middle-click | Клавиатура (Enter на строке) | Итог |
|---|---|---|---|---|
| нет `rowLinkCfg` (как у всех текущих) | `handleRowClick`: rowClick + highlight/expand по режиму | — | `handleRowClick` | поведение 1:1 как сегодня |
| `rowLinkCfg`, `routerLink(row)` непустой | SPA-переход (якорь); `handleRowClick` ранний return | нативно новая вкладка | навигация якоря (фокус на первой нав-ячейке) | строка — ссылка; rowClick/highlight/expand по клику подавлены |
| `rowLinkCfg`, `routerLink(row)` → null | `handleRowClick` штатно (rowClick + highlight/expand) | — (нет якоря) | `handleRowClick` | строка обычная, per-row disable |

- **selection (чекбокс):** независим всегда — своя ячейка (`stopPropagation`), якоря нет.
- **highlight/expand в controlled/manual:** владеет хост через `[highlightedRow]`/`[expandedRow]`
  (`ngOnChanges`, `ts:319-338`) — ранний return в `handleRowClick` их не трогает. Активную по
  роуту строку хост подсвечивает сам.
- **action/drag/кастом (без includeColumns):** якоря нет → переход не запускают.

## Edge cases

- **`routerLink(row)` → null для части строк**: смешанные ссылочные/обычные строки в одной
  таблице; обычные строки сохраняют rowClick/highlight/expand. `hasLink` — единственный
  переключатель.
- **Все data-колонки исключены** (`excludeColumns` покрыл всё, либо все — кастомные без
  include): `primaryKey = null`, якорей нет — строка не ссылочная де-факто (нет нав-ячеек);
  `handleRowClick` работает штатно. Dev-warn при `isEnabled && primaryKey===null`.
- **`includeColumns` указывает на несуществующий/не-ngxAurCellDef ключ**: игнорируется
  (пересечение с `columnsCfg.keys`); dev-warn (зеркало `ngxAurCellDef`-warn, `ts:430-432`).
- **Кастомная ячейка в `includeColumns` содержит интерактив**: ответственность автора
  (JSDoc предупреждает); вложенный интерактив — невалидный HTML. Библиотека не стоп-гейтит.
- **hover/pointer из `hoverCfg`**: работают на `<tr>` как раньше (якорь невизуален,
  `color:inherit`); подсветка наведения не конфликтует со ссылкой.
- **expandable rows**: detail-`<td>` (`colspan`, `html:480`) — не data-ячейка, якоря нет.
  Раскрытие для ссылочных строк — только через controlled/manual (клик подавлен).
- **server reload / trackBy**: провайдер резолвит `target/state` от `row.rowSrc` на каждый CD —
  пересоздание объектов ссылки не ломает (как прочие row-callback'и).
- **SSR**: RouterLink SSR-safe; якорь рендерится с `href`, гидратация штатная.

## Тесты — новый `ngx-aur-mat-table-row-link.spec.ts`

Хост с настраиваемым `bodyRowCfg.rowLinkCfg` и `RouterTestingModule` (spy на `Router`
и/или проверка `href` атрибута рендеренного якоря):

1. **Рендер**: встроенные data-ячейки навигационной строки → `<a.aur-row-link[href]>` с верным
   URL (из `routerLink`); action/selection-ячейки — без якоря.
2. **Кастомная ячейка (ngxAurCellDef) без include** — без якоря; **с `includeColumns`** —
   обёрнута якорем.
3. **`excludeColumns`**: указанная data-колонка без якоря; прочие — с якорем.
4. **Per-row disable**: `routerLink(row)→null` → у строки нет якорей; `handleRowClick`
   отрабатывает (rowClick/highlight эмитятся).
5. **A11y — один tab-стоп**: ровно один якорь строки `tabindex=0` + `aria-label`; прочие
   `tabindex=-1`; текст всех нав-ячеек присутствует в DOM (не `aria-hidden` на тексте).
6. **Клик подавляет side-effect'ы**: обычный клик по нав-ячейке ссылочной строки НЕ эмитит
   `(rowClick)`, НЕ меняет highlight, НЕ раскрывает detail.
7. **controlled highlight совместим**: `[highlightedRow]` подсвечивает ссылочную строку
   (хост по роуту); клик её не меняет.
8. **selection совместим**: чекбокс ссылочной строки переключает выделение (клик по чекбоксу
   не навигирует — `stopPropagation`).
9. **`state`/`queryParams`**: проброшены в RouterLink (проверка через harness/spy навигации).
10. **`tr` tabindex**: ссылочная строка — `<tr>` без `tabindex`; строка без ссылки —
    `tabindex=0` при интерактивности.
11. **Регрессия**: без `rowLinkCfg` — клик, highlight, expand, tabindex, focus-visible как
    раньше (существующие спеки зелёные).

Дополнить, где нужно: существующий сьют (292) остаётся зелёным.

## Демо — `aur-demo`

Добавить секцию «ссылочная строка»: таблица с `bodyRowCfg.rowLinkCfg.routerLink` на
demo-роут детали (`state` — пример), рядом обычная колонка-действие (кнопка не навигирует) и
чекбокс-выделение. Продемонстрировать Ctrl/middle-click (новая вкладка) и превью URL. Роут
детали — простой компонент, читающий `history.state`/param.

## Документация

- JSDoc — в контрактах выше (`RowLinkConfig`, поля).
- README: новая секция «Ссылочная строка (rowLinkCfg)» — таблица поведения, пример
  `routerLink`/`state`, правила навигационных ячеек (include/exclude), заметка про
  `@angular/router` peerDep и про подавление клик-side-effect'ов.
- `changelog/19.18.0.md` (Keep-a-Changelog, скилл writing-changelog) — фича в «Добавлено»;
  новый peer-dependency `@angular/router` — отдельным пунктом. Миграция не требуется.

## Верификация

- `npx ng build ngx-aur-mat-table` компилируется чисто (RouterModule резолвится).
- `npx ng test ngx-aur-mat-table --watch=false --browsers=ChromeHeadless` — новые + существующие
  тесты зелёные.
- `npx ng build aur-demo` — демо собирается (роут детали подключён).

## Риск

Низкий-средний. Зона изменений — новый провайдер, обёртка data-ячейки в шаблоне (общий
`#builtinInner` + две ветки якоря), ранний return в `handleRowClick`, per-row `rowTabindex`,
SCSS якоря, RouterModule в NgModule + peerDep. Additive (без `rowLinkCfg` — поведение прежнее).
Основные риски: (1) правильная обёртка контента без дублирования (снимается общим
`#builtinInner` + существующими рендер-спеками), (2) a11y single-tab-stop (снимается
тестами 5/10), (3) корректная навигационность кастомных ячеек по таймингу `_cellTemplates`
(снимается пересчётом `init()` в `rebuildCellTemplates`).

## Вне рамок (follow-up)

- **index/timeline как навигационные** (`AUR_COLUMN.index`/`AUR_COLUMN.timeline` в
  `includeColumns`): требует якорей в их отдельных шаблонных блоках (`html:60-93`, `html:157-166`);
  timeline-маркер как ссылка семантически спорен. Отложено — в v1 навигационны только
  data-ячейки `columnsCfg`.
- **Полнострочный клик по padding-зоне** (overlay-режим): отклонён из-за регресса выделения
  текста; при явном запросе — опциональный флаг рендера позже.
- **rowClick-совместный режим** (навигация + highlight/expand одновременно): решено «строка =
  ссылка» (подавление). Если понадобится master-detail-в-той-же-вью — отдельный флаг в
  follow-up.
