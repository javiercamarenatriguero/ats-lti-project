# Validation Rules Reference

## Branch Name Validation

### Rules
1. Must start with `feat/` or `fix/`
2. Description must be lowercase letters, digits, and underscores only
3. Description must be 2–40 characters
4. No spaces, hyphens, or uppercase letters in description

### Algorithm
```
INPUT: branch_name

1. Check starts with "feat/" or "fix/"
   IF NOT → FAIL: "Must start with 'feat/' or 'fix/'"

2. Extract description
   description = branch_name after first "/"

3. Check description length
   IF length < 2  → FAIL: "Description too short"
   IF length > 40 → FAIL: "Description too long"

4. Check characters
   IF NOT matches "^[a-z][a-z0-9_]+$" → FAIL: "Use lowercase letters, digits, and underscores only"

5. PASS
```

### Examples
```
✅ feat/add_candidate_form
✅ fix/email_validation
✅ feat/cv_upload_support
✅ fix/duplicate_submission_error

❌ feature/add_candidate_form    → must use feat/ not feature/
❌ feat/AddCandidateForm         → no uppercase
❌ feat/add-candidate-form       → no hyphens, use underscores
❌ feat/                         → description required
❌ add_candidate_form            → missing prefix
```

---

## Commit Message Validation

### Rules
1. Must start with `(feat) ` or `(fix) ` (parentheses + space)
2. Description must start with a capital letter
3. Description must be 10–72 characters
4. Must not end with a period
5. Must use present tense
6. Must be specific — not vague terms like "stuff", "things", "changes", "update files"

### Algorithm
```
INPUT: commit_message

1. Check starts with "(feat) " or "(fix) "
   IF NOT → FAIL: "Must start with '(feat) ' or '(fix) '"

2. Extract description
   description = commit_message after first space

3. Check first character
   IF NOT uppercase → FAIL: "Description must start with a capital letter"

4. Check length
   IF length < 10 → FAIL: "Description too short (minimum 10 chars)"
   IF length > 72 → FAIL: "Description too long (maximum 72 chars)"

5. Check ending
   IF ends with "." → FAIL: "Remove period at end"

6. Check for vague terms
   vague = ["stuff", "things", "update files", "fix bug", "changes", "wip"]
   IF description (lowercased) matches vague → WARN: "Description too vague — be specific"

7. PASS
```

### Examples
```
✅ (feat) Add candidate registration form
✅ (feat) Implement CV file upload with size validation
✅ (fix) Correct email validation pattern
✅ (fix) Handle API error response in candidate form

❌ feat: Add candidate form            → wrong format, use (feat)
❌ (feat) added candidate form         → past tense, use "Add"
❌ (feat) update stuff                 → too vague
❌ (feat) Add candidate form.          → no period at end
❌ (feat) add candidate form           → description must start with capital
❌ Add candidate form                  → missing (feat) prefix
❌ (FEAT) Add candidate form           → prefix must be lowercase
```

---

## Pull Request Title Validation

### Rules
1. Must start with `feat: ` or `fix: `
2. Description must use Title Case
3. Total length 10–72 characters
4. Must not be generic ("Feature", "Bug Fix", "Update")

### Algorithm
```
INPUT: pr_title

1. Check starts with "feat: " or "fix: "
   IF NOT → FAIL: "Must start with 'feat: ' or 'fix: '"

2. Extract description
   description = pr_title after ": "

3. Check title case
   FOR each significant word:
     IF first letter not uppercase → WARN: "Use Title Case"

4. Check length
   IF pr_title.length > 72 → FAIL: "Title too long (max 72 chars)"
   IF description.length < 5 → FAIL: "Title too short"

5. Check not generic
   generic = ["Feature", "Bug Fix", "Update", "Fix", "Changes"]
   IF description matches generic exactly → WARN: "Be more specific"

6. PASS
```

### Examples
```
✅ feat: Add Candidate Registration Form
✅ fix: Correct Email Validation Pattern
✅ feat: Implement CV Upload Support

❌ feat: add candidate form            → use Title Case
❌ feat: Feature                       → too generic
❌ (feat) Add Candidate Form           → wrong prefix format for PR title
```

---

## Quick Checklist

### Before committing
- [ ] Branch is `feat/name` or `fix/name`
- [ ] Commit groups all files for one logical task
- [ ] Commit starts with `(feat) ` or `(fix) `
- [ ] Description is present tense and specific
- [ ] No period at end

### Before opening a PR
- [ ] PR title is `feat: Title` or `fix: Title`
- [ ] PR body has "Changes include:" section
- [ ] Changes are listed at task level, not file level
- [ ] Testing notes included
