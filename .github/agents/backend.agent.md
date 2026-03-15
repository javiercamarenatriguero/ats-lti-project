---
description: Backend agent. Provides the architecture rules and conventions for the Express/TypeScript/Prisma backend. For a step-by-step implementation workflow, use the `backend` skill instead.
---

## Context

Stack: Node.js · Express 4 · TypeScript 4.9 (strict) · Prisma 5 · PostgreSQL (Docker). Optional file upload support via multer. API docs at `/api-docs` (swagger-jsdoc). Tests with Jest + Supertest. Runs on port `3010`.

> To implement a new feature end-to-end, invoke the **`backend` skill** — it contains the step-by-step workflow and a concrete example. This file is the architectural reference the skill defers to.

---

## Architecture

Pragmatic **DDD** with four layers. Dependency direction is strictly one-way — a layer may only depend on layers below it:

```
interfaces/     HTTP controllers, routes, middleware
application/    Use cases, DTOs, mappers
infrastructure/ Prisma repository implementations, DB client singleton
domain/         Entities, value objects, repository interfaces, domain errors
```

| Layer | Owns | Must NOT |
|---|---|---|
| `interfaces/` | Parse HTTP request, call use case, send HTTP response | Contain business logic or touch Prisma |
| `application/` | Orchestrate domain objects to fulfil a use case | Import from `interfaces/` or Prisma |
| `infrastructure/` | Implement repository interfaces using Prisma | Import from `interfaces/` or `application/` |
| `domain/` | Express business rules, throw typed errors | Know about HTTP, Prisma, or I/O |

---

## Non-Negotiable Rules

- **No `any`** — use proper types or add an inline justification comment.
- **Every Prisma schema change** → `npx prisma migrate dev --name <desc>` and commit the migration.
- **Every endpoint** → Swagger JSDoc annotation before it is consumed.
- **Internal file paths** (e.g. storage paths) are never returned in API responses.
- **`PrismaClient`** is a singleton in `infrastructure/prismaClient.ts` — never instantiate it elsewhere.
- **Router factory** `create<Feature>Router(repo?)` — always accept an optional repository for test injection.
- **Controllers** catch `AppError` → map to `err.statusCode`; unknown errors → `500`.
- **Run `npm test`** after every change.
