# API Contract: Candidates

**Branch**: `001-add-candidate` | **Date**: 2026-03-13
**Base URL**: `http://localhost:3010/api`

These contracts are implemented as Swagger JSDoc annotations in
`backend/src/interfaces/http/routes/candidates.ts`
(Principle IV — API-First Design).

---

## GET /api/candidates

Retrieve all candidates ordered by creation date descending.

### Request

No parameters.

### Responses

**200 OK** — List of candidates (may be empty).

Response is an array where each item has the same shape as the 201 response body of
`POST /api/candidates`.

**500 Internal Server Error**
```json
{
  "error": "Internal server error"
}
```

---

## POST /api/candidates

Create a new candidate, optionally uploading a CV file.

### Request

**Content-Type**: `multipart/form-data`

| Field | Type | Required | Validation |
|-------|------|----------|------------|
| firstName | string | ✅ | Non-empty |
| lastName | string | ✅ | Non-empty |
| email | string | ✅ | Valid email format, unique |
| phone | string | ❌ | Any non-empty string |
| address | string | ❌ | Any non-empty string |
| educations | JSON string | ❌ | Array of Education objects (see below) |
| workExperiences | JSON string | ❌ | Array of WorkExperience objects (see below) |
| cv | file | ❌ | PDF or DOCX, ≤ 10 MB |

**Education object** (serialized as JSON in the `educations` field):
```json
{
  "institution": "string (required)",
  "degree": "string (required)",
  "startYear": "number (required)",
  "endYear": "number | null (optional, >= startYear)"
}
```

**WorkExperience object** (serialized as JSON in the `workExperiences` field):
```json
{
  "company": "string (required)",
  "jobTitle": "string (required)",
  "startDate": "ISO 8601 date string (required)",
  "endDate": "ISO 8601 date string | null (optional, >= startDate)",
  "description": "string | null (optional)"
}
```

### Responses

**201 Created** — Candidate added successfully.
```json
{
  "id": 1,
  "firstName": "María",
  "lastName": "García",
  "email": "maria.garcia@example.com",
  "phone": "+34 600 000 000",
  "address": "Calle Mayor 1, Madrid",
  "educations": [
    {
      "id": 1,
      "institution": "Universidad Complutense",
      "degree": "Ingeniería Informática",
      "startYear": 2015,
      "endYear": 2019
    }
  ],
  "workExperiences": [
    {
      "id": 1,
      "company": "Acme Corp",
      "jobTitle": "Software Engineer",
      "startDate": "2019-09-01T00:00:00.000Z",
      "endDate": null,
      "description": "Full-stack development"
    }
  ],
  "cvDocument": {
    "id": 1,
    "originalFilename": "cv_maria_garcia.pdf",
    "mimeType": "application/pdf",
    "fileSize": 204800,
    "uploadedAt": "2026-03-13T10:00:00.000Z"
  },
  "createdAt": "2026-03-13T10:00:00.000Z"
}
```

**400 Bad Request** — Validation error.
```json
{
  "error": "firstName is required"
}
```

**409 Conflict** — Email already in use.
```json
{
  "error": "A candidate with this email address already exists"
}
```

**500 Internal Server Error** — Unexpected server-side failure.
```json
{
  "error": "Internal server error"
}
```

---

## GET /api/candidates/:id

Retrieve a single candidate with all related data.

### Request

**URL parameter**: `id` — integer, the candidate's database ID.

### Responses

**200 OK** — Candidate found.

Response shape is identical to the 201 response body of `POST /api/candidates`.

**404 Not Found** — No candidate with the given ID.
```json
{
  "error": "Candidate not found"
}
```

**500 Internal Server Error**
```json
{
  "error": "Internal server error"
}
```

---

## Implementation Notes

- The `educations` and `workExperiences` fields are sent as JSON-serialized strings
  because `multipart/form-data` does not natively support nested objects. The backend
  MUST parse these with `JSON.parse()` before validation.
- The CV file storage path (`storagePath`) is NOT returned in any API response to avoid
  exposing internal server paths.
- The `storagePath` field from `CvDocument` is omitted in all response bodies.
