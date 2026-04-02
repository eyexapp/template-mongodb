# AGENTS.md — MongoDB Express API (Native Driver + Zod)

## Project Identity

| Key | Value |
|-----|-------|
| Runtime | Node.js 20+ (ESM) |
| Language | TypeScript (strict mode) |
| Category | Database-Backed REST API |
| Framework | Express 5 |
| Database | Native MongoDB Driver 6.x (NOT Mongoose) |
| Validation | Zod |
| Logging | Pino + pino-http |
| Testing | Vitest + mongodb-memory-server |
| Linting | ESLint 9 (flat config) + Prettier |

---

## Architecture — Native Driver + Repository Pattern

```
src/
├── core/               ← CONFIG: Zod-validated env, errors, logger, types
│   ├── config.ts       ← Environment validated by Zod schema
│   ├── errors.ts       ← AppError hierarchy
│   ├── logger.ts       ← Pino structured logger
│   └── types.ts        ← Shared types
├── database/
│   ├── connection.ts   ← MongoDB connection manager (connect/getDb)
│   └── base.repository.ts ← Generic CRUD + pagination (BaseRepository<T>)
├── middleware/
│   ├── async-handler.ts ← asyncHandler() wrapper (mandatory)
│   ├── error-handler.ts ← Global error → JSON response
│   ├── validate.ts      ← Zod validation middleware
│   └── auth.ts          ← Auth placeholder
├── routes/             ← FEATURE FOLDERS
│   └── example/
│       ├── user.schema.ts     ← Zod schemas
│       ├── user.repository.ts ← Extends BaseRepository
│       └── user.routes.ts     ← Express routes
├── app.ts              ← Express factory (helmet, cors, pino-http, routes)
└── server.ts           ← Entry: DB connect → listen → graceful shutdown
```

### Strict Layer Rules

| Layer | Can Import From | NEVER Imports |
|-------|----------------|---------------|
| `routes/` | database/, middleware/, core/ | Other feature routes/ |
| `database/` | core/ | routes/, middleware/ |
| `middleware/` | core/ | routes/, database/ |
| `core/` | (none — foundational) | routes/, database/ |

---

## Adding New Code — Where Things Go

### New Feature Checklist
1. **Repository**: `src/routes/products/product.repository.ts` extends `BaseRepository<ProductDocument>`
2. **Zod schema**: `src/routes/products/product.schema.ts`
3. **Routes**: `src/routes/products/product.routes.ts`
4. **Register**: Import routes in `src/app.ts`
5. **Tests**: `__tests__/products.test.ts`

### Repository Pattern
```typescript
import { Db } from 'mongodb';
import { BaseRepository } from '../../database/base.repository.js';
import type { ProductDocument } from './product.schema.js';

export class ProductRepository extends BaseRepository<ProductDocument> {
  constructor(db: Db) {
    super(db, 'products');
  }

  async findByCategory(category: string) {
    return this.collection.find({ category }).toArray();
  }
}
// Inherits: findAll, findPaginated, findById, findOne, create, updateById, deleteById, count
```

### Route Pattern
```typescript
import { Router } from 'express';
import { asyncHandler } from '../../middleware/async-handler.js';
import { validate } from '../../middleware/validate.js';
import { createProductSchema } from './product.schema.js';

const router = Router();

router.post('/',
  validate({ body: createProductSchema }),
  asyncHandler(async (req, res) => {
    const product = await repo.create(req.body);
    res.status(201).json({ success: true, data: product });
  })
);

export default router;
```

---

## Design & Architecture Principles

### Native MongoDB Driver — NOT Mongoose
```typescript
// ✅ Native driver — direct collection access
const db = getDb();
const users = db.collection<UserDocument>('users');
const result = await users.findOne({ email });

// ❌ NEVER import mongoose — this template uses native driver
```

### BaseRepository Generic CRUD
- `findAll()` — all documents
- `findPaginated(page, limit)` — with skip/limit
- `findById(id)` — by ObjectId string
- `findOne(filter)` — first match
- `create(data)` — insert one
- `updateById(id, data)` — update one
- `deleteById(id)` — delete one
- `count(filter)` — count documents

### API Response Format
```typescript
// Success
{ success: true, data: T }

// Error
{ success: false, error: { code: string, message: string } }
```

---

## Error Handling

### Error Hierarchy
- `AppError` (base) → `NotFoundError`, `ValidationError`, `ConflictError`, `UnauthorizedError`, `ForbiddenError`
- Global `errorHandler` middleware catches all → structured JSON
- ALL async handlers wrapped with `asyncHandler()` — mandatory

### asyncHandler — NEVER Skip
```typescript
// ✅ MANDATORY
router.get('/:id', asyncHandler(async (req, res) => { ... }));

// ❌ NEVER — unhandled promise rejection
router.get('/:id', async (req, res) => { ... });
```

---

## Code Quality

### Naming Conventions
| Artifact | Convention | Example |
|----------|-----------|---------|
| Repository | `name.repository.ts` | `user.repository.ts` |
| Route | `name.routes.ts` | `user.routes.ts` |
| Zod schema | `name.schema.ts` | `user.schema.ts` |
| Document type | `NameDocument` | `UserDocument` |
| Collection | `snake_case` plural | `order_items` |

### ESM + Path Alias
```typescript
// ✅ .js extensions in all imports (ESM)
import { getDb } from '../../database/connection.js';

// ✅ Path alias available
import { AppError } from '@/core/errors.js';

// ❌ NEVER skip .js extension
```

---

## Testing Strategy

| Level | What | Where | Tool |
|-------|------|-------|------|
| Unit | Errors, validation, middleware | `__tests__/` | Vitest |
| Integration | Routes + real MongoDB | `__tests__/` | Vitest + mongodb-memory-server |

### mongodb-memory-server — No Docker Needed
```typescript
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongod: MongoMemoryServer;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  // Connect to mongod.getUri()
});

afterAll(async () => {
  await mongod.stop();
});
```

---

## Security & Performance

### Security
- Zod validation on all inputs — before database
- Native driver parameterized queries — no injection risk
- Environment config validated by Zod — fail fast
- Never expose internal MongoDB errors to clients

### Performance
- Connection pooling via native driver (automatic)
- `findPaginated` with skip/limit — never return full collections
- Create indexes in setup: `collection.createIndex({ field: 1 })`
- Graceful shutdown: close MongoDB connection

---

## Commands

| Action | Command |
|--------|---------|
| Dev | `npm run dev` |
| Build | `npm run build` |
| Start | `npm start` |
| Test | `npm test` |
| Lint | `npm run lint` |
| Type check | `npm run typecheck` |

---

## Prohibitions — NEVER Do These

1. **NEVER** use Mongoose — native MongoDB driver only
2. **NEVER** skip `asyncHandler()` on async route handlers
3. **NEVER** skip `.js` extensions in imports (ESM requirement)
4. **NEVER** use `any` type — strict TypeScript
5. **NEVER** create MongoDB connections outside `connection.ts`
6. **NEVER** skip Zod validation on user input
7. **NEVER** use `console.log` — Pino logger always
8. **NEVER** expose raw MongoDB errors to clients
9. **NEVER** use `ObjectId` strings without validation
10. **NEVER** hardcode database URIs — Zod-validated env config
