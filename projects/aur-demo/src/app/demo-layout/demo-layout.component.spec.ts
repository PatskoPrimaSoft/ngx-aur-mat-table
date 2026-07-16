import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { DemoLayoutComponent } from './demo-layout.component';
import { DemoEntry } from '../demos/demos.model';

@Component({ standalone: true, template: 'STUB' })
class StubDemoComponent {}

const DEMO: DemoEntry = {
  slug: 'x', title: 'Заголовок X', description: 'Описание X',
  category: 'Basics', component: StubDemoComponent, sources: { ts: 'x/x.component.ts' },
};

describe('DemoLayoutComponent', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      providers: [
        provideHttpClient(), provideHttpClientTesting(),
        provideRouter([
          { path: 'demo', component: DemoLayoutComponent, children: [
            { path: 'x', component: StubDemoComponent, data: { demo: DEMO } },
          ] },
        ]),
      ],
    }).compileComponents();
  });

  it('показывает title и description активного демо и рендерит вложенный компонент', async () => {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl('/demo/x');
    const el: HTMLElement = harness.routeNativeElement!;
    expect(el.querySelector('h1')?.textContent).toContain('Заголовок X');
    expect(el.textContent).toContain('Описание X');
    expect(el.textContent).toContain('STUB');
    expect(el.querySelector('a')?.getAttribute('href')).toContain('/'); // «← All demos»
    expect(el.querySelector('.demo-back')?.textContent).toContain('All demos');
  });
});
