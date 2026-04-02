---
name: version-control
type: knowledge
version: 1.0.0
agent: CodeActAgent
triggers:
  - git
  - commit
  - ci
  - docker
  - deploy
---

# Version Control — MongoDB + Express

## Commits

- `feat(users): add text search with BaseRepository`
- `fix(db): handle duplicate key error 11000`
- `index: add compound index on users.email`

## CI Pipeline

```bash
npm ci
npx tsc --noEmit
npx biome check .
npx vitest run      # Uses mongodb-memory-server
npm run build
```

## Docker Compose

```yaml
services:
  app:
    build: .
    ports: ["3000:3000"]
    environment:
      MONGODB_URI: mongodb://mongo:27017/myapp
    depends_on: [mongo]

  mongo:
    image: mongo:7
    ports: ["27017:27017"]
    volumes:
      - mongo-data:/data/db

volumes:
  mongo-data:
```

## .gitignore

```
node_modules/
dist/
.env
```

## Environment

```bash
# .env
MONGODB_URI=mongodb://localhost:27017/myapp
PORT=3000
```
