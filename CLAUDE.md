# ngx-aur-mat-table

Angular-workspace: библиотека **ngx-aur-mat-table** (`projects/ngx-aur-mat-table`) — обёртка над Angular Material table — и демо-приложение **aur-demo** (`projects/aur-demo`). В npm публикуется только библиотека.

## Команды

- Тесты библиотеки (single-run, та же команда в CI): `npx ng test ngx-aur-mat-table --watch=false --browsers=ChromeHeadless`
- Тесты в watch-режиме: `npx ng test ngx-aur-mat-table`
- Сборка библиотеки: `npx ng build ngx-aur-mat-table` (production по умолчанию)
- Сборка/запуск демо: `npx ng build aur-demo` / `npm start`

## Версионирование

- Первая цифра версии = мажор Angular, под который собрана библиотека (19.x.y → Angular 19).
- Breaking changes выходят как **minor** (19.15.0, 19.16.0, …), а не как semver-major. Мажор меняется только при переходе на новый Angular.
- Версия живёт только в `projects/ngx-aur-mat-table/package.json`; корневой `package.json` не бампается.

## Релиз и публикация

Публикация ТОЛЬКО через GitHub Actions (`.github/workflows/publish-npm.yml`); локально `npm publish` не запускать.

1. Бамп версии в `projects/ngx-aur-mat-table/package.json`.
2. `changelog/<version>.md` (EN); при breaking change — `docs/MIGRATION-<version>.md` (RU) и правка README.
3. Merge в master → push. Воркфлоу проверит, что версия отличается от опубликованной в npm, прогонит тесты, соберёт, опубликует с provenance и создаст git-тег `v<version>` + GitHub Release из changelog.

Push в master и любые публикации — только по явной просьбе пользователя.

## Конвенции

- Тесты лежат рядом с кодом: `projects/ngx-aur-mat-table/src/lib/*.spec.ts`; сьют должен быть зелёным перед мержем.
- JSDoc публичного API библиотеки — на русском.
- Спеки и планы superpowers-процесса коммитятся в `docs/superpowers/specs` и `docs/superpowers/plans`.
- При rename/удалении публичного API в область поиска потребителей обязательно включать `projects/aur-demo` (не только библиотеку) и грепать `README.md` на удалённые поля — примеры в README дрейфуют.
- Коммиты — conventional commits (`fix(table): …`, `docs(demo): …`), текст на русском.
- Апдейты по значимым работам публикуются в Aurora EPIC-45 (скилл aurora-epic) по просьбе пользователя.
