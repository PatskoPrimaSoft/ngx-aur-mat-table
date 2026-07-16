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
