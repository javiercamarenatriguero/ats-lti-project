---
name: backend
description: Implement a new backend feature end-to-end following the project's DDD architecture. Use when a developer needs to add a new resource, endpoint, or domain concept to the Express/Prisma backend — from domain entity to HTTP route, including schema migration and tests.
---

# Backend Feature Builder

Read `.github/agents/backend.agent.md` first. It defines the architecture, layer rules, and non-negotiable conventions. Everything below is the workflow to apply them.

---

## Workflow

### 1. Domain layer — `src/domain/<feature>/`

Define what the feature *is*, ignoring HTTP and DB entirely.

- **Entity / Aggregate root** — validates invariants in the constructor, throws `AppError`.
- **Value objects** — for fields with format rules (email, phone, monetary amount…).
- **Repository interface** — `I<Feature>Repository` with the methods this feature needs (`save`, `findById`, `findAll`, `existsBy<Field>`…).
- **Domain errors** — typed subclasses of `AppError` with fixed status codes (404, 409…).

### 2. Application layer — `src/application/<feature>/`

Define what the feature *does*, one class per operation.

- **Use cases** — `Create<Feature>UseCase`, `Get<Feature>ByIdUseCase`, etc. Constructor receives `I<Feature>Repository`. Accepts a DTO, returns a DTO.
- **DTOs** — plain interfaces in `dto/`; no class instances, no Prisma types.
- **Mapper** — static methods to convert domain objects → response DTOs.

### 3. Infrastructure layer — `src/infrastructure/persistence/`

Wire the domain to the database.

- **Prisma model** — add to `prisma/schema.prisma`.
- **Migration** — `npx prisma migrate dev --name <desc>`.
- **Repository implementation** — `Prisma<Feature>Repository` implements `I<Feature>Repository`.
- **Prisma mapper** — converts Prisma records ↔ domain objects.

### 4. Interfaces layer — `src/interfaces/http/`

Expose the feature over HTTP.

- **Controller** — thin class; each method: parse request → call use case → send response.
- **Router factory** — `create<Feature>Router(repo?: I<Feature>Repository): Router`; register routes and Swagger JSDoc annotations here.
- **Middleware** — add only if the feature needs it (e.g. file upload, auth).
- Wire the router into `src/index.ts`.

### 5. Tests — `src/tests/`

- **Use-case unit tests** — mock `I<Feature>Repository`; test happy path + each error branch.
- **HTTP integration tests** — use the router factory with a mock repo; test status codes and response shapes.

---

## Example: adding a "Job Position" feature

> This shows what files to create — not their full contents.

```
domain/jobPosition/
  JobPosition.ts            ← entity: validates title non-empty, throws AppError(400)
  IJobPositionRepository.ts ← interface: save, findById, findAll
  errors/JobPositionErrors.ts ← JobPositionNotFoundError extends AppError (404)

application/jobPosition/
  CreateJobPositionUseCase.ts
  GetJobPositionByIdUseCase.ts
  GetAllJobPositionsUseCase.ts
  JobPositionMapper.ts
  dto/CreateJobPositionDTO.ts
  dto/JobPositionResponseDTO.ts

infrastructure/persistence/
  PrismaJobPositionRepository.ts
  JobPositionPrismaMapper.ts

interfaces/http/
  controllers/JobPositionController.ts
  routes/jobPositions.ts     ← createJobPositionRouter(repo?) + Swagger JSDoc

tests/
  createJobPositionUseCase.test.ts
  jobPositions.test.ts       ← HTTP tests with mock repo

prisma/schema.prisma         ← add JobPosition model
prisma/migrations/<ts>_add_job_position/migration.sql
```

**Endpoints registered:**

| Method | Path | Status |
|---|---|---|
| `POST` | `/api/job-positions` | `201` · `400` · `409` |
| `GET` | `/api/job-positions` | `200` |
| `GET` | `/api/job-positions/:id` | `200` · `404` |

---

## Checklist before opening a PR

- [ ] Domain objects throw typed errors — no raw `throw new Error(...)`.
- [ ] Use cases receive and return DTOs only — no Prisma types crossing the boundary.
- [ ] Every route has a Swagger JSDoc annotation.
- [ ] Every schema change has a committed migration.
- [ ] `npm test` passes with no regressions.
- [ ] No `any` without an inline justification comment.
