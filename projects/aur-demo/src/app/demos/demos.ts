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
