---
name: security-performance
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers:
  - security
  - performance
  - index
  - aggregation
  - injection
---

# Security & Performance — MongoDB

## Performance

### Indexes

```typescript
// Single field
await collection.createIndex({ email: 1 }, { unique: true });

// Compound index
await collection.createIndex({ status: 1, createdAt: -1 });

// Text search
await collection.createIndex({ name: "text", bio: "text" });

// TTL (auto-delete after 30 days)
await collection.createIndex({ createdAt: 1 }, { expireAfterSeconds: 2592000 });
```

### Projection (Fetch Only Needed Fields)

```typescript
const users = await collection.find({}, {
  projection: { name: 1, email: 1, _id: 1 }
}).toArray();
```

### Pagination (Cursor-Based)

```typescript
async function paginatedFind(lastId?: string, limit = 20) {
  const filter = lastId ? { _id: { $gt: new ObjectId(lastId) } } : {};
  return collection.find(filter).sort({ _id: 1 }).limit(limit).toArray();
}
```

### Connection Pooling

```typescript
const client = new MongoClient(uri, {
  maxPoolSize: 50,
  minPoolSize: 5,
  maxIdleTimeMS: 30000,
});
```

### Aggregation Pipeline Optimization

```typescript
// ✅ $match first to reduce pipeline data
const pipeline = [
  { $match: { status: "active" } },      // Filter early
  { $project: { name: 1, email: 1 } },   // Reduce fields
  { $sort: { name: 1 } },                // Sort
  { $limit: 20 },                        // Limit
];
```

## Security

### NoSQL Injection Prevention

```typescript
// ✅ Zod validates input — prevents operator injection
const input = CreateUserSchema.parse(req.body);
// { email: "test@test.com" } — safe string, not { $gt: "" }

// ❌ NEVER pass raw user input to queries
collection.find({ email: req.body.email }); // Could be { $gt: "" }

// ✅ Always validate/sanitize first
const email = z.string().email().parse(req.body.email);
collection.find({ email }); // Safe
```

### Authentication

```typescript
// Connect with auth
const client = new MongoClient("mongodb://user:pass@host:27017/myapp?authSource=admin");
```

### Field-Level Encryption

```typescript
// Use MongoDB Client-Side Field Level Encryption for PII
const encryptedClient = new MongoClient(uri, {
  autoEncryption: {
    keyVaultNamespace: "encryption.__dataKeys",
    kmsProviders: { local: { key: masterKey } },
    schemaMap: encryptedFieldsMap,
  },
});
```

### Network Security

- Enable TLS: `mongodb+srv://` or `?tls=true`.
- IP whitelist in Atlas / firewall rules.
- Use connection string from environment variables, never hardcode.
