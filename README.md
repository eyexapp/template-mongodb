# MongoDB Express Template

Production-ready REST API template built with **TypeScript**, **Express 5**, **native MongoDB driver**, **Zod** validation, and **Pino** structured logging.

## Features

- **TypeScript** — Strict mode, ESM, full type safety
- **Express 5** — Latest version with native async support
- **Native MongoDB Driver** — Direct MongoDB access without ORM overhead
- **Repository Pattern** — Generic `BaseRepository<T>` with pagination, CRUD, and timestamps
- **Zod Validation** — Request body, params, and query validation middleware
- **Custom Error Hierarchy** — `AppError` → `NotFoundError`, `ValidationError`, `ConflictError`, etc.
- **Pino Logging** — Structured JSON logging in production, pretty-print in development
- **Security** — Helmet, CORS, API versioning (`/api/v1/`)
- **Graceful Shutdown** — Clean disconnect on SIGTERM/SIGINT
- **Testing** — Vitest + mongodb-memory-server (no external DB needed)
- **DX** — ESLint 9, Prettier, Husky, lint-staged, commitlint

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Create .env from example
cp .env.example .env

# 3. Start development server
npm run dev
```

The server starts at `http://localhost:3000`.

## Project Structure

```
src/
├── core/                  # Foundation layer
│   ├── config.ts          # Zod-validated environment variables
│   ├── errors.ts          # Custom error hierarchy
│   ├── logger.ts          # Pino logger instance
│   ├── types.ts           # Shared TypeScript types
│   └── index.ts           # Barrel export
├── database/              # Data access layer
│   ├── connection.ts      # MongoDB connection manager
│   ├── base.repository.ts # Generic CRUD repository
│   └── index.ts
├── middleware/             # Express middleware
│   ├── async-handler.ts   # Async error wrapper
│   ├── auth.ts            # Auth placeholder
│   ├── error-handler.ts   # Global error handler
│   ├── validate.ts        # Zod validation middleware
│   └── index.ts
├── routes/                # API routes
│   ├── health.route.ts    # Health check endpoint
│   ├── example/           # Example feature (users)
│   │   ├── example.schema.ts
│   │   ├── example.repository.ts
│   │   └── example.route.ts
│   └── index.ts           # Route aggregator
├── app.ts                 # Express app factory
└── server.ts              # Entry point
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/health` | Health check with DB status |
| GET | `/api/v1/users` | List users (paginated) |
| GET | `/api/v1/users/:id` | Get user by ID |
| POST | `/api/v1/users` | Create a new user |
| PUT | `/api/v1/users/:id` | Update a user |
| DELETE | `/api/v1/users/:id` | Delete a user |

### Response Format

All responses follow a consistent format:

```json
// Success
{ "success": true, "data": { ... } }

// Error
{ "success": false, "error": { "code": "NOT_FOUND", "message": "..." } }
```

## Adding a New Feature

1. **Create a feature folder** under `src/routes/`:
   ```
   src/routes/products/
   ├── product.schema.ts      # Zod schemas + TypeScript interface
   ├── product.repository.ts  # Extends BaseRepository<ProductDocument>
   └── product.route.ts       # Express router with validation
   ```

2. **Define your schema** (`product.schema.ts`):
   ```typescript
   import { z } from 'zod';
   import type { BaseDocument } from '../../core/types.js';

   export interface ProductDocument extends BaseDocument {
     name: string;
     price: number;
   }

   export const createProductSchema = z.object({
     name: z.string().min(1).max(200),
     price: z.number().positive(),
   });
   ```

3. **Create a repository** (`product.repository.ts`):
   ```typescript
   import type { Db } from 'mongodb';
   import { BaseRepository } from '../../database/base.repository.js';
   import type { ProductDocument } from './product.schema.js';

   export class ProductRepository extends BaseRepository<ProductDocument> {
     constructor(db: Db) {
       super(db, 'products');
     }
   }
   ```

4. **Define routes** (`product.route.ts`):
   ```typescript
   import { Router } from 'express';
   import { getDb } from '../../database/connection.js';
   import { asyncHandler } from '../../middleware/async-handler.js';
   import { validate } from '../../middleware/validate.js';
   import { ProductRepository } from './product.repository.js';
   import { createProductSchema } from './product.schema.js';

   const router = Router();

   router.post('/', validate({ body: createProductSchema }), asyncHandler(async (req, res) => {
     const repo = new ProductRepository(getDb());
     const product = await repo.create(req.body);
     res.status(201).json({ success: true, data: product });
   }));

   export default router;
   ```

5. **Register in route index** (`src/routes/index.ts`):
   ```typescript
   import productRouter from './products/product.route.js';
   router.use('/products', productRouter);
   ```

## Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start dev server (tsx watch) |
| `npm run build` | Compile TypeScript |
| `npm start` | Run compiled output |
| `npm test` | Run tests |
| `npm run test:watch` | Run tests in watch mode |
| `npm run test:coverage` | Run tests with coverage |
| `npm run lint` | Run ESLint |
| `npm run lint:fix` | Fix lint errors |
| `npm run format` | Format with Prettier |
| `npm run typecheck` | Type check (no emit) |

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `PORT` | `3000` | Server port |
| `NODE_ENV` | `development` | Environment |
| `MONGODB_URI` | — | MongoDB connection URI |
| `MONGODB_DATABASE` | — | Database name |
| `LOG_LEVEL` | `info` | Pino log level |

## License

MIT
