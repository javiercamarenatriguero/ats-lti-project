---

description: "Task list for feature: Añadir Candidato al Sistema"
---

# Tasks: Añadir Candidato al Sistema

**Input**: Design documents from `/specs/001-add-candidate/`
**Prerequisites**: plan.md ✅ spec.md ✅ research.md ✅ data-model.md ✅ contracts/ ✅ quickstart.md ✅

**Tests**: Included — required by Constitution Principle V (Jest + Supertest for backend;
React Testing Library for frontend).

**Architecture**: Pragmatic DDD — `domain/` → `application/` → `infrastructure/` + `interfaces/`.
Dependency rule: outer layers depend on inner; inner layers never import from outer.

**Organization**: 3 groups — Foundation, Backend, Frontend.

## Format: `[ID] [P?] [Group?] Description`

- **[P]**: Can run in parallel (different files, no dependencies on incomplete tasks)
- **[G]**: Which group this task belongs to (G1, G2, G3)
- Include exact file paths in all descriptions

---

## Group 1: Foundation — Domain, Infrastructure & Shared Setup

**Purpose**: Install dependencies, define the database schema, build the domain model, and
wire up shared infrastructure. Everything that G2 and G3 depend on.

**Dependency rule**: G2 and G3 cannot start until this group is complete.

### 1.1 Project Setup

- [x] T001 [P] Create `backend/uploads/` directory and add `uploads/` to `backend/.gitignore`
- [x] T002 [P] Install backend packages: `npm install multer cors && npm install --save-dev @types/multer @types/cors`
- [x] T003 [P] Install frontend package: `npm install react-hook-form`

### 1.2 Database Schema

- [x] T004 Extend `backend/prisma/schema.prisma` — add `Candidate`, `Education`, `WorkExperience`, and `CvDocument` models as specified in `specs/001-add-candidate/data-model.md`; preserve the existing `User` model
- [x] T005 Run `npx prisma migrate dev --name add-candidate-model` then `npx prisma generate`

### 1.3 Domain Layer (`backend/src/domain/candidate/`)

- [x] T006 [P] Create `errors/CandidateErrors.ts` — `AppError` (base, with `statusCode`), `DuplicateEmailError` (409), `CandidateNotFoundError` (404); apply `Object.setPrototypeOf(this, new.target.prototype)` in each constructor to fix ES5 `instanceof` checks
- [x] T007 [P] Create `valueObjects/Email.ts` — validates format with regex, normalises to lowercase, throws `AppError(400)` on invalid input
- [x] T008 [P] Create `Education.ts` — child entity with optional `id`; throws `AppError(400)` when `endYear < startYear`
- [x] T009 [P] Create `WorkExperience.ts` — child entity with optional `id`; parses `startDate`/`endDate` as `Date`; throws `AppError(400)` when `endDate < startDate` or dates are invalid
- [x] T010 [P] Create `CvDocument.ts` — value object holding `storagePath`, `originalFilename`, `mimeType`, `fileSize`, `uploadedAt`
- [x] T011 Create `Candidate.ts` — aggregate root; throws `AppError(400)` when `firstName` or `lastName` is blank; trims names and phone/address; owns `Education[]`, `WorkExperience[]`, and optional `CvDocument`
- [x] T012 Create `ICandidateRepository.ts` — interface with `save(candidate)`, `findById(id)`, `findAll()`, `existsByEmail(email)`

### 1.4 Infrastructure Layer (`backend/src/infrastructure/`)

- [ ] T013 [P] Create `prismaClient.ts` — exports shared `PrismaClient` singleton
- [ ] T014 Create `persistence/CandidatePrismaMapper.ts` — static `toDomain(raw)` maps Prisma result (with all relations) to `Candidate` domain object using `Email`, `Education`, `WorkExperience`, `CvDocument` constructors
- [ ] T015 Create `persistence/PrismaCandidateRepository.ts` — implements `ICandidateRepository`; `save` uses `prisma.candidate.create` with nested creates; `findById` and `findAll` use `include` for all relations (ordered by `createdAt desc`); `existsByEmail` uses `findUnique`

**Checkpoint G1**: Domain compiles without errors (`npx tsc --noEmit`). Prisma migration applied. Repository interface and implementation in place.

---

## Group 2: Backend — Application & Interfaces Layers

**Purpose**: Use cases, controller, routes, Swagger docs, and upload middleware. Produces the
full REST API consumable by the frontend.

**Depends on**: Group 1 complete (domain + infrastructure).

### 2.1 Application Layer (`backend/src/application/candidate/`)

- [ ] T016 [P] Create `dto/CreateCandidateDTO.ts` and `dto/CandidateResponseDTO.ts` — typed DTOs for input and output; `CandidateResponseDTO` never exposes `storagePath`
- [ ] T017 Create `CandidateMapper.ts` — static `toResponseDTO(candidate)` maps domain `Candidate` to `CandidateResponseDTO`; serialises `Date` fields to ISO strings
- [ ] T018 Create `CreateCandidateUseCase.ts` — checks `existsByEmail`, builds domain objects, calls `repo.save`, returns DTO; validation errors propagate naturally from domain constructors
- [ ] T019 [P] Create `GetCandidateByIdUseCase.ts` — calls `repo.findById`, throws `CandidateNotFoundError` if null, returns DTO
- [ ] T020 [P] Create `GetAllCandidatesUseCase.ts` — calls `repo.findAll`, maps results to DTOs array

### 2.2 Interfaces Layer (`backend/src/interfaces/`)

- [ ] T021 Create `middleware/upload.ts` — multer disk-storage config: `UPLOADS_DIR` env-var destination, random suffix filename, PDF/DOCX MIME filter, 10 MB size limit
- [ ] T022 Create `http/controllers/CandidateController.ts` — `getAll`, `create`, `getById` methods; parses `educations`/`workExperiences` JSON strings from multipart body; catches `AppError` → maps `statusCode` to HTTP status; unknown errors → 500
- [ ] T023 Create `http/routes/candidates.ts` — exports `createCandidateRouter(repo?: ICandidateRepository)` factory (enables test injection); wires `GET /`, `POST /`, `GET /:id`; wraps `upload.single('cv')` in inline error handler; includes all Swagger JSDoc `@swagger` annotations for the three endpoints
- [ ] T024 Update `backend/src/index.ts` — mount `candidateRouter` at `/api/candidates`; configure Swagger with `apis: ['./src/interfaces/http/routes/*.ts']`; remove duplicate `PrismaClient` instantiation

### 2.3 Backend Tests (`backend/src/tests/`)

- [ ] T025 [P] Create `createCandidateUseCase.test.ts` — mock `ICandidateRepository`; cover: all fields success, minimal fields, empty firstName (400), empty lastName (400), invalid email (400), duplicate email (409), education endYear < startYear (400), workExperience endDate < startDate (400)
- [ ] T026 [P] Create `getCandidateByIdUseCase.test.ts` — mock repo; cover: found → returns DTO, not found → throws 404
- [ ] T027 Create `candidates.test.ts` — Supertest via `createCandidateRouter(mockRepo)` mounted on a fresh Express app per test; mock `upload` middleware; cover: POST valid (201), POST missing firstName (400), POST invalid email (400), POST duplicate email (409), POST no CV (201), GET found (200), GET not found (404)

**Checkpoint G2**: `cd backend && npm test` — all 18 tests pass. Swagger UI at `http://localhost:3010/api-docs` shows GET /, POST /, GET /:id.

---

## Group 3: Frontend — Feature Slice & UI

**Purpose**: React form, API service, and UX wired to the backend. Organised as a feature
slice under `src/features/candidate/`.

**Depends on**: Group 2 complete (API contract agreed).

### 3.1 Feature Slice Structure

```text
frontend/src/features/candidate/
├── components/   ← AddCandidateButton, AddCandidateForm, AddCandidateForm.css
├── services/     ← candidateApiService.ts
└── tests/        ← AddCandidateForm.test.tsx
```

### 3.2 Tasks

- [ ] T028 [P] Create `features/candidate/services/candidateApiService.ts` — `addCandidate(payload)` builds `FormData`, POSTs to `/api/candidates`, returns `CandidateResponse`; throws descriptive `Error` for non-2xx responses
- [ ] T029 [P] Create `features/candidate/components/AddCandidateButton.tsx` — button labelled "+ Add Candidate"; accepts `onClick: () => void`; keyboard-navigable, `aria-label` set
- [ ] T030 Create `features/candidate/components/AddCandidateForm.tsx` — React Hook Form with: required `firstName`, `lastName`, `email` (format rule); optional `phone`, `address`; dynamic `educations` array via `useFieldArray` (institution, degree, startYear, endYear); dynamic `workExperiences` array via `useFieldArray` (company, jobTitle, startDate, endDate, description); file input for CV; on submit calls `addCandidate`; shows success message on resolve; shows error banner on reject
- [ ] T031 [P] Create `features/candidate/components/AddCandidateForm.css` — styles for form container, field groups, inline error text, file input, array-entry add/remove buttons, success banner (green), error banner (red), responsive at 375 px min-width
- [ ] T032 Update `frontend/src/App.tsx` — import from `features/candidate/components/`; add `useRef<HTMLElement>` on `<main>` + `useEffect` that calls `scrollIntoView({ behavior: 'smooth', block: 'start' })` when `showForm` becomes `true`
- [ ] T033 [P] Create `features/candidate/tests/AddCandidateForm.test.tsx` — RTL tests: ① renders required fields, ② empty submit shows validation errors, ③ invalid email shows format error, ④ successful submit shows confirmation, ⑤ API error shows error banner, ⑥ Add Education appends row, ⑦ Cancel calls onCancel
- [ ] T034 Update `frontend/jest.config.js` — add `src/features/` to `roots` so feature-slice tests are discovered

**Checkpoint G3**: `cd frontend && npm test -- --watchAll=false` — all 8 tests pass. Browser: click Add Candidate → page scrolls to form → submit → success message shown.

---

## Dependencies & Execution Order

```
G1 (Foundation) ──► G2 (Backend) ──► G3 (Frontend)
                          │
              T016–T020 (application)
                    │
              T021–T024 (interfaces)
                    │
              T025–T027 (tests)
```

Parallel opportunities within each group are marked `[P]`.

---

## Notes

- `[P]` tasks operate on different files — safe to parallelise within their group
- Domain constructors throw `AppError(400, ...)` — controller catches `instanceof AppError` and maps to HTTP status; no error-mapping logic in routes
- `createCandidateRouter(repo?)` accepts an optional `ICandidateRepository` — enables clean mock injection in tests without module-level jest.mock
- `storagePath` from `CvDocument` must never appear in any API response (see `contracts/candidates.md`)
- Swagger annotations live in `interfaces/http/routes/*.ts` — co-located with routes to keep contract and implementation in sync (Constitution Principle IV)
- Frontend tests discovered from both `src/tests/` and `src/features/` via updated `jest.config.js`
