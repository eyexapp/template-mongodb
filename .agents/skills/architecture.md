---
name: architecture
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers:
  - architecture
  - mongodb
  - repository
  - express
  - driver
---

# Architecture — MongoDB (Native Driver 6.x + Express + TypeScript)

## Project Structure

```
src/
├── index.ts                    ← Server entry
├── app.ts                      ← Express app setup
├── routes/
│   └── user.routes.ts
├── controllers/
│   └── user.controller.ts
├── services/
│   └── user.service.ts
├── repositories/
│   ├── base.repository.ts      ← BaseRepository<T> (generic CRUD)
│   └── user.repository.ts      ← Extends BaseRepository
├── schemas/
│   └── user.schema.ts          ← Zod validation schemas
├── middleware/
│   ├── validate.middleware.ts
│   └── error.middleware.ts
├── types/
│   └── index.ts
└── lib/
    ├── mongo.ts                ← MongoClient singleton
    └── logger.ts               ← Pino logger
```

## MongoDB Native Driver (NOT Mongoose)

```typescript
// lib/mongo.ts
import { MongoClient, Db } from "mongodb";

let client: MongoClient;
let db: Db;

export async function connectDb(uri: string, dbName: string) {
  client = new MongoClient(uri);
  await client.connect();
  db = client.db(dbName);
  return db;
}

export function getDb(): Db {
  if (!db) throw new Error("Database not connected");
  return db;
}
```

## BaseRepository Pattern

```typescript
import { Collection, OptionalUnlessRequiredId, Filter, WithId } from "mongodb";
import { getDb } from "../lib/mongo";

export class BaseRepository<T extends Document> {
  protected collection: Collection<T>;

  constructor(collectionName: string) {
    this.collection = getDb().collection<T>(collectionName);
  }

  async findById(id: string): Promise<WithId<T> | null> {
    return this.collection.findOne({ _id: new ObjectId(id) } as Filter<T>);
  }

  async findAll(filter: Filter<T> = {}, limit = 20, skip = 0): Promise<WithId<T>[]> {
    return this.collection.find(filter).skip(skip).limit(limit).toArray();
  }

  async create(data: OptionalUnlessRequiredId<T>): Promise<string> {
    const result = await this.collection.insertOne(data);
    return result.insertedId.toString();
  }

  async updateById(id: string, data: Partial<T>): Promise<boolean> {
    const result = await this.collection.updateOne(
      { _id: new ObjectId(id) } as Filter<T>,
      { $set: data }
    );
    return result.modifiedCount > 0;
  }

  async deleteById(id: string): Promise<boolean> {
    const result = await this.collection.deleteOne({ _id: new ObjectId(id) } as Filter<T>);
    return result.deletedCount > 0;
  }
}
```

## User Repository

```typescript
export class UserRepository extends BaseRepository<UserDocument> {
  constructor() {
    super("users");
  }

  async findByEmail(email: string) {
    return this.collection.findOne({ email });
  }

  async search(query: string) {
    return this.collection
      .find({ $text: { $search: query } })
      .project({ score: { $meta: "textScore" } })
      .sort({ score: { $meta: "textScore" } })
      .toArray();
  }
}
```

## Rules

- Native MongoDB driver 6.x — NOT Mongoose.
- BaseRepository for generic CRUD.
- Zod for validation (not Mongoose schemas).
- `ObjectId` for all `_id` operations.
- Pino for structured logging.
