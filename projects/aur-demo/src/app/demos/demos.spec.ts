import { DEMOS } from './demos';
import { DEMO_CATEGORIES } from './demos.model';

describe('DEMOS манифест', () => {
  it('содержит 40 записей', () => {
    expect(DEMOS.length).toBe(40);
  });

  it('slug-и уникальны', () => {
    const slugs = DEMOS.map(d => d.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('у каждой записи заполнены title, description, component и sources.ts', () => {
    for (const d of DEMOS) {
      expect(d.title).toBeTruthy();
      expect(d.description).toBeTruthy();
      expect(d.component).toBeTruthy();
      expect(d.sources.ts).toBeTruthy();
    }
  });

  it('category каждой записи входит в DEMO_CATEGORIES', () => {
    for (const d of DEMOS) {
      expect(DEMO_CATEGORIES).toContain(d.category);
    }
  });
});
