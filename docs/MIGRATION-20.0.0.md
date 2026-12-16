# Переход на ngx-aur-mat-table 20.0.0

Обновите Angular и CLI до 20.3.x, Material и CDK до 20.2.x, RxJS до 7.8.x.
Для workspace используйте Node.js 22.12+ из ветки 22 и TypeScript 5.8.3.
При переходе через несколько версий запускайте миграции Angular и Material
последовательно для каждого major. Обновляйте зависимости таблицы и Angular
согласованно, чтобы npm мог разрешить peerDependencies.

Подключение `NgxAurMatTableModule`, конфигурации `TableConfig`,
`pageSource` и шаблоны `ngxAurCellDef` остаются прежними.
Если приложение переопределяет внутренние стили Material, проверьте
высоту строк, выравнивание заголовков и видимость фокуса клавиатуры.
