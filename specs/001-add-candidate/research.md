# Research: Añadir Candidato al Sistema

**Branch**: `001-add-candidate` | **Date**: 2026-03-13
**Input**: Technical Context from `plan.md`, spec unknowns

## Decision 1 — File Upload Middleware

- **Decision**: Use `multer` for handling `multipart/form-data` in Express.
- **Rationale**: `multer` is the de-facto standard for Express file uploads. It has
  excellent TypeScript typings (`@types/multer`), is actively maintained, and integrates
  naturally with Express middleware chains. It supports disk storage (writing directly to
  `backend/uploads/`) and in-memory storage, and provides built-in file-size and
  MIME-type filtering hooks.
- **Alternatives considered**:
  - `busboy` directly — lower-level, requires more boilerplate; no advantage at this
    scale.
  - `formidable` — popular but more complex API for simple cases.

## Decision 2 — CV File Storage Location

- **Decision**: Store CV files on the local filesystem at `backend/uploads/` (relative
  to the backend package root). The file path is persisted in the `CvDocument.storagePath`
  field.
- **Rationale**: Simplest approach consistent with Principle VI (Infrastructure as Code).
  The `uploads/` directory can be mounted as a Docker volume for persistence. It is
  easily replaced with an object-storage integration in a future amendment without
  changing the API contract.
- **Alternatives considered**:
  - Store as binary BLOB in PostgreSQL — increases DB size significantly and complicates
    streaming downloads; rejected for MVP.
  - Cloud storage (S3-compatible) — appropriate for production scale but adds
    configuration complexity and external dependencies not warranted for an MVP.

## Decision 3 — Frontend Form Management

- **Decision**: Use `react-hook-form` for all form state, validation, and submission
  handling in the React frontend.
- **Rationale**: `react-hook-form` provides excellent TypeScript inference, minimal
  re-renders (uncontrolled inputs by default), and a clean API for both synchronous
  and asynchronous validation. It is compatible with React 18 and Create React App
  without ejecting. Inline error messages are first-class citizens.
- **Alternatives considered**:
  - Formik — popular but more verbose and heavier; shows more re-renders than
    `react-hook-form`.
  - Manual `useState` per field — error-prone for complex forms with dynamic sections
    (education/work-experience arrays); rejected.

## Decision 4 — Dynamic Form Arrays (Education / Work Experience)

- **Decision**: Use `react-hook-form`'s `useFieldArray` hook to manage repeatable
  education and work-experience entries.
- **Rationale**: `useFieldArray` handles append/remove operations, maintains key
  stability, and keeps the entire form state unified. No additional library needed.
- **Alternatives considered**:
  - Separate local state arrays — duplicates state management and loses integration
    with React Hook Form's validation lifecycle.

## Decision 5 — API Routing Structure

- **Decision**: Create a dedicated Express `Router` at `backend/src/routes/candidates.ts`
  and mount it on `/api/candidates` in `index.ts`.
- **Rationale**: Keeps `index.ts` clean (single responsibility: server setup). Each
  resource gets its own router file, consistent with Express best practices. Swagger
  JSDoc comments live in the router file alongside the route handlers.
- **Alternatives considered**:
  - Inline routes in `index.ts` — acceptable for one or two routes but does not scale;
    rejected for consistency.

## Decision 6 — Swagger / OpenAPI Setup

- **Decision**: Configure `swagger-jsdoc` with a root API definition in `index.ts` and
  per-route JSDoc `@swagger` comments in `routes/candidates.ts`. Serve the UI at
  `/api-docs`.
- **Rationale**: `swagger-jsdoc` and `swagger-ui-express` are already present in
  `package.json`. Co-locating annotations with routes keeps contracts and implementation
  in sync (Principle IV).
- **Alternatives considered**:
  - Separate `openapi.yaml` file — useful for large APIs; overhead not warranted here.

## Decision 7 — CORS

- **Decision**: Enable CORS in the backend for requests originating from
  `http://localhost:3000` (React dev server) using the `cors` npm package.
- **Rationale**: Browser same-origin policy will block the React app (port 3000) from
  calling the Express API (port 3010) without explicit CORS headers. The `cors` package
  is the standard Express solution.
- **Alternatives considered**:
  - Manual `Access-Control-*` headers — works but is boilerplate; `cors` is cleaner
    and already familiar in the ecosystem.

## Decision 8 — Input Validation Strategy

- **Decision**: Validate candidate payload on the server using inline checks in
  `candidateService.ts`. Return structured error objects `{ error, fields }`.
- **Rationale**: Server-side validation is non-negotiable (never trust the client).
  Inline checks in the service layer keep the validation logic co-located with the
  business logic. No validation library is introduced to keep dependencies minimal for
  an MVP. Frontend performs the same checks client-side with React Hook Form for
  responsiveness.
- **Alternatives considered**:
  - `zod` or `joi` schema validation — appropriate as the API grows; deferred to a
    future amendment.

## Resolved Unknowns

All items from Technical Context were resolvable from existing project dependencies and
standard Node.js/React patterns. No external NEEDS CLARIFICATION items remain.
