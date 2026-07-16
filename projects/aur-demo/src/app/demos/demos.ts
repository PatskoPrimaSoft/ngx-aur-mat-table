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
  { slug: 'simple-table', title: 'Minimal table', category: 'Basics',
    description: 'The smallest setup: columnsCfg + dataSource, nothing else.',
    component: SimpleTableComponent,
    sources: { ts: 'simple-table/simple-table.component.ts', html: 'simple-table/simple-table.component.html', scss: 'simple-table/simple-table.component.scss' } },
  { slug: 'table-with-icons', title: 'Icons in cells', category: 'Basics',
    description: 'Render an icon inside a cell via valueView.',
    component: TableWithIconsComponent,
    sources: { ts: 'table-with-icons/table-with-icons.component.ts', html: 'table-with-icons/table-with-icons.component.html', scss: 'table-with-icons/table-with-icons.component.scss' } },
  { slug: 'table-with-wrapped-icon', title: 'Wrapped icons', category: 'Basics',
    description: 'A cell icon wrapped with extra custom markup.',
    component: TableWithWrappedIconComponent,
    sources: { ts: 'table-with-wrapped-icon/table-with-wrapped-icon.component.ts', html: 'table-with-wrapped-icon/table-with-wrapped-icon.component.html', scss: 'table-with-wrapped-icon/table-with-wrapped-icon.component.scss' } },
  { slug: 'complex-object', title: 'Complex object & search', category: 'Basics',
    description: 'Nested object fields via key paths, plus table-wide text search.',
    component: ComplexObjectComponent,
    sources: { ts: 'complex-object/complex-object.component.ts', html: 'complex-object/complex-object.component.html', scss: 'complex-object/complex-object.component.scss' } },
  { slug: 'table-big', title: 'Big table', category: 'Basics',
    description: 'Many columns and rows — a dense-table stress test.',
    component: TableBigComponent,
    sources: { ts: 'table-big/table-big.component.ts', html: 'table-big/table-big.component.html', scss: 'table-big/table-big.component.scss' } },
  { slug: 'table-empty', title: 'Empty table', category: 'Basics',
    description: 'Behavior with an empty dataSource (no rows).',
    component: TableEmptyComponent,
    sources: { ts: 'table-empty/table-empty.component.ts', html: 'table-empty/table-empty.component.html', scss: 'table-empty/table-empty.component.scss' } },

  // ── Columns ─────────────────────────────────────────────
  { slug: 'table-with-index', title: 'Index column', category: 'Columns',
    description: 'A built-in column with the row ordinal number.',
    component: TableWithIndexComponent,
    sources: { ts: 'table-with-index/table-with-index.component.ts', html: 'table-with-index/table-with-index.component.html', scss: 'table-with-index/table-with-index.component.scss' } },
  { slug: 'table-with-top-column', title: 'Column group header', category: 'Columns',
    description: 'A grouping header cell spanning several columns.',
    component: TableWithTopColumnComponent,
    sources: { ts: 'table-with-top-column/table-with-top-column.component.ts', html: 'table-with-top-column/table-with-top-column.component.html', scss: 'table-with-top-column/table-with-top-column.component.scss' } },
  { slug: 'table-with-custom-columns', title: 'Custom columns', category: 'Columns',
    description: 'Show and hide columns programmatically.',
    component: TableWithCustomColumnsComponent,
    sources: { ts: 'table-with-custom-columns/table-with-custom-columns.component.ts', html: 'table-with-custom-columns/table-with-custom-columns.component.html', scss: 'table-with-custom-columns/table-with-custom-columns.component.scss' } },
  { slug: 'table-custom-header', title: 'Custom header', category: 'Columns',
    description: 'Fully custom markup for the table header row.',
    component: TableCustomHeaderComponent,
    sources: { ts: 'table-custom-header/table-custom-header.component.ts', html: 'table-custom-header/table-custom-header.component.html', scss: 'table-custom-header/table-custom-header.component.scss' } },
  { slug: 'table-with-cell-template', title: 'Cell template', category: 'Columns',
    description: 'Custom cell body template via the ngxAurCellDef directive.',
    component: TableWithCellTemplateComponent,
    sources: { ts: 'table-with-cell-template/table-with-cell-template.component.ts', html: 'table-with-cell-template/table-with-cell-template.component.html', scss: 'table-with-cell-template/table-with-cell-template.component.scss' } },
  { slug: 'table-with-header-cell-template', title: 'Header cell template', category: 'Columns',
    description: 'Custom header cell template via ngxAurHeaderCellDef.',
    component: TableWithHeaderCellTemplateComponent,
    sources: { ts: 'table-with-header-cell-template/table-with-header-cell-template.component.ts', html: 'table-with-header-cell-template/table-with-header-cell-template.component.html', scss: 'table-with-header-cell-template/table-with-header-cell-template.component.scss' } },

  // ── Pagination ──────────────────────────────────────────
  { slug: 'table-with-pagination', title: 'Client pagination (FULL)', category: 'Pagination',
    description: 'Client-side pagination: the full dataset comes in, mat-paginator slices pages.',
    component: TableWithPaginationComponent,
    sources: { ts: 'table-with-pagination/table-with-pagination.component.ts', html: 'table-with-pagination/table-with-pagination.component.html', scss: 'table-with-pagination/table-with-pagination.component.scss' } },
  { slug: 'table-with-external-paginator', title: 'External paginator', category: 'Pagination',
    description: 'A paginator placed and driven by the host, outside the table.',
    component: TableWithExternalPaginatorComponent,
    sources: { ts: 'table-with-external-paginator/table-with-external-paginator.component.ts', html: 'table-with-external-paginator/table-with-external-paginator.component.html' } },
  { slug: 'table-with-server-pagination', title: 'Server pagination (BATCH)', category: 'Pagination',
    description: 'Server-side (batch) pagination via pageSource.',
    component: TableWithServerPaginationComponent,
    sources: { ts: 'table-with-server-pagination-component/table-with-server-pagination.component.ts', html: 'table-with-server-pagination-component/table-with-server-pagination.component.html', scss: 'table-with-server-pagination-component/table-with-server-pagination.component.scss' } },
  { slug: 'table-with-manual-server-pagination', title: 'Manual server pagination', category: 'Pagination',
    description: "mode:'server' + [paginatorState] + (pageChange), without pageSource.",
    component: TableWithManualServerPaginationComponent,
    sources: { ts: 'table-with-manual-server-pagination/table-with-manual-server-pagination.component.ts', html: 'table-with-manual-server-pagination/table-with-manual-server-pagination.component.html' } },
  { slug: 'table-with-server-pagination-and-select', title: 'Server pagination + select', category: 'Pagination',
    description: 'Server pagination combined with row selection kept across pages.',
    component: TableWithServerPaginationAndSelectComponent,
    sources: { ts: 'table-with-server-pagination-component/table-with-server-pagination-and-select/table-with-server-pagination-and-select.component.ts', html: 'table-with-server-pagination-component/table-with-server-pagination-and-select/table-with-server-pagination-and-select.component.html', scss: 'table-with-server-pagination-component/table-with-server-pagination-and-select/table-with-server-pagination-and-select.component.scss' } },
  { slug: 'table-with-server-filters', title: 'Server filters + reload', category: 'Pagination',
    description: 'Server pagination with an external filter and reload() calls.',
    component: TableWithServerFiltersComponent,
    sources: { ts: 'table-with-server-filters/table-with-server-filters.component.ts', html: 'table-with-server-filters/table-with-server-filters.component.html' } },
  { slug: 'table-pagination-matrix', title: 'Pagination matrix', category: 'Pagination',
    description: 'A matrix of modes: built-in/external paginator × client/server data.',
    component: TablePaginationMatrixComponent,
    sources: { ts: 'table-pagination-matrix/table-pagination-matrix.component.ts', html: 'table-pagination-matrix/table-pagination-matrix.component.html' } },

  // ── Sorting ─────────────────────────────────────────────
  { slug: 'table-with-sort', title: 'Sortable columns', category: 'Sorting',
    description: 'Column sorting (matSort).',
    component: TableWithSortComponent,
    sources: { ts: 'table-with-sort/table-with-sort.component.ts', html: 'table-with-sort/table-with-sort.component.html', scss: 'table-with-sort/table-with-sort.component.scss' } },

  // ── Selection ───────────────────────────────────────────
  { slug: 'table-with-selection', title: 'Checkbox selection', category: 'Selection',
    description: 'Row selection with checkboxes.',
    component: TableWithSelectionComponent,
    sources: { ts: 'table-with-selection/table-with-selection.component.ts', html: 'table-with-selection/table-with-selection.component.html', scss: 'table-with-selection/table-with-selection.component.scss' } },
  { slug: 'table-with-pagination-and-checkboxes', title: 'Selection + pagination', category: 'Selection',
    description: 'Checkbox selection combined with pagination, state kept across pages.',
    component: TableWithPaginationAndCheckboxesComponent,
    sources: { ts: 'table-with-pagination-and-checkboxes/table-with-pagination-and-checkboxes.component.ts', html: 'table-with-pagination-and-checkboxes/table-with-pagination-and-checkboxes.component.html', scss: 'table-with-pagination-and-checkboxes/table-with-pagination-and-checkboxes.component.scss' } },

  // ── Actions & menu ──────────────────────────────────────
  { slug: 'table-with-actions', title: 'Row actions', category: 'Actions & menu',
    description: 'An actions column (icon buttons) at the end of each row.',
    component: TableWithActionsComponent,
    sources: { ts: 'with-actions/table-with-actions/table-with-actions.component.ts', html: 'with-actions/table-with-actions/table-with-actions.component.html', scss: 'with-actions/table-with-actions/table-with-actions.component.scss' } },
  { slug: 'actions-before', title: 'Actions first', category: 'Actions & menu',
    description: 'An actions column placed at the start of the row.',
    component: ActionsBeforeComponent,
    sources: { ts: 'with-actions/actions-before/actions-before.component.ts', html: 'with-actions/actions-before/actions-before.component.html', scss: 'with-actions/actions-before/actions-before.component.scss' } },
  { slug: 'table-with-menu', title: 'Menu action', category: 'Actions & menu',
    description: 'A menu action (mat-menu) inside the actions column.',
    component: TableWithMenuComponent,
    sources: { ts: 'table-with-menu/table-with-menu.component.ts', html: 'table-with-menu/table-with-menu.component.html', scss: 'table-with-menu/table-with-menu.component.scss' } },
  { slug: 'table-with-multiple-actions', title: 'Multiple action columns', category: 'Actions & menu',
    description: 'Several action columns: row start + anchored after a column + before selection (menu).',
    component: TableWithMultipleActionsComponent,
    sources: { ts: 'table-with-multiple-actions/table-with-multiple-actions.component.ts', html: 'table-with-multiple-actions/table-with-multiple-actions.component.html' } },
  { slug: 'table-with-settings-button', title: 'Settings button', category: 'Actions & menu',
    description: 'A table settings button in the header.',
    component: TableWithSettingsButtonComponent,
    sources: { ts: 'table-with-settings-button/table-with-settings-button.component.ts', html: 'table-with-settings-button/table-with-settings-button.component.html', scss: 'table-with-settings-button/table-with-settings-button.component.scss' } },

  // ── Filtering ───────────────────────────────────────────
  { slug: 'table-with-filter-actions', title: 'Filter actions', category: 'Filtering',
    description: 'Custom filter components in the header (string contains, min/max).',
    component: TableWithFilterActionsComponent,
    sources: { ts: 'table-with-filter-actions/table-with-filter-actions.component.ts', html: 'table-with-filter-actions/table-with-filter-actions.component.html', scss: 'table-with-filter-actions/table-with-filter-actions.component.scss' } },
  { slug: 'table-with-filter-custom-buttons', title: 'Filter + custom buttons', category: 'Filtering',
    description: 'A filter panel with extra action buttons.',
    component: TableWithFilterCustomButtonsComponent,
    sources: { ts: 'table-with-filter-custom-buttons/table-with-filter-custom-buttons.component.ts', html: 'table-with-filter-custom-buttons/table-with-filter-custom-buttons.component.html', scss: 'table-with-filter-custom-buttons/table-with-filter-custom-buttons.component.scss' } },

  // ── Rows & layout ───────────────────────────────────────
  { slug: 'tables-drag-drop', title: 'Drag & drop', category: 'Rows & layout',
    description: 'Dragging rows between tables (drag & drop).',
    component: TablesDragDropComponent,
    sources: { ts: 'table-drag/tables-drag-drop/tables-drag-drop.component.ts', html: 'table-drag/tables-drag-drop/tables-drag-drop.component.html', scss: 'table-drag/tables-drag-drop/tables-drag-drop.component.scss' } },
  { slug: 'table-with-sticky-header', title: 'Sticky header', category: 'Rows & layout',
    description: 'A header that sticks while scrolling.',
    component: TableWithStickyHeaderComponent,
    sources: { ts: 'table-with-sticky-header/table-with-sticky-header.component.ts', html: 'table-with-sticky-header/table-with-sticky-header.component.html', scss: 'table-with-sticky-header/table-with-sticky-header.component.scss' } },
  { slug: 'table-editable', title: 'Editable cells', category: 'Rows & layout',
    description: 'Inline editing of cell values.',
    component: TableEditableComponent,
    sources: { ts: 'table-editable/table-editable.component.ts', html: 'table-editable/table-editable.component.html', scss: 'table-editable/table-editable.component.scss' } },
  { slug: 'table-highlight-clicked-row', title: 'Row highlight', category: 'Rows & layout',
    description: 'Controlled highlight of the selected row (highlightCfg + two-way binding).',
    component: TableHighlightClickedRowComponent,
    sources: { ts: 'table-highlight-clicked-row/table-highlight-clicked-row.component.ts', html: 'table-highlight-clicked-row/table-highlight-clicked-row.component.html', scss: 'table-highlight-clicked-row/table-highlight-clicked-row.component.scss' } },
  { slug: 'table-with-row-style', title: 'Row style', category: 'Rows & layout',
    description: 'Custom row styles and classes via styleCfg.',
    component: TableWithRowStyleComponent,
    sources: { ts: 'table-with-row-style/table-with-row-style.component.ts', html: 'table-with-row-style/table-with-row-style.component.html', scss: 'table-with-row-style/table-with-row-style.component.scss' } },
  { slug: 'table-with-total', title: 'Total row', category: 'Rows & layout',
    description: 'A totals row below the table.',
    component: TableWithTotalComponent,
    sources: { ts: 'table-with-total/table-with-total.component.ts', html: 'table-with-total/table-with-total.component.html', scss: 'table-with-total/table-with-total.component.scss' } },
  { slug: 'expanding-row', title: 'Expanding rows', category: 'Rows & layout',
    description: 'An expandable detail row + row type markers + controlled/multiple modes.',
    component: ExpandingRowComponent,
    sources: { ts: 'table-expanding-row/expanding-row.component.ts', html: 'table-expanding-row/expanding-row.component.html', scss: 'table-expanding-row/expanding-row.component.scss' } },
  { slug: 'table-with-sub-footer', title: 'Sub-footer', category: 'Rows & layout',
    description: 'An extra footer below the main one.',
    component: TableWithSubFooterComponent,
    sources: { ts: 'table-with-sub-footer/table-with-sub-footer.component.ts', html: 'table-with-sub-footer/table-with-sub-footer.component.html', scss: 'table-with-sub-footer/table-with-sub-footer.component.scss' } },
  { slug: 'table-hide-show-body', title: 'Hide/show body', category: 'Rows & layout',
    description: 'Collapsing and expanding the table body.',
    component: TableHideShowBodyComponent,
    sources: { ts: 'table-hide-show-body/table-hide-show-body.component.ts', html: 'table-hide-show-body/table-hide-show-body.component.html', scss: 'table-hide-show-body/table-hide-show-body.component.scss' } },
  { slug: 'table-timeline', title: 'Timeline', category: 'Rows & layout',
    description: 'A route timeline column: markers, segment colors, custom marker template.',
    component: TableTimelineComponent,
    sources: { ts: 'table-timeline/table-timeline.component.ts', html: 'table-timeline/table-timeline.component.html', scss: 'table-timeline/table-timeline.component.scss' } },
  { slug: 'table-row-link', title: 'Row link', category: 'Rows & layout',
    description: 'A row as a link: bodyRowCfg.rowLinkCfg + routerLink, native navigation.',
    component: TableRowLinkComponent,
    sources: { ts: 'table-row-link/table-row-link.component.ts', html: 'table-row-link/table-row-link.component.html' } },
];
