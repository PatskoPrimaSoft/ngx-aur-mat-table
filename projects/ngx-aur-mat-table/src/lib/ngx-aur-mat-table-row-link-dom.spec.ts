import { Component, ViewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { NgxAurMatTableComponent } from './ngx-aur-mat-table.component';
import { NgxAurMatTableModule } from './ngx-aur-mat-table.module';
import { TableConfig } from './model/ColumnConfig';
import { ActionEvent } from './providers/RowActionProvider';

interface U { id: number; name: string; age: number; }

@Component({
  standalone: false,
  template: `
    <aur-mat-table #t [tableConfig]="cfg" [tableData]="data"
                   (rowClick)="clicks.push($event)"
                   (rowAction)="actions.push($event)"></aur-mat-table>`,
})
class Host {
  @ViewChild('t') table!: NgxAurMatTableComponent<U>;
  clicks: (U | undefined)[] = [];
  actions: ActionEvent<U>[] = [];
  cfg: TableConfig<U> = {
    columnsCfg: [
      { key: 'name', name: 'Имя', valueConverter: v => v.name },
      { key: 'age', name: 'Возраст', valueConverter: v => String(v.age) },
    ],
    selectionCfg: {},
    actionCfg: { actions: [{ action: () => 'del', icon: { name: () => 'delete' } }] },
    bodyRowCfg: {
      rowLinkCfg: {
        routerLink: r => ['/u', r.rowSrc.id],
        state: r => ({ name: r.rowSrc.name }),
      },
    },
  };
  data: U[] = [{ id: 5, name: 'Alice', age: 30 }, { id: 6, name: 'Bob', age: 40 }];
}

@Component({
  standalone: false,
  // div-обёртка: шаблон отличается от HostExclude — иначе NG0912 (коллизия component ID)
  template: `<div><aur-mat-table #t [tableConfig]="cfg" [tableData]="data"></aur-mat-table></div>`,
})
class HostAlign {
  @ViewChild('t') table!: NgxAurMatTableComponent<U>;
  cfg: TableConfig<U> = {
    columnsCfg: [
      { key: 'name', name: 'Имя', valueConverter: v => v.name },
      { key: 'age', name: 'Возраст', valueConverter: v => String(v.age), align: 'right' },
    ],
    bodyRowCfg: { rowLinkCfg: { routerLink: r => ['/u', r.rowSrc.id] } },
  };
  data: U[] = [{ id: 5, name: 'Alice', age: 30 }];
}

@Component({
  standalone: false,
  template: `<aur-mat-table #t [tableConfig]="cfg" [tableData]="data"></aur-mat-table>`,
})
class HostExclude {
  @ViewChild('t') table!: NgxAurMatTableComponent<U>;
  cfg: TableConfig<U> = {
    columnsCfg: [
      { key: 'name', name: 'Имя', valueConverter: v => v.name },
      { key: 'age', name: 'Возраст', valueConverter: v => String(v.age) },
    ],
    bodyRowCfg: { rowLinkCfg: { routerLink: r => ['/u', r.rowSrc.id], excludeColumns: ['age'] } },
  };
  data: U[] = [{ id: 5, name: 'Alice', age: 30 }];
}

@Component({
  standalone: false,
  template: `
    <aur-mat-table #t [tableConfig]="cfg" [tableData]="data">
      <ng-template ngxAurCellDef="age" let-value><em class="custom-age">{{ value }}</em></ng-template>
    </aur-mat-table>`,
})
class HostCustom {
  @ViewChild('t') table!: NgxAurMatTableComponent<U>;
  cfg: TableConfig<U> = {
    columnsCfg: [
      { key: 'name', name: 'Имя', valueConverter: v => v.name },
      { key: 'age', name: 'Возраст', valueConverter: v => String(v.age) },
    ],
    bodyRowCfg: { rowLinkCfg: { routerLink: r => ['/u', r.rowSrc.id] } },
  };
  data: U[] = [{ id: 5, name: 'Alice', age: 30 }];
}

describe('NgxAurMatTable rowLinkCfg — DOM/рендер', () => {
  let fixture: ComponentFixture<Host>;
  let host: Host;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NgxAurMatTableModule, NoopAnimationsModule, RouterTestingModule],
      declarations: [Host, HostAlign, HostExclude, HostCustom],
    }).compileComponents();
    fixture = TestBed.createComponent(Host);
    host = fixture.componentInstance;
    fixture.detectChanges();
  });

  function firstRow(root: HTMLElement = fixture.nativeElement): HTMLElement {
    return root.querySelector('tr[mat-row]:not(.expanded-row)') as HTMLElement;
  }
  function anchors(rowEl: HTMLElement): HTMLAnchorElement[] {
    return Array.from(rowEl.querySelectorAll('a.aur-row-link'));
  }

  it('data-ячейки → <a.aur-row-link> с верным href; 2 якоря (name, age)', () => {
    const a = anchors(firstRow());
    expect(a.length).toBe(2);
    a.forEach(x => expect(x.getAttribute('href')).toBe('/u/5'));
  });

  it('спец-ячейки (selection/action) без якоря; чекбокс и кнопка на месте', () => {
    const row = firstRow();
    expect(anchors(row).length).toBe(2);                  // только data
    expect(row.querySelectorAll('mat-checkbox').length).toBe(1);
    expect(row.querySelectorAll('button').length).toBe(1);
  });

  it('a11y: ровно один якорь tabindex=0 (+ прочие -1); текст ячеек в DOM', () => {
    const a = anchors(firstRow());
    expect(a.filter(x => x.getAttribute('tabindex') === '0').length).toBe(1);
    expect(a.filter(x => x.getAttribute('tabindex') === '-1').length).toBe(1);
    expect(firstRow().textContent).toContain('Alice');
    expect(firstRow().textContent).toContain('30');
  });

  it('<tr> ссылочной строки — без tabindex (фокус на якоре)', () => {
    expect(firstRow().hasAttribute('tabindex')).toBeFalse();
  });

  it('обычный клик по якорю навигирует и подавляет rowClick', () => {
    const router = TestBed.inject(Router);
    const nav = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true) as any);
    anchors(firstRow()).find(x => x.getAttribute('tabindex') === '0')!.click();
    fixture.detectChanges();
    expect(nav).toHaveBeenCalled();
    expect(host.clicks).toEqual([]);
  });

  it('state прокинут в навигацию', () => {
    const router = TestBed.inject(Router);
    const nav = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true) as any);
    anchors(firstRow())[0].click();
    const extras = nav.calls.mostRecent().args[1] as { state?: any };
    expect(extras.state).toEqual({ name: 'Alice' });
  });

  it('action-кнопка не навигирует (rowAction эмитит, rowClick — нет)', () => {
    const router = TestBed.inject(Router);
    const nav = spyOn(router, 'navigateByUrl').and.returnValue(Promise.resolve(true) as any);
    (firstRow().querySelector('button') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(host.actions.map(a => a.action)).toEqual(['del']);
    expect(nav).not.toHaveBeenCalled();
    expect(host.clicks).toEqual([]);
  });

  it('excludeColumns: исключённая колонка без якоря (только name)', () => {
    const f = TestBed.createComponent(HostExclude);
    f.detectChanges();
    expect(anchors(firstRow(f.nativeElement)).length).toBe(1);
  });

  // ---- геометрия якоря: ссылка должна покрывать всю кликабельную область ячейки ----

  it('якорь заполняет всю высоту и ширину ячейки (нет мёртвых зон)', () => {
    const td = firstRow().querySelector('td.mat-mdc-cell') as HTMLElement;
    const a = td.querySelector('a.aur-row-link') as HTMLElement;
    const aR = a.getBoundingClientRect();
    const cs = getComputedStyle(td);
    const contentH = td.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const contentW = td.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    expect(aR.height).toBeGreaterThanOrEqual(contentH - 1);
    expect(aR.width).toBeGreaterThanOrEqual(contentW - 1);
  });

  it('растянутый якорь не увеличивает высоту строки (остаётся в пределах токена 52px)', () => {
    const h = firstRow().getBoundingClientRect().height;
    expect(h).toBeLessThanOrEqual(53); // 52px токен + до 1px схлопнутых границ
    expect(h).toBeGreaterThanOrEqual(51);
  });

  it('align right: контент нав-ячейки остаётся прижат вправо', () => {
    const f = TestBed.createComponent(HostAlign);
    f.detectChanges();
    const td = firstRow(f.nativeElement).querySelectorAll('td.mat-mdc-cell')[1] as HTMLElement;
    expect(td.querySelector('a.aur-row-link')).toBeTruthy();
    const span = td.querySelector('.aur-plain-cell') as HTMLElement;
    const cs = getComputedStyle(td);
    const contentRight = td.getBoundingClientRect().right - parseFloat(cs.paddingRight);
    expect(Math.abs(span.getBoundingClientRect().right - contentRight)).toBeLessThanOrEqual(1.5);
  });

  it('кастомная ячейка (ngxAurCellDef) без includeColumns — без якоря; name — с якорем', () => {
    const f = TestBed.createComponent(HostCustom);
    f.detectChanges();
    const row = firstRow(f.nativeElement);
    expect(anchors(row).length).toBe(1);                  // только name
    const custom = row.querySelector('.custom-age') as HTMLElement;
    expect(custom).toBeTruthy();
    expect(custom.closest('a.aur-row-link')).toBeNull();  // контент не обёрнут
  });
});
