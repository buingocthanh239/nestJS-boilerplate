# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
# Install dependencies
yarn install

# Development (watch mode)
yarn start:dev

# Build
yarn build

# Lint (auto-fix)
yarn lint

# Format
yarn format

# Unit tests
yarn test

# Run a single test file
yarn test -- --testPathPattern=cat.service

# E2E tests
yarn test:e2e

# Coverage
yarn test:cov
```

### Database Migrations

```bash
# Generate a new migration (detects entity changes)
yarn migration:generate src/database/migrations/MigrationName

# Create an empty migration file
yarn migration:create src/database/migrations/MigrationName

# Run pending migrations
yarn migration:run

# Revert last migration
yarn migration:revert
```

### Releases

```bash
yarn release           # auto bump based on commits
yarn release:patch     # force patch bump
yarn release:minor     # force minor bump
yarn release:major     # force major bump
yarn release:dry-run   # preview without committing
```

## Environment Variables

Copy `.env.example` to `.env` (or `.env.development`). Key variables:

| Variable | Description |
|---|---|
| `NODE_ENV` | `development`, `production`, `test` |
| `APP_PORT` | Server port (default `3000`) |
| `ALLOWED_ORIGINS` | Comma-separated CORS origins |
| `LOG_LEVEL` | Pino log level (`trace`/`debug`/`info`/`warn`/`error`/`fatal`) |
| `DATABASE_HOST/PORT/USERNAME/PASSWORD/NAME` | PostgreSQL connection |
| `DATABASE_SYNCHRONIZE` | Auto-sync TypeORM entities — keep `false` in production |
| `AUTH_SLTEAM_PROJECT_ID` | iKame SLTeam SDK project ID |
| `AUTH_SLTEAM_ISSUER_ID` | iKame SLTeam SDK issuer ID |
| `AUTH_SLTEAM_ANDROID_BUNDLE_ID` | Android app bundle ID for auth |
| `AUTH_SLTEAM_IOS_BUNDLE_ID` | iOS app bundle ID for auth |
| `AUTH_SLTEAM_MODE` | SDK mode: `development` or `production` |

Swagger UI is available at `http://localhost:<PORT>/api/v1/docs` only when `NODE_ENV=development`.

## Architecture

### Request lifecycle

Every incoming request flows through:
1. **Helmet** — security headers
2. **Pino HTTP** (`LoggerModule`) — structured request/response logging, assigns `x-request-id`
3. **`VersionHeaderMiddleware`** — appends `X-App-Version` to every response
4. **`ValidationPipe`** — strips unknown fields (`whitelist: true`, `forbidNonWhitelisted: true`), transforms DTOs
5. **`AuthGuard`** (global) — verifies Bearer token via `@ikameglobal/slteam-sdk`; skip with `@Public()`
6. **Controller → Service → Repository**
7. **`TransformInterceptor`** — wraps all success responses in `SuccessResponse<T>`
8. **`HttpExceptionFilter`** — catches `HttpException` and TypeORM errors, returns `ErrorResponse`

### Authentication & Authorization

`AuthGuard` is registered globally. It validates Bearer tokens using `AuthService` from `@ikameglobal/slteam-sdk`. `AuthModule.register()` in `app.module.ts` configures the SDK with project/issuer/bundle IDs from env vars.

- **`@Public()`** — skip auth on a route or controller ([src/core/guards/public.guard.ts](src/core/guards/public.guard.ts))
- **`@Roles(...EAppRoles[])`** — require specific roles ([src/core/decorators/role.decorators.ts](src/core/decorators/role.decorators.ts)); must add `RolesGuard` explicitly per-route (not global)
- **`@CurrentUser()`** — inject `IUserInfo` or a specific field from the request ([src/core/decorators/current-user.decorator.ts](src/core/decorators/current-user.decorator.ts)); fields: `id`, `project`, `loginType`, `loginDeviceId`, `iat`, `exp`

### Response shape

All endpoints return a consistent envelope ([src/common/base/response.ts](src/common/base/response.ts)):

```json
{ "success": true, "status_code": 200, "request_id": "...", "messages": ["ok"], "data": {} }
```

Errors follow the same shape plus a `path` field; `success` is `false`.

Paginated responses return `PaginationDataResponse<T>` with `items`, `total_items`, `total_pages`, `current_page`, `items_per_page`, `item_count` — produced by `RepositoryBase.parsePaginate()`.

### Module pattern

New feature modules live under `src/modules/<feature>/` and follow the Cat module layout:

```
cat/
├── cat.module.ts
├── controllers/cat.controller.ts
├── services/cat.service.ts          # business logic
├── repositories/cat.repository.ts   # extends RepositoryBase<Entity>
├── entities/cat.entity.ts           # extends EntityBase (uuid PK, createdAt, updatedAt)
└── dto/
    ├── inputs/   # create/update/find DTOs (class-validator decorated)
    └── outputs/  # response DTOs with static fromEntity / fromEntities helpers
```

Register the module in [src/app.module.ts](src/app.module.ts).

### Base classes

- **`EntityBase`** ([src/common/base/base.entity.ts](src/common/base/base.entity.ts)) — UUID primary key + `createdAt`/`updatedAt` timestamps. All TypeORM entities must extend this.
- **`RepositoryBase<T>`** ([src/common/base/repositories.ts](src/common/base/repositories.ts)) — extends TypeORM `Repository`. Provides `parsePaginate(qb, {page, limit})`, `_queryLike()`, and `_orderBy()`. Custom repositories inject the entity via `@InjectRepository` in the module.

### Swagger decorators

Use the custom decorators in [src/core/docs/decorators/](src/core/docs/decorators/) instead of raw Swagger decorators to keep response schemas consistent with the envelope:

- **`@CustomApiSuccessResponse({ dataModel, description, summary, status })`** — single-object success response
- **`@CustomApiPaginationResponse({ dataModel, description, summary, status })`** — paginated success response

### Configuration

Configs are registered via `registerAs` in `src/config/` and validated with `class-validator` at startup (see `validateConfig`). Access them typed via `ConfigService<AllConfigType>`. The top-level type is `AllConfigType` in [src/config/config.type.ts](src/config/config.type.ts).

Environment files are loaded in order: `.env.<NODE_ENV>` then `.env` (without override).

### Logging

`LoggerModule` is `@Global()`. Inject `AppLogger` anywhere — it wraps `nestjs-pino`:

```ts
private logger = this.appLogger.forContext(MyService.name);
this.logger.log('message', { extra: 'context' });
this.logger.error('failed', error, { userId });
```

In production, logs are emitted as JSON. In development, `pino-pretty` formats them. Sensitive fields (`authorization`, `password`, `token`, `secret`) are automatically redacted.

### Request context

`ContextModule` (backed by `nestjs-cls`) stores the request ID. Inject `ContextService` to call `getRequestId()`. The `TransformInterceptor` and `HttpExceptionFilter` both use it to stamp `request_id` on responses.

### Database

- TypeORM with PostgreSQL. `DataSource` is configured for the CLI in [src/database/data-source.ts](src/database/data-source.ts) and reads `DATABASE_*` env vars.
- Migrations live in `src/database/migrations/`. `DATABASE_SYNCHRONIZE` must remain `false` in production; use migrations instead.

## Commit conventions

Commits are validated by `commitlint`. Format: `<type>(<scope>): <subject>` (max 100 chars).

Allowed types: `feat`, `fix`, `update`, `refactor`, `docs`, `style`, `test`, `chore`, `perf`, `ci`, `revert`, `wip`.

The pre-commit hook runs `lint-staged` (ESLint + Prettier on staged `.ts` files) and unit tests before every commit.
