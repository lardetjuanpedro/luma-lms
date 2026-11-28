# Luma LMS

A **lightweight, fully customisable** learning-management and landing-page platform. Every literal, media embed and page layout is editable by an administrator through a **drag-and-drop visual designer** — no code changes required.

Built with **Next.js 15 (App Router) + TypeScript**, **Firebase** (Auth, Firestore, Storage), **craft.js**, **next-intl** and **Tailwind CSS**. Deployed on **Vercel** with **Firebase** as the backend.

---

## Highlights

- **Data-driven pages** — the landing page and all dashboards render from `pages/{pageId}` schemas in Firestore. Admins edit them in `/admin/designer`.
- **Visual designer** — craft.js canvas with a block palette (text, rich text, YouTube, Google Drive, GitHub image, button, container), an inspector, undo/redo, and a locale switcher for per-locale overrides.
- **Role-based access control** — `admin`, `teacher`, `student`, enforced on the server (Admin SDK) *and* mirrored in Firestore/Storage security rules.
- **Courses** — modules → lectures (`video`, `drive-doc`, `html-embed`, `exercise`), enrolment approval, real-time forums and chat, submissions & grading.
- **Certificates** — serverless PDF generation (`@react-pdf/renderer`) with a persisted, publicly verifiable certificate ID.
- **i18n** — `next-intl` with `/en/…`, `/es/…` routing and runtime locale enable/disable.

---

## Repository structure

```
├── app/
│   ├── [locale]/                 # locale-scoped routes
│   │   ├── (public)/             # landing, courses, course detail
│   │   ├── (auth)/               # sign-in, auth callback
│   │   ├── admin/                # dashboard, designer, users, settings
│   │   ├── teacher/              # dashboard, course manager
│   │   ├── student/              # dashboard
│   │   └── verify/[certId]/      # public certificate verification
│   ├── api/                      # bearer-token API routes (serverless)
│   └── layout.tsx                # root layout (data-driven favicon)
├── components/
│   ├── builder/                  # craft.js drag-and-drop editor
│   ├── blocks/                   # SSR-safe block renderer + presentational blocks
│   ├── admin/ teacher/ student/ courses/ forum/ chat/ auth/ … 
│   └── ui/                       # shadcn-style primitives
├── lib/
│   ├── firebase/                 # client.ts + admin.ts
│   ├── auth/                     # verify.ts (bearer) + session.ts (cookie) + client.ts
│   ├── db/                       # pages, courses, users, settings
│   ├── i18n/                     # supported locale list
│   └── certificates.ts           # PDF issuance + completion check
├── i18n/                         # next-intl routing + request config
├── messages/                     # en.json, es.json
├── scripts/seed.ts               # one-off bootstrap + demo data
├── types/index.ts                # shared domain types
├── firestore.rules               # RBAC-mirroring rules
└── storage.rules
```

---

## Prerequisites

- Node.js **20+**
- A **Firebase** project (Blaze plan recommended for the Admin SDK on serverless functions; Spark works for local dev)
- A **Vercel** account (or any Node host)

---

## 1. Firebase setup

1. **Create a project** at [console.firebase.google.com](https://console.firebase.google.com).
2. **Authentication** → Sign-in method → enable **Google**.
3. **Firestore** → create a database (production mode).
4. **Storage** → enable.
5. **Web app** → in Project settings → Your apps → add a web app and copy the config values (used for `NEXT_PUBLIC_*` env vars).
6. **Service account** → Project settings → Service accounts → *Generate new private key*. This JSON is the `FIREBASE_SERVICE_ACCOUNT_KEY` (server-only).

> **Required Firestore indexes** (create in Firestore → Indexes):
> - Collection group `progress`, field `courseId` (ascending) — used by the teacher grading view.
> - Single-field indexes are created automatically; the `where()` queries in the app otherwise use `array-contains` / `==` which are supported by default.

---

## 2. Local development

```bash
git clone <your-repo-url>
cd luma-lms
cp .env.example .env.local     # fill in the values
npm install
npm run dev                    # http://localhost:3000
```

Then, in another terminal, bootstrap the admin + demo data:

```bash
npm run seed
```

The seed script:

- sets the user matching `ADMIN_EMAIL` to **admin** (Firestore + custom claim),
- writes default `settings/app`,
- seeds `pages/landing`, `pages/admin-dashboard`, `pages/teacher-dashboard`, `pages/student-dashboard`,
- creates a demo course with a module, two lectures and an exercise.

---

## 3. Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Public (client) | Firebase web API key |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Public (client) | Auth domain |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Public (client) | Project id |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Public (client) | Storage bucket |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | **Server only** | Service-account JSON (single line) for the Admin SDK |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | Public | Fallback locale (default `en`) |
| `ADMIN_EMAIL` | Server/build | Initial admin bootstrap email |

> The `.env.example` includes full comments. Never commit `.env`/`.env.local`.

---

## 4. Admin bootstrap

Two ways to make the first admin:

1. **Seed script (recommended)** — set `ADMIN_EMAIL` to the Google account you will sign in with, then run `npm run seed`. The script queries Firebase Auth for that email and grants the role.
2. **`lib/db/users.ts` `bootstrapAdminFromEmail()`** — the same logic, exposed as a helper if you prefer a one-off protected route.

After a role change, the Admin SDK sets the `role` **custom claim** *and* writes the Firestore role, so both the rules and the app pick it up.

---

## 5. Deploy to Vercel

1. Push this repo to GitHub.
2. In Vercel → **New Project** → import the repo.
3. Add every variable from the table above (Settings → Environment Variables). Use the **same** values for Production, Preview and Development as needed.
4. Deploy. Vercel builds the Next.js app and serves `/api/*` routes as serverless functions. **No build command override is needed** — `next build` is the default.

### Deploy Firestore + Storage rules

```bash
npx firebase-tools deploy --only firestore:rules,storage
```

Or push to `main` — the included `.github/workflows/deploy.yml` deploys the rules automatically (set `FIREBASE_SERVICE_ACCOUNT_KEY` and `FIREBASE_PROJECT_ID` as GitHub Actions secrets).

---

## 6. Deployment checklist

- [ ] Firebase project created; Google auth enabled
- [ ] Firestore + Storage created; rules deployed (`firestore.rules`, `storage.rules`)
- [ ] Service-account key generated and set as `FIREBASE_SERVICE_ACCOUNT_KEY` on Vercel
- [ ] All `NEXT_PUBLIC_*` vars set on Vercel
- [ ] `ADMIN_EMAIL` set and `npm run seed` run (or bootstrap route used)
- [ ] Firestore collection-group index for `progress.courseId` created
- [ ] Signed in with the admin account and confirmed `/admin/designer` works
- [ ] Uploaded a favicon in `/admin/settings` and confirmed it appears

---

## Security model

- **Client never sees role logic.** Privilege checks live in Server Components, Server Actions and API route handlers using the Admin SDK.
- **Dual auth channel.** The client attaches `Authorization: Bearer <token>` to API calls; after sign-in the token is also mirrored into an **httpOnly cookie** so Server Components can authenticate.
- **Firestore rules mirror the RBAC matrix** (see `firestore.rules`): only admins write `settings/*` and `pages/*`; only owners/admins write courses and modules; students can only write their own `users/{uid}/progress/*`; chat/forum are gated on enrolment.
- **Embedded HTML lectures** are sanitised with DOMPurify and rendered in a `<iframe sandbox="allow-scripts">` (no `allow-same-origin`), so untrusted code cannot escape the lecture scope.
- **File uploads** are size/type validated server-side before hitting Storage.
- **Certificates** are persisted to Firestore *before* PDF generation, so they stay verifiable even if course/user data changes.

---

## Customising content

Open `/admin/designer?page=landing` (or `admin-dashboard`, `teacher-dashboard`, `student-dashboard`):

- **Left** — block palette (drag or click-to-add).
- **Centre** — canvas with live preview.
- **Right** — inspector for the selected block's props.
- **Top** — undo/redo, locale switcher, **Save** (serialises the block tree to Firestore).

All page rendering goes through the SSR-safe `BlockRenderer`, so the public landing page and every dashboard are data-driven with zero hard-coded copy.

---

## Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Start the production server |
| `npm run typecheck` | TypeScript check |
| `npm run seed` | Bootstrap admin + seed demo data |

---

## Notes & caveats

- **craft.js peers on React 18** while Next 15 ships React 19. `.npmrc` sets `legacy-peer-deps=true` for a clean install; craft.js is used editor-only, so this is safe here.
- **Favicon uploads** call `makePublic()` on the Storage object. If your bucket enforces *uniform bucket-level access*, disable it for this bucket (or adjust the route to emit a signed URL).
- The **teacher tool UI** uses English-first labels; core public/admin/student strings are fully localised in `messages/*.json`.
- `users/{uid}.enrolledCourses` is kept as a denormalised convenience field; the enrolment source-of-truth is `courses/{id}.enrolledStudentUids`.
