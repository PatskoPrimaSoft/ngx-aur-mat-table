# Витринная индекс-страница демо (hero + каталог + общая шапка) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Превратить индекс `aur-demo` в продающую витрину (тёмный градиентный hero + каталог с чипами) и добавить глобальные шапку/футер с версией и ссылками npm/GitHub; весь видимый текст — EN.

**Architecture:** Два новых standalone-компонента шелла (`SiteHeaderComponent`, `SiteFooterComponent`) подключаются в `app.component.html` вокруг `router-outlet`. `DemoIndexComponent` перерабатывается (hero + каталог, выносится в отдельные `.html`/`.scss`). Версия библиотеки импортируется из `projects/ngx-aur-mat-table/package.json` на этапе сборки через `resolveJsonModule`. Манифест `DEMOS` остаётся единственным источником данных; переводится только контент.

**Tech Stack:** Angular 19 (NgModule-шелл + standalone-компоненты), SCSS с CSS-переменными, Karma/Jasmine. Без новых npm-зависимостей.

**Спека:** `docs/superpowers/specs/2026-07-16-demo-showcase-index-design.md` — палитра, макет и поведение зафиксированы там; в задачах ниже код уже финальный.

## Global Constraints

- Ветка: `feat/demo-showcase` (уже создана, спека закоммичена). Никаких push и публикаций.
- Библиотека `projects/ngx-aur-mat-table` **не меняется** ни одним файлом.
- Новые npm-зависимости запрещены.
- Весь видимый пользователю текст демо-приложения — английский; комментарии в коде — русские.
- Коммиты — conventional commits на русском (`feat(demo): …`), в конце тело трейлер:
  `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`.
- Тестовые команды (обе должны быть зелёными в конце каждой задачи, где они указаны):
  - демо: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
  - библиотека (регресс, запускается только в финальной задаче): `npx ng test ngx-aur-mat-table --watch=false --browsers=ChromeHeadless`
- URL-константы (точные значения):
  - npm: `https://www.npmjs.com/package/ngx-aur-mat-table`
  - GitHub: `https://github.com/NikolayNN/ngx-aur-mat-table`
  - Releases: `https://github.com/NikolayNN/ngx-aur-mat-table/releases`
- Install-команда витрины: `npm install ngx-aur-mat-table`.

---

### Task 1: `version.ts` — версия библиотеки и константы ссылок

**Files:**
- Modify: `projects/aur-demo/tsconfig.app.json`
- Modify: `projects/aur-demo/tsconfig.spec.json`
- Create: `projects/aur-demo/src/app/version.ts`
- Test: `projects/aur-demo/src/app/version.spec.ts`

**Interfaces:**
- Consumes: `projects/ngx-aur-mat-table/package.json` (поле `version`, сейчас `19.18.0`).
- Produces (используют задачи 2, 3, 5): именованные экспорты из `../version`:
  `LIB_VERSION: string`, `ANGULAR_MAJOR: string`, `NPM_URL: string`,
  `GITHUB_URL: string`, `RELEASES_URL: string`, `INSTALL_CMD: string`.

- [ ] **Step 1: Включить resolveJsonModule в обоих tsconfig демо**

В `projects/aur-demo/tsconfig.app.json` заменить блок `compilerOptions`:

```json
  "compilerOptions": {
    "outDir": "../../out-tsc/app",
    "resolveJsonModule": true,
    "types": []
  },
```

В `projects/aur-demo/tsconfig.spec.json` заменить блок `compilerOptions`:

```json
  "compilerOptions": {
    "outDir": "../../out-tsc/spec",
    "resolveJsonModule": true,
    "types": [
      "jasmine"
    ]
  },
```

- [ ] **Step 2: Написать падающий тест**

Создать `projects/aur-demo/src/app/version.spec.ts`:

```ts
import { ANGULAR_MAJOR, INSTALL_CMD, LIB_VERSION } from './version';

describe('version', () => {
  it('LIB_VERSION — semver из package.json библиотеки', () => {
    expect(LIB_VERSION).toMatch(/^\d+\.\d+\.\d+/);
  });

  it('ANGULAR_MAJOR — первая цифра версии, у 19.x это 19+', () => {
    expect(ANGULAR_MAJOR).toBe(LIB_VERSION.split('.')[0]);
    expect(Number(ANGULAR_MAJOR)).toBeGreaterThanOrEqual(19);
  });

  it('INSTALL_CMD — команда установки пакета', () => {
    expect(INSTALL_CMD).toBe('npm install ngx-aur-mat-table');
  });
});
```

- [ ] **Step 3: Убедиться, что тест падает**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: FAIL — компиляция не находит модуль `./version`.

- [ ] **Step 4: Реализация**

Создать `projects/aur-demo/src/app/version.ts`:

```ts
import pkg from '../../../ngx-aur-mat-table/package.json';

/** Версия библиотеки, из которой собрана витрина (build-time, без рантайм-запросов). */
export const LIB_VERSION: string = pkg.version;

/** Мажор Angular, под который собрана библиотека (первая цифра версии — конвенция репо). */
export const ANGULAR_MAJOR: string = LIB_VERSION.split('.')[0];

export const NPM_URL = 'https://www.npmjs.com/package/ngx-aur-mat-table';
export const GITHUB_URL = 'https://github.com/NikolayNN/ngx-aur-mat-table';
export const RELEASES_URL = 'https://github.com/NikolayNN/ngx-aur-mat-table/releases';

/** Команда установки, показываемая в hero. */
export const INSTALL_CMD = 'npm install ngx-aur-mat-table';
```

Примечание: относительный путь — из `src/app/` три уровня вверх до `projects/`,
затем `ngx-aur-mat-table/package.json`. Если сборщик откажется тянуть JSON вне
`src/` (маловероятно) — fallback по спеке: prebuild-скрипт, генерирующий
`version.ts`; но сначала пробуем простой импорт.

- [ ] **Step 5: Убедиться, что тест проходит**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: PASS, все существующие тесты тоже зелёные.

- [ ] **Step 6: Commit**

```bash
git add projects/aur-demo/tsconfig.app.json projects/aur-demo/tsconfig.spec.json projects/aur-demo/src/app/version.ts projects/aur-demo/src/app/version.spec.ts
git commit -m "feat(demo): версия библиотеки и ссылки пакета как build-time константы

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 2: Палитра в `styles.scss` + `SiteHeaderComponent`

**Files:**
- Modify: `projects/aur-demo/src/styles.scss`
- Create: `projects/aur-demo/src/app/site-header/site-header.component.ts`
- Test: `projects/aur-demo/src/app/site-header/site-header.component.spec.ts`

**Interfaces:**
- Consumes: `LIB_VERSION`, `NPM_URL`, `GITHUB_URL` из `../version` (Task 1).
- Produces: селектор `<app-site-header>` (standalone `SiteHeaderComponent`) — задача 4;
  глобальные CSS-переменные `--accent`, `--accent-soft`, `--accent-blue`,
  `--dark-1..4`, `--light-bg`, `--card-border`, `--text`, `--text-soft`, `--hdr-h`
  — задачи 3, 5, 7.

- [ ] **Step 1: Палитра и фон в `styles.scss`**

Заменить содержимое `projects/aur-demo/src/styles.scss` целиком:

```scss
/* Глобальные стили демо-приложения: палитра витрины + база. */

:root {
  --accent: #7c4dff;
  --accent-soft: #c5aeff;
  --accent-blue: #82b1ff;
  --dark-1: #14141f;
  --dark-2: #1a1a2e;
  --dark-3: #2d1b4e;
  --dark-4: #4527a0;
  --light-bg: #f7f7fc;
  --card-border: #e8e6f2;
  --text: #23232e;
  --text-soft: #61616e;
  --hdr-h: 44px; /* высота глобальной шапки; hero индекса заезжает под неё на эту величину */
}

html, body { height: 100%; }
body {
  margin: 0;
  font-family: Roboto, "Helvetica Neue", sans-serif;
  background: var(--light-bg);
  color: var(--text);
}

/* демо #8: кастомный класс тултипа иконки */
.demo-tooltip .mdc-tooltip__surface {
  background-color: #7b1fa2 !important;
  font-style: italic;
}
```

- [ ] **Step 2: Написать падающий тест шапки**

Создать `projects/aur-demo/src/app/site-header/site-header.component.spec.ts`:

```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { SiteHeaderComponent } from './site-header.component';
import { GITHUB_URL, LIB_VERSION, NPM_URL } from '../version';

describe('SiteHeaderComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SiteHeaderComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  function make(): HTMLElement {
    const fixture = TestBed.createComponent(SiteHeaderComponent);
    fixture.detectChanges();
    return fixture.nativeElement;
  }

  it('показывает версию библиотеки чипом со ссылкой на npm', () => {
    const el = make();
    const ver = el.querySelector<HTMLAnchorElement>('.hdr__ver')!;
    expect(ver.textContent).toContain('v' + LIB_VERSION);
    expect(ver.href).toBe(NPM_URL);
    expect(ver.target).toBe('_blank');
  });

  it('название ведёт на индекс, ссылки npm/GitHub — наружу', () => {
    const el = make();
    expect(el.querySelector('.hdr__logo')?.getAttribute('href')).toBe('/');
    const links = Array.from(el.querySelectorAll<HTMLAnchorElement>('.hdr__links a')).map(a => a.href);
    expect(links).toEqual([NPM_URL, GITHUB_URL]);
  });
});
```

- [ ] **Step 3: Убедиться, что тест падает**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: FAIL — модуль `./site-header.component` не найден.

- [ ] **Step 4: Реализация компонента**

Создать `projects/aur-demo/src/app/site-header/site-header.component.ts`:

```ts
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GITHUB_URL, LIB_VERSION, NPM_URL } from '../version';

/** Глобальная sticky-шапка: название (ссылка на индекс), version-чип (npm), ссылки npm/GitHub. */
@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink],
  template: `
    <a routerLink="/" class="hdr__logo"><span class="hdr__mark">▦</span>ngx-aur-mat-table</a>
    <a class="hdr__ver" [href]="npmUrl" target="_blank" rel="noopener">v{{ version }}</a>
    <nav class="hdr__links">
      <a [href]="npmUrl" target="_blank" rel="noopener">npm</a>
      <a [href]="githubUrl" target="_blank" rel="noopener">GitHub</a>
    </nav>
  `,
  styles: [`
    :host {
      position: sticky; top: 0; z-index: 100;
      display: flex; align-items: center; gap: 12px;
      height: var(--hdr-h); padding: 0 24px; box-sizing: border-box;
      background: rgba(20, 20, 31, .78);
      backdrop-filter: blur(10px);
      border-bottom: 1px solid rgba(255, 255, 255, .06);
      color: #eceaf6;
    }
    a { text-decoration: none; color: inherit; }
    .hdr__logo { display: flex; align-items: center; gap: 9px; font-weight: 500; font-size: 15.5px; }
    .hdr__mark {
      width: 22px; height: 22px; border-radius: 6px;
      background: linear-gradient(135deg, var(--accent), var(--accent-blue));
      display: grid; place-items: center; font-size: 12px; color: #fff;
    }
    .hdr__ver {
      font-size: 12px; font-weight: 600; padding: 2px 9px; border-radius: 999px;
      background: rgba(124, 77, 255, .22); color: var(--accent-soft);
      border: 1px solid rgba(124, 77, 255, .45);
    }
    .hdr__links { margin-left: auto; display: flex; gap: 18px; font-size: 13.5px; color: #b9b7c9; }
    .hdr__links a:hover { color: #fff; }
  `],
})
export class SiteHeaderComponent {
  readonly version = LIB_VERSION;
  readonly npmUrl = NPM_URL;
  readonly githubUrl = GITHUB_URL;
}
```

- [ ] **Step 5: Убедиться, что тесты проходят**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add projects/aur-demo/src/styles.scss projects/aur-demo/src/app/site-header/
git commit -m "feat(demo): палитра витрины и глобальная шапка site-header

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 3: `SiteFooterComponent`

**Files:**
- Create: `projects/aur-demo/src/app/site-footer/site-footer.component.ts`
- Test: `projects/aur-demo/src/app/site-footer/site-footer.component.spec.ts`

**Interfaces:**
- Consumes: `LIB_VERSION`, `NPM_URL`, `GITHUB_URL`, `RELEASES_URL` из `../version` (Task 1); переменную `--dark-1` (Task 2).
- Produces: селектор `<app-site-footer>` (standalone `SiteFooterComponent`) — задача 4.

- [ ] **Step 1: Написать падающий тест**

Создать `projects/aur-demo/src/app/site-footer/site-footer.component.spec.ts`:

```ts
import { TestBed } from '@angular/core/testing';
import { SiteFooterComponent } from './site-footer.component';
import { GITHUB_URL, LIB_VERSION, NPM_URL, RELEASES_URL } from '../version';

describe('SiteFooterComponent', () => {
  it('показывает версию и внешние ссылки GitHub/npm/Changelog', async () => {
    await TestBed.configureTestingModule({ imports: [SiteFooterComponent] }).compileComponents();
    const fixture = TestBed.createComponent(SiteFooterComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.textContent).toContain('ngx-aur-mat-table v' + LIB_VERSION);
    const hrefs = Array.from(el.querySelectorAll<HTMLAnchorElement>('a')).map(a => a.href);
    expect(hrefs).toEqual([GITHUB_URL, NPM_URL, RELEASES_URL]);
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: FAIL — модуль `./site-footer.component` не найден.

- [ ] **Step 3: Реализация**

Создать `projects/aur-demo/src/app/site-footer/site-footer.component.ts`:

```ts
import { Component } from '@angular/core';
import { GITHUB_URL, LIB_VERSION, NPM_URL, RELEASES_URL } from '../version';

/** Глобальный футер: версия библиотеки + внешние ссылки. */
@Component({
  selector: 'app-site-footer',
  standalone: true,
  template: `
    <span>ngx-aur-mat-table v{{ version }}</span>
    <a [href]="githubUrl" target="_blank" rel="noopener">GitHub</a>
    <a [href]="npmUrl" target="_blank" rel="noopener">npm</a>
    <a [href]="releasesUrl" target="_blank" rel="noopener">Changelog</a>
  `,
  styles: [`
    :host {
      display: flex; gap: 18px; align-items: center; justify-content: center;
      padding: 22px;
      background: var(--dark-1); color: #8e8ca6; font-size: 13px;
    }
    a { text-decoration: none; color: #b9b7c9; }
    a:hover { color: #fff; }
  `],
})
export class SiteFooterComponent {
  readonly version = LIB_VERSION;
  readonly npmUrl = NPM_URL;
  readonly githubUrl = GITHUB_URL;
  readonly releasesUrl = RELEASES_URL;
}
```

- [ ] **Step 4: Убедиться, что тесты проходят**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add projects/aur-demo/src/app/site-footer/
git commit -m "feat(demo): глобальный футер site-footer

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 4: Шапка и футер в шелле приложения

**Files:**
- Modify: `projects/aur-demo/src/app/app.component.html`
- Modify: `projects/aur-demo/src/app/app.module.ts`
- Test: `projects/aur-demo/src/app/app.component.spec.ts`

**Interfaces:**
- Consumes: `SiteHeaderComponent` (Task 2), `SiteFooterComponent` (Task 3).
- Produces: шелл `шапка → router-outlet → футер` на всех страницах.

- [ ] **Step 1: Обновить тест AppComponent (падающий)**

Заменить содержимое `projects/aur-demo/src/app/app.component.spec.ts`:

```ts
import { TestBed } from '@angular/core/testing';
import { RouterOutlet, provideRouter } from '@angular/router';
import { AppComponent } from './app.component';
import { SiteHeaderComponent } from './site-header/site-header.component';
import { SiteFooterComponent } from './site-footer/site-footer.component';

describe('AppComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RouterOutlet, SiteHeaderComponent, SiteFooterComponent],
      declarations: [AppComponent],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  it('создаётся', () => {
    const fixture = TestBed.createComponent(AppComponent);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('рендерит шапку, router-outlet и футер', () => {
    const fixture = TestBed.createComponent(AppComponent);
    fixture.detectChanges();
    const el: HTMLElement = fixture.nativeElement;
    expect(el.querySelector('app-site-header')).toBeTruthy();
    expect(el.querySelector('router-outlet')).toBeTruthy();
    expect(el.querySelector('app-site-footer')).toBeTruthy();
  });
});
```

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: FAIL — `app-site-header` не рендерится (шаблон ещё не обновлён).

- [ ] **Step 3: Обновить шаблон и модуль**

Заменить содержимое `projects/aur-demo/src/app/app.component.html`:

```html
<app-site-header></app-site-header>
<router-outlet></router-outlet>
<app-site-footer></app-site-footer>
```

В `projects/aur-demo/src/app/app.module.ts`:

1. Добавить импорты после строки `import { DemoLayoutComponent } from './demo-layout/demo-layout.component';`:

```ts
import { SiteHeaderComponent } from './site-header/site-header.component';
import { SiteFooterComponent } from './site-footer/site-footer.component';
```

2. В массиве `imports` NgModule после `DemoLayoutComponent,` добавить:

```ts
    SiteHeaderComponent,
    SiteFooterComponent,
```

- [ ] **Step 4: Убедиться, что тесты проходят**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add projects/aur-demo/src/app/app.component.html projects/aur-demo/src/app/app.module.ts projects/aur-demo/src/app/app.component.spec.ts
git commit -m "feat(demo): шапка и футер в шелле приложения

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 5: Витринный `DemoIndexComponent` — hero + каталог

**Files:**
- Modify: `projects/aur-demo/src/app/demo-index/demo-index.component.ts` (инлайн-шаблон → отдельные файлы)
- Create: `projects/aur-demo/src/app/demo-index/demo-index.component.html`
- Create: `projects/aur-demo/src/app/demo-index/demo-index.component.scss`
- Test: `projects/aur-demo/src/app/demo-index/demo-index.component.spec.ts` (полная замена)

**Interfaces:**
- Consumes: `ANGULAR_MAJOR`, `GITHUB_URL`, `INSTALL_CMD` из `../version` (Task 1); CSS-переменные палитры (Task 2); `DEMOS`, `DEMO_CATEGORIES`, `DemoCategory`, `DemoEntry` (существующие).
- Produces: публичное API компонента (используется тестами): свойства `demos`,
  `query: string`, `selected: DemoCategory | 'All'`, `copied: boolean`; методы
  `visible(cat): DemoEntry[]`, `count(cat): number`, `select(cat): void`,
  `copyInstall(): void`, `scrollToCatalog(): void`; геттеры `shownCategories`,
  `anyVisible`. CSS-классы для тестов: `.dcard`, `.chip`, `.hero__install`,
  `.hero__feat`, `.hero__copy`, `.cat__empty`.

- [ ] **Step 1: Написать новый спек (падающий)**

Заменить содержимое `projects/aur-demo/src/app/demo-index/demo-index.component.spec.ts`:

```ts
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
    const pagination = Array.from(fixture.nativeElement.querySelectorAll<HTMLElement>('.chip'))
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
});
```

- [ ] **Step 2: Убедиться, что спек падает**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: FAIL — нет `.dcard`, `.hero__install` и т.д. (старый шаблон).

- [ ] **Step 3: Реализация — TS**

Заменить содержимое `projects/aur-demo/src/app/demo-index/demo-index.component.ts`:

```ts
import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DEMOS } from '../demos/demos';
import { DEMO_CATEGORIES, DemoCategory, DemoEntry } from '../demos/demos.model';
import { ANGULAR_MAJOR, GITHUB_URL, INSTALL_CMD } from '../version';

/** Индекс примеров: hero-витрина + каталог (поиск, чипы категорий, секции карточек). */
@Component({
  selector: 'app-demo-index',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './demo-index.component.html',
  styleUrls: ['./demo-index.component.scss'],
})
export class DemoIndexComponent {
  readonly categories = DEMO_CATEGORIES;
  readonly major = ANGULAR_MAJOR;
  readonly githubUrl = GITHUB_URL;
  readonly installCmd = INSTALL_CMD;

  demos: DemoEntry[] = DEMOS;
  query = '';
  selected: DemoCategory | 'All' = 'All';
  copied = false;

  /** Секции, видимые под текущим чипом. */
  get shownCategories(): DemoCategory[] {
    return this.selected === 'All' ? this.categories : [this.selected];
  }

  /** Есть ли хоть одно совпадение под чипом и поиском. */
  get anyVisible(): boolean {
    return this.shownCategories.some(c => this.visible(c).length > 0);
  }

  count(cat: DemoCategory): number {
    return this.demos.filter(d => d.category === cat).length;
  }

  visible(cat: DemoCategory): DemoEntry[] {
    const q = this.query.trim().toLowerCase();
    return this.demos.filter(d =>
      d.category === cat &&
      (!q || d.title.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)));
  }

  select(cat: DemoCategory | 'All'): void {
    this.selected = cat;
  }

  copyInstall(): void {
    const done = () => {
      this.copied = true;
      setTimeout(() => this.copied = false, 1500);
    };
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(this.installCmd).then(done, () => this.copyFallback(done));
    } else {
      this.copyFallback(done);
    }
  }

  scrollToCatalog(): void {
    document.getElementById('demo-catalog')?.scrollIntoView({ behavior: 'smooth' });
  }

  // Fallback для окружений без Clipboard API (небезопасный контекст и т.п.).
  private copyFallback(done: () => void): void {
    const ta = document.createElement('textarea');
    ta.value = this.installCmd;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      done();
    } finally {
      ta.remove();
    }
  }
}
```

- [ ] **Step 4: Реализация — шаблон**

Создать `projects/aur-demo/src/app/demo-index/demo-index.component.html`:

```html
<section class="hero">
  <span class="hero__badge">Angular {{ major }} · Material {{ major }}</span>
  <h1>ngx-aur-mat-table</h1>
  <p class="hero__tag">Config-driven tables for Angular Material</p>
  <p class="hero__feat">
    <b>pagination</b> · <b>sorting</b> · <b>selection</b> · <b>actions</b> · <b>filtering</b>
    — {{ demos.length }} live demos
  </p>
  <div class="hero__install">
    <span><span class="p">$</span> <span class="c">{{ installCmd }}</span></span>
    <button class="hero__copy" type="button" (click)="copyInstall()">{{ copied ? '✓ copied' : '⧉ copy' }}</button>
  </div>
  <div class="hero__cta">
    <button class="btn btn--p" type="button" (click)="scrollToCatalog()">Browse {{ demos.length }} demos ↓</button>
    <a class="btn btn--o" [href]="githubUrl" target="_blank" rel="noopener">GitHub ★</a>
  </div>
</section>

<main class="cat" id="demo-catalog">
  <div class="cat__bar">
    <label class="cat__search">🔍<input type="search" placeholder="Search demos…" [(ngModel)]="query"></label>
    <button type="button" class="chip" [class.chip--on]="selected === 'All'" (click)="select('All')">
      All <i>{{ demos.length }}</i>
    </button>
    <button *ngFor="let cat of categories" type="button" class="chip"
            [class.chip--on]="selected === cat" (click)="select(cat)">
      {{ cat }} <i>{{ count(cat) }}</i>
    </button>
  </div>

  <ng-container *ngFor="let cat of shownCategories">
    <section *ngIf="visible(cat).length" class="sec">
      <div class="sec__h"><h2>{{ cat }}</h2><span>{{ visible(cat).length }} demos</span></div>
      <div class="grid">
        <a *ngFor="let d of visible(cat)" class="dcard" [routerLink]="['/demo', d.slug]">
          <b>{{ d.title }}</b>
          <p>{{ d.description }}</p>
        </a>
      </div>
    </section>
  </ng-container>

  <p *ngIf="!anyVisible" class="cat__empty">No demos match “{{ query }}”.</p>
</main>
```

- [ ] **Step 5: Реализация — стили**

Создать `projects/aur-demo/src/app/demo-index/demo-index.component.scss`:

```scss
:host { display: block; }

/* ── Hero ─────────────────────────────────── */
.hero {
  position: relative;
  overflow: hidden;
  margin: calc(-1 * var(--hdr-h)) 0 0; /* заезжает под sticky-шапку — единый тёмный блок */
  padding: 104px 24px 64px;
  text-align: center;
  color: #fff;
  background:
    radial-gradient(600px 320px at 18% 8%, rgba(124, 77, 255, .35), transparent 60%),
    radial-gradient(520px 300px at 85% 20%, rgba(130, 177, 255, .22), transparent 60%),
    linear-gradient(150deg, var(--dark-2) 0%, var(--dark-3) 55%, var(--dark-4) 130%);
}
.hero::before {
  content: "";
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, .04) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, .04) 1px, transparent 1px);
  background-size: 44px 44px;
  -webkit-mask-image: radial-gradient(58% 60% at 50% 38%, #000 25%, transparent 100%);
  mask-image: radial-gradient(58% 60% at 50% 38%, #000 25%, transparent 100%);
}
.hero > * { position: relative; }
.hero__badge {
  display: inline-block;
  margin: 0 0 22px;
  padding: 4px 13px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 600;
  letter-spacing: .03em;
  color: var(--accent-soft);
  background: rgba(124, 77, 255, .16);
  border: 1px solid rgba(124, 77, 255, .45);
}
.hero h1 {
  margin: 0;
  font-size: clamp(34px, 6vw, 54px);
  font-weight: 700;
  letter-spacing: -.5px;
  background: linear-gradient(92deg, #dcd2ff 5%, var(--accent-soft) 45%, var(--accent-blue) 95%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}
.hero__tag { margin: 12px 0 0; font-size: clamp(17px, 2.4vw, 21px); font-weight: 400; color: #cfcde0; }
.hero__feat { margin: 10px 0 0; font-size: 14px; letter-spacing: .02em; color: #8e8ca6; }
.hero__feat b { color: #aca9c4; font-weight: 500; }
.hero__install {
  display: inline-flex;
  align-items: center;
  gap: 14px;
  margin: 30px 0 0;
  padding: 11px 12px 11px 18px;
  border-radius: 10px;
  background: rgba(10, 10, 18, .55);
  border: 1px solid rgba(255, 255, 255, .12);
  font-family: "Cascadia Code", Consolas, monospace;
  font-size: 14.5px;
}
.hero__install .p { color: #6f6d85; user-select: none; }
.hero__install .c { color: #8ff0a4; }
.hero__copy {
  border: 0;
  border-radius: 7px;
  padding: 6px 10px;
  cursor: pointer;
  background: rgba(255, 255, 255, .09);
  color: #cfcde0;
  font-size: 12px;
  font-family: inherit;
}
.hero__copy:hover { background: rgba(255, 255, 255, .16); }
.hero__cta { display: flex; gap: 12px; justify-content: center; flex-wrap: wrap; margin: 26px 0 0; }
.btn {
  display: inline-block;
  padding: 11px 22px;
  border: 0;
  border-radius: 9px;
  font-size: 14.5px;
  font-weight: 600;
  font-family: inherit;
  cursor: pointer;
  text-decoration: none;
}
.btn--p { background: var(--accent); color: #fff; box-shadow: 0 6px 22px rgba(124, 77, 255, .4); }
.btn--p:hover { background: #6d3ef2; }
.btn--o { background: transparent; color: var(--accent-soft); border: 1px solid rgba(197, 174, 255, .4); }
.btn--o:hover { border-color: var(--accent-soft); color: #fff; }

/* ── Каталог ──────────────────────────────── */
.cat { max-width: 1060px; margin: 0 auto; padding: 34px 24px 60px; }
.cat__bar { display: flex; align-items: center; flex-wrap: wrap; gap: 10px; margin: 0 0 30px; }
.cat__search {
  flex: 0 1 300px;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 999px;
  background: #fff;
  border: 1px solid var(--card-border);
  color: #9a97ad;
  font-size: 14px;
}
.cat__search input {
  width: 100%;
  border: 0;
  outline: 0;
  background: transparent;
  font-size: 14px;
  color: var(--text);
}
.chip {
  padding: 6px 14px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 500;
  font-family: inherit;
  cursor: pointer;
  background: #fff;
  border: 1px solid var(--card-border);
  color: var(--text-soft);
}
.chip:hover { border-color: #c9c2e8; }
.chip--on { background: var(--accent); border-color: var(--accent); color: #fff; }
.chip i { font-style: normal; opacity: .6; font-size: 12px; margin-left: 3px; }

.sec { margin: 0 0 36px; }
.sec__h { display: flex; align-items: baseline; gap: 10px; margin: 0 0 14px; }
.sec__h h2 { margin: 0; font-size: 19px; font-weight: 700; letter-spacing: -.2px; color: var(--text); }
.sec__h span { font-size: 13px; color: #9a97ad; }
.sec__h::after { content: ""; flex: 1; height: 1px; background: var(--card-border); }

.grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); gap: 12px; }
.dcard {
  position: relative;
  display: block;
  padding: 15px 16px 14px;
  border-radius: 11px;
  background: #fff;
  border: 1px solid var(--card-border);
  text-decoration: none;
  transition: border-color .15s ease, transform .15s ease, box-shadow .15s ease;
}
.dcard:hover {
  border-color: rgba(124, 77, 255, .55);
  transform: translateY(-2px);
  box-shadow: 0 8px 22px rgba(69, 39, 160, .1);
}
.dcard b { display: block; margin: 0 0 4px; font-size: 14.5px; font-weight: 600; color: var(--text); }
.dcard p { margin: 0; font-size: 12.8px; line-height: 1.45; color: var(--text-soft); }
.dcard::after {
  content: "→";
  position: absolute;
  top: 13px;
  right: 14px;
  color: var(--accent);
  opacity: 0;
  transition: opacity .15s;
}
.dcard:hover::after { opacity: 1; }

.cat__empty { margin: 20px 0; font-size: 14.5px; color: var(--text-soft); }
```

- [ ] **Step 6: Убедиться, что тесты проходят**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: PASS (все спеки демо).

- [ ] **Step 7: Commit**

```bash
git add projects/aur-demo/src/app/demo-index/
git commit -m "feat(demo): витринный индекс — hero и каталог с чипами категорий

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 6: Перевод манифеста DEMOS и `<title>` на английский

**Files:**
- Modify: `projects/aur-demo/src/app/demos/demos.ts` (только поля `title`/`description`)
- Modify: `projects/aur-demo/src/index.html` (`<title>`)

**Interfaces:**
- Consumes/Produces: структура `DEMOS` не меняется (slug/category/component/sources нетронуты) — существующие `demos.spec.ts` и роуты продолжают работать.

- [ ] **Step 1: Заменить title/description всех 40 записей**

В `projects/aur-demo/src/app/demos/demos.ts` для каждой записи (по `slug`) установить ровно эти значения:

| slug | title | description |
|---|---|---|
| `simple-table` | `Minimal table` | `The smallest setup: columnsCfg + dataSource, nothing else.` |
| `table-with-icons` | `Icons in cells` | `Render an icon inside a cell via valueView.` |
| `table-with-wrapped-icon` | `Wrapped icons` | `A cell icon wrapped with extra custom markup.` |
| `complex-object` | `Complex object & search` | `Nested object fields via key paths, plus table-wide text search.` |
| `table-big` | `Big table` | `Many columns and rows — a dense-table stress test.` |
| `table-empty` | `Empty table` | `Behavior with an empty dataSource (no rows).` |
| `table-with-index` | `Index column` | `A built-in column with the row ordinal number.` |
| `table-with-top-column` | `Column group header` | `A grouping header cell spanning several columns.` |
| `table-with-custom-columns` | `Custom columns` | `Show and hide columns programmatically.` |
| `table-custom-header` | `Custom header` | `Fully custom markup for the table header row.` |
| `table-with-cell-template` | `Cell template` | `Custom cell body template via the ngxAurCellDef directive.` |
| `table-with-header-cell-template` | `Header cell template` | `Custom header cell template via ngxAurHeaderCellDef.` |
| `table-with-pagination` | `Client pagination (FULL)` | `Client-side pagination: the full dataset comes in, mat-paginator slices pages.` |
| `table-with-external-paginator` | `External paginator` | `A paginator placed and driven by the host, outside the table.` |
| `table-with-server-pagination` | `Server pagination (BATCH)` | `Server-side (batch) pagination via pageSource.` |
| `table-with-manual-server-pagination` | `Manual server pagination` | `mode:'server' + [paginatorState] + (pageChange), without pageSource.` |
| `table-with-server-pagination-and-select` | `Server pagination + select` | `Server pagination combined with row selection kept across pages.` |
| `table-with-server-filters` | `Server filters + reload` | `Server pagination with an external filter and reload() calls.` |
| `table-pagination-matrix` | `Pagination matrix` | `A matrix of modes: built-in/external paginator × client/server data.` |
| `table-with-sort` | `Sortable columns` | `Column sorting (matSort).` |
| `table-with-selection` | `Checkbox selection` | `Row selection with checkboxes.` |
| `table-with-pagination-and-checkboxes` | `Selection + pagination` | `Checkbox selection combined with pagination, state kept across pages.` |
| `table-with-actions` | `Row actions` | `An actions column (icon buttons) at the end of each row.` |
| `actions-before` | `Actions first` | `An actions column placed at the start of the row.` |
| `table-with-menu` | `Menu action` | `A menu action (mat-menu) inside the actions column.` |
| `table-with-multiple-actions` | `Multiple action columns` | `Several action columns: row start + anchored after a column + before selection (menu).` |
| `table-with-settings-button` | `Settings button` | `A table settings button in the header.` |
| `table-with-filter-actions` | `Filter actions` | `Custom filter components in the header (string contains, min/max).` |
| `table-with-filter-custom-buttons` | `Filter + custom buttons` | `A filter panel with extra action buttons.` |
| `tables-drag-drop` | `Drag & drop` | `Dragging rows between tables (drag & drop).` |
| `table-with-sticky-header` | `Sticky header` | `A header that sticks while scrolling.` |
| `table-editable` | `Editable cells` | `Inline editing of cell values.` |
| `table-highlight-clicked-row` | `Row highlight` | `Controlled highlight of the selected row (highlightCfg + two-way binding).` |
| `table-with-row-style` | `Row style` | `Custom row styles and classes via styleCfg.` |
| `table-with-total` | `Total row` | `A totals row below the table.` |
| `expanding-row` | `Expanding rows` | `An expandable detail row + row type markers + controlled/multiple modes.` |
| `table-with-sub-footer` | `Sub-footer` | `An extra footer below the main one.` |
| `table-hide-show-body` | `Hide/show body` | `Collapsing and expanding the table body.` |
| `table-timeline` | `Timeline` | `A route timeline column: markers, segment colors, custom marker template.` |
| `table-row-link` | `Row link` | `A row as a link: bodyRowCfg.rowLinkCfg + routerLink, native navigation.` |

Строки-комментарии секций (`// ── Basics ──…`) и всё остальное не трогать.

- [ ] **Step 2: Обновить `<title>`**

В `projects/aur-demo/src/index.html` заменить строку `<title>TestAurTable</title>` на:

```html
  <title>ngx-aur-mat-table — demos</title>
```

- [ ] **Step 3: Проверка**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: PASS — `demos.spec.ts` (40 записей, уникальные slug, непустые поля) зелёный.

Дополнительно: `grep -n "description: '[^']*[а-яА-Я]" projects/aur-demo/src/app/demos/demos.ts` — не должен ничего найти (кириллицы в title/description не осталось; комментарии не в счёт).

- [ ] **Step 4: Commit**

```bash
git add projects/aur-demo/src/app/demos/demos.ts projects/aur-demo/src/index.html
git commit -m "feat(demo): заголовки и описания демо на английском, title страницы

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 7: Полиш `DemoLayoutComponent` под витрину

**Files:**
- Modify: `projects/aur-demo/src/app/demo-layout/demo-layout.component.ts` (только `template`/`styles`; логика класса не меняется)
- Test: `projects/aur-demo/src/app/demo-layout/demo-layout.component.spec.ts`

**Interfaces:**
- Consumes: CSS-переменные палитры (Task 2).
- Produces: демо-страница в контейнере 1060px со ссылкой `← All demos`.

- [ ] **Step 1: Дополнить тест (падающий)**

В `projects/aur-demo/src/app/demo-layout/demo-layout.component.spec.ts` в существующем
`it('показывает title и description…')` после строки
`expect(el.querySelector('a')?.getAttribute('href')).toContain('/'); // «← К списку»`
добавить:

```ts
    expect(el.querySelector('.demo-back')?.textContent).toContain('All demos');
```

(комментарий в строке выше поправить на `// «← All demos»`).

- [ ] **Step 2: Убедиться, что тест падает**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: FAIL — текст ссылки ещё `← К списку`.

- [ ] **Step 3: Обновить template/styles**

В `projects/aur-demo/src/app/demo-layout/demo-layout.component.ts` заменить блоки
`template` и `styles` декоратора (класс и импорты не трогать):

```ts
  template: `
    <div class="demo-page">
      <a routerLink="/" class="demo-back">← All demos</a>
      <h1 class="demo-title">{{ demo?.title }}</h1>
      <p class="demo-desc" *ngIf="demo?.description">{{ demo?.description }}</p>
      <hr class="demo-rule">
      <router-outlet></router-outlet>
      <app-demo-code *ngIf="demo" [sources]="demo.sources"></app-demo-code>
    </div>
  `,
  styles: [`
    .demo-page { max-width: 1060px; margin: 0 auto; padding: 18px 24px 48px; }
    .demo-back { display: inline-block; margin: 6px 0 14px; text-decoration: none; color: var(--accent); font-weight: 500; }
    .demo-back:hover { text-decoration: underline; }
    .demo-title { margin: 0 0 6px; font-size: 26px; letter-spacing: -.3px; color: var(--text); }
    .demo-desc { margin: 0 0 14px; color: var(--text-soft); }
    .demo-rule { border: 0; border-top: 1px solid var(--card-border); margin: 0 0 18px; }
  `],
```

- [ ] **Step 4: Убедиться, что тесты проходят**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add projects/aur-demo/src/app/demo-layout/
git commit -m "feat(demo): контейнер и типографика демо-страниц под витрину

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>"
```

---

### Task 8: Финальная верификация

**Files:** нет изменений (только проверки; фиксы — если что-то красное).

- [ ] **Step 1: Оба тестовых сьюта**

Run: `npx ng test aur-demo --watch=false --browsers=ChromeHeadless`
Expected: PASS, 0 failures.

Run: `npx ng test ngx-aur-mat-table --watch=false --browsers=ChromeHeadless`
Expected: PASS (библиотека не менялась; регресс-прогон).

- [ ] **Step 2: Сборки**

Run: `npx ng build aur-demo`
Expected: успех (production).

Run: `npx ng build aur-demo --configuration development`
Expected: успех (конфигурация, которую собирает Pages-деплой).

Run: `npx ng build ngx-aur-mat-table`
Expected: успех, дифф библиотеки пуст (`git status` — нет изменений в `projects/ngx-aur-mat-table`).

- [ ] **Step 3: Ручной смоук (скилл verify / run)**

Запустить `npm start`, открыть `http://localhost:4200/`:
- индекс: шапка слита с hero, версия `v19.18.0` совпадает с package.json библиотеки, copy кладёт команду в буфер, «Browse … demos ↓» скроллит к каталогу, чипы/поиск фильтруют;
- любая демо-страница: шапка/футер на месте, `← All demos` возвращает на индекс, живой пример и view-source работают;
- весь видимый текст — английский.

- [ ] **Step 4: Итог**

Доложить пользователю: суммарный дифф, результаты сьютов/сборок, что дальше —
merge в master решает пользователь (push = деплой Pages; публикации в npm нет,
версия библиотеки не бампалась).
