import { RowLinkProvider, RowLinkProviderDummy } from './RowLinkProvider';
import { TableConfig } from '../model/ColumnConfig';
import { TableRow } from '../model/TableRow';

interface U { id: number; name: string; }

function cfgWith(rowLinkCfg: any, keys = ['name', 'age']): TableConfig<U> {
  return {
    columnsCfg: keys.map(k => ({ key: k, name: k, valueConverter: (v: U) => (v as any)[k] })),
    bodyRowCfg: { rowLinkCfg },
  };
}

function row(id: number, name = 'n'): TableRow<U> {
  return new TableRow<U>(id, { id, name });
}

describe('RowLinkProvider', () => {
  it('create → Dummy когда rowLinkCfg не задан', () => {
    const p = RowLinkProvider.create<U>({ columnsCfg: [] });
    expect(p.isEnabled).toBeFalse();
    expect(p instanceof RowLinkProviderDummy).toBeTrue();
    expect(p.hasLink(row(0))).toBeFalse();
    expect(p.isNav('name')).toBeFalse();
  });

  it('create → real когда rowLinkCfg задан; enable:false → Dummy', () => {
    const real = RowLinkProvider.create(cfgWith({ routerLink: () => ['/x'] }));
    expect(real.isEnabled).toBeTrue();
    const off = RowLinkProvider.create(cfgWith({ routerLink: () => ['/x'], enable: false }));
    expect(off.isEnabled).toBeFalse();
  });

  it('init: встроенные data-колонки навигационны; primary = первая в displayColumns', () => {
    const p = RowLinkProvider.create(cfgWith({ routerLink: () => ['/x'] }))
      .init(['name', 'age'], new Set<string>());
    expect(p.isNav('name')).toBeTrue();
    expect(p.isNav('age')).toBeTrue();
    expect(p.isPrimary('name')).toBeTrue();
    expect(p.isPrimary('age')).toBeFalse();
  });

  it('excludeColumns убирает колонку; primary сдвигается', () => {
    const p = RowLinkProvider.create(cfgWith({ routerLink: () => ['/x'], excludeColumns: ['name'] }))
      .init(['name', 'age'], new Set<string>());
    expect(p.isNav('name')).toBeFalse();
    expect(p.isNav('age')).toBeTrue();
    expect(p.isPrimary('age')).toBeTrue();
  });

  it('кастомная колонка (ngxAurCellDef) не навигационна без includeColumns', () => {
    const p = RowLinkProvider.create(cfgWith({ routerLink: () => ['/x'] }))
      .init(['name', 'age'], new Set(['age']));
    expect(p.isNav('age')).toBeFalse();
    expect(p.isNav('name')).toBeTrue();
  });

  it('includeColumns добавляет кастомную колонку', () => {
    const p = RowLinkProvider.create(cfgWith({ routerLink: () => ['/x'], includeColumns: ['age'] }))
      .init(['name', 'age'], new Set(['age']));
    expect(p.isNav('age')).toBeTrue();
  });

  it('hasLink: [] / null → false; непустой → true; target нормализуется', () => {
    const empty = RowLinkProvider.create(cfgWith({ routerLink: () => [] })).init(['name'], new Set());
    expect(empty.hasLink(row(0))).toBeFalse();
    const nul = RowLinkProvider.create(cfgWith({ routerLink: () => null })).init(['name'], new Set());
    expect(nul.hasLink(row(0))).toBeFalse();
    const ok = RowLinkProvider.create(cfgWith({ routerLink: (r: TableRow<U>) => ['/u', r.rowSrc.id] }))
      .init(['name'], new Set());
    expect(ok.hasLink(row(5))).toBeTrue();
    expect(ok.target(row(5))).toEqual(['/u', 5]);
  });

  it('state/queryParams/ariaLabel резолвятся от row.rowSrc; undefined когда не заданы', () => {
    const full = RowLinkProvider.create(cfgWith({
      routerLink: (r: TableRow<U>) => ['/u', r.rowSrc.id],
      state: (r: TableRow<U>) => ({ name: r.rowSrc.name }),
      queryParams: (r: TableRow<U>) => ({ q: r.rowSrc.id }),
      ariaLabel: (r: TableRow<U>) => `Открыть ${r.rowSrc.name}`,
    })).init(['name'], new Set());
    const r = row(7, 'Bob');
    expect(full.state(r)).toEqual({ name: 'Bob' });
    expect(full.queryParams(r)).toEqual({ q: 7 });
    expect(full.ariaLabel(r)).toBe('Открыть Bob');

    const bare = RowLinkProvider.create(cfgWith({ routerLink: () => ['/x'] })).init(['name'], new Set());
    expect(bare.state(row(0))).toBeUndefined();
    expect(bare.queryParams(row(0))).toBeUndefined();
    expect(bare.ariaLabel(row(0))).toBeUndefined();
  });
});
