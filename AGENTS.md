# Стандарты кода проекта

Сервис регистрации участников турнира Ural Sword. Чистый Angular CLI (без Nx), архитектура повторяет GetEvent (`event-hub`).

Команды: `bun start`, `bun run build`, `bun run lint`, `bun run test`, `bun run format:check`. Перед коммитом всё должно быть зелёным.

## Структура

- `src/` — приложение. Фичи: `registration`, `auth`, `nomination`, `tournament`, `my-tournaments`, `my-teams` плюс `layout` и `not-found`.
- `libs/core` (`@ural-sword/core`) — инфраструктура: `ApiGateway`, `CookieService`, `LocalStorageService`, утилиты стора, общие типы (`Paginated`, `ApiErrorResponse`), type-guard'ы.
- `libs/modules` (`@ural-sword/modules`) — доменные API-сервисы и типы: `tournament` (турнир, номинации), `registration`, `auth`, `user`, `team`, `common` (`getApiErrorMessage`).
- `libs/shared-ui` (`@ural-sword/shared-ui`) — переиспользуемые UI-утилиты (`FormControlWrapper`).
- `styles/` — глобальные стили, токены (`variables.scss`), миксины (`styles/mixins` подключены через `includePaths`).
- Границы слоёв проверяет eslint (`no-restricted-imports`): `core` ни от кого не зависит, `modules` — только от `core`, приложение — только от `modules` и `shared-ui`.

## Именование

- Домены и фичи — в **единственном числе**: `tournament`, `registration`.
- Папка компонента совпадает с именем файла: `registration-list/registration-list.component.ts` → `RegistrationListComponent`, селектор `app-registration-list`.
- Файлы: `*.component.ts`, `*.service.ts`, `*.guard.ts`, `*.routes.ts`, `*.const.ts`, `*.type.ts`, `*.spec.ts`.
- В каждой папке есть `index.ts`, импорты идут через barrel.
- Константы — `UPPER_SNAKE_CASE`, в том числе поля компонента для шаблона (`protected readonly HOME_ROUTE`).
- Типы объявляются через `type`, не `interface`.

## Библиотека `modules`

```
registration/
  consts/        registration.const.ts + index.ts
  types/         registration.type.ts + index.ts
  registration.service.ts
  index.ts
```

- API-сервис называется `<Domain>ApiService`, декоратор — `@Service()`, а не `@Injectable`.
- Сервис, который хранит данные, наследуется от `signalStore({ protectedState: false }, ...)`. Коллекции — `withEntities` + `entityConfig`, данные складываются через `patchState` и `setEntity` / `setEntities` из `@ngrx/signals/entities`.
- Запросы к бэкенду — только через `ApiGateway`, путь от `readonly #baseUrl = '<controller>'`: `` `${this.#baseUrl}/GetById/${id}` ``.
- Типы: `<Action><Entity>Request` / `Response` / `Query`. Методы возвращают `Observable<...Response>`.
- id типизируются через сущность: `getById(id: Registration['id'])`.

## Приложение

```
registration/
  consts/                 registration-routing.const.ts, registration.const.ts + index.ts
  registration-list/      registration-list.component.{ts,html,scss} + index.ts
  registration-apply/     registration-apply.component.{ts,html,scss,spec.ts} + index.ts
  registration-success/   registration-success.component.{ts,html,scss,spec.ts} + index.ts
  utils/                  registration.util.ts + index.ts
  registration.routes.ts  export const registrationRoutes: Routes
  index.ts
```

- Роутинг только standalone: `loadChildren` / `loadComponent` через `index.ts` фичи.
- Пути не хардкодятся: `<FEATURE>_ROUTING_BASE`, `<FEATURE>_ROUTING_LINKS`, абсолютный путь — `` `/${REGISTRATION_ROUTING_BASE}` ``.
- Навигация в шаблоне — `<a routerLink>`; `navigateByUrl` — только после действия (отправка заявки).
- UI-тексты на русском. Подписи для enum-ов — в `consts` фичи (`REGISTRATION_STATUS_LABELS`).

## Компоненты

- Standalone, `ChangeDetectionStrategy.OnPush`, приложение zoneless — состояние в сигналах.
- Порядок полей `@Component`: `selector`, `imports`, `templateUrl`, `styleUrl`, `changeDetection`.
- Порядок членов класса: зависимости (`readonly #x = inject(X)`) → приватное состояние → константы для шаблона → сигналы/формы для шаблона → `constructor` → `protected` методы → `#method()`.
- `private` запрещён (lint) — только `#field` / `#method`. Всё из `inject()` — `readonly`. Всё для шаблона — `protected`.
- Подписки закрываются через `takeUntilDestroyed(this.#destroyRef)` (одиночные запросы — плюс `take(1)`). Данные для отображения — через `toSignal(...)`.
- Загрузка, нужная только в браузере, — в `afterNextRender(...)`.
- У функций и методов указывается тип возврата. `console.log` запрещён.
- Комментарии в коде не пишем — код объясняет себя именами.

## Шаблоны и стили

- Только новый control flow: `@if`, `@for` (`track` по id), `@let`. Пустые элементы самозакрывающиеся (кроме `index.html`).
- Стили в `.scss`, BEM (`.block__element`, модификатор `_mod`), корневой класс = имя компонента.
- Цвета, радиусы, отступы — из CSS-переменных, типографика — `@use 'typography'`, кнопки/поля — `@use 'mixins'`.
- Адаптив только через `@use 'breakpoints' as bp;` (`bp.mobile`, `bp.tablet`, `bp.below-desktop`, `bp.desktop`), hover — в `@include bp.hover`.
- Шрифт в полях ввода не меньше 16px.
- Формат определяет prettier (`prettier.config.mjs`): сортировка импортов, атрибутов, CSS-свойств.

## Тесты

- Vitest через `@angular/build:unit-test`, `*.spec.ts` рядом с исходником, `describe` по имени класса.
- Компоненты с `routerLink` — `provideRouter([])`, с HTTP — `provideHttpClient()` + `provideHttpClientTesting()`.

## Коммиты

- Conventional Commits на английском со строчной: `feat: registration form`.
