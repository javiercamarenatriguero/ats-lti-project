# Data Model: Añadir Candidato al Sistema

**Branch**: `001-add-candidate` | **Date**: 2026-03-13

## Prisma Schema Extension

The following models are added to `backend/prisma/schema.prisma`. The existing `User`
model is not modified.

```prisma
model Candidate {
  id              Int              @id @default(autoincrement())
  firstName       String
  lastName        String
  email           String           @unique
  phone           String?
  address         String?
  educations      Education[]
  workExperiences WorkExperience[]
  cvDocument      CvDocument?
  createdAt       DateTime         @default(now())
  updatedAt       DateTime         @updatedAt
}

model Education {
  id          Int       @id @default(autoincrement())
  institution String
  degree      String
  startYear   Int
  endYear     Int?
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id], onDelete: Cascade)
}

model WorkExperience {
  id          Int       @id @default(autoincrement())
  company     String
  jobTitle    String
  startDate   DateTime
  endDate     DateTime?
  description String?
  candidateId Int
  candidate   Candidate @relation(fields: [candidateId], references: [id], onDelete: Cascade)
}

model CvDocument {
  id               Int       @id @default(autoincrement())
  originalFilename String
  storagePath      String
  mimeType         String
  fileSize         Int
  uploadedAt       DateTime  @default(now())
  candidateId      Int       @unique
  candidate        Candidate @relation(fields: [candidateId], references: [id], onDelete: Cascade)
}
```

## Entity Descriptions

### Candidate

The central entity. Represents a person being tracked in the recruitment pipeline.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | Int | auto | PK, auto-increment |
| firstName | String | ✅ | Non-empty |
| lastName | String | ✅ | Non-empty |
| email | String | ✅ | Unique; RFC 5322 format enforced in domain layer (`Email` value object) |
| phone | String? | ❌ | Optional |
| address | String? | ❌ | Optional |
| createdAt | DateTime | auto | Set on insert |
| updatedAt | DateTime | auto | Updated on every change |

### Education

Zero-or-more academic records belonging to one Candidate.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | Int | auto | PK |
| institution | String | ✅ | School / university name |
| degree | String | ✅ | Title or qualification |
| startYear | Int | ✅ | Four-digit year |
| endYear | Int? | ❌ | Null = ongoing; when present: endYear ≥ startYear |
| candidateId | Int | ✅ | FK → Candidate; Cascade delete |

### WorkExperience

Zero-or-more professional roles belonging to one Candidate.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | Int | auto | PK |
| company | String | ✅ | Employer name |
| jobTitle | String | ✅ | Role title |
| startDate | DateTime | ✅ | ISO 8601 date |
| endDate | DateTime? | ❌ | Null = current role; when present: endDate ≥ startDate |
| description | String? | ❌ | Free text summary of responsibilities |
| candidateId | Int | ✅ | FK → Candidate; Cascade delete |

### CvDocument

Zero-or-one file attachment per Candidate.

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| id | Int | auto | PK |
| originalFilename | String | ✅ | Name as uploaded by the recruiter |
| storagePath | String | ✅ | Absolute path on server filesystem under `backend/uploads/` |
| mimeType | String | ✅ | Must be `application/pdf` or `application/vnd.openxmlformats-officedocument.wordprocessingml.document` |
| fileSize | Int | ✅ | Bytes; must be ≤ 10,485,760 (10 MB) |
| uploadedAt | DateTime | auto | Set on insert |
| candidateId | Int (unique) | ✅ | FK → Candidate; one-to-one; Cascade delete |

## Relationships

```
Candidate ──< Education        (one-to-many, cascade delete)
Candidate ──< WorkExperience   (one-to-many, cascade delete)
Candidate ──o CvDocument       (one-to-one optional, cascade delete)
```

## Validation Rules (enforced in domain layer, not DB constraints)

| Rule | Description |
|------|-------------|
| R-01 | `Candidate.firstName` MUST NOT be empty string |
| R-02 | `Candidate.lastName` MUST NOT be empty string |
| R-03 | `Candidate.email` MUST match RFC 5322 format: `^[^\s@]+@[^\s@]+\.[^\s@]+$` |
| R-04 | `Candidate.email` MUST be unique (enforced by Prisma `@unique` + P2002 error handling) |
| R-05 | `Education.endYear`, when provided, MUST be ≥ `startYear` |
| R-06 | `WorkExperience.endDate`, when provided, MUST be ≥ `startDate` |
| R-07 | `CvDocument.mimeType` MUST be one of the two allowed values |
| R-08 | `CvDocument.fileSize` MUST be ≤ 10,485,760 bytes |

## Migration Command

```bash
cd backend
npx prisma migrate dev --name add-candidate-model
```

This generates `backend/prisma/migrations/<timestamp>_add_candidate_model/migration.sql`.
