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
