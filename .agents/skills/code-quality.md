---
name: code-quality
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers:
  - code quality
  - naming
  - zod
  - validation
  - patterns
---

# Code Quality — MongoDB + TypeScript

## Naming Conventions

| Element | Convention | Example |
|---------|-----------|---------|
| Collection | plural camelCase | `users`, `blogPosts` |
| Document type | PascalCase + Document | `UserDocument` |
| Repository | PascalCase + Repository | `UserRepository` |
| Index | descriptive | `email_unique`, `text_search` |

## Zod Validation (Not Mongoose)

```typescript
import { z } from "zod";

export const CreateUserSchema = z.object({
  name: z.string().min(1).max(100),
  email: z.string().email(),
  password: z.string().min(8),
});

export const UpdateUserSchema = CreateUserSchema.partial();

export type CreateUserInput = z.infer<typeof CreateUserSchema>;
```

## Document Types

```typescript
import { ObjectId } from "mongodb";

export interface UserDocument {
  _id?: ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}
```

## Aggregation Pipelines

```typescript
async function getUserStats() {
  return getDb().collection("users").aggregate([
    { $match: { active: true } },
    { $group: {
      _id: "$role",
      count: { $sum: 1 },
      avgAge: { $avg: "$age" },
    }},
    { $sort: { count: -1 } },
  ]).toArray();
}
```

## Error Handling

```typescript
import { MongoServerError } from "mongodb";

try {
  await userRepo.create(userData);
} catch (error) {
  if (error instanceof MongoServerError && error.code === 11000) {
    throw new ConflictError("Email already exists");
  }
  throw error;
}
```

## Index Creation

```typescript
async function createIndexes() {
  const db = getDb();
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await db.collection("users").createIndex({ name: "text", email: "text" });
  await db.collection("users").createIndex({ createdAt: -1 });
}
```
