---
description: Frontend agent. Provides the architecture rules and conventions for the React/TypeScript frontend. For a step-by-step implementation workflow, use the `frontend` skill instead.
---

## Context

Stack: React 18 · TypeScript 4.9 (strict) · react-hook-form 7 · native `fetch` · plain CSS · Jest + React Testing Library. Runs on port `3000`. API base configurable via `REACT_APP_API_URL` (defaults to `http://localhost:3010`).

> To implement a new feature end-to-end, invoke the **`frontend` skill** — it contains the step-by-step workflow and a concrete example. This file is the architectural reference the skill defers to.

---

## Architecture

**Feature-slice layout**: each domain concept lives in a self-contained directory under `src/features/<feature>/`.

```
src/
├── App.tsx / App.css       # Root: owns cross-feature state, renders feature components
├── features/
│   └── <feature>/
│       ├── components/     # React components + co-located CSS
│       ├── services/       # API calls (one file per backend resource)
│       └── tests/          # Component tests
```

A feature slice may only import from its own `components/` and `services/`, React, or npm packages. Cross-feature shared code goes in `src/shared/`.

---

## Non-Negotiable Rules

- **No `any`** — use `unknown` + type narrowing in `catch` blocks.
- **Components** typed as `React.FC<Props>` with an explicit `interface Props`.
- **Forms** use `react-hook-form`. `FormValues` fields are always `string` — parse numbers/dates in `onSubmit`.
- **Services** export only named exports. All request/response interfaces live in the service file; components import from there.
- **CSS** is plain and co-located with its component. New features use a short unique class prefix. No CSS-in-JS.
- **Accessibility** — every form input has `<label htmlFor>` + matching `id`; error inputs have `aria-invalid`; alerts use `role="alert"`; buttons have descriptive `aria-label` when label text is ambiguous.
- **Responsive** — flexbox + `max-width` containers; target ≥ 375 px viewports.
- **Tests** — mock the service module, never `fetch` directly; use RTL query priority: `getByRole` → `getByLabelText` → `getByPlaceholderText` → `getByText` → `getByTestId`.
- **Run `npm test`** after every change.
