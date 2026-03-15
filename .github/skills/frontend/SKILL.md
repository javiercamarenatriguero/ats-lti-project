---
name: frontend
description: Implement a new frontend feature end-to-end following the project's feature-slice architecture. Use when a developer needs to add a new UI feature, form, component, or API service to the React/TypeScript frontend — from component and service to tests.
---

# Frontend Feature Builder

Read `.github/agents/frontend.agent.md` first. It defines the architecture, conventions, and non-negotiable rules. Everything below is the workflow to apply them.

---

## Workflow

### 1. Feature slice — `src/features/<feature>/`

Create the directory structure for the new feature:

```
src/features/<feature>/
├── components/   ← React components + co-located CSS
├── services/     ← API calls (one file per backend resource)
└── tests/        ← component tests
```

### 2. Service — `services/<resource>ApiService.ts`

Define all HTTP calls for this feature before building the UI.

- Export **named** request/response interfaces (components import from here).
- Use `FormData` for `multipart/form-data` endpoints; `JSON.stringify` + `Content-Type: application/json` for JSON endpoints.
- Always check `response.ok`; on failure throw `new Error(data.error)` so the component can surface it.

### 3. Components — `components/`

- One component per responsibility; co-locate its CSS file.
- Use `react-hook-form` (`useForm`, `useFieldArray`) for any form.
- Local state for UI concerns only: `isSubmitting`, `submitError`, `successMessage`.
- On success: show brief confirmation, then call `onSuccess` callback.
- On failure: surface the error in a `role="alert"` banner; never silently discard input.
- Wire the feature into `App.tsx` or a parent component.

### 4. Tests — `tests/`

- Mock the service module (`jest.mock(...)`) — never mock `fetch` directly.
- Cover: renders, inline validation errors, success path, error path, user interactions.

---

## Example: adding a "Job Position" feature

> Shows what files to create — not their full contents.

```
features/jobPosition/
  components/
    JobPositionList.tsx          ← lists all positions fetched on mount
    JobPositionList.css
    AddJobPositionForm.tsx        ← react-hook-form; fields: title (required), description
    AddJobPositionForm.css
  services/
    jobPositionApiService.ts     ← interfaces + getJobPositions(), addJobPosition()
  tests/
    AddJobPositionForm.test.tsx  ← renders, validation, success, API error, cancel
```

**Service interface sketch:**

```ts
// jobPositionApiService.ts
export interface CreateJobPositionPayload { title: string; description?: string }
export interface JobPositionResponse     { id: number; title: string; description: string | null }

export async function addJobPosition(payload: CreateJobPositionPayload): Promise<JobPositionResponse>
export async function getJobPositions(): Promise<JobPositionResponse[]>
```

**Wired in `App.tsx`:**

```tsx
// App.tsx — add a new section for the feature
<section>
  <AddJobPositionForm onSuccess={...} onCancel={...} />
  <JobPositionList />
</section>
```

---

## Checklist before opening a PR

- [ ] All form inputs have `<label htmlFor>` + matching `id`.
- [ ] Error inputs have `aria-invalid`; alerts use `role="alert"`.
- [ ] Service interfaces exported from the service file — not re-declared in components.
- [ ] No `any` — `unknown` + type narrowing in `catch` blocks.
- [ ] CSS co-located with the component, using a unique class prefix for the feature.
- [ ] `npm test` passes with no regressions.
