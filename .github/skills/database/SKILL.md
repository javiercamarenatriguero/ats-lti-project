---
name: database
description: Add or modify a Prisma model in the backend database. Use when a developer needs to create a new table, add fields to an existing model, define a relationship, or run a migration against the PostgreSQL database.
---

# Database Model Builder

Read `.github/agents/database.agent.md` first. It defines the schema conventions and non-negotiable rules. Everything below is the workflow to apply them.

---

## Workflow

### 1. Design the model

Before touching any file, answer:

- What is the **aggregate root**? Does it need `createdAt`/`updatedAt`?
- Which fields are **required** vs **optional** (`?`)?
- Are there **unique** fields (e.g. email, slug)?
- What are the **relationships**? One-to-many, one-to-one, many-to-many?
- Which child models should **cascade-delete** with their parent?

### 2. Edit `backend/prisma/schema.prisma`

Add or modify the model following the conventions in the agent file. Declare both sides of every relation.

### 3. Run the migration

```bash
cd backend
npx prisma migrate dev --name <short_descriptive_name>
```

This generates the SQL migration file and updates the Prisma client. Commit both `schema.prisma` and the new `migrations/<timestamp>_<name>/` folder.

### 4. Update the infrastructure mapper

If a `Prisma<Feature>Mapper` already exists for the affected aggregate, update it to include any new fields. If this is a new model, the backend skill handles mapper creation.

### 5. Verify

```bash
# Confirm migration applied cleanly
npx prisma migrate status

# Run tests to catch any broken queries
npm test
```

---

## Example: adding a `JobPosition` model

```prisma
// schema.prisma

model JobPosition {
  id          Int       @id @default(autoincrement())
  title       String
  description String?
  isOpen      Boolean   @default(true)
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
}
```

```bash
npx prisma migrate dev --name add_job_position
```

Generated migration (`migrations/<ts>_add_job_position/migration.sql`):

```sql
CREATE TABLE "JobPosition" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "isOpen" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "JobPosition_pkey" PRIMARY KEY ("id")
);
```

---

## Example: adding a relation (JobPosition ↔ Candidate)

```prisma
model JobPosition {
  id           Int           @id @default(autoincrement())
  title        String
  applications Application[]
  // ...
}

model Application {
  id            Int         @id @default(autoincrement())
  appliedAt     DateTime    @default(now())
  jobPositionId Int
  jobPosition   JobPosition @relation(fields: [jobPositionId], references: [id], onDelete: Cascade)
  candidateId   Int
  candidate     Candidate   @relation(fields: [candidateId], references: [id], onDelete: Cascade)
}
```

```bash
npx prisma migrate dev --name add_application_relation
```

---

## Checklist before opening a PR

- [ ] Both sides of every relation are declared in the schema.
- [ ] `onDelete: Cascade` set on child models that have no meaning without their parent.
- [ ] Unique fields marked with `@unique`.
- [ ] Migration file committed alongside `schema.prisma`.
- [ ] `npx prisma migrate status` shows no pending migrations.
- [ ] `npm test` passes with no regressions.
