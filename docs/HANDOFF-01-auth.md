# Fieldwork — Claude Code Handoff #1: Auth + Setup Wizard

**Generated:** 2026-06-10
**For:** Claude Code, running inside the real `fieldwork` repo
**Phase goal:** Build the authentication layer, route protection, and first-run setup wizard.

---

## How to use this doc (for Wren)

1. Open the `fieldwork` project folder in your editor / Claude Code.
2. Make sure the dev server runs first (Section A). If it doesn't, fix that before anything else.
3. Hand Claude Code the prompt in **Section H**. It tells Claude Code to read THIS file.
4. Work through the build. The acceptance tests in **Section G** tell you when the phase is done.
5. If something breaks, that's what our chat is for — bring the error back to chat.

---

## A. Project state (already done — do NOT redo)

The database foundation is built, migrated, and tested. Do not re-scaffold or re-init.

- **Framework:** Next.js **16.2.7** (App Router), React 19, Tailwind v4, TypeScript.
- **DB:** Prisma **7.8.0** with the libSQL driver adapter. 7 tables already migrated into
  `prisma/dev.db`. Schema is at `prisma/schema.prisma`. Do not change the schema in this phase.
- **Runtime client:** `app/lib/prisma.ts` exists and is tested working. Import the shared
  client from there as `import { prisma } from "@/app/lib/prisma"`. Do NOT construct a new
  PrismaClient anywhere else.
- **Installed + ready:** `jose`, `bcryptjs`, `zod`, `server-only` are installed.
- **Env:** `.env` exists locally with `DATABASE_URL`, `SESSION_SECRET`, `ENCRYPTION_KEY`.
  `.env.example` documents them. `.env*` is gitignored.

Sanity check the dev server before building:
```
npm run dev
```
It should start on http://localhost:3000 with no errors. If it fails, stop and report.

---

## B. VERIFIED version-specific facts (these are correct — trust them over training data)

These were confirmed against the installed packages and the real Next 16 docs on 2026-06-09/10.
Several differ from older conventions you may have seen. **Do not "correct" them back.**

1. **libSQL adapter export is `PrismaLibSql`** — capital P, capital L, lowercase `s`/`q`.
   It is NOT `PrismaLibSQL`. Most blogs and old docs are wrong on this. Already used
   correctly in `app/lib/prisma.ts`; match that casing everywhere.

2. **Prisma 7 generated client lives at `app/generated/prisma`** (custom output path, required
   in v7). Import types/client from `@/app/generated/prisma/client`. The generator block uses
   `provider = "prisma-client"` (NOT `prisma-client-js`).

3. **Next.js 16 renamed `middleware.ts` → `proxy.ts`.** The file convention for app-wide
   request interception is now a root-level `proxy.ts` exporting a default `async function
   proxy(req: NextRequest)`. It runs on the **Node.js runtime** by default. Use `proxy.ts`,
   NOT `middleware.ts`.

4. **`cookies()` from `next/headers` is async** — you must `await cookies()` before `.get()`
   or `.set()`. Same for `headers()`.

5. **Sessions use `jose`** (HS256 JWT), per the official Next 16 auth guide. Pattern:
   `SignJWT` + `jwtVerify`, secret from `process.env.SESSION_SECRET` via
   `new TextEncoder().encode(...)`.

6. **Auth architecture the Next 16 docs recommend (follow this):**
   - Optimistic checks in `proxy.ts` (read session cookie only, NO database calls — proxy
     runs on every route including prefetches).
   - Real authorization in a **Data Access Layer (DAL)**: a `verifySession()` function
     wrapped in React's `cache()`, called from server actions / route handlers / pages.
   - `import "server-only"` at the top of every server-only module.

**Standing rule for this project:** for any API/framework question not covered above, check
current docs (the bundled Next docs under `node_modules/next/dist/docs/`, or prisma.io / the
provider docs) before relying on memory. If you already confirmed something earlier in the
session, you don't need to re-check it.

---

## C. Files to create (this phase)

All paths relative to project root.

### 1. `app/lib/session.ts`  (server-only)
- `encrypt(payload)` / `decrypt(token)` using `jose` HS256, secret from `SESSION_SECRET`.
- `createSession(userId: string)`: 7-day expiry, signs a JWT with `{ userId, expiresAt }`,
  sets an `httpOnly`, `sameSite: "lax"`, `path: "/"` cookie named `session`. `secure: true`
  only when `NODE_ENV === "production"` (so it works on http://localhost in dev).
- `deleteSession()`: clears the cookie.
- Payload holds ONLY `userId` + `expiresAt`. No email, no password, no PII.

### 2. `app/lib/dal.ts`  (server-only) — Data Access Layer
- `verifySession()` wrapped in React `cache()`: reads the `session` cookie, decrypts it,
  returns `{ userId }` or redirects to `/login`.
- `getCurrentUser()`: calls `verifySession()`, loads the user from `prisma` (select id, email,
  name, isAdmin — never the passwordHash), returns it or null.

### 3. `app/lib/password.ts`  (server-only)
- `hashPassword(plain)` and `verifyPassword(plain, hash)` using `bcryptjs` (cost factor 12).

### 4. `app/lib/validation.ts`
- `zod` schemas: `signupSchema` (email valid, password min 8), `loginSchema`,
  `setupSchema` (admin email + password + optional name). Export inferred TS types.

### 5. `app/lib/setup.ts`  (server-only)
- `isSetupComplete()`: returns true if at least one User row exists. Used to decide whether
  to show the setup wizard or redirect away from it. Memoize with `cache()`.

### 6. `app/actions/auth.ts`  ("use server") — Server Actions
- `setupAction`: only runs if `isSetupComplete()` is false. Creates the FIRST user with
  `isAdmin: true`, hashes password, creates session, redirects to `/dashboard`.
- `signupAction`: open self-registration. Rejects if email already exists. New users get
  `isAdmin: false`. Hashes password, creates session, redirects to `/dashboard`.
- `loginAction`: verifies credentials, creates session, redirects to `/dashboard`.
- `logoutAction`: deletes session, redirects to `/login`.
- All use `useActionState`-compatible signatures `(prevState, formData)` and return
  `{ error?: string }` shapes for inline form errors. Validate with the zod schemas.

### 7. `proxy.ts`  (project root) — NOT middleware.ts
- Default `async function proxy(req)`. Optimistic check: read `session` cookie only.
- Public paths: `/login`, `/signup`, `/setup`, and Next internals/static.
- If no valid session cookie and the path is protected → redirect to `/login`.
- Export a `config.matcher` that runs on all routes except `_next/static`, `_next/image`,
  `favicon.ico`, and other static assets.
- NO database calls in here.

### 8. UI pages (Tailwind v4, minimal/clean — match the existing design language)
- `app/setup/page.tsx`: first-run wizard. If `isSetupComplete()` is true, redirect to
  `/login`. Form → `setupAction`. Explain this creates the admin account.
- `app/login/page.tsx`: login form → `loginAction`, link to `/signup`.
- `app/signup/page.tsx`: signup form → `signupAction`, link to `/login`.
- `app/(app)/dashboard/page.tsx`: a protected placeholder that greets the user by email
  (via `getCurrentUser()`) and has a logout button → `logoutAction`. This proves auth works;
  real dashboard comes later.
- Use `useActionState` for form state + inline errors. Forms post to the server actions.

### 9. `app/page.tsx` (root)
- Server component. If setup not complete → redirect `/setup`. Else if no session →
  redirect `/login`. Else → redirect `/dashboard`.

---

## D. Conventions

- Every server-only module starts with `import "server-only";`.
- Import the DB as `import { prisma } from "@/app/lib/prisma";` — never `new PrismaClient()`.
- Import generated types from `@/app/generated/prisma/client`.
- `@/` is the path alias for the project root (check `tsconfig.json` — it's already set).
- Keep styling consistent with Tailwind v4 utilities already in the project.
- No secrets in client components. Keys/secrets only in server-only modules.

---

## E. Things NOT to do this phase

- Do NOT change `prisma/schema.prisma` or run new migrations.
- Do NOT build API-key management, the master-resume upload, job tracking, or generation yet.
  Those are later phases.
- Do NOT add a third-party auth library (NextAuth/Auth.js etc.). Hand-rolled per the plan.
- Do NOT use `middleware.ts`. Use `proxy.ts`.
- Do NOT downgrade or change installed package versions. If `npm audit` nags about postcss,
  ignore it — known false alarm, do not run `npm audit fix --force`.

---

## F. Generate dev secrets (if `.env` is missing or has placeholder values)

For real use, generate proper secrets:
```
openssl rand -base64 32   # use for SESSION_SECRET
openssl rand -base64 32   # use for ENCRYPTION_KEY (must be 32 bytes base64)
```
Put them in `.env`. (The local `.env` already has dev placeholders that work for testing.)

---

## G. Acceptance tests (the phase is done when ALL pass)

Run `npm run dev`, then in a fresh browser session:

1. **Fresh DB → setup.** With zero users, visiting `/` redirects to `/setup`. (To reset:
   delete `prisma/dev.db` and re-run `npx prisma migrate dev`, OR just delete the test user.)
2. **Setup creates admin.** Submitting the setup form creates one user with `isAdmin: true`,
   logs you in, and lands on `/dashboard` showing your email.
3. **Setup locks.** After setup, visiting `/setup` redirects away (to `/login` or dashboard).
4. **Logout works.** Logout returns you to `/login` and `/dashboard` is no longer reachable
   without logging back in.
5. **Login works.** Logging in with the created credentials lands on `/dashboard`.
6. **Bad login fails gracefully.** Wrong password shows an inline error, no crash, no session.
7. **Open signup works.** A second person can self-register via `/signup`, gets
   `isAdmin: false`, and reaches their own `/dashboard`.
8. **Protection holds.** Hitting `/dashboard` directly while logged out redirects to `/login`.
9. **Type check passes:** `npx tsc --noEmit` reports no errors.

Verify `isAdmin` flags directly if needed with: `npx prisma studio`.

---

## H. The prompt to give Claude Code

Paste this:

> Read `docs/HANDOFF-01-auth.md` in full before writing any code. It contains verified,
> version-specific facts for this exact project (Next.js 16.2.7, Prisma 7.8.0) that differ
> from older conventions — follow them and do not revert them. Build the auth + setup-wizard
> phase exactly as specified in Sections C and D. Respect Section E (do not touch the schema,
> do not use middleware.ts, use proxy.ts). When done, run the acceptance tests in Section G
> and `npx tsc --noEmit`, and report results. Work file by file and show me each file before
> moving on.

---

## I. When this phase is done

Bring back to chat: the acceptance-test results, any errors, and confirmation that
`npx tsc --noEmit` is clean. Next phase will be **API-key management** (encrypted storage +
the server-side proxy that makes provider calls on the user's behalf), which unblocks the
master-resume parser.
