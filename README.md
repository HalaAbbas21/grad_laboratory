# مخبر بسمة — Laboratory App (Pediatric Oncology Platform)

A production-quality, **RTL Arabic**, fully-typed **React + Vite + TypeScript** frontend for the
**Laboratory (مخبر)** role of the Basma pediatric-oncology platform. Mock data only — no backend.

The lab logs in with **admin-provided credentials**, completes its own profile on first login,
then works the **request → result** workflow: receive test requests, accept/reject (with reason),
upload a PDF result linked to the request, and track everything — all with **least-privilege**
access to patient data.

## Run

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # type-check + production build
npm run typecheck
```

**Demo login** (shown on the login screen): `basma-lab` / `Basma@2024`.

## The onboarding gate (first login)

The Admin only creates the account (lab name + initial password). On first login, a lab whose
`profileStatus` is `pendingLabCompletion` is routed into **/onboarding** and cannot use the rest of
the app until it finishes (a stepper with **autosave** and "complete later"). Finishing sets
`profileStatus: 'completed'` with a celebratory toast.

- To demo onboarding: in [`src/mock/data.ts`](src/mock/data.ts) set
  `INITIAL_PROFILE_STATUS = 'pendingLabCompletion'`.
- Default is `'completed'` (normal use).

## The request → result flow

1. **Requests inbox** (`/requests`) — least-privilege rows (file number, test types, priority,
   indication, treatment stage, requesting source, date) with search / filter / sort.
2. **Request detail** (`/requests/:id`) — **Accept** (→ in-progress) or **Reject** (requires a
   reason; notifies the requesting doctor).
3. **Upload result** (`/requests/:id/upload`) — opens within a chosen **accepted** request, shows
   the patient/test **context** so the wrong file can't be attached, validates **PDF type + 10 MB
   limit**, links a `LabResult` to the `requestId`, sets status to **results-available**, and
   **notifies the doctor (and admin)**. Confirm + **undo** + celebratory toast.

## No-delete / append-only versioning

Nothing is deleted. Re-uploading a result for a request creates a **new version** (correction);
prior versions are retained and visible in History and on the upload screen. Accounts deactivate
only.

## Least-privilege patient data

The lab sees only [`PatientLabRef`](src/types/schema.ts) (file number + optional age/gender for
reference ranges) plus the request's own fields — **never** the full patient record, diagnosis, or
treatment plan, and never other patients' results.

## Where mock data lives

- [`src/mock/data.ts`](src/mock/data.ts) — seeded lab, requests (mixed states + one urgent + one
  emergency), results (incl. a corrected v2), notifications, common tests, latency helpers.
- State lives in a Zustand store, [`src/store/useLabStore.ts`](src/store/useLabStore.ts); all writes
  are local. Latency / loading / empty / error states are simulated via
  [`src/lib/useAsync.ts`](src/lib/useAsync.ts) (Requests has a "محاكاة خطأ" toggle).

## Shared contract

[`src/types/schema.ts`](src/types/schema.ts) carries `Laboratory`, `LabTestRequest`, `LabResult`,
`PatientLabRef`, and `Notification` — **kept in sync with the Admin & Doctor apps**. The lab's
`availableTests` list is the one the Doctor app's lab picker filters on.

## Screen index

| Route | Screen |
|---|---|
| `/login` | Login (admin-provided credentials, mock MFA + lockout) |
| `/onboarding` | First-login profile completion (gate, stepper, autosave) |
| `/` | Dashboard (action-needed cards, incoming queue, today's stats, notifications) |
| `/requests` | Requests inbox (search / filter / sort) |
| `/requests/:id` | Request detail (accept / reject with reason) |
| `/requests/:id/upload` | Upload result (PDF, linked to request, versioning) |
| `/history` | Requests & results tracking (read-only, view/download incl. prior versions) |
| `/profile` | Lab profile (view / edit, autosave) |
| `/notifications` | Notifications center |
| `/account` | Account settings (change password) |

## Design system

Tokens, fonts (Tajawal / Nunito / Quicksand), radii, brand gradients, and the Surface ambient
background are defined in [`src/styles/tokens.css`](src/styles/tokens.css) +
[`tailwind.config.js`](tailwind.config.js) per the spec. **Light mode only.** Fully responsive and
mirrored for RTL — verified at phone (~375px), tablet (~768px), desktop (~1280px): desktop sidebar +
tables, tablet/phone responsive cards, phone bottom-tab nav, modals → bottom sheets.

## Project structure

```
src/
  app/AppShell.tsx          # shell: sidebar / topbar / bottom-tab nav + global search
  screens/*                 # one file per route
  components/*               # status-badge, priority-chip, requests-table, result-uploader,
                             # tests-editor, logo-uploader, onboarding-banner, page-header, ui/*
  store/                     # useLabStore (data + workflow), useToast
  types/schema.ts            # SHARED CONTRACT
  mock/data.ts               # seed data
  i18n/ar.ts                 # all Arabic strings
  lib/                       # utils, useAsync
  styles/tokens.css          # design tokens
```

## Non-goals

No backend/API, no real auth (mock login/MFA + mock PDF upload), no delete anywhere, no other role
apps, no dark mode. The Admin creates lab accounts; this app only completes its profile and works
requests.
