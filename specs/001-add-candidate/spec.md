# Feature Specification: Añadir Candidato al Sistema

**Feature Branch**: `001-add-candidate`
**Created**: 2026-03-13
**Status**: Implemented

## User Scenarios & Testing *(mandatory)*

### User Story 1 — Candidate Data Model & Persistence (Priority: P1)

A recruiter needs a reliable place to store all structured information about a candidate:
personal details, education history, and work experience. This data model forms the
foundation that the API and UI will depend upon.

**Why this priority**: Without a stable data model there is nothing to save or display.
All other stories depend on this layer being complete and correct.

**Independent Test**: Can be tested by directly submitting well-formed candidate data
to the storage layer and verifying that all fields are retrieved exactly as stored,
including multiple education and work-experience entries per candidate.

**Acceptance Scenarios**:

1. **Given** a recruiter submits full candidate data (all required and optional fields),
   **When** the record is persisted, **Then** all fields are retrievable without data
   loss or truncation.
2. **Given** two candidates with different email addresses are stored, **When** both are
   retrieved, **Then** each record contains only its own data.
3. **Given** a candidate has multiple education entries, **When** the record is saved and
   retrieved, **Then** all education entries are present and correctly associated with
   that candidate.

---

### User Story 2 — Candidate Registration API with File Upload (Priority: P2)

A recruiter (or the frontend on their behalf) sends candidate information and an optional
CV document to the system. The system validates, persists, and acknowledges the operation.

**Why this priority**: The API is the single integration point between the UI and the
data layer. Once it is working, the frontend can be built and tested independently.

**Independent Test**: Can be fully tested by sending HTTP requests with valid and invalid
payloads and verifying the correct HTTP status codes, response bodies, and stored state.
A CV file upload can be verified by confirming the file is stored and its reference is
returned in the response.

**Acceptance Scenarios**:

1. **Given** a valid candidate payload with all required fields, **When** a create
   request is submitted, **Then** the system returns a success response containing the
   new candidate's identifier and a confirmation message.
2. **Given** a payload with a missing required field (e.g., email), **When** a create
   request is submitted, **Then** the system returns a validation error listing the
   missing field; no record is created.
3. **Given** a payload with a malformed email address, **When** a create request is
   submitted, **Then** the system returns a validation error identifying the invalid
   email; no record is created.
4. **Given** a valid candidate payload with an attached PDF or DOCX file, **When** the
   request is submitted, **Then** the file is stored and the response includes a
   reference to the stored document.
5. **Given** an attached file in an unsupported format (e.g., `.exe`), **When** the
   request is submitted, **Then** the system rejects the request with a clear error
   message indicating accepted formats (PDF, DOCX); no record is created.
6. **Given** a candidate with an email address that already exists in the system,
   **When** a create request is submitted, **Then** the system returns a conflict error;
   no duplicate record is created.

---

### User Story 3 — Recruiter Add-Candidate UI (Priority: P3)

A recruiter navigates to the recruiter dashboard, opens the add-candidate form, fills in
all required information, optionally attaches a CV, and submits. They receive immediate
feedback on success or failure without needing to reload the page.

**Why this priority**: The UI depends on the API (US2) being complete. It delivers the
end-to-end user journey, but can be developed in parallel once the API contract is
agreed.

**Independent Test**: Can be fully tested by a tester who: (1) clicks the add-candidate
button on the dashboard, (2) fills in the form, (3) submits, and (4) sees the
confirmation message. All validation feedback must appear inline without a page reload.

**Acceptance Scenarios**:

1. **Given** a recruiter is on the dashboard, **When** they look at the page, **Then**
   there is a clearly labelled button or link to add a new candidate.
2. **Given** the recruiter clicks the add-candidate control, **When** the form appears,
   **Then** it includes fields for: first name, last name, email, phone, address,
   education (repeatable), work experience (repeatable), and CV upload.
3. **Given** the recruiter submits the form with an empty required field, **When**
   validation runs, **Then** the field is highlighted with an inline error message and
   the form is NOT submitted.
4. **Given** the recruiter submits the form with an invalid email format, **When**
   validation runs, **Then** the email field shows an inline format error.
5. **Given** the recruiter fills in all fields correctly and submits, **When** the system
   processes the request successfully, **Then** a confirmation message is displayed
   informing them the candidate was added; the form is cleared or closed.
6. **Given** a network or server error occurs during submission, **When** the recruiter
   submits, **Then** a user-friendly error message explains the problem and invites them
   to retry; no data is silently lost.
7. **Given** the recruiter is using a mobile browser or a non-Chrome desktop browser,
   **When** they use the form, **Then** all fields, validation messages, and the submit
   control are fully usable without layout breakage.

---

### Edge Cases

- What happens when the uploaded CV file exceeds a reasonable size limit (e.g., 10 MB)?
  The system MUST reject the upload with a clear message stating the size limit.
- What happens when the same email is submitted twice in rapid succession?
  The system MUST prevent duplicate records and surface a conflict error to the user.
- What happens when the user navigates away mid-form?
  The system SHOULD warn the user that unsaved data will be lost (browser standard
  behaviour is acceptable).
- What happens when the education or work-experience section has zero entries?
  These sections are optional; the form MUST submit successfully without them.
- What happens when JavaScript is disabled?
  Not applicable — the frontend is a React SPA; JavaScript is required. Server-side
  validation responses are still surfaced via the API for non-browser clients.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: The recruiter dashboard MUST display a clearly visible control to initiate
  adding a new candidate.
- **FR-002**: The add-candidate form MUST include fields for: first name, last name,
  email address, phone number, address, one or more education entries, one or more
  work-experience entries, and an optional CV file upload.
- **FR-003**: All required fields (first name, last name, email) MUST be validated
  before the form is submitted; inline error messages MUST identify each invalid field.
- **FR-004**: The email field MUST be validated for correct format (e.g., user@domain.tld)
  before submission.
- **FR-005**: The CV upload MUST accept only PDF and DOCX file formats; any other format
  MUST be rejected with a clear error message.
- **FR-006**: The CV upload MUST enforce a maximum file size of 10 MB; files exceeding
  this limit MUST be rejected with a message stating the limit.
- **FR-007**: On successful submission, the system MUST display a confirmation message
  stating the candidate was added.
- **FR-008**: On failure (validation error or server error), the system MUST display a
  descriptive error message; partial data MUST NOT be silently discarded.
- **FR-009**: The system MUST prevent duplicate candidates with the same email address;
  a clear conflict message MUST be shown if a duplicate is attempted.
- **FR-010**: All candidate personal data MUST be stored securely. Encryption in transit
  is a deployment concern (HTTPS); the application does not enforce transport-layer
  security directly.
- **FR-011**: The form and all feedback messages MUST be usable on current versions of
  Chrome, Firefox, Safari, and Edge, and on mobile viewports (≥ 375 px wide).

### Key Entities

- **Candidate**: A person being tracked through the recruitment process. Key attributes:
  first name, last name, email (unique), phone, address, creation date.
- **Education**: An academic record belonging to one candidate. Attributes: institution
  name, degree/title, start year, end year (nullable for ongoing). A candidate may have
  zero or more education records.
- **Work Experience**: A professional role belonging to one candidate. Attributes:
  company name, job title, start date, end date (nullable for current roles),
  description. A candidate may have zero or more work-experience records.
- **CV Document**: A file attachment linked to one candidate. Attributes: original
  filename, storage reference, MIME type, file size, upload date.

### API Contracts *(required per Principle IV — API-First Design)*

- **List Candidates**: `GET /api/candidates` — Returns all candidate records ordered by
  creation date descending (200), or a server error (500).
- **Create Candidate**: `POST /api/candidates` — Accepts multipart form data containing
  candidate fields and an optional CV file. Returns the created candidate record
  (including its ID) on success (201), or a structured error object (400 validation,
  409 duplicate, 500 server error).
- **Get Candidate**: `GET /api/candidates/:id` — Returns the full candidate record
  including education, work experience, and CV reference. Returns 404 if not found.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A recruiter can complete the full add-candidate form (with at least one
  education entry and one work-experience entry) and receive confirmation in under
  3 minutes from the moment they open the form.
- **SC-002**: 100% of successfully submitted candidates are retrievable from the system
  with all submitted fields intact.
- **SC-003**: 100% of invalid submissions (missing required fields, bad email, wrong
  file type) surface an actionable inline error message; zero silent failures occur.
- **SC-004**: The add-candidate flow is completable without errors on the latest version
  of at least 4 major browsers (Chrome, Firefox, Safari, Edge) and on a 375 px mobile
  viewport.
- **SC-005**: CV files up to 10 MB upload successfully; files over 10 MB are rejected
  with a user-visible message in 100% of cases.
- **SC-006**: No duplicate candidate records (same email) can be created; the system
  surfaces a conflict message in 100% of duplicate-submission attempts.

## Assumptions

- A "recruiter" is already authenticated in the system; this feature does not cover
  authentication or role management.
- Education and work-experience entries are entered manually; autocomplete from
  pre-existing data is a future enhancement.
- CV files are stored in server-managed file storage; cloud-storage integration is
  a future enhancement.
- The 10 MB file size limit is a reasonable default for CV documents; it can be adjusted
  via configuration without a code change.
