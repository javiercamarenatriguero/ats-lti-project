# Prompts — Add Candidate to ATS System

---

## Prompt 1 (specify) — Meta-prompt for feature implementation (generated with /skills/write-meta-prompt and execute with speckit - /specify)

/speckit.specify You are an **expert full-stack developer** with deep knowledge of TypeScript, REST API design, Domain-Driven Design, and modern React patterns.

### Context

You are working on **LTI ATS**, a full-stack recruitment management system:

- **Backend**: Node.js + Express + TypeScript + Prisma (PostgreSQL).
- **Frontend**: React + TypeScript + React Hook Form.
- **Infrastructure**: PostgreSQL via Docker (`docker-compose.yml`). CV files stored on disk via multer.

### User Story

> **As a recruiter**, I want to add candidates to the ATS system so that I can manage their data and selection processes efficiently.

### Acceptance Criteria

1. A visible **"Add Candidate" button** is available on the recruiter dashboard.
2. Clicking it shows a **form** capturing: first name, last name, email, phone, address, education history, and work experience.
3. The form **validates** all inputs — required fields must not be empty, email must be valid format.
4. The recruiter can **upload a CV** (PDF or DOCX, max 10 MB).
5. On success, a **confirmation message** is shown.
6. On error (e.g. server failure, duplicate email), a **descriptive error message** is shown.
7. The UI is **responsive and accessible** across devices and browsers.

### Technical Requirements

- Model the candidate domain using **DDD**: aggregate root, child entities (education, work experience), value objects (email), repository interface, and domain-level errors with HTTP status codes.
- Expose a REST API (`POST /api/candidates`, `GET /api/candidates/:id`) documented with **Swagger JSDoc**.
- The candidate's email must be **globally unique**; duplicate submissions return 409.
- CV `storagePath` must **never be exposed** in API responses.
- Cover the feature with **unit tests** (use cases) and **integration tests** (routes via repository injection).
- Frontend tests use **React Testing Library** covering validation, success, and error scenarios.

## Prompt 2 (plan) — Plan the development process of the task (execute with speckit - /plan)

/speckit.plan the given specs using for the following the rules:
- backend: Architecture follows **Domain-Driven Design (DDD)** with strict layering: `domain/` → `application/` → `infrastructure/` → `interfaces/`. Outer layers depend on inner; inner layers never import from outer.
- frontend: Organised as feature slices (`src/features/<feature>/`).

## Prompt 3 (tasks) — Create specific tasks based on the requirements (execute with speckit - /tasks)

/speckit.tasks Split in 3 main tasks for database/backend/frontend

## Prompt 4 (implement) — Implement created tasks in order and flowwong `git-workflow` defined in the `manage-git-flow` skill

/speckit.implement Implement the tasks following the skills related to the git-workflow
