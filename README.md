# Base NestJS Backend

A production-ready NestJS boilerplate with TypeORM, PostgreSQL, structured logging, Swagger docs, and a full suite of code quality tools — designed to be cloned and renamed for new backend projects.

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Prerequisites](#prerequisites)
- [Quick Start](#quick-start)
  - [1. Clone & Rename](#1-clone--rename)
  - [2. Install Dependencies](#2-install-dependencies)
  - [3. Configure Environment](#3-configure-environment)
  - [4. Run Database Migrations](#4-run-database-migrations)
  - [5. Start Development Server](#5-start-development-server)
- [Project Structure](#project-structure)
- [Architecture](#architecture)
  - [Request Lifecycle](#request-lifecycle)
  - [Response Shape](#response-shape)
- [Creating a New Module](#creating-a-new-module)
- [Base Classes](#base-classes)
  - [EntityBase](#entitybase)
  - [RepositoryBase](#repositorybase)
- [Authentication & Authorization](#authentication--authorization)
- [Logging](#logging)
- [API Documentation (Swagger)](#api-documentation-swagger)
- [Database Migrations](#database-migrations)
- [Testing](#testing)
- [Docker](#docker)
- [Release Management](#release-management)
- [Commit Conventions](#commit-conventions)
- [Environment Variables Reference](#environment-variables-reference)

---

## Tech Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | NestJS | 10 |
| Language | TypeScript | 5 (strict mode) |
| Database | PostgreSQL + TypeORM | 0.3 |
| Validation | class-validator + class-transformer | — |
| Logging | nestjs-pino (Pino) | — |
| Request Context | nestjs-cls | — |
| API Docs | @nestjs/swagger | 7 |
| HTTP Client | @nestjs/axios | — |
| Auth (optional) | @nestjs/jwt + @nestjs/passport | — |
| Testing | Jest + supertest | 29 |
| Code Quality | ESLint + Prettier + Husky + commitlint | — |

---

## Prerequisites

- **Node.js** >= 20
- **Yarn** >= 1.22
- **PostgreSQL** >= 14

---

## Quick Start

### 1. Clone & Rename

Clone the base repository, then use the rename script to rebrand it for your project:

```bash
git clone <repo-url> my-new-api
cd my-new-api

# Rename all project references in one command
./scripts/rename-project.sh my-new-api
```

The script updates the project name across `package.json`, `README.md`, and all `.env*` files. It expects **kebab-case** input:

```
✅  my-new-api
✅  payment-service
❌  MyNewApi
❌  my_new_api
```

After renaming, create the PostgreSQL database:

```sql
CREATE DATABASE my_new_api_db;
```

### 2. Install Dependencies

```bash
yarn install
```

### 3. Configure Environment

```bash
cp .env.example .env.development
```

Edit `.env.development` with your local values — at minimum, set the database credentials:

```dotenv
DATABASE_HOST=localhost
DATABASE_PORT=5432
DATABASE_USERNAME=postgres
DATABASE_PASSWORD=your_password
DATABASE_NAME=my_new_api_db
```

### 4. Run Database Migrations

```bash
yarn migration:run
```

### 5. Start Development Server

```bash
yarn start:dev
```

The API is available at `http://localhost:3000`.
Swagger UI is at `http://localhost:3000/api/v1/docs` (development only).

---

## Project Structure

```
src/
├── app.module.ts           # Root module — registers all feature modules
├── main.ts                 # Bootstrap (Helmet, ValidationPipe, Swagger)
│
├── common/                 # Shared, domain-agnostic code
│   ├── base/
│   │   ├── base.entity.ts      # EntityBase (UUID PK + timestamps)
│   │   ├── repositories.ts     # RepositoryBase (pagination, queryLike, orderBy)
│   │   └── response.ts         # Response envelope DTOs
│   ├── constants/
│   ├── enums/
│   └── utils/
│
├── config/                 # Typed, validated config via registerAs()
│   ├── app/
│   ├── database/
│   ├── cors/
│   └── config.type.ts      # AllConfigType (union of all config namespaces)
│
├── core/                   # Infrastructure cross-cuts
│   ├── context/            # Request-ID propagation via nestjs-cls
│   ├── decorators/         # @CurrentUser(), @Roles(), @Public()
│   ├── docs/               # @CustomApiSuccessResponse / @CustomApiPaginationResponse
│   ├── filters/            # HttpExceptionFilter (global)
│   ├── guards/             # RolesGuard, PublicGuard
│   ├── http/               # HttpClientModule (Axios wrapper)
│   ├── interceptors/       # TransformInterceptor (response envelope)
│   ├── logger/             # AppLogger (Pino wrapper)
│   └── middlewares/        # VersionHeaderMiddleware
│
├── database/
│   ├── data-source.ts      # TypeORM CLI data source
│   └── migrations/         # Generated migration files
│
└── modules/                # Feature modules (one per business domain)
    ├── health-check/
    ├── version/
    └── cat/                # Example CRUD module — use as template
        ├── cat.module.ts
        ├── controllers/cat.controller.ts
        ├── services/cat.service.ts
        ├── repositories/cat.repository.ts
        ├── entities/cat.entity.ts
        └── dto/
            ├── inputs/     # create-cat.dto.ts, update-cat.dto.ts, find-all-cats.dto.ts
            └── outputs/    # cat.response.dto.ts
```

---

## Architecture

### Request Lifecycle

Every incoming request flows through the following layers in order:

```
Request
  ↓  Helmet                         security headers
  ↓  Pino HTTP (LoggerModule)        structured logging, assigns req.id → x-request-id header
  ↓  ContextModule (nestjs-cls)      reads req.id from pino-http (or x-request-id header),
  │                                  stores it in CLS store for async propagation
  ↓  VersionHeaderMiddleware         appends X-App-Version to response
  ↓  ValidationPipe                  strips/rejects unknown fields, transforms DTOs
  ↓  Controller → Service → Repository
  ↓  TransformInterceptor            calls ContextService.getRequestId() → stamps request_id on SuccessResponse<T>
  ↓  HttpExceptionFilter             calls ContextService.getRequestId() → stamps request_id on ErrorResponse
Response
```

### Response Shape

All endpoints return a consistent envelope:

**Success (single object)**
```json
{
  "success": true,
  "status_code": 200,
  "request_id": "abc-123",
  "messages": ["ok"],
  "data": { "id": "uuid", "name": "Tom" }
}
```

**Success (paginated)**
```json
{
  "success": true,
  "status_code": 200,
  "request_id": "abc-123",
  "messages": ["ok"],
  "data": {
    "items": [...],
    "total_items": 100,
    "item_count": 20,
    "items_per_page": 20,
    "total_pages": 5,
    "current_page": 1
  }
}
```

**Error**
```json
{
  "success": false,
  "status_code": 404,
  "request_id": "abc-123",
  "messages": ["Cat with ID xyz not found"],
  "path": "/api/v1/cats/xyz"
}
```

---

## Creating a New Module

Use the `cat` module as a reference template. Follow these steps to add a new `product` feature:

### Step 1 — Create folder structure

```bash
mkdir -p src/modules/product/{controllers,services,repositories,entities,dto/{inputs,outputs}}
```

### Step 2 — Entity (extends EntityBase)

```typescript
// src/modules/product/entities/product.entity.ts
import { EntityBase } from 'src/common/base/base.entity';
import { Column, Entity, Index } from 'typeorm';

@Entity('products')
export class Product extends EntityBase {
  @Column({ length: 200 })
  name: string;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  price: number;

  @Index()
  @Column({ name: 'category_id', nullable: true })
  categoryId: string | null;
}
```

### Step 3 — Repository (extends RepositoryBase)

```typescript
// src/modules/product/repositories/product.repository.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RepositoryBase } from 'src/common/base/repositories';
import { Product } from '../entities/product.entity';

@Injectable()
export class ProductRepository extends RepositoryBase<Product> {
  constructor(@InjectRepository(Product) repo: Repository<Product>) {
    super(repo.target, repo.manager, repo.queryRunner);
  }
}
```

### Step 4 — Service

```typescript
// src/modules/product/services/product.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { ProductRepository } from '../repositories/product.repository';
import { AppLogger } from 'src/core/logger/app-logger.service';

@Injectable()
export class ProductService {
  private logger = this.appLogger.forContext(ProductService.name);

  constructor(
    private readonly productRepository: ProductRepository,
    private readonly appLogger: AppLogger,
  ) {}

  async findOne(id: string) {
    const product = await this.productRepository.findOne({ where: { id } });
    if (!product) {
      throw new NotFoundException(`Product ${id} not found`);
    }
    return product;
  }
}
```

### Step 5 — Controller

```typescript
// src/modules/product/controllers/product.controller.ts
import { Controller, Get, Param, ParseUUIDPipe } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ProductService } from '../services/product.service';
import { CustomApiSuccessResponse } from 'src/core/docs/decorators/custom-api-success-response.decorator';
import { ProductResponseDto } from '../dto/outputs/product.response.dto';

@ApiTags('products')
@Controller('v1/products')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get(':id')
  @CustomApiSuccessResponse({ dataModel: ProductResponseDto, summary: 'Get product by ID' })
  findOne(@Param('id', ParseUUIDPipe) id: string) {
    return this.productService.findOne(id);
  }
}
```

### Step 6 — Module

```typescript
// src/modules/product/product.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Product } from './entities/product.entity';
import { ProductController } from './controllers/product.controller';
import { ProductService } from './services/product.service';
import { ProductRepository } from './repositories/product.repository';

@Module({
  imports: [TypeOrmModule.forFeature([Product])],
  controllers: [ProductController],
  providers: [ProductService, ProductRepository],
  exports: [ProductService],
})
export class ProductModule {}
```

### Step 7 — Register in AppModule

```typescript
// src/app.module.ts
import { ProductModule } from './modules/product/product.module';

@Module({
  imports: [
    // ... existing modules
    ProductModule,
  ],
})
export class AppModule {}
```

### Step 8 — Generate migration

```bash
yarn migration:generate src/database/migrations/CreateProductsTable
yarn migration:run
```

---

## Base Classes

### EntityBase

All entities must extend `EntityBase` ([src/common/base/base.entity.ts](src/common/base/base.entity.ts)):

| Field | Type | Description |
|---|---|---|
| `id` | `string` (UUID) | Primary key, auto-generated |
| `createdAt` | `Date` | Set on insert |
| `updatedAt` | `Date` | Updated on every save |

### RepositoryBase

All custom repositories extend `RepositoryBase<T>` ([src/common/base/repositories.ts](src/common/base/repositories.ts)) which provides:

| Method | Description |
|---|---|
| `parsePaginate(qb, { page, limit })` | Applies `.take()` / `.skip()` and returns `PaginationDataResponse<T>` |
| `_queryLike(key, item, data, query)` | Appends a case-insensitive `LIKE` condition to a QueryBuilder |
| `_orderBy(key, item, data, query)` | Appends an `ORDER BY` clause to a QueryBuilder |

**Pagination example:**

```typescript
async findAll(dto: FindAllProductsDto) {
  const qb = this.createQueryBuilder('product');

  if (dto.search) {
    qb = this._queryLike('product', 'name', dto.search, qb);
  }

  return this.parsePaginate(qb, { page: dto.page, limit: dto.limit });
}
```

---

## Authentication & Authorization

The boilerplate ships with JWT-ready infrastructure. `AuthGuard` and `RolesGuard` are available but must be wired up per-project.

**Skip auth on public routes:**
```typescript
import { Public } from 'src/core/decorators/public.decorator';

@Public()
@Get('health')
healthCheck() {}
```

**Get the current user from token:**
```typescript
import { CurrentUser } from 'src/core/decorators/current-user.decorator';

@Get('profile')
getProfile(@CurrentUser() user: IUserInfo) {}

// Or get a specific field
@Get('my-items')
getMyItems(@CurrentUser('id') userId: string) {}
```

**Require a role:**
```typescript
import { Roles } from 'src/core/decorators/role.decorators';
import { EAppRoles } from 'src/common/enums/app.enum';
import { RolesGuard } from 'src/core/guards/roles.guard';

@Roles(EAppRoles.ADMIN)
@UseGuards(RolesGuard)
@Delete(':id')
remove(@Param('id', ParseUUIDPipe) id: string) {}
```

---

## Logging

`LoggerModule` is `@Global()` — inject `AppLogger` anywhere:

```typescript
@Injectable()
export class ProductService {
  private logger = this.appLogger.forContext(ProductService.name);

  constructor(private readonly appLogger: AppLogger) {}

  async create(dto: CreateProductDto) {
    this.logger.log('Creating product', { name: dto.name });

    try {
      // ...
    } catch (error) {
      this.logger.error('Failed to create product', error, { dto });
      throw error;
    }
  }
}
```

Sensitive fields (`authorization`, `password`, `token`, `secret`) are automatically redacted. In development, logs are pretty-printed; in production they are JSON.

---

## API Documentation (Swagger)

Available at `http://localhost:<PORT>/api/v1/docs` when `NODE_ENV=development`.

Use the custom decorators from [src/core/docs/decorators/](src/core/docs/decorators/) — they automatically wrap the response in the correct envelope:

```typescript
// Single object response
@CustomApiSuccessResponse({
  dataModel: ProductResponseDto,
  summary: 'Get product by ID',
  status: HttpStatus.OK,
})

// Paginated response
@CustomApiPaginationResponse({
  dataModel: ProductResponseDto,
  summary: 'List all products',
})
```

Every DTO field should have `@ApiProperty()` so Swagger can generate an accurate schema.

---

## Database Migrations

**Never** use `DATABASE_SYNCHRONIZE=true` in production. Always use migrations.

```bash
# Generate a migration from entity changes (auto-detects diff)
yarn migration:generate src/database/migrations/AddProductCategoryId

# Create an empty migration file
yarn migration:create src/database/migrations/SeedInitialData

# Run all pending migrations
yarn migration:run

# Revert the last applied migration
yarn migration:revert
```

Migration files live in [src/database/migrations/](src/database/migrations/). Always write both `up()` and `down()`.

---

## Testing

Unit tests are co-located with source files (`*.spec.ts`). E2E tests live in `test/`.

```bash
# Run all unit tests
yarn test

# Run a single test file
yarn test -- --testPathPattern=cat.service

# Watch mode
yarn test:watch

# Coverage report (minimum 80%)
yarn test:cov

# E2E tests
yarn test:e2e
```

**Unit test pattern (AAA):**

```typescript
describe('ProductService', () => {
  let service: ProductService;
  let repository: jest.Mocked<ProductRepository>;

  beforeEach(async () => {
    const module = await Test.createTestingModule({
      providers: [
        ProductService,
        { provide: ProductRepository, useValue: { findOne: jest.fn() } },
        { provide: AppLogger, useValue: { forContext: jest.fn().mockReturnValue({ log: jest.fn(), error: jest.fn() }) } },
      ],
    }).compile();

    service = module.get(ProductService);
    repository = module.get(ProductRepository);
  });

  it('should throw NotFoundException when product does not exist', async () => {
    repository.findOne.mockResolvedValue(null);
    await expect(service.findOne('unknown-id')).rejects.toThrow(NotFoundException);
  });
});
```

---

## Docker

```bash
# Build image
docker build -t base-nestjs .

# Run container (pass environment via file)
docker run -p 3000:3000 --env-file .env base-nestjs
```

The Dockerfile uses a two-stage build — `builder` compiles TypeScript, `production` copies only compiled output and production dependencies.

---

## Release Management

Releases follow [Conventional Commits](https://www.conventionalcommits.org/) and are managed with `commit-and-tag-version`.

```bash
yarn release            # auto-bump version based on commit history
yarn release:patch      # force 0.0.x bump
yarn release:minor      # force 0.x.0 bump
yarn release:major      # force x.0.0 bump
yarn release:dry-run    # preview without writing anything
```

Each release updates `CHANGELOG.md`, bumps `package.json` version, and creates a git tag.

---

## Commit Conventions

Commits are validated by `commitlint` on every `git commit` via Husky.

Format: `<type>(<scope>): <short description>` (max 100 characters)

| Type | When to use |
|---|---|
| `feat` | New feature |
| `fix` | Bug fix |
| `update` | Enhancement to existing feature |
| `refactor` | Code restructure, no behavior change |
| `docs` | Documentation only |
| `style` | Formatting, no logic change |
| `test` | Adding or fixing tests |
| `chore` | Build process, dependency updates |
| `perf` | Performance improvement |
| `ci` | CI/CD pipeline changes |
| `revert` | Revert a previous commit |

**Examples:**
```
feat(products): add product search by category
fix(auth): handle expired token refresh correctly
docs(readme): add module creation guide
test(products): add unit tests for ProductService.findAll
```

---

## Environment Variables Reference

Copy `.env.example` to `.env.development` (or `.env.test`, `.env.production`) and fill in your values.

| Variable | Default | Description |
|---|---|---|
| `NODE_ENV` | `development` | `development`, `production`, or `test` |
| `APP_PORT` | `3000` | HTTP server port |
| `APP_NAME` | `base-nestjs` | Application name (updated by rename script) |
| `ALLOWED_ORIGINS` | `http://localhost:3000` | Comma-separated CORS allowed origins |
| `LOG_LEVEL` | `info` | Pino log level: `trace` / `debug` / `info` / `warn` / `error` / `fatal` |
| `MASKED_FIELDS` | `password,token,secret` | Comma-separated fields to redact from logs |
| `DATABASE_TYPE` | `postgres` | Database driver |
| `DATABASE_HOST` | `localhost` | PostgreSQL host |
| `DATABASE_PORT` | `5432` | PostgreSQL port |
| `DATABASE_USERNAME` | `postgres` | Database user |
| `DATABASE_PASSWORD` | — | Database password |
| `DATABASE_NAME` | — | Database name (set by rename script) |
| `DATABASE_SYNCHRONIZE` | `false` | **Never `true` in production** — use migrations |
| `DATABASE_LOGGING` | `false` | Log all SQL queries to console |
