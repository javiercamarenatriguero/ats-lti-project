# LTI ATS

Talent Tracking System (ATS) called **LTI**.

## Description

LTI is an ATS platform fully developed in TypeScript:

- **Frontend:** React
- **Backend:** Node.js + Express
- **Database:** PostgreSQL

Architecture and development follow:

- **DDD** (Domain-Driven Design)
- **TDD** (Test-Driven Development)

The backend is organised following DDD layering (`domain`, `application`, `infrastructure`, `interfaces`) per business module. The frontend follows a **feature-based** structure as its primary organisation:

```
frontend/src/
  features/
    candidates/
      components/
      hooks/        ← application logic and state
      services/     ← API adapters (infrastructure)
      types/        ← domain models and DTOs
      pages/
    jobs/
    applications/
    interviews/
    users/
  shared/
    components/
    hooks/
    utils/
```

New frontend code must be placed inside the corresponding feature folder. Shared utilities or components used across multiple features go under `shared/`.

## Goal

Centralise and optimise the recruitment cycle, from job posting to candidate tracking and pipeline management.

## Status

Initial version with base documentation and repository configuration.

## Project structure

- `frontend/` — React application
- `backend/` — REST API with Node.js/Express
- `docs/` — functional and technical documentation

## Conventions

- Code and tests in TypeScript
- Domain design organised around business modules
- Unit and integration tests from early stages

## Requirements

- Node.js 20+
- npm 10+
- Docker + Docker Compose

## How to run

### 1. Install dependencies

```bash
cd frontend && npm install
cd ../backend && npm install
```

### 2. Start PostgreSQL

From the repository root:

```bash
docker compose up -d postgres
```

Check it is running:

```bash
docker compose ps
```

Stop it:

```bash
docker compose stop postgres
# or remove the container (data is preserved in the volume)
docker compose down
```

### 3. Start the backend

```bash
cd backend
npm run dev
```

Available at: `http://localhost:3000`

To stop it:

```bash
npm run stop
```

Health check endpoints:
- `GET /health` → `{ ok: true }`
- `GET /health/db` → `{ ok: true, db: "up" }`

### 4. Start the frontend

```bash
cd frontend
npm run dev
```

Available at: `http://localhost:5173`

To stop it:

```bash
npm run stop
```

### 5. Run tests (TDD)

```bash
cd backend

# Run once
npm run test

# Watch mode (TDD cycle)
npm run tdd

# With coverage
npm run test:cov
```
