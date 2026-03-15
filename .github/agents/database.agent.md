---
description: Database agent. Provides the Prisma schema conventions, migration rules, and data-modelling patterns for the PostgreSQL database. For a step-by-step workflow to add or change a model, use the `database` skill instead.
---

## Context

Database: **PostgreSQL 14** running in Docker (`docker-compose.yml` at repo root). ORM: **Prisma 5**. Schema at `backend/prisma/schema.prisma`. Migrations at `backend/prisma/migrations/`. PrismaClient singleton at `backend/src/infrastructure/prismaClient.ts`.

> To add or modify a model end-to-end, invoke the **`database` skill** — it contains the step-by-step workflow. This file is the reference the skill defers to.

---

## Schema Conventions

- **PK**: always `Int @id @default(autoincrement())`.
- **Timestamps**: aggregate roots include `createdAt DateTime @default(now())` and `updatedAt DateTime @updatedAt`. Child models do not need them unless queried independently.
- **Optional fields**: use `?` (nullable) — never empty strings as a null substitute.
- **Unique constraints**: declare with `@unique` on the field; Prisma surfaces violations as error code `P2002`.
- **Relations**: always declare both sides. Child-to-parent FK field is `<parentName>Id Int`. One-to-one unique attachments use `@unique` on the FK field.
- **Cascade deletes**: child models that have no meaning without their parent use `onDelete: Cascade` on the relation.
- **Naming**: model names in `PascalCase`; field names in `camelCase`; Prisma maps these to `snake_case` columns automatically.

---

## Non-Negotiable Rules

- **Never edit migration files by hand** — only Prisma generates them.
- **Every schema change** → `npx prisma migrate dev --name <desc>` and commit both `schema.prisma` and the new migration folder.
- **After adding/changing models** → `npx prisma generate` to keep the client in sync (runs automatically with `migrate dev`).
- **`migration_lock.toml`** must be committed — do not add it to `.gitignore`.
- **`DATABASE_URL`** comes from `.env` — never hardcode credentials.
- **PrismaClient** is a singleton; instantiating it multiple times causes connection pool exhaustion.
- **No raw SQL** unless Prisma cannot express the query — use `prisma.$queryRaw` with tagged template literals to prevent injection.
