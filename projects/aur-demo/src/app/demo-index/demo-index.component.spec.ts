import { TestBed, fakeAsync, flushMicrotasks, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoIndexComponent } from './demo-index.component';
import { DemoEntry } from '../demos/demos.model';

const FIXTURE: DemoEntry[] = [
  { slug: 'a', title: 'Alpha', description: 'first demo', category: 'Basics', component: class {}, sources: { ts: 'a.ts' } },
  { slug: 'b', title: 'Beta', description: 'second demo', category: 'Pagination', component: class {}, sources: { ts: 'b.ts' } },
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

  function cards(fixture: ReturnType<typeof make>): HTMLAnchorElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('a.dcard'));
  }

  it('рендерит все примеры карточками-ссылками', () => {
    const fixture = make();
    expect(cards(fixture).length).toBe(2);
  });

  it('hero: install-команда и счётчик демо', () => {
    const fixture = make();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('.hero__install')?.textContent).toContain('npm install ngx-aur-mat-table');
    expect(el.querySelector('.hero__feat')?.textContent).toContain('2 live demos');
  });

  it('чипы: «All» с общим счётчиком и счётчики категорий', () => {
    const fixture = make();
    const chips: HTMLElement[] = Array.from(fixture.nativeElement.querySelectorAll('.chip'));
    expect(chips[0].textContent).toContain('All');
    expect(chips[0].textContent).toContain('2');
    const basics = chips.find(c => c.textContent!.includes('Basics'))!;
    expect(basics.textContent).toContain('1');
  });

  it('чип категории оставляет только её секцию', () => {
    const fixture = make();
    const pagination = Array.from<HTMLElement>(fixture.nativeElement.querySelectorAll('.chip'))
      .find(c => c.textContent!.includes('Pagination'))!;
    pagination.click();
    fixture.detectChanges();
    const c = cards(fixture);
    expect(c.length).toBe(1);
    expect(c[0].textContent).toContain('Beta');
  });

  it('поиск сужает карточки во всех секциях', () => {
    const fixture = make();
    fixture.componentInstance.query = 'alph';
    fixture.detectChanges();
    const c = cards(fixture);
    expect(c.length).toBe(1);
    expect(c[0].textContent).toContain('Alpha');
  });

  it('чип и поиск комбинируются (AND); при нуле совпадений — пустое состояние', () => {
    const fixture = make();
    fixture.componentInstance.select('Basics');
    fixture.componentInstance.query = 'second';
    fixture.detectChanges();
    expect(cards(fixture).length).toBe(0);
    expect(fixture.nativeElement.querySelector('.cat__empty')?.textContent).toContain('No demos match');
  });

  it('copy: пишет команду в буфер и временно показывает «✓ copied»', fakeAsync(() => {
    const fixture = make();
    spyOn(navigator.clipboard, 'writeText').and.returnValue(Promise.resolve());
    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.hero__copy');
    btn.click();
    flushMicrotasks();
    fixture.detectChanges();
    expect(navigator.clipboard.writeText).toHaveBeenCalledWith('npm install ngx-aur-mat-table');
    expect(btn.textContent).toContain('✓ copied');
    tick(1500);
    fixture.detectChanges();
    expect(btn.textContent).toContain('copy');
  }));

  it('copy: если Clipboard API отклоняет запись — откатывается на execCommand-фоллбэк', fakeAsync(() => {
    const fixture = make();
    spyOn(navigator.clipboard, 'writeText').and.returnValue(Promise.reject(new Error('denied')));
    spyOn(document, 'execCommand').and.returnValue(true);
    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.hero__copy');

    btn.click();
    flushMicrotasks();
    fixture.detectChanges();

    expect(document.execCommand).toHaveBeenCalledWith('copy');
    expect(fixture.componentInstance.copied).toBe(true);
    expect(btn.textContent).toContain('✓ copied');
    expect(document.body.querySelectorAll('textarea').length).toBe(0);

    tick(1500);
    fixture.detectChanges();
    expect(fixture.componentInstance.copied).toBe(false);
  }));

  it('copy: если Clipboard API вовсе отсутствует — сразу использует execCommand-фоллбэк', fakeAsync(() => {
    const fixture = make();
    spyOnProperty(navigator, 'clipboard', 'get').and.returnValue(undefined as unknown as Clipboard);
    spyOn(document, 'execCommand').and.returnValue(true);
    const btn: HTMLButtonElement = fixture.nativeElement.querySelector('.hero__copy');

    btn.click();
    flushMicrotasks();
    fixture.detectChanges();

    expect(document.execCommand).toHaveBeenCalledWith('copy');
    expect(fixture.componentInstance.copied).toBe(true);
    expect(btn.textContent).toContain('✓ copied');
    expect(document.body.querySelectorAll('textarea').length).toBe(0);

    tick(1500);
    fixture.detectChanges();
    expect(fixture.componentInstance.copied).toBe(false);
  }));
});
