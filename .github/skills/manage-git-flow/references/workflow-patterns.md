# Workflow Patterns Reference

## Branch Naming

### Pattern
```
feat/{feature_name}
fix/{fix_name}
```

**Rules**:
- Prefix must be `feat/` or `fix/`
- Name is lowercase with underscores
- No ticket numbers, no hyphens in description, no spaces
- Keep names short and descriptive (2–4 words)

**Valid**:
```
feat/add_candidate_form
feat/job_position_list
feat/cv_upload_support
fix/email_validation
fix/duplicate_submission
fix/file_size_limit
```

**Invalid**:
```
❌ feature/add_candidate_form    → use feat/ not feature/
❌ feat/addCandidateForm         → use snake_case
❌ feat/add-candidate-form       → use underscores not hyphens
❌ add_candidate_form            → missing prefix
❌ feat/Add_Candidate_Form       → lowercase only
```

---

## Commit Messages

### Feature commit
```
(feat) {present tense description}
```

### Fix commit
```
(fix) {present tense description}
```

**Rules**:
- Prefix is `(feat)` or `(fix)` — parentheses included, lowercase
- Single space after prefix
- Present tense verb ("Add", "Fix", "Implement", not "Added", "Fixed")
- Sentence case for description
- No period at end
- 10–72 characters for the description part
- Specific and meaningful — avoid "update files", "fix stuff"

**Valid**:
```
(feat) Add candidate registration form
(feat) Implement CV file upload with size validation
(feat) Wire candidate form to backend API
(fix) Correct email validation pattern
(fix) Handle API error in candidate form
(fix) Prevent duplicate submission on slow connection
```

**Invalid**:
```
❌ feat: Add candidate form          → wrong prefix format, use (feat)
❌ (feat) added candidate form       → past tense
❌ (feat) update stuff               → too vague
❌ (feat) Add candidate form.        → no period at end
❌ Add candidate form                → missing prefix
❌ (FEAT) Add candidate form         → lowercase prefix only
```

---

## Commit Philosophy: One commit per task

A **task** is a logical, reviewable unit of work. Group all files related to that task into a single commit. Do not commit file by file.

### Task examples
- "Implement candidate registration form" → commits all component, CSS, and form logic files together
- "Add email validation to domain layer" → commits value object + tests together
- "Wire candidate route to Express app" → commits route file + index.ts together

### Recommended commit order for a feature
1. **Domain / data model** — entities, value objects, schema
2. **Application / use cases** — business logic
3. **Infrastructure** — repository implementation, migrations
4. **Interface / API** — controller, routes
5. **Frontend service** — API service file
6. **Frontend component** — component + CSS
7. **Tests** — unit and integration tests

---

## Pull Request

### PR Title
```
feat: {Title Case Description}
fix: {Title Case Description}
```

**Examples**:
```
feat: Add Candidate Registration Form
feat: Implement CV Upload Support
fix: Correct Email Validation
fix: Handle Duplicate Submission Error
```

### PR Description
```markdown
feat: {Title Case Description}

{One paragraph explaining what the feature/fix does and why.}

Changes include:
- {Logical change 1}
- {Logical change 2}
- {Logical change 3}

Testing:
- {What was tested and how}
```

**Rules**:
- First line is the PR title (same as GitHub title field)
- Blank line after title
- "Changes include:" section required
- List changes at the task level, not the file level
- Include testing notes

---

## Validation Regex

**Branch**:
```regex
^(feat|fix)/[a-z][a-z0-9_]+$
```

**Commit**:
```regex
^\((feat|fix)\) [A-Z].{9,71}[^.]$
```

**PR Title**:
```regex
^(feat|fix): [A-Z].{5,60}$
```
