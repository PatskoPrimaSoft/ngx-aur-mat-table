# Демо: блок кода всегда открыт (панель до 90vh) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Блок исходников на страницах демо всегда развёрнут (без кнопки «Show code»), грузится сразу, панель кода растёт до 90vh с внутренним скроллом.

**Architecture:** Правка одного standalone-компонента `DemoCodeViewerComponent` демо-приложения `aur-demo`: удалить состояние `expanded`/`toggle()`, вызывать `load()` прямо из сеттера `sources`, поднять `max-height` у `pre` с 480px до 90vh. `DemoLayoutComponent`, манифест `demos.ts`, роуты и подача ассетов `demo-src/` не меняются.

**Tech Stack:** Angular 18 (NgModule-приложение + standalone-компонент), Karma/Jasmine (`HttpTestingController`), highlight.js (прямой импорт, уже подключён).

**Спека:** `docs/superpowers/specs/2026-07-17-demo-code-always-open-design.md`

## Global Constraints

- Меняется ТОЛЬКО демо-приложение `aur-demo`; библиотека `ngx-aur-mat-table` не трогается, в npm ничего не публикуется.
- Коммиты — conventional commits на русском: `feat(demo): …`.
- Комментарии/JSDoc в коде — на русском (стиль текущего файла).
- Тесты демо: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless` — сьют должен быть зелёным перед мержем (сейчас 13/13).
- `package.json` НЕ править (ни версий, ни зависимостей); JSON-файлы вообще не трогаем (BOM-ловушка PowerShell).
- Push в master — только по явной просьбе пользователя.

---

### Task 1: Всегда развёрнутый viewer кода с панелью до 90vh

**Files:**
- Modify: `projects/aur-demo/src/app/demo-code/demo-code-viewer.component.ts`
- Test: `projects/aur-demo/src/app/demo-code/demo-code-viewer.component.spec.ts`

**Interfaces:**
- Consumes: `DemoSources` из `../demos/demos.model` (без изменений); использование в `demo-layout.component.ts:20` — `<app-demo-code [sources]="demo.sources">` (без изменений).
- Produces: публичный API компонента после правки: `@Input() sources: DemoSources`, `active: Tab`, `tabs: Tab[]`, `code: string`, `loading: boolean`, `error: string`, методы `select(tab)`, `copy()`. Поля `expanded` и метода `toggle()` больше НЕТ.

- [ ] **Step 1: Переписать спеку под always-open поведение (failing tests)**

Полностью заменить содержимое `projects/aur-demo/src/app/demo-code/demo-code-viewer.component.spec.ts` на:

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
```

- [ ] **Step 2: Прогнать тесты — убедиться, что новые падают**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: FAIL. Тесты 1 и 2 падают на `http.expectOne(...)` («Expected one matching request … found none») — текущий компонент не грузит код без `toggle()`; тест 2 дополнительно нашёл бы `.demo-code__toggle`. Тест 3 падает на первом `expectOne` по той же причине.

- [ ] **Step 3: Минимальная реализация — убрать toggle, eager-загрузка, 90vh**

Полностью заменить содержимое `projects/aur-demo/src/app/demo-code/demo-code-viewer.component.ts` на:

```ts
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Component, Input } from '@angular/core';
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

/** Всегда развёрнутый блок исходников примера: табы TS/HTML/SCSS, подсветка, копирование. */
@Component({
  selector: 'app-demo-code',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="demo-code">
      <div class="demo-code__bar">
        <button type="button"
                *ngFor="let t of tabs"
                class="demo-code__tab"
                [class.demo-code__tab--active]="t === active"
                (click)="select(t)">{{ t | uppercase }}</button>
        <span class="demo-code__spacer"></span>
        <button type="button" class="demo-code__copy" (click)="copy()">Copy</button>
      </div>

      <p *ngIf="loading" class="demo-code__msg">Loading…</p>
      <p *ngIf="error" class="demo-code__msg demo-code__msg--err">{{ error }}</p>
      <pre *ngIf="!loading && !error"><code class="hljs" [innerHTML]="highlighted"></code></pre>
    </div>
  `,
  styles: [`
    .demo-code { margin-top: 16px; }
    .demo-code__bar { display: flex; align-items: center; gap: 4px; margin: 8px 0 0; }
    .demo-code__tab { cursor: pointer; background: #f3f3f3; border: 1px solid #ccc; border-bottom: none; padding: 4px 12px; }
    .demo-code__tab--active { background: #fff; font-weight: 600; }
    .demo-code__spacer { flex: 1; }
    .demo-code__copy { cursor: pointer; background: none; border: 1px solid #ccc; border-radius: 4px; padding: 4px 10px; }
    .demo-code pre { margin: 0; max-height: 90vh; overflow: auto; border: 1px solid #ccc; }
    .demo-code__msg { padding: 8px; }
    .demo-code__msg--err { color: #b00; }
  `],
})
export class DemoCodeViewerComponent {
  private _sources: DemoSources | undefined;

  /**
   * Пути к исходникам примера. Сеттер (а не ngOnChanges) — чтобы табы/активная вкладка
   * пересчитывались и загрузка стартовала при обычном присваивании поля (в т.ч. в тестах
   * без host-обёртки), не только при биндинге через шаблон.
   */
  @Input()
  set sources(value: DemoSources) {
    this._sources = value;
    this.tabs = (['ts', 'html', 'scss'] as Tab[]).filter(t => !!value?.[t]);
    this.active = this.tabs[0] ?? 'ts';
    this.cache.clear();
    this.code = '';
    this.load();
  }
  get sources(): DemoSources {
    return this._sources as DemoSources;
  }

  active: Tab = 'ts';
  tabs: Tab[] = [];
  code = '';
  loading = false;
  error = '';

  private cache = new Map<string, string>();
  private readonly langMap: Record<Tab, string> = { ts: 'typescript', html: 'xml', scss: 'scss' };

  constructor(private readonly http: HttpClient) {}

  get lang(): string { return this.langMap[this.active]; }

  /** HTML с подсветкой highlight.js. Безопасен для [innerHTML]: hljs экранирует ввод, Angular-санитайзер сохраняет span.class токенов. */
  get highlighted(): string {
    return this.code ? hljs.highlight(this.code, { language: this.lang }).value : '';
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
      error: () => { this.error = 'Failed to load source'; this.loading = false; },
    });
  }
}
```

Отличия от текущей версии (для ревьюера): удалены `expanded`, `toggle()`, кнопка `.demo-code__toggle`, обёртка `<div class="demo-code__body" *ngIf="expanded">` и её стиль; в сеттере `sources` вместо `if (this.expanded) this.load()` — безусловный `this.load()`; `max-height: 480px` → `90vh`; JSDoc компонента и сеттера обновлены.

- [ ] **Step 4: Прогнать тесты демо — все зелёные**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: PASS, 13/13 (3 теста `DemoCodeViewerComponent` + остальные сьюты демо).

- [ ] **Step 5: Smoke в браузере**

Run: `npm start`, открыть `http://localhost:4200/#/demo/table-with-server-filters` (длинный исходник).
Expected: код виден сразу без кликов, кнопки «Show code» нет; панель кода занимает не больше ~90% высоты окна, длинный файл скроллится внутри неё; табы TS/HTML/SCSS переключаются; Copy кладёт код в буфер; на демо без scss (например `#/demo/table-pagination-matrix`) таба SCSS нет. Остановить сервер после проверки.

- [ ] **Step 6: Commit**

```bash
git add projects/aur-demo/src/app/demo-code/demo-code-viewer.component.ts projects/aur-demo/src/app/demo-code/demo-code-viewer.component.spec.ts
git commit -m "feat(demo): блок кода всегда открыт, панель до 90vh

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```
