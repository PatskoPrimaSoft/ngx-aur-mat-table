# Переход на ngx-aur-mat-table 21.0.0

Для приложения нужны Angular `^21.2.27`, Material и CDK `^21.2.14` и RxJS `^7.8.0`.
Контрольная сборка библиотеки использует Angular CLI 21.2.33 и ng-packagr 21.2.7.
Для workspace используйте Node.js 22.12+ из ветки 22 и TypeScript 5.9.3.
При переходе через несколько версий запускайте миграции Angular и Material
последовательно для каждого major. Обновляйте зависимости таблицы и Angular
согласованно, чтобы npm мог разрешить peerDependencies.

При обновлении с Angular 19 сначала выполните [миграцию на Angular 20](MIGRATION-20.0.0.md).
Промежуточная сборка таблицы 20.0.0 может отсутствовать в npm.
Для проверки этого этапа соберите архив из соответствующего коммита
командами `npm ci`, `npx ng build ngx-aur-mat-table --configuration production`
и `npm pack ./dist/ngx-aur-mat-table`.

Таблица поддерживает оба режима обнаружения изменений в Angular 21.
В zoneless-приложении подключать Zone.js для таблицы не нужно.
Демо и основной запуск тестов сохраняют Zone.js через `provideZoneChangeDetection()`.
Если ваше приложение использует Zone.js, проверьте наличие этого провайдера
после миграции Angular 21. Сама таблица не добавляет его в приложение.

Подключение `NgxAurMatTableModule`, конфигурации `TableConfig`,
`pageSource` и шаблоны `ngxAurCellDef` остаются прежними.
Если приложение переопределяет внутренние стили Material, проверьте
высоту строк, выравнивание заголовков и видимость фокуса клавиатуры.

## Проверка обоих режимов

Один и тот же набор тестов Karma запускается с Zone.js и без него.

```sh
npx ng test ngx-aur-mat-table --watch=false --browsers=ChromeHeadless
npx ng test ngx-aur-mat-table --configuration=zoneless --watch=false --browsers=ChromeHeadless
```
