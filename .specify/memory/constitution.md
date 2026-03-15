<!--
SYNC IMPACT REPORT
==================
Version change: 1.0.0 → 1.1.0
Modified principles: none
Added sections: none
Changed sections:
  - Technology Stack Constraints — added multer row and File Storage row
  - Development Workflow — added file upload constraint rule (#7)
Removed sections: N/A
Templates updated: none
Deferred TODOs: none

Previous version (1.0.0): initial ratification, 2026-03-13
-->

# LTI - Talent Tracking System Constitution

## Core Principles

### I. Full-Stack Separation

The application MUST be structured as two independent deployable units: a React frontend
(port 3000) and an Express/TypeScript backend (port 3010). Frontend code MUST NOT access
the database directly. All cross-boundary communication MUST occur exclusively through the
documented REST API. Each tier MUST be independently buildable, testable, and deployable.

### II. Type Safety (NON-NEGOTIABLE)

TypeScript MUST be used in all source files across both frontend and backend. The use of
the `any` type is PROHIBITED unless accompanied by an inline comment documenting why no
stricter type is feasible and approved by a reviewer. New code MUST not introduce
TypeScript compiler errors before merging.

### III. Data Access via ORM

All database operations MUST be performed through Prisma. Raw SQL queries are PROHIBITED
except for performance-critical scenarios that MUST be documented with a justification
comment and reviewed in the PR. Schema changes MUST be accompanied by a Prisma migration
file (`prisma/migrations/`) and MUST NOT modify the schema directly in production.

### IV. API-First Design

Every backend endpoint MUST have a Swagger/OpenAPI annotation (via `swagger-jsdoc`)
defined before or alongside its implementation. The OpenAPI spec drives frontend
integration contracts. Any breaking change to a documented endpoint MUST be versioned
(e.g., `/api/v2/...`) or accompanied by a coordinated migration across both tiers in the
same PR.

### V. Test Coverage

All new backend logic MUST be covered by Jest unit or integration tests (using Supertest
for HTTP-layer tests). All new React components MUST have at least one React Testing
Library test covering the primary user interaction. Tests MUST pass (`npm test`) in both
`backend/` and `frontend/` before any PR is merged. No feature is considered complete
until its tests are green.

### VI. Infrastructure as Code

All infrastructure (PostgreSQL database, auxiliary services) MUST be managed via
`docker-compose.yml` at the repository root. Manual environment provisioning steps are
PROHIBITED. A developer MUST be able to run the entire stack locally with
`docker-compose up -d` followed by the documented start commands in `README.md`.

## Technology Stack Constraints

The following technology choices are fixed for this project and MUST NOT be replaced
without a constitutional amendment:

| Concern | Choice |
|---|---|
| Frontend framework | React 18 (Create React App) |
| Backend runtime | Node.js with Express |
| Language | TypeScript 4.x (both tiers) |
| ORM | Prisma 5.x |
| Database | PostgreSQL (Docker) |
| File uploads | multer (max 10 MB; accepted MIME types: PDF, DOCX) |
| File storage | Local filesystem (`backend/uploads/`, git-ignored) |
| Backend tests | Jest + Supertest |
| Frontend tests | Jest + React Testing Library |
| Forms (frontend) | react-hook-form |
| API documentation | Swagger UI (`swagger-jsdoc` + `swagger-ui-express`) |
| Code style | ESLint + Prettier (backend enforced; frontend via react-app config) |

Third-party libraries outside this table MUST be justified in the PR description with
reference to the principle they support (e.g., "required by Principle IV for contract
generation").

## Development Workflow

1. **Feature branches**: all work happens on a branch off `main`; branch names SHOULD
   follow `###-short-description` convention.
2. **Constitution Check gate**: before implementing any feature, verify it does not
   violate Principles I–VI. Document any justified deviation in the plan's
   *Complexity Tracking* table.
3. **Test-first for backend services**: write the Jest test, confirm it fails, then
   implement. Frontend tests may be written concurrently with component code.
4. **API annotation before integration**: Swagger JSDoc MUST be added before the
   frontend consumes the endpoint.
5. **Migration with schema change**: every Prisma schema change MUST include a migration
   generated via `npx prisma migrate dev --name <description>`.
6. **PR checklist** (MUST be satisfied before merge):
   - TypeScript compiles without errors in both tiers
   - All tests pass in both tiers
   - Swagger annotations present for new/changed endpoints
   - Prisma migration file present for schema changes
   - Docker Compose still brings the stack up cleanly
7. **File upload constraints**: file upload endpoints MUST enforce a 10 MB size limit and
   restrict accepted MIME types to PDF (`application/pdf`) and DOCX
   (`application/vnd.openxmlformats-officedocument.wordprocessingml.document`) via the
   shared multer middleware (`backend/src/middleware/upload.ts`).

## Governance

This constitution supersedes all other project guidelines. Deviations that are not
explicitly justified under the relevant principle are non-compliant.

**Amendment procedure**:
1. Open a PR that modifies `.specify/memory/constitution.md`.
2. Document the change in the Sync Impact Report (HTML comment at top of file).
3. Bump the version following semantic versioning:
   - MAJOR: removal or incompatible redefinition of a principle.
   - MINOR: new principle or section, or materially expanded guidance.
   - PATCH: clarifications, wording improvements, typo fixes.
4. Update all dependent templates listed in the Sync Impact Report.
5. PR MUST be approved before merging.

All PRs to the repository MUST be checked against Principles I–VI. Complexity beyond
what the constitution permits MUST be justified in the plan's *Complexity Tracking* table
before implementation begins. Refer to `.specify/memory/constitution.md` for up-to-date
governance guidance during development.

**Version**: 1.1.0 | **Ratified**: 2026-03-13 | **Last Amended**: 2026-03-13
