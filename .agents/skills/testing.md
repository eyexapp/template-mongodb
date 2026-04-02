---
name: testing
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers:
  - test
  - vitest
  - mongodb memory server
  - integration test
---

# Testing — MongoDB (Vitest + mongodb-memory-server)

## Unit Tests (Mock Repository)

```typescript
import { describe, it, expect, vi } from "vitest";

describe("UserService", () => {
  const mockRepo = {
    findByEmail: vi.fn(),
    create: vi.fn(),
    findById: vi.fn(),
  };

  const service = new UserService(mockRepo as any);

  it("should create user", async () => {
    mockRepo.findByEmail.mockResolvedValue(null);
    mockRepo.create.mockResolvedValue("new-id");

    const id = await service.create({ name: "Alice", email: "a@b.com", password: "pass" });
    expect(id).toBe("new-id");
  });
});
```

## Integration Tests (mongodb-memory-server)

```typescript
import { MongoMemoryServer } from "mongodb-memory-server";
import { MongoClient } from "mongodb";

let mongod: MongoMemoryServer;
let client: MongoClient;

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  client = new MongoClient(mongod.getUri());
  await client.connect();
});

afterAll(async () => {
  await client.close();
  await mongod.stop();
});

describe("UserRepository", () => {
  it("should insert and find user", async () => {
    const db = client.db("test");
    const repo = new UserRepository(db);

    const id = await repo.create({
      name: "Alice",
      email: "alice@test.com",
      passwordHash: "hash",
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const user = await repo.findById(id);
    expect(user?.name).toBe("Alice");
  });

  it("should enforce unique email", async () => {
    const db = client.db("test");
    await db.collection("users").createIndex({ email: 1 }, { unique: true });

    await expect(
      db.collection("users").insertOne({ email: "dup@test.com" })
    ).resolves.toBeDefined();

    await expect(
      db.collection("users").insertOne({ email: "dup@test.com" })
    ).rejects.toThrow();
  });
});
```

## Rules

- `mongodb-memory-server` for integration tests (in-memory MongoDB).
- Mock repositories for service unit tests.
- Test indexes and unique constraints in integration tests.
- `npx vitest run` for all tests.
