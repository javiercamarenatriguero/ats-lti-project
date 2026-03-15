---
name: manage-git-flow
description: Git workflow management for this project. Use when developers need to (1) create properly formatted Git branches following the feat/FEATURE_NAME pattern, (2) format commit messages with (feat) or (fix) prefixes, (3) generate Pull Request titles and descriptions, (4) validate branch names or commit messages against project standards, or (5) get step-by-step workflow guidance for feature development or bug fixes.
---

# Git Workflow Manager

## Quick Start

```bash
# Create branch
feat/add_candidate_form

# Feature commit (one per task, not per file)
(feat) Add candidate form with education and work experience fields

# Fix commit
(fix) Correct email validation for special characters

# PR title
feat: Add candidate registration form

# Validate
validate-branch feat/add_candidate_form
validate-commit "(feat) Add candidate registration form"
```

## Patterns

**Branch**: `feat/{feature_name}` or `fix/{fix_name}`
**Feature commit**: `(feat) {present tense description}`
**Fix commit**: `(fix) {present tense description}`
**PR Title**: `feat: {Title Case}` or `fix: {Title Case}`

## Commit Philosophy

**One commit per task, not per file.** A task is a logical, reviewable unit of work — for example "implement candidate form", "add email validation", or "wire form to API". Grouping related file changes into a single commit makes the history readable and reverts safe.

❌ Wrong — one commit per file:
```bash
git commit -m "(feat) Add AddCandidateForm.tsx"
git commit -m "(feat) Add AddCandidateForm.css"
git commit -m "(feat) Add candidateApiService.ts"
```

✅ Right — one commit per task:
```bash
git commit -m "(feat) Add candidate registration form with API integration"
```

## Actions

### create-branch
```bash
# Feature
feat/add_candidate_form
feat/job_position_list
feat/cv_upload_support

# Bug fix
fix/email_validation
fix/duplicate_submission
```

### commit — feature
```bash
(feat) Add candidate registration form
(feat) Implement CV file upload with size validation
(feat) Add education and work experience dynamic fields
(feat) Wire candidate form to backend API
```

### commit — fix
```bash
(fix) Correct email validation pattern
(fix) Prevent duplicate form submission on slow connection
(fix) Handle API error response in candidate form
```

### pr
```bash
# Title
feat: Add Candidate Registration Form
fix: Correct Email Validation

# Body
feat: Add Candidate Registration Form

Implements the add-candidate form allowing recruiters to register new candidates
with personal details, education history, work experience, and optional CV upload.

Changes include:
- Add candidate registration form with react-hook-form validation
- Implement dynamic education and work experience field lists
- Add CV file upload (PDF/DOCX, 10 MB limit)
- Wire form to POST /api/candidates endpoint
- Add inline validation errors and success/error feedback
```

### validate-branch
```bash
✅ feat/add_candidate_form
✅ fix/email_validation
❌ feature/add_candidate_form   → use feat/ not feature/
❌ feat/AddCandidateForm        → use snake_case
❌ add_candidate_form           → missing feat/ prefix
```

### validate-commit
```bash
✅ (feat) Add candidate registration form
✅ (fix) Correct email validation pattern
❌ feat: Add candidate form      → use (feat) prefix, not feat:
❌ (feat) added candidate form   → use present tense
❌ (feat) update files           → too vague
❌ Add candidate form            → missing (feat) or (fix) prefix
```

## Reference Files

- **[workflow-patterns.md](references/workflow-patterns.md)** — Branch, commit, and PR patterns with full rules
- **[validation-rules.md](references/validation-rules.md)** — Validation algorithms and error messages
- **[examples.md](references/examples.md)** — Real-world commit sequences and anti-patterns
