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
    // Установка sources сразу запускает загрузку активного файла — закрываем запрос.
    http.expectOne('demo-src/a/a.component.ts').flush('export class A {}');
    fixture.detectChanges();

    expect(fixture.componentInstance.tabs).toEqual(['ts', 'html']);
    expect(fixture.componentInstance.active).toBe('ts');
  });

  it('грузит активный файл сразу при установке sources и показывает код без кликов', () => {
    const fixture = TestBed.createComponent(DemoCodeViewerComponent);
    fixture.componentInstance.sources = { ts: 'a/a.component.ts', scss: 'a/a.component.scss' };

    const req = http.expectOne('demo-src/a/a.component.ts');
    expect(req.request.responseType).toBe('text');
    req.flush('export class A {}');
    fixture.detectChanges();

    expect(fixture.componentInstance.code).toBe('export class A {}');
    // Панель кода видна в DOM без каких-либо кликов, toggle-кнопки больше нет.
    expect(fixture.nativeElement.querySelector('pre')).toBeTruthy();
    expect(fixture.nativeElement.querySelector('.demo-code__toggle')).toBeNull();
  });

  it('select(tab) переключает и грузит соответствующий файл', () => {
    const fixture = TestBed.createComponent(DemoCodeViewerComponent);
    fixture.componentInstance.sources = { ts: 'a/a.component.ts', scss: 'a/a.component.scss' };
    http.expectOne('demo-src/a/a.component.ts').flush('TS');

    fixture.componentInstance.select('scss');
    http.expectOne('demo-src/a/a.component.scss').flush('.x{}');
    fixture.detectChanges();

    expect(fixture.componentInstance.active).toBe('scss');
    expect(fixture.componentInstance.code).toBe('.x{}');
  });

  afterEach(() => http.verify());
});
