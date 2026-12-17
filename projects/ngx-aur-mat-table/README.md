# ngx-aur-mat-table

Таблица для Angular Material с настройкой колонок, пользовательскими шаблонами
ячеек, выбором строк и серверной пагинацией.

Для версии 21 нужны Angular `^21.2.27`, Material и CDK `^21.2.14` и RxJS `^7.8.0`.
Поддерживаются приложения с Zone.js и без него.

```sh
npm install ngx-aur-mat-table@21
```

Подключите тему Angular Material. Импортируйте `NgxAurMatTableModule` в компонент
или модуль приложения.

```ts
import { Component } from '@angular/core';
import { NgxAurMatTableModule, TableConfig } from 'ngx-aur-mat-table';

@Component({
  selector: 'app-customers',
  imports: [NgxAurMatTableModule],
  template: `
    <aur-mat-table [tableConfig]="config" [tableData]="customers">
      <ng-template ngxAurCellDef="name" let-value>
        <strong>{{ value }}</strong>
      </ng-template>
    </aur-mat-table>
  `,
})
export class CustomersComponent {
  customers = [{ name: 'Анна' }, { name: 'Иван' }];
  config: TableConfig<{ name: string }> = {
    columnsCfg: [{ key: 'name', name: 'Имя', valueConverter: row => row.name }],
  };
}
```

[Примеры](https://nikolaynn.github.io/ngx-aur-mat-table/) ·
[Документация](https://github.com/NikolayNN/ngx-aur-mat-table#readme) ·
[Переход на Angular 21](https://github.com/NikolayNN/ngx-aur-mat-table/blob/master/docs/MIGRATION-21.0.0.md)
