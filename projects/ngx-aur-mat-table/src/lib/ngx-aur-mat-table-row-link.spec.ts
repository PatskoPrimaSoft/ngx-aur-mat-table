import { Component, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { NgxAurMatTableComponent } from './ngx-aur-mat-table.component';
import { NgxAurMatTableModule } from './ngx-aur-mat-table.module';
import { TableConfig } from './model/ColumnConfig';

interface U { id: number; name: string; }

@Component({
  standalone: false,
  template: `<aur-mat-table #t [tableConfig]="cfg" [tableData]="data" (rowClick)="events.push($event)"></aur-mat-table>`,
})
class Host {
  @ViewChild('t') table!: NgxAurMatTableComponent<U>;
  events: (U | undefined)[] = [];
  linkAll = true;
  cfg: TableConfig<U> = {
    columnsCfg: [{ key: 'name', name: 'Name', valueConverter: v => v.name }],
    bodyRowCfg: {
      clickCfg: {},                                       // строки интерактивны (проверка tabindex)
      rowLinkCfg: { routerLink: r => (this.linkAll || r.rowSrc.id === 1) ? ['/u', r.rowSrc.id] : null },
    },
  };
  data: U[] = [{ id: 1, name: 'a' }, { id: 2, name: 'b' }];
}

describe('NgxAurMatTable rowLinkCfg — поведение', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgxAurMatTableModule, NoopAnimationsModule, RouterTestingModule],
      declarations: [Host],
    }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('провайдер включён и навигационен на data-колонке', () => {
    expect(host.table.rowLinkProvider.isEnabled).toBeTrue();
    expect(host.table.rowLinkProvider.isNav('name')).toBeTrue();
  });

  it('handleRowClick на ссылочной строке подавляет rowClick и highlight', () => {
    const rows = host.table.tableDataSource.data;
    host.table.handleRowClick(rows[0]);
    fixture.detectChanges();
    expect(host.events).toEqual([]);
    expect(host.table.highlighted).toBeUndefined();
  });

  it('rowTabindex: ссылочная строка → null (фокус держит якорь)', () => {
    const rows = host.table.tableDataSource.data;
    expect(host.table.rowTabindex(rows[0])).toBeNull();
  });

  it('строка без ссылки (routerLink→null): rowClick эмитит, rowTabindex=0', () => {
    host.linkAll = false;                                 // ссылочна только id===1
    fixture.detectChanges();
    const rows = host.table.tableDataSource.data;
    host.table.handleRowClick(rows[1]);                   // id 2 → без ссылки
    fixture.detectChanges();
    expect(host.events).toEqual([host.data[1]]);
    expect(host.table.rowTabindex(rows[1])).toBe(0);
    expect(host.table.rowTabindex(rows[0])).toBeNull();   // id 1 → ссылочна
  });

  it('rowLinkCfg задан, но excludeColumns исключает все data-колонки: якорей нет → rowClick эмитит, rowTabindex=0', () => {
    // Вырожденный конфиг: routerLink truthy, но единственная data-колонка исключена из nav —
    // navKeys пуст, _primaryKey === null → ни один якорь не рендерится. Строка не должна стать инертной.
    host.cfg.bodyRowCfg!.rowLinkCfg = { routerLink: () => ['/x'], excludeColumns: ['name'] };
    host.table.refreshTable();                            // [tableConfig] сам по себе rebuild не триггерит
    fixture.detectChanges();

    const rows = host.table.tableDataSource.data;
    host.table.handleRowClick(rows[0]);
    fixture.detectChanges();

    expect(host.events).toEqual([host.data[0]]);           // rowClick НЕ подавлен
    expect(host.table.rowTabindex(rows[0])).toBe(0);        // строка остаётся фокусируемой
  });
});
