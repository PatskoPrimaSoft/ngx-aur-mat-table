import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { DemoIndexComponent } from './demo-index.component';
import { DemoEntry } from '../demos/demos.model';

const FIXTURE: DemoEntry[] = [
  { slug: 'a', title: 'Альфа', description: 'первый', category: 'Basics', component: class {}, sources: { ts: 'a.ts' } },
  { slug: 'b', title: 'Бета', description: 'второй', category: 'Pagination', component: class {}, sources: { ts: 'b.ts' } },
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

  it('рендерит все примеры по ссылкам', () => {
    const fixture = make();
    const links = fixture.nativeElement.querySelectorAll('a[href]');
    expect(links.length).toBe(2);
  });

  it('фильтр по названию сужает список', () => {
    const fixture = make();
    fixture.componentInstance.query = 'бет';
    fixture.detectChanges();
    const links: HTMLAnchorElement[] = Array.from(fixture.nativeElement.querySelectorAll('a[href]'));
    expect(links.length).toBe(1);
    expect(links[0].textContent).toContain('Бета');
  });

  it('visible() возвращает только записи своей категории под фильтром', () => {
    const fixture = make();
    expect(fixture.componentInstance.visible('Basics').map(d => d.slug)).toEqual(['a']);
    expect(fixture.componentInstance.visible('Pagination').map(d => d.slug)).toEqual(['b']);
  });
});
