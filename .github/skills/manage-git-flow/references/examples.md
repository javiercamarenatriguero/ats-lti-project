# Workflow Examples

## Example 1: New feature — Add Candidate Form

### Branch
```bash
git checkout main && git pull
git checkout -b feat/add_candidate_form
```

### Commit sequence

```bash
# Task 1 — domain + schema
git add backend/prisma/schema.prisma backend/prisma/migrations/
git add backend/src/domain/candidate/
git commit -m "(feat) Add Candidate domain entity with Education and WorkExperience"

# Task 2 — use cases + DTOs
git add backend/src/application/candidate/
git commit -m "(feat) Implement CreateCandidate and GetCandidateById use cases"

# Task 3 — infrastructure
git add backend/src/infrastructure/persistence/
git commit -m "(feat) Add PrismaCandidateRepository with mapper"

# Task 4 — API route
git add backend/src/interfaces/http/
git commit -m "(feat) Add POST and GET /api/candidates endpoints with Swagger docs"

# Task 5 — frontend service
git add frontend/src/features/candidate/services/
git commit -m "(feat) Add candidateApiService with addCandidate function"

# Task 6 — frontend component
git add frontend/src/features/candidate/components/
git commit -m "(feat) Add AddCandidateForm with validation and dynamic field lists"

# Task 7 — wire to app
git add frontend/src/App.tsx
git commit -m "(feat) Wire AddCandidateForm and AddCandidateButton to App"

# Task 8 — tests
git add backend/src/tests/ frontend/src/features/candidate/tests/
git commit -m "(feat) Add unit and integration tests for candidate feature"
```

### Push
```bash
git push origin feat/add_candidate_form
```

### PR
**Title**: `feat: Add Candidate Registration Form`

**Body**:
```markdown
feat: Add Candidate Registration Form

Implements the end-to-end candidate registration flow: domain model, API endpoints,
and a React form with inline validation and optional CV file upload.

Changes include:
- Add Candidate aggregate with Education, WorkExperience, and CvDocument models
- Implement CreateCandidate and GetCandidateById use cases
- Add POST /api/candidates and GET /api/candidates/:id endpoints
- Add AddCandidateForm with react-hook-form, dynamic field lists, and CV upload
- Wire form into App dashboard

Testing:
- Unit tests for use cases with mock repository
- HTTP integration tests for both endpoints
- Component tests covering validation, success, and error paths
```

---

## Example 2: Bug fix — Email validation

### Branch
```bash
git checkout main && git pull
git checkout -b fix/email_validation
```

### Commit sequence

```bash
# Task 1 — fix domain validation + update test
git add backend/src/domain/candidate/valueObjects/Email.ts
git add backend/src/tests/createCandidateUseCase.test.ts
git commit -m "(fix) Correct email validation to accept subdomains and plus addressing"

# Task 2 — fix frontend pattern to match
git add frontend/src/features/candidate/components/AddCandidateForm.tsx
git commit -m "(fix) Align frontend email pattern with backend validation"
```

### PR
**Title**: `fix: Correct Email Validation`

**Body**:
```markdown
fix: Correct Email Validation

The existing regex rejected valid addresses with subdomains (user@mail.domain.com)
and plus addressing (user+tag@domain.com).

Changes include:
- Update Email value object regex to accept subdomains and plus addressing
- Align frontend validation pattern with backend rule

Testing:
- Updated use-case tests with previously-failing valid addresses
- Verified fix does not accept malformed addresses
```

---

## Example 3: Refactor — Extract validation to domain layer

### Branch
```bash
git checkout main && git pull
git checkout -b feat/domain_validation_refactor
```

### Commit sequence

```bash
# Task 1 — extract logic
git add backend/src/domain/candidate/valueObjects/
git add backend/src/domain/candidate/errors/
git commit -m "(feat) Extract candidate validation to domain value objects and errors"

# Task 2 — remove validation from use case, update use case tests
git add backend/src/application/candidate/CreateCandidateUseCase.ts
git add backend/src/tests/createCandidateUseCase.test.ts
git commit -m "(feat) Remove validation from use case, delegate to domain layer"

# Task 3 — update controller error mapping
git add backend/src/interfaces/http/controllers/CandidateController.ts
git commit -m "(feat) Map AppError status codes to HTTP responses in controller"
```

### PR
**Title**: `feat: Move Validation to Domain Layer`

**Body**:
```markdown
feat: Move Validation to Domain Layer

Refactors candidate validation out of the use case and into the domain layer,
following DDD principles. Validation now happens in entity constructors and
value objects; the use case only orchestrates.

Changes include:
- Create Email value object with RFC 5322 validation
- Add AppError hierarchy (DuplicateEmailError, CandidateNotFoundError)
- Remove validation logic from CreateCandidateUseCase
- Update controller to map AppError statusCode to HTTP response

Testing:
- All existing tests updated and passing
- Added domain-level unit tests for Email value object
```

---

## Anti-Patterns

### ❌ One commit per file
```bash
git commit -m "(feat) Add AddCandidateForm.tsx"
git commit -m "(feat) Add AddCandidateForm.css"
git commit -m "(feat) Update App.tsx"
```
→ These three belong in one commit: `(feat) Add AddCandidateForm component`

### ❌ WIP commits
```bash
git commit -m "(feat) WIP"
git commit -m "(feat) still working on this"
```
→ Commit when a task is complete and tests pass.

### ❌ Wrong prefix format
```bash
git commit -m "feat: Add candidate form"     → use (feat), not feat:
git commit -m "feat Add candidate form"      → missing parentheses
git commit -m "FEAT Add candidate form"      → lowercase
```

### ❌ Vague descriptions
```bash
git commit -m "(feat) Update files"
git commit -m "(fix) Fix bug"
git commit -m "(feat) Changes"
```
→ Name what specifically changed: `(fix) Prevent null pointer when CV file is missing`
