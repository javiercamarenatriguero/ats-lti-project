# AGENTS.md — Context for GitHub Copilot

## Project Description

**LTI (Laboral Talent Tracking System)** is an ATS (Applicant Tracking System) built with **DDD (Domain-Driven Design)** architecture and **TDD (Test-Driven Development)** methodology.

- **Backend:** Node.js + Express 5 + PostgreSQL (raw `pg` driver)
- **Frontend:** React 19 + Vite 7
- **Language:** TypeScript 5.9 (strict mode) on both layers
- **Tests:** Vitest 3 + Supertest (backend only for now)
- **DB Container:** Docker Compose with PostgreSQL 16-alpine

---

## Essential Commands

### Backend (`/backend`)
```bash
npm run dev        # Start server with ts-node-dev (hot-reload) on :3000
npm run stop       # Kill the process occupying port 3000
npm run tdd        # Vitest in watch mode (TDD development)
npm run test       # Vitest single run
npm run test:cov   # Test coverage with V8
npm run build      # Compile with tsc → dist/
npm run start      # Run compiled build
```

### Frontend (`/frontend`)
```bash
npm run dev        # Vite dev server on :5173
npm run stop       # Kill the process occupying port 5173
npm run build      # tsc -b && vite build
npm run lint       # ESLint 9
npm run preview    # Preview production build
```

### Docker
```bash
docker compose up -d    # Start PostgreSQL
docker compose down     # Stop and remove containers
```

---

## Backend Architecture (DDD Hexagonal)

### Core Principle
**The domain does not depend on anything external.** Dependencies always point inward: `interfaces → infrastructure → application → domain`.

### Module Structure

Every business module follows this fixed structure:

```
modules/<name>/
├── domain/
│   ├── entities/        # Entities and Aggregates with pure business logic
│   ├── value-objects/   # Immutable value objects (e.g. Email, CandidateId)
│   ├── events/          # Domain events (e.g. CandidateCreated)
│   ├── repositories/    # Repository interfaces (output ports)
│   └── services/        # Domain services (logic that doesn't fit in entities)
├── application/
│   ├── use-cases/       # Use cases (one file per use case)
│   ├── dto/             # Input/output DTOs for use cases
│   └── ports/           # Input port interfaces (if used)
├── infrastructure/
│   ├── controllers/     # HTTP controllers (adapt Request/Response → DTO)
│   ├── repositories/    # Repository implementations (PostgreSQL)
│   ├── mappers/         # Transform Entity ↔ DB row ↔ DTO
│   └── persistence/     # SQL queries or data access classes
└── interfaces/
    └── http/
        ├── routes/      # Express route definitions (grouped by module)
        └── validators/  # HTTP input validation (zod, joi, or manual)
```

### Business Modules
- `candidates/` — Candidates
- `jobs/` — Job offers
- `applications/` — Applications (candidate ↔ job relationship)
- `interviews/` — Interviews
- `users/` — System users (recruiters, managers)

### Shared
```
shared/
├── domain/          # Base types (Entity, ValueObject, DomainEvent, etc.)
├── application/     # Base use case classes, application errors
└── infrastructure/
    ├── config/      # Shared configuration
    ├── db/          # Reusable DB helpers
    ├── http/        # Shared middleware (error handler, etc.)
    └── logger/      # Centralized logger
```

---

## Backend Development Rules

### 1. TDD is mandatory
- Write the test **before** the implementation.
- Use `npm run tdd` for the Red → Green → Refactor cycle.
- Every use case must have a unit test in `__tests__/` or alongside the file.
- HTTP integration tests use Supertest + repository mocks.

### 2. Naming Conventions
| Type | Pattern | Example |
|------|--------|----------|
| Entity | `PascalCase` | `Candidate`, `Job` |
| Value Object | `PascalCase` | `Email`, `CandidateId` |
| Use Case | `VerbNounUseCase` | `CreateCandidateUseCase` |
| Repository interface | `I<Name>Repository` | `ICandidateRepository` |
| Repository impl | `Postgres<Name>Repository` | `PostgresCandidateRepository` |
| Controller | `<Name>Controller` | `CandidateController` |
| DTO | `<Name>Dto` | `CreateCandidateDto` |
| Mapper | `<Name>Mapper` | `CandidateMapper` |
| Test files | `*.spec.ts` | `createCandidate.spec.ts` |

### 3. TypeScript strict
- `strict: true` — no implicit `any`, no unchecked `null`.
- `exactOptionalPropertyTypes: true` — optional props are exact.
- `noUncheckedIndexedAccess: true` — array/object access returns `T | undefined`.
- Always use explicit types on public functions; infer on local variables.

### 4. Error Handling
- Domain errors are **custom classes** extending `Error`, never plain strings.
- Use cases return explicit types; they do not throw HTTP exceptions.
- Controllers are the only layer that transforms domain errors into HTTP responses (4xx/5xx).

### 5. Database
- Use the `pg` driver directly (no ORM). SQL must be explicit and readable.
- The pool is a singleton exported from `src/db/pool.ts`.
- Repositories receive the pool as a dependency (dependency injection).
- Migrations will live in `db/migrations/` (yet to be defined).

### 6. HTTP Routes
- Each module's routes are registered in `interfaces/http/routes/`.
- `src/index.ts` imports and mounts each module's router.
- Use semantic HTTP verbs: `POST` create, `GET` read, `PUT/PATCH` update, `DELETE` remove.
- Base prefix: `/api/v1/<module>` (e.g. `/api/v1/candidates`).

---

## Frontend Architecture (Feature-based)

### Target Structure

```
frontend/src/
├── features/
│   ├── candidates/
│   │   ├── components/   # React components for the feature
│   │   ├── hooks/        # Logic and state (useQuery, useState, etc.)
│   │   ├── services/     # REST API calls to the backend
│   │   ├── types/        # TypeScript types for the frontend domain
│   │   └── pages/        # Pages/routes for the feature
│   ├── jobs/
│   ├── applications/
│   ├── interviews/
│   └── users/
└── shared/
    ├── components/       # Reusable components (Button, Modal, etc.)
    ├── hooks/            # Generic hooks
    └── utils/            # Utilities (formatters, helpers)
```

### Frontend Development Rules

1. **One component per file.** The filename must match the component name.
2. **Functional components** only, using hooks. No class components.
3. **Typed props** with explicit interfaces or types. Never use `any`.
4. **Services** (`services/`) are the only functions that call the API. Components must not call `fetch` directly.
5. **Hooks** encapsulate logic: they call the service and manage loading/error/data state.
6. **Styles:** CSS Modules or Tailwind (TBD); for now, plain CSS or `App.css`.
7. **StrictMode** is enabled — assume effects run twice in development.
8. The frontend calls the backend at `http://localhost:3000` (no proxy configured yet).

---

## Environment Variables

Create `/backend/.env` (do not commit):
```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
POSTGRES_USER=ats_user
POSTGRES_PASSWORD=ats_password
POSTGRES_DB=ats_db
```

These values must match those in `docker-compose.yml`.

---

## Available Endpoints

| Method | Route | Description |
|--------|-------|-------------|
| `GET` | `/health` | Server status |
| `GET` | `/health/db` | Database connection status |

---

## Workflow for Adding a New Feature

### Backend (example: create a candidate)

1. **Domain:** Create `Candidate` entity + `CandidateId` value object in `domain/entities/` and `domain/value-objects/`.
2. **Repository interface:** Define `ICandidateRepository` in `domain/repositories/`.
3. **DTO:** Create `CreateCandidateDto` in `application/dto/`.
4. **Use Case:** Implement `CreateCandidateUseCase` in `application/use-cases/` — **write the test first**.
5. **Repository impl:** Implement `PostgresCandidateRepository` in `infrastructure/repositories/`.
6. **Controller:** Create `CandidateController` in `infrastructure/controllers/`.
7. **Router:** Define routes in `interfaces/http/routes/candidateRoutes.ts`.
8. **Register:** Import and mount the router in `src/index.ts`.

### Frontend (example: list candidates)

1. **Types:** Define `Candidate` type in `features/candidates/types/`.
2. **Service:** Create `candidateService.ts` with the `GET /api/v1/candidates` call.
3. **Hook:** Create `useCandidates.ts` that uses the service and manages state.
4. **Component:** Create `CandidateList.tsx` that uses the hook.
5. **Page:** Create `CandidatesPage.tsx` that composes the components.
6. **Routing:** Add the route to the app router (once react-router is configured).

---

## Important Constraints

- **Do not use an ORM** (Prisma, TypeORM, etc.) — the project uses `pg` directly with explicit SQL.
- **Do not add global state libraries** (Redux, Zustand) without consensus — evaluate whether React Context is sufficient.
- **Do not break DDD architecture**: the `domain/` layer must never import from `infrastructure/` or `interfaces/`.
- **Do not commit `.env`** or credentials.
- **Keep tests green** before every commit.
