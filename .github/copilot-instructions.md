# AI4Devs-lab-ides-202602-Seniors Development Guidelines

Last updated: 2026-03-15

## Active Technologies

### Backend (`backend/`)
- **Runtime**: Node.js + Express 4
- **Language**: TypeScript 4.9
- **ORM**: Prisma 5 (PostgreSQL via Docker)
- **File uploads**: multer (10 MB limit, PDF/DOCX only — stored in `backend/uploads/`)
- **API docs**: swagger-jsdoc + swagger-ui-express (Swagger UI at `/api-docs`)
- **Tests**: Jest + ts-jest + Supertest

### Frontend (`frontend/`)
- **Framework**: React 18 (Create React App)
- **Language**: TypeScript 4.9
- **Forms**: react-hook-form
- **Tests**: Jest + React Testing Library

### Infrastructure
- **Database**: PostgreSQL 14 (Docker — `docker-compose.yml` at repo root)
- **Backend port**: 3010 | **Frontend port**: 3000

## Architecture: Domain-Driven Design (DDD)

The project follows a **pragmatic DDD** layered architecture.

### DDD Layers (Backend)

| Layer | Responsibility |
|---|---|
| `domain/` | Aggregates, entities, value objects, repository interfaces, domain errors |
| `application/` | Use cases, DTOs, mappers — orchestrates domain, no HTTP/DB concerns |
| `infrastructure/` | Prisma repository implementations, DB client |
| `interfaces/` | Express controllers, routes, file upload middleware |

**Dependency rule**: each layer may only depend on layers *below* it (`interfaces → application → domain`; `infrastructure → domain`).

## Project Structure

```text
backend/
├── prisma/
│   ├── schema.prisma          # Models: User, Candidate, Education, WorkExperience, CvDocument
│   └── migrations/            # Prisma migration files
├── uploads/                   # CV file storage (git-ignored)
└── src/
    ├── index.ts               # Express app entry: CORS, Swagger, routes
    ├── domain/
    │   └── candidate/
    │       ├── Candidate.ts               # Aggregate root
    │       ├── Education.ts               # Child entity
    │       ├── WorkExperience.ts          # Child entity
    │       ├── CvDocument.ts              # Value object
    │       ├── ICandidateRepository.ts    # Repository interface
    │       ├── valueObjects/
    │       │   └── Email.ts               # Email value object (validates + normalises)
    │       └── errors/
    │           └── CandidateErrors.ts     # AppError, DuplicateEmailError, CandidateNotFoundError
    ├── application/
    │   └── candidate/
    │       ├── CreateCandidateUseCase.ts
    │       ├── GetCandidateByIdUseCase.ts
    │       ├── CandidateMapper.ts         # Candidate domain → CandidateResponseDTO
    │       └── dto/
    │           ├── CreateCandidateDTO.ts
    │           └── CandidateResponseDTO.ts
    ├── infrastructure/
    │   ├── prismaClient.ts                # Shared PrismaClient singleton
    │   └── persistence/
    │       ├── PrismaCandidateRepository.ts  # Implements ICandidateRepository
    │       └── CandidatePrismaMapper.ts      # Prisma model → domain objects
    ├── interfaces/
    │   ├── middleware/
    │   │   └── upload.ts                  # multer config (10 MB, PDF/DOCX filter)
    │   └── http/
    │       ├── controllers/
    │       │   └── CandidateController.ts # Handles HTTP, delegates to use cases
    │       └── routes/
    │           └── candidates.ts          # POST /api/candidates, GET /api/candidates/:id + Swagger docs
    └── tests/
        ├── app.test.ts
        ├── candidates.test.ts             # HTTP integration tests (inject mock repo via createCandidateRouter)
        ├── createCandidateUseCase.test.ts
        └── getCandidateByIdUseCase.test.ts

frontend/
└── src/
    ├── App.tsx                # Root component — renders dashboard + candidate feature
    ├── features/
    │   └── candidate/         # Feature slice: all candidate-related code co-located
    │       ├── components/
    │       │   ├── AddCandidateButton.tsx
    │       │   ├── AddCandidateForm.tsx
    │       │   └── AddCandidateForm.css
    │       ├── services/
    │       │   └── candidateApiService.ts  # API calls to backend /api/candidates
    │       └── tests/
    │           └── AddCandidateForm.test.tsx
    └── tests/
        └── App.test.tsx

specs/
└── 001-add-candidate/         # Feature spec, plan, data model, API contracts
    ├── spec.md
    ├── plan.md
    ├── data-model.md
    ├── contracts/candidates.md
    └── tasks.md
```

## Commands

```bash
# Start infrastructure
docker-compose up -d

# Backend
cd backend && npm install
npx prisma migrate dev          # apply migrations
npm run dev                     # start dev server (port 3010)
npm test                        # run Jest tests

# Frontend
cd frontend && npm install
npm start                       # start dev server (port 3000)
npm test                        # run Jest + RTL tests
```

## Code Style

- TypeScript strict mode in both tiers — no `any` without inline justification comment
- ESLint + Prettier enforced in backend; react-app ESLint config in frontend
- **DDD layering enforced**: routes → controller → use case → domain; no DB access above infrastructure
- Domain objects throw `AppError` (with `statusCode`) for validation failures — controller catches and maps to HTTP status
- Repository interface (`ICandidateRepository`) lives in `domain/`; Prisma implementation in `infrastructure/`
- Use cases receive DTOs and return DTOs (never domain objects or Prisma models)
- `createCandidateRouter(repo?)` accepts an optional `ICandidateRepository` for test injection
- Swagger JSDoc annotations MUST be added before frontend consumes an endpoint (annotations in `interfaces/http/routes/*.ts`)
- Every Prisma schema change MUST include a migration (`npx prisma migrate dev --name <desc>`)
- New features follow the **feature slice** pattern in frontend: `src/features/<feature>/components|services|tests/`

## Recent Changes

### feat(001-add-candidate) — 2026-03-13
Implemented Add Candidate feature end-to-end:
- Extended Prisma schema with `Candidate`, `Education`, `WorkExperience`, `CvDocument` models
- Added migration `20260313105032_add_candidate_model`
- Backend: `POST /api/candidates` (multipart/form-data with CV upload) and `GET /api/candidates/:id` with Swagger docs
- Frontend: `AddCandidateForm` (React Hook Form) + `AddCandidateButton` wired to the backend API
- Test coverage: `candidateService.test.ts`, `candidates.test.ts` (backend); `AddCandidateForm.test.tsx` (frontend)
Migrated to pragmatic DDD architecture:
- **Backend**: reorganised into `domain/`, `application/`, `infrastructure/`, `interfaces/` layers
  - `Candidate` aggregate root with `Education`, `WorkExperience`, `CvDocument` child entities and `Email` value object
  - `ICandidateRepository` interface in domain; `PrismaCandidateRepository` in infrastructure
  - `CreateCandidateUseCase` and `GetCandidateByIdUseCase` in application layer
  - `CandidateController` and `createCandidateRouter` (factory with repo injection) in interfaces layer
  - `AppError` hierarchy with `Object.setPrototypeOf` fix for ES5 `instanceof` checks
- **Frontend**: moved to feature-slice layout — `src/features/candidate/components|services|tests/`
- Tests: migrated to match DDD structure; HTTP tests use repo injection instead of service mocks

<!-- MANUAL ADDITIONS START -->
<!-- MANUAL ADDITIONS END -->
