# MongoDB Express Template — Copilot Instructions

## Project Overview
Production-ready REST API template using TypeScript, Express 5, native MongoDB driver, Zod validation, and Pino structured logging. Architecture follows a layered pattern with repository abstraction.

## Tech Stack
- **Runtime**: Node.js 20+, TypeScript (strict)
- **Framework**: Express 5 (ESM)
- **Database**: Native MongoDB driver 6.x
- **Validation**: Zod
- **Logging**: Pino + pino-http
- **Testing**: Vitest + mongodb-memory-server
- **Linting**: ESLint 9 flat config + Prettier

## Architecture
```
src/
  core/          → Config (Zod-validated env), custom errors, Pino logger, shared types
  database/      → MongoDB connection manager, BaseRepository<T> (generic CRUD)
  middleware/     → asyncHandler, auth placeholder, errorHandler, validate (Zod)
  routes/        → API versioned routes (/api/v1/), feature-based folders
  app.ts         → Express app factory (helmet, cors, pino-http, routes, errorHandler)
  server.ts      → Entry point (DB connect → listen → graceful shutdown)
```

## Key Patterns

### Repository Pattern
All data access goes through `BaseRepository<T>`. Create a feature repository by extending it:
```typescript
export class UserRepository extends BaseRepository<UserDocument> {
  constructor(db: Db) {
    super(db, 'users');
  }
}
```
BaseRepository provides: findAll, findPaginated, findById, findOne, create, updateById, deleteById, count.

### Error Handling
- Use `AppError` subclasses: `NotFoundError`, `ValidationError`, `ConflictError`, `UnauthorizedError`, `ForbiddenError`
- Wrap async route handlers with `asyncHandler()` — errors auto-forward to Express error middleware
- Global `errorHandler` middleware returns consistent `{ success: false, error: { code, message } }`

### Validation
Use the `validate()` middleware with Zod schemas for body, params, and/or query:
```typescript
router.post('/', validate({ body: createUserSchema }), asyncHandler(async (req, res) => { ... }));
```

### API Response Format
All responses follow: `{ success: true, data: T }` or `{ success: false, error: { code, message } }`

## Code Style
- ESM imports with `.js` extensions in TypeScript
- Path alias: `@/*` maps to `src/*`
- Prefix unused parameters with `_`
- Use `z.coerce` for query params
- Feature-based route folders: `routes/example/` contains schema, repository, route

## Commands
- `npm run dev` — Development with tsx watch
- `npm run build` — TypeScript compilation
- `npm test` — Run all tests
- `npm run lint` — ESLint
- `npm run typecheck` — Type check without emit
