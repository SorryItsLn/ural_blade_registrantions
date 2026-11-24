# Ural Sword — регистрация

Сервис регистрации бойцов на турнир по историческому средневековому бою Ural Sword.

## Стек

- Angular 22 (standalone, zoneless, OnPush), Angular CLI
- NgRx Signals (`signalStore`, `withEntities`)
- Vitest, ESLint (angular-eslint), Prettier
- Bun

## Команды

```bash
bun install
API_URL=http://localhost:5000 bun start   # dev-сервер, /api проксируется на API_URL
bun run build
bun run lint
bun run test
bun run format:check
```

Архитектура и стандарты — в [AGENTS.md](AGENTS.md).
