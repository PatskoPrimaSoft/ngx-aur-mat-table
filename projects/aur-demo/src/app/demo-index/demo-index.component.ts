import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { DEMOS } from '../demos/demos';
import { DEMO_CATEGORIES, DemoCategory, DemoEntry } from '../demos/demos.model';

/** Индекс примеров: быстрый фильтр + группировка по категориям. */
@Component({
  selector: 'app-demo-index',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <h1 class="idx-title">ngx-aur-mat-table — примеры</h1>
    <input class="idx-filter" type="search" placeholder="Фильтр…" [(ngModel)]="query">

    <ng-container *ngFor="let cat of categories">
      <section *ngIf="visible(cat).length" class="idx-group">
        <h2 class="idx-group__title">{{ cat }}</h2>
        <ul class="idx-list">
          <li *ngFor="let d of visible(cat)">
            <a [routerLink]="['/demo', d.slug]" class="idx-item">
              <span class="idx-item__title">{{ d.title }}</span>
              <span class="idx-item__desc">{{ d.description }}</span>
            </a>
          </li>
        </ul>
      </section>
    </ng-container>
  `,
  styles: [`
    .idx-title { margin: 16px 0 8px; }
    .idx-filter { display: block; width: 100%; max-width: 420px; padding: 6px 10px; margin: 0 0 16px; }
    .idx-group { margin: 0 0 20px; }
    .idx-group__title { margin: 0 0 8px; font-size: 1.1rem; }
    .idx-list { list-style: none; margin: 0; padding: 0; }
    .idx-item { display: flex; flex-direction: column; padding: 8px 10px; border: 1px solid #eee; border-radius: 6px; margin: 0 0 6px; text-decoration: none; color: inherit; }
    .idx-item:hover { background: #f7f7f7; }
    .idx-item__title { font-weight: 600; }
    .idx-item__desc { color: #666; font-size: .9rem; }
  `],
})
export class DemoIndexComponent {
  readonly categories = DEMO_CATEGORIES;
  demos: DemoEntry[] = DEMOS;
  query = '';

  visible(cat: DemoCategory): DemoEntry[] {
    const q = this.query.trim().toLowerCase();
    return this.demos.filter(d =>
      d.category === cat &&
      (!q || d.title.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)));
  }
}
