# NestJS Pre-Deployment Checklist

## Code Quality

### Controllers
- [ ] All routes have proper HTTP method decorators
- [ ] Route parameters validated with `ParseUUIDPipe`, `ParseIntPipe`
- [ ] Query parameters have default values where appropriate
- [ ] Swagger decorators complete (`@ApiTags`, `@CustomApiSuccessResponse`)
- [ ] No business logic in controllers — delegated to services
- [ ] Proper HTTP status codes returned

### Services
- [ ] Business logic properly encapsulated
- [ ] All dependencies injected via constructor
- [ ] Errors thrown using NestJS `HttpException` subclasses
- [ ] Logging added for important operations
- [ ] No direct database access — use repositories

### Repositories
- [ ] Extends `RepositoryBase`
- [ ] All queries parameterized (no string concatenation)
- [ ] Pagination used for list queries
- [ ] N+1 queries prevented (use relations/joins)
- [ ] Indexes exist for frequently queried columns

### Entities
- [ ] Extends `EntityBase`
- [ ] Column types specified explicitly
- [ ] Relations defined correctly
- [ ] `@Index()` on foreign keys
- [ ] Table/column names in `snake_case`

### DTOs
- [ ] Input DTOs have `class-validator` decorators
- [ ] Output DTOs have `@ApiProperty` decorators
- [ ] `fromEntity()` static method for output transformation
- [ ] No sensitive fields exposed (password, tokens)

---

## Security

### Authentication
- [ ] `AuthGuard` applied globally
- [ ] Public routes marked with `@Public()`
- [ ] `@CurrentUser()` used correctly
- [ ] Token validation working

### Authorization
- [ ] `@Roles()` decorator used where needed
- [ ] `RolesGuard` applied to protected routes
- [ ] Resource ownership verified

### Input Validation
- [ ] `ValidationPipe` configured globally
- [ ] `whitelist: true` to strip unknown properties
- [ ] `forbidNonWhitelisted: true` to reject unknown properties
- [ ] All user inputs validated
- [ ] File upload size/type restricted (if applicable)

### General Security
- [ ] No secrets in code — use environment variables
- [ ] Helmet middleware enabled
- [ ] CORS configured correctly
- [ ] Rate limiting on sensitive endpoints
- [ ] No sensitive data in logs
- [ ] SQL injection prevented (parameterized queries)

---

## Database

### Migrations
- [ ] All schema changes via migrations
- [ ] `synchronize: false` in production config
- [ ] Migrations tested (up and down)
- [ ] No breaking changes without data migration plan

### Performance
- [ ] Indexes on frequently queried columns
- [ ] Indexes on foreign keys
- [ ] Connection pooling configured
- [ ] Query timeouts configured
- [ ] N+1 queries prevented

---

## Configuration

### Environment Variables
- [ ] All required env vars documented in `.env.example`
- [ ] Env vars validated at startup
- [ ] Different configs for dev/test/prod
- [ ] No defaults for sensitive values

### Module Setup
- [ ] Feature modules properly registered in `AppModule`
- [ ] Global modules marked with `@Global()`
- [ ] Async configuration for external services
- [ ] Circular dependencies resolved

---

## Error Handling

### Exception Handling
- [ ] `HttpExceptionFilter` registered globally
- [ ] All errors return consistent envelope format
- [ ] Appropriate HTTP status codes used
- [ ] Error messages user-friendly (no stack traces in prod)
- [ ] TypeORM errors handled gracefully

### Logging
- [ ] `AppLogger` used instead of `console.log`
- [ ] Request/response logging enabled
- [ ] Error logging with context
- [ ] Sensitive data redacted from logs
- [ ] Request ID included in all logs

---

## Testing

### Unit Tests
- [ ] Services have unit tests
- [ ] Minimum 80% coverage
- [ ] Edge cases covered
- [ ] Error cases tested
- [ ] Mocks used for dependencies

### E2E Tests
- [ ] Critical paths covered
- [ ] Auth flows tested
- [ ] Validation errors tested
- [ ] 404/409 scenarios tested

### Test Infrastructure
- [ ] Tests run in CI
- [ ] Test database configured
- [ ] Tests isolated (no shared state)
- [ ] Tests deterministic

---

## API Documentation

### Swagger
- [ ] All endpoints documented
- [ ] Request body schemas complete
- [ ] Response schemas complete
- [ ] Error responses documented
- [ ] Authentication requirements shown
- [ ] Examples provided for complex objects

---

## Performance

### Application
- [ ] Timeout interceptor configured
- [ ] Connection limits set
- [ ] Memory limits set
- [ ] Graceful shutdown implemented

### Database
- [ ] Query performance acceptable
- [ ] Slow query logging enabled
- [ ] Connection pool sized appropriately

### Caching (if applicable)
- [ ] Cache keys follow naming convention
- [ ] TTL configured appropriately
- [ ] Cache invalidation implemented

---

## Deployment

### Build
- [ ] `yarn build` succeeds
- [ ] No TypeScript errors
- [ ] No ESLint errors
- [ ] All tests pass

### Runtime
- [ ] Health check endpoint working
- [ ] Version endpoint working
- [ ] Logs accessible
- [ ] Metrics exposed (if applicable)

### Database
- [ ] Migrations run before deployment
- [ ] Rollback plan documented
- [ ] Database backup taken

---

## Final Checks

- [ ] Code reviewed
- [ ] Documentation updated
- [ ] CHANGELOG updated
- [ ] Version bumped
- [ ] All CI checks passing
