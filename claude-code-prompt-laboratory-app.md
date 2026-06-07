# Claude Code Prompt — Laboratory App (Pediatric Oncology Platform · Basma)

> Paste everything below into Claude Code. It is written to be executed end-to-end: it contains the design-system implementation, full screen inventory, a per-screen data dictionary, UX rules, and acceptance criteria. It mirrors the Doctor-, Nurse-, Reception-, and Admin-app prompts so all apps stay consistent.
>
> **Role:** this is the **Laboratory (مخبر)** web dashboard — used by internal or external labs that receive test requests, process them, and upload results. Lab **accounts are created by the Admin** (name + initial password); on first login the lab **completes its own profile**, then works the request → result workflow.

---

## 0. Your mission

You are building the **Laboratory application** for a Pediatric Oncology digital platform used by the Basma cancer-support organization. The centerpiece is the **Lab Dashboard** plus every screen the lab staff reach from it. Build it as a **production-quality, responsive, RTL Arabic** frontend in **TypeScript React**, with **mock data only** (no backend — stub all data in `/src/mock` and all writes in local state).

Act as a **senior product designer + software analyst**: internalize the user, the jobs-to-be-done, and the data each screen needs, then build clean, fully-typed React.

**Two flows define this app:**
1. **First-login onboarding** — the Admin created this lab's account (lab name + initial password) and sent the credentials. On first login, the lab **must complete its own profile**: logo/photo, bio, description of services, address & location, contact person, phone, email, **available tests**, and working hours. Until completed, `profileStatus` is `pendingLabCompletion`.
2. **The request → result workflow** — the lab **receives test requests** (from doctors and the admin-as-doctor), **accepts or rejects** them (rejection requires a reason), **processes** them, **uploads the PDF result** (linked to the original request), which **notifies the requesting doctor (and the admin)**, and **tracks** all requests/history.

**Definition of "done" up front:** a lab can log in with admin-provided credentials → complete its profile → see incoming requests → accept or reject (with reason) → upload a PDF result that links back to the request and notifies the doctor → and track everything — all in clear Arabic, with **least-privilege** access to patient data (only what's needed to run the test).

---

## 1. The user (design for them, not for engineers)

**Persona — Hadeel, lab technician/coordinator at a partner laboratory, 30s.** Comfortable with a desk computer, **moderate digital familiarity**, processes many requests a day and must never mix up which result belongs to which request. Works on a **desktop web dashboard** (sometimes a tablet). Reads Arabic; English test names/abbreviations acceptable inline.

**Jobs-to-be-done:**
1. "Finish setting up our lab" — the admin gave me a login; I add our logo, services, location, and the tests we run.
2. "What requests came in?" — see new requests, their priority, and what's being asked.
3. "Accept what we can run; reject what we can't, with a clear reason."
4. "Upload the result PDF to the right request" — safely, never to the wrong one.
5. "Track everything" — what's pending, accepted, completed, rejected.

**Design consequences (non-negotiable):**
- **Least-privilege patient data.** The lab sees only what it needs to process a test — **file number (رقم الإضبارة)**, test type(s), priority, clinical indication, treatment stage, and (optionally) **age/gender for reference ranges**. It must **not** see the full medical record, diagnosis, treatment plan, or other patients' results.
- **Result-to-request integrity:** uploading a result always happens **in the context of a specific request** (you pick the request first); the patient/test context is shown on the upload screen so the wrong file can't be attached.
- **Onboarding gate:** until the profile is completed, route first-login users into the profile setup (with a persistent reminder banner if they skip optional parts).
- **Status clarity:** every request shows status + priority by **color + icon + label**.
- **No-delete policy:** nothing is deleted. Results are **append-only** (a correction uploads a **new version**, the prior is retained); accounts are deactivated, never deleted.
- **Minimal typing**, big clear controls, confirm + undo on writes, plain reassuring Arabic.

---

## 2. Tech stack & setup

- **React 18 + Vite + TypeScript (TSX) — required.** Fully typed (no `any`; an interface/type for every entity in §7). Strict mode in `tsconfig`.
- **Responsive across phone, tablet, and desktop — required.** Primary device is a **desktop web dashboard**, with tablet support and a usable phone layout. See §2.1.
- **Tailwind CSS** + **shadcn/ui** (Button, Card, Input, Select, Badge, Tabs, Dialog, Sheet, Table, Toast, Tooltip, Progress, Skeleton, Avatar, Command for search; a file-upload/dropzone for PDFs).
- **Routing:** React Router. **State:** lightweight (Zustand or React context) — current lab, profile, requests, results, notifications.
- **Icons:** lucide-react.
- **Shared contract:** reuse the same **`src/types/schema.ts`** used by the Doctor/Admin apps for `Laboratory`, `LabTestRequest`, and `LabResult`. Add a comment: `// SHARED CONTRACT — keep in sync with the Admin & Doctor apps`.
- **i18n/RTL:** app is **RTL Arabic by default**. `dir="rtl"`, `lang="ar"` on `<html>`. All UI strings in one `ar.ts` dictionary (glossary in §11).
- **No backend.** Mock everything (§8–§9). Simulate latency + states (loading/empty/error). Mock the PDF upload (accept a file, store a fake path) and the scanner/notifications.

### 2.1 Responsive design (phone · tablet · desktop) — first-class requirement
Desktop-first (web dashboard), but every screen usable at all sizes. No horizontal scroll, no clipped content, no tiny tap targets.

**Breakpoints (Tailwind):** `sm 640 · md 768 · lg 1024 · xl 1280`. Treat them as:
- **Desktop (≥1024px) — primary:** persistent sidebar nav; requests as a full table; request detail + upload comfortably laid out; cap content width and center.
- **Tablet (768–1023px):** collapsible sidebar; tables → responsive two-column cards; upload as a focused panel/drawer.
- **Phone (<768px):** single column; bottom tab bar; requests → stacked cards; request detail and upload as full-screen flows; modals → bottom sheets.

**Rules:** fluid layouts (flex/grid + min/max widths); **all mirrored for RTL**; verify each screen at ~375px, ~768px, ~1280px.

---

## 3. Design system — implement exactly

**Light mode only. oklch values are the source of truth; hex are accurate fallbacks.** Define tokens as CSS custom properties on `:root`, then map shadcn tokens to them.

### 3.1 Color tokens (CSS variables)
```css
:root {
  --background: oklch(0.992 0.005 220);      /* #F9FDFF */
  --foreground: oklch(0.255 0.045 250);      /* #112438 */
  --card: oklch(1 0 0);                        --card-foreground: oklch(0.255 0.045 250);
  --popover: oklch(1 0 0);                     --popover-foreground: oklch(0.255 0.045 250);

  --primary: oklch(0.62 0.16 240);           /* #008FD2 blue — trust/care, main actions */
  --primary-foreground: oklch(0.99 0.005 240);
  --primary-soft: oklch(0.95 0.04 240);      /* #DFF1FF */

  --secondary: oklch(0.74 0.16 150);         /* #51C672 green — success/progress/positive */
  --secondary-foreground: oklch(0.22 0.05 150);
  --secondary-soft: oklch(0.95 0.05 150);

  --accent: oklch(0.62 0.17 320);            /* #B25EC5 purple — badges/tags/supporting */
  --accent-foreground: oklch(0.99 0.005 320);
  --accent-soft: oklch(0.95 0.04 320);

  --highlight: oklch(0.86 0.16 90);          /* #FACB39 yellow — CTA highlight/celebration */
  --highlight-foreground: oklch(0.28 0.06 80);
  --highlight-soft: oklch(0.97 0.06 95);

  --muted: oklch(0.965 0.012 240);            --muted-foreground: oklch(0.52 0.03 250);
  --destructive: oklch(0.62 0.22 25);         --destructive-foreground: oklch(0.99 0.005 25);
  --success: oklch(0.7 0.16 155);             --success-foreground: oklch(0.99 0.005 155);
  --warning: oklch(0.82 0.15 80);             --warning-foreground: oklch(0.28 0.06 80);

  --border: oklch(0.92 0.015 240);            --input: oklch(0.93 0.015 240);
  --ring: oklch(0.62 0.16 240);
  --radius: 1rem; /* base 16px */
}
```
Derived radii: `sm ~12px, md ~14px, lg 16px, xl 20px, 2xl 24px, 3xl 28px, 4xl 32px`. **When inventing new tints, keep the hue angle and adjust only lightness/chroma.**

### 3.2 Typography
- **Body / UI:** `Nunito` (400, 600, 700, 800).
- **Display / headings (H1–H4, brand):** `Quicksand` (500, 600, 700), `letter-spacing: -0.01em`.
- **Arabic / RTL content:** `Tajawal` (400, 500, 700) — **the primary font for the Arabic UI.** Use Quicksand only for Latin/brand display; Tajawal carries Arabic headings and body.
- Enable antialiasing (`-webkit-font-smoothing: antialiased`).

### 3.3 Surface background (not flat)
Page background = **Surface gradient** layered over `#F9FDFF`: soft **blue radial glow top-start** + **yellow radial glow top-end**, very subtle, behind cards.

### 3.4 Brand gradients (use sparingly for hero/celebration only)
- Brand `135°: #008FD2 → #B25EC5 → #51C672`
- Sun `135°: #FACB39 → #F5C06A`
- Hope `135°: #51C672 → #008FD2`
- Care `135°: #B25EC5 → #008FD2`

### 3.5 Component styling
- **Button variants:** `default` = primary blue, white text, shadow, hover 90% · `destructive` = red · `outline` = bordered on background, hover → accent-soft + accent text · `secondary` = green, dark-green text, hover 80% · `ghost` = transparent, hover → accent-soft + accent · `link` = blue, underline on hover.
- **Card:** `rounded-xl border bg-white shadow`; Header `p-6`, Title `font-semibold tracking-tight`, Description `text-sm text-muted-foreground`; Content `p-6 pt-0`; Footer `flex items-center p-6 pt-0`.
- **Color semantics — apply consistently:** blue = primary actions/links/headings; green = success/results-available/completed; purple = badges/tags/supporting accents; yellow = celebratory (e.g., result uploaded); **amber/warning = new/pending & urgent**; red = destructive only (used sparingly — **no delete** in this app).

---

## 4. UX rules (enforce on every screen)

1. **One primary action per screen.** On the dashboard it's processing the **new requests**; on the request detail it's **accept**; on upload it's **upload result**.
2. **Progressive disclosure:** essentials first; detail behind "More".
3. **Guided flows (steppers)** for profile onboarding and result upload.
4. **Status as color + icon + label** (never color alone).
5. **Confirm + undo** for every write (accept, reject, upload). Green success toast; a celebratory moment when a result is uploaded.
6. **Empty, loading, error states** everywhere (skeletons, friendly empty text, retry).
7. **Result-to-request integrity:** always upload within a chosen request, with patient/test context visible.
8. **No destructive surprises:** no delete; corrections add a new result version; accounts deactivate only.
9. **Tap targets ≥44px**, readable Arabic type, keyboard-navigable.
10. **No dead ends:** clear back/next and paths to search + notifications.

---

## 5. Information architecture & navigation

**App shell** (persistent):
- **Top bar:** lab logo/name · **global search** (by file number / request id) · **notifications bell** with unread count · lab avatar/profile menu.
- **Primary nav** (sidebar on desktop, bottom tab bar on phone): **الرئيسية (Dashboard)** · **الطلبات (Requests)** · **السجل (History)** · **ملف المخبر (Lab Profile)** · **الإشعارات (Notifications)** · **الحساب (Account)**.

**Route map:**
```
/login
/onboarding                → First-login profile completion (gate)
/                          → Dashboard
/requests                  → Incoming requests inbox
/requests/:id              → Request detail (accept / reject with reason)
/requests/:id/upload       → Upload result (PDF, linked to request)
/history                   → Requests & results tracking/history
/profile                   → Lab profile (view / edit)
/notifications
/account                   → Account settings (change password)
```

---

## 6. Screen-by-screen specification

> For each screen: **Purpose · Layout · Data shown · Data captured (inputs) · Components · States · Design notes.** Build all of them.

### 6.1 Login
- **Purpose:** secure entry with the **admin-provided credentials** (lab username/name + initial password); MFA affordance (mock); lockout after N attempts (mock). On first successful login with `profileStatus: pendingLabCompletion` → route to **/onboarding**; otherwise → Dashboard.

### 6.2 Onboarding — complete the lab profile (first-login gate)
- **Purpose:** the lab **enters all its own information** (the Admin only created the account). This is a required setup the first time.
- **Flow (stepper, autosave):** (1) **Identity & branding** → (2) **About & services** → (3) **Location & contact** → (4) **Available tests & hours** → review & finish (sets `profileStatus: 'completed'`).
- **Data captured:** **logo/photo** (upload, mock), lab name (pre-filled by admin; editable), **kind** (داخلي/خارجي — set by admin, **read-only**), **bio** (short), **description of services / what we do**, **address** + **location** (map point / lat,lng — a simple input/picker is fine), **contact person**, **phone**, **email**, **available tests** (add/edit a list — this feeds the doctor's lab picker filter), **working hours**.
- **UX:** clear progress; most fields optional except name/contact, but show a completion meter; "احفظ وأكمل لاحقاً" allowed (keeps `pendingLabCompletion` + a persistent banner). On finish: celebratory toast.
- **States:** autosave indicator ("تم الحفظ"); upload error; review summary.

### 6.3 Dashboard (home)
- **Purpose:** run the lab's day — see what's incoming and what needs action.
- **Layout (top→bottom):**
  1. **Greeting + profile-completion banner** (only if `pendingLabCompletion`, linking to /onboarding).
  2. **Action-needed cards (priority row, each deep-links):** **طلبات جديدة بانتظار المراجعة** (new/pending — amber, the focus) · **مقبولة قيد المعالجة** (accepted/in-progress — blue) · **بانتظار رفع النتيجة** (accepted, no result yet — blue) · **طلبات عاجلة/طارئة** (urgent/emergency — amber/red) · **اكتملت اليوم** (results uploaded today — green).
  3. **Incoming requests queue (core):** list of requests with file number, test type(s), priority, request time, status, quick actions (open / accept / reject / upload). Urgent/emergency pinned to top with distinct treatment.
  4. **Today's stats:** received / accepted / completed / rejected.
  5. **Notifications (compact).**
- **States:** skeletons; empty ("لا توجد طلبات جديدة ✅" in green).
- **Design notes:** the incoming queue is the anchor; soft token backgrounds for counts with strong numbers; urgent requests always surface first.

### 6.4 Requests inbox
- **Purpose:** browse/triage all incoming requests.
- **Data shown per row (least-privilege):** request reference/id, **patient file number (رقم الإضبارة)**, test type(s), **priority** (روتيني/عاجل/طارئ), clinical indication, **treatment stage**, requesting doctor/source, request date/time, status badge, actions (open / accept / reject / upload).
- **Controls:** **search (file number / request id)**, filters (status, priority, test type, date), sort (newest, priority).
- **Status badges → tokens:** جديد/معلق (warning/amber) · مقبول/قيد المعالجة (primary) · النتائج متوفرة (secondary/green) · مرفوض (muted, with red label). Priority chips: روتيني (muted) · عاجل (warning) · طارئ (destructive).

### 6.5 Request detail (accept / reject)
- **Purpose:** review a single request and decide.
- **Data shown:** the request's least-privilege details (file number, test type(s), priority, clinical indication, treatment stage, requesting source, request date); optional patient age/gender for reference ranges; current status and any history.
- **Actions:**
  - **قبول الطلب (Accept):** status → مقبول/قيد المعالجة; confirm + toast; routes toward upload when ready.
  - **رفض الطلب (Reject):** **requires a reason** (text); status → مرفوض; **notifies the requesting doctor** (mock); confirm + toast.
- **States:** confirm + undo; error on save. Cannot accept/reject a request that's already resolved (show its status instead).

### 6.6 Upload result (PDF, linked to request)
- **Purpose:** attach the result to the **correct** request and publish it.
- **Flow:** open from an **accepted** request → the screen shows the **patient/test context** (file number, test type) so the wrong file can't be attached → **upload PDF** (validate type = PDF, max size; mock storage) → optional **summary/notes** → confirm.
- **On confirm:** create a `LabResult` linked to `requestId`; request status → **النتائج متوفرة**; **notify the requesting doctor (and the admin)** (mock); celebratory green toast.
- **Corrections (no-delete):** uploading again adds a **new result version**; the prior version is retained and visible in history — never deleted.
- **States:** upload failure (size/type/network) with a clear message; confirm + undo window.

### 6.7 History (tracking)
- **Purpose:** monitor the status and history of all requests and uploaded results.
- **Data shown:** all requests with status, request/result dates, test type, priority, and a link to **view/download the result PDF** (and prior versions). Filter by status/date/test type; search by file number/request id. Read-only (no delete).

### 6.8 Lab profile (view / edit)
- **Purpose:** view and update the profile created during onboarding.
- **Data shown/editable:** logo, name, kind (read-only), bio, description of services, address & location, contact person, phone, email, **available tests**, working hours, `profileStatus`. Edits autosave with confirm; the available-tests list stays in sync with what the doctor's lab picker can filter on.

### 6.9 Notifications center
- **Data shown per item:** type (تنبيه/معلومة/تذكير) + icon/color, message, related request (file number + test), timestamp, read/unread; deep-links (**new request received**, **urgent request**, reminder to upload a result). Mark read / mark all read; unread count drives the bell.

### 6.10 Account settings (light)
- Change password (from the admin-provided initial password), basic account info, logout.

---

## 7. Data dictionary (build mock types from this — fully typed; reuse the shared contract)

```ts
// SHARED CONTRACT — keep in sync with the Admin & Doctor apps (src/types/schema.ts)
export interface Laboratory {
  id: string; name: string; kind: 'internal' | 'external';
  accountUsername: string; accountStatus: 'active' | 'inactive';
  profileStatus: 'pendingLabCompletion' | 'completed';
  profile?: {
    logoUrl?: string; bio?: string; description?: string;
    address?: string; location?: { lat: number; lng: number };
    contactPerson?: string; phone?: string; email?: string;
    availableTests?: string[]; workingHours?: string;
  };
  createdByAdminId: string; createdAt: string; lastActivity?: string;
}

export interface LabTestRequest {
  id: string; patientFileNo: string;
  requestedBy: string;                 // doctor OR admin id
  laboratoryId: string; labKind: 'internal' | 'external';
  testTypes: string[];
  priority: 'routine' | 'urgent' | 'emergency';
  clinicalIndication?: string;
  treatmentStage: string;
  requestDate: string;
  status: 'pending' | 'accepted' | 'rejected' | 'results-available';
  rejectionReason?: string;
}

export interface LabResult {
  id: string; requestId: string; patientFileNo: string; laboratoryId: string;
  testType: string; resultFilePath: string; resultDate: string;
  version: number;                     // append-only; corrections increment version
  isRead: boolean; summary?: string;
}

// Least-privilege patient reference the lab is allowed to see:
export interface PatientLabRef { fileNoBasma: string; age?: number; gender?: 'male' | 'female'; }

export interface Notification {
  id: string; userId: string; type: 'alert' | 'info' | 'reminder';
  message: string; relatedRequestId?: string; relatedPatientFileNo?: string;
  timestamp: string; isRead: boolean;
}
```

> Note: the lab **never** receives full `Patient`, `DiseaseDocumentation`, `TreatmentPlan`, or other patients' data — only `PatientLabRef` plus the request's own fields.

---

## 8. Mock data requirements
- Seed **one logged-in lab**; provide a way to start it as **`pendingLabCompletion`** (to demo onboarding) and as **`completed`** (to demo normal use).
- Seed **incoming requests** in mixed states (pending, accepted, results-available, rejected) and mixed priorities (including at least one **urgent** and one **emergency**) so the dashboard counts and queue are demonstrable.
- Seed **uploaded results** (with mock PDF URLs), including one request with a **corrected/second version** to demonstrate append-only versioning.
- Seed **notifications** (new request, urgent request, upload reminder).
- Simulate latency (~400–800ms), PDF upload, and a way to trigger error/empty states.

---

## 9. Accessibility & RTL
- `dir="rtl"`, `lang="ar"`; mirror all layouts (sidebar, chevrons, tables flow right→left).
- Status/priority never by color alone — pair with icon + Arabic label.
- WCAG AA contrast; visible focus ring (`--ring`); min 44px tap targets; keyboard-accessible upload + actions.

---

## 10. Acceptance criteria (Definition of Done)
1. Login uses admin-provided credentials; first login with `pendingLabCompletion` is routed into **onboarding**; completing it sets `profileStatus: 'completed'`.
2. **Onboarding captures the full lab profile** (logo, bio, description of services, address & location, contact, **available tests**, hours); kind is read-only; autosave + "complete later" supported.
3. Dashboard shows action-needed counts + an incoming requests queue with urgent/emergency pinned; each count deep-links.
4. Requests inbox shows **least-privilege** request data (file number, test types, priority, indication, treatment stage, source, date) with search/filter/sort and correct status/priority colors.
5. **Accept** moves a request to in-progress; **Reject requires a reason** and notifies the requesting doctor.
6. **Upload result** happens within a chosen request with patient/test context visible, validates PDF type/size, links the `LabResult` to the `requestId`, sets status to **results-available**, and **notifies the doctor (and admin)**.
7. **No-delete:** corrections add a **new result version** (prior retained); accounts/records are never deleted (deactivate/append only).
8. History tracks all requests/results with status, dates, and PDF view/download (including prior versions).
9. Lab profile is viewable/editable; the **available-tests** list is the one the Doctor app's lab picker filters on.
10. The lab **never** sees full patient records or other patients' data — only `PatientLabRef` + the request fields.
11. Every list/data area has loading, empty, and error states; new/urgent uses amber/red, completed uses green.
12. Reuses the **shared `schema.ts` contract** (`Laboratory`, `LabTestRequest`, `LabResult`) identical to the Admin/Doctor apps.
13. Design tokens, fonts (Tajawal/Nunito/Quicksand), radii, gradients, and Surface ambient background match §3 exactly. Light mode only.
14. **Fully responsive and verified at phone (~375px), tablet (~768px), desktop (~1280px)** per §2.1: desktop tables + sidebar; tablet responsive cards; phone stacked cards + bottom-tab nav + full-screen upload; modals → bottom sheets; all mirrored for RTL. No horizontal scroll or clipped content.
15. **Written in TypeScript with full typing** — every entity in §7 has an interface/type, components are typed, `tsconfig` is strict, and the project builds with no type errors.

---

## 11. Arabic UI glossary (use these strings)
| English | Arabic |
|---|---|
| Dashboard | الرئيسية / لوحة المخبر |
| Requests | الطلبات |
| History | السجل |
| Lab profile | ملف المخبر |
| Account | الحساب |
| Complete your lab profile | استكمل ملف المخبر |
| Logo / Bio | الشعار / نبذة |
| Description of services | وصف الخدمات / ما نقوم به |
| Address / Location | العنوان / الموقع |
| Contact person / Phone / Email | جهة الاتصال / الهاتف / البريد |
| Available tests | الفحوصات المتوفرة |
| Working hours | ساعات العمل |
| Internal / External lab | مخبر داخلي / مخبر خارجي |
| File number | رقم الإضبارة |
| Test type | نوع الفحص |
| Priority: routine/urgent/emergency | الأولوية: روتيني / عاجل / طارئ |
| Clinical indication | المؤشر السريري |
| Treatment stage | مرحلة العلاج |
| Requesting doctor | الطبيب الطالب |
| New / Pending | جديد / معلق |
| Accept request | قبول الطلب |
| Reject request | رفض الطلب |
| Rejection reason | سبب الرفض |
| Accepted / In progress | مقبول / قيد المعالجة |
| Awaiting result upload | بانتظار رفع النتيجة |
| Upload result (PDF) | رفع النتيجة (PDF) |
| Results available | النتائج متوفرة |
| New version (correction) | نسخة جديدة (تصحيح) |
| View / Download PDF | عرض / تنزيل PDF |
| Completed today | اكتملت اليوم |
| Notifications | الإشعارات |
| New request received | ورد طلب جديد |
| Change password | تغيير كلمة المرور |
| Save / Saved | حفظ / تم الحفظ |

---

## 12. Deliverables & structure
- A runnable Vite app (`npm install && npm run dev`).
- Suggested structure: `src/app` (shell, routing), `src/screens/*`, `src/components/*` (shared + `onboarding-stepper`, `requests-table`, `request-detail`, `result-uploader`, `status-badge`, `priority-chip`), `src/types/schema.ts` (shared contract), `src/mock` (data), `src/i18n/ar.ts`, `src/styles/tokens.css`.
- A short `README.md`: how to run, where mock data lives, the onboarding gate, the request→result flow, the no-delete/versioning policy, the least-privilege data note, and a screen index.

## Non-goals (do not build)
- No backend/API, no auth server (mock login/MFA + mock PDF upload).
- **No delete anywhere.** Corrections are new versions; accounts deactivate only.
- **The Admin creates lab accounts** — this app does **not** create its own account or other labs' accounts; it only completes its profile and works requests.
- No other role apps (doctor/nurse/reception/admin) — Laboratory only. The lab **does not** see full patient records, diagnoses, treatment plans, or request tests (requesting is the doctor's/admin's job).
- No dark mode. No real lab-instrument or file-storage integration (mock).

**Build it screen by screen, starting with the design-system tokens + app shell, then the login → onboarding gate, then the Dashboard and Requests inbox, then request detail (accept/reject) and the result uploader, then history and profile. Keep components small, reusable, and fully typed. Prioritize result-to-request integrity, least-privilege patient data, and clarity.**
