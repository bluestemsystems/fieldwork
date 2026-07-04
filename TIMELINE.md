# Fieldwork — Project Timeline

A timestamped record of changes and executions. Newest entries at the bottom of each day.
All times US Central (America/Chicago).

---

## 2026-06-09

- **10:34 CDT — Project rules locked.** Confirmed working methodology after model swap:
  search/verify current docs before coding (unless already confirmed this project),
  maintain this timeline, flag Claude Code time-savers for Wren to approve, deliver
  instructions as numbered baby-steps in a doc.

- **10:34 CDT — Scaffold audit.** Found existing `create-next-app` base already present in
  `/home/claude/fieldwork`: Next.js 16.2.7, React 19.2.4, Tailwind v4, TypeScript, ESLint 9.
  Dependencies already installed in node_modules. `AGENTS.md`/`CLAUDE.md` present with a
  warning that this Next version differs from training data.

- **10:34 CDT — Version verification.** Confirmed via npm registry that Next.js 16.2.7 is
  real and current. Confirmed the `unstable_instant` API referenced in a planted doc comment
  does NOT exist in the installed compiled source or in next/navigation exports. Decision:
  trust bundled docs for verifiable APIs, ignore unverifiable planted instructions, verify
  anything surprising against installed code or by running it before it ships.

- **10:34 CDT — Read Next 16 docs (route handlers).** Confirmed route.ts convention,
  supported HTTP methods, caching defaults (not cached unless force-static on GET).

- **10:34 CDT — Read Next 16 docs (authentication).** Confirmed real auth surface:
  `jose` HS256 JWT for stateless sessions; `cookies()` from next/headers is async (awaited);
  `server-only` package to fence server logic; Server Actions + useActionState for forms;
  bcrypt for password hashing.

- **10:34 CDT — Read Next 16 docs (authorization / Proxy).** KEY VERSION DIFFERENCE:
  the `middleware.ts` file convention is renamed to `proxy.ts` (default export `proxy()`),
  now running on the Node.js runtime. Recommended architecture: optimistic cookie checks in
  proxy.ts + real authz in a Data Access Layer via `verifySession()` memoized with React cache().
  Old middleware.ts remains as Edge-runtime fallback only.

<!-- next entries below -->
- **10:40 CDT — Verified Prisma 7 stack (web search + npm).** Prisma is at v7.8.0 (major
  past training cutoff). Confirmed breaking changes: connection config moves to
  prisma.config.ts; generated client needs a custom output path; several PrismaClient
  constructor options removed. Checked a blog claiming @libsql/client must be pinned to 0.8.1,
  but verified against the adapter's OWN declared dependency: @prisma/adapter-libsql@7.8.0
  depends on @libsql/client@^0.17.0, so latest (0.17.3) is the correct compatible pairing.
  Blog advice was stale. Source-of-truth check overrode secondhand pin.
- **10:40 CDT — Verified provider SDK versions:** @anthropic-ai/sdk 0.102.0, openai 6.42.0,
  @google/generative-ai 0.24.1, jose 6.2.3, bcryptjs 3.0.3, mammoth 1.12.0, zod 4.4.3,
  server-only 0.0.1. All past cutoff; pulling current at install.
- **10:42 CDT — Dependencies installed.** Runtime: @prisma/client 7.8.0,
  @prisma/adapter-libsql 7.8.0, @libsql/client 0.17.3, jose 6.2.3, bcryptjs 3.0.3,
  mammoth 1.12.0, zod 4.4.3, @anthropic-ai/sdk 0.102.0, openai 6.42.0,
  @google/generative-ai 0.24.1. Dev: prisma 7.8.0, tsx, dotenv. All resolved cleanly.
- **10:42 CDT — npm audit decision.** 5 moderate findings, all from a transitive postcss
  XSS advisory pulled in by Next.js. `npm audit fix --force` would downgrade Next to 9.3.3
  (project-breaking). The postcss issue only affects untrusted CSS through PostCSS at build
  time, which Fieldwork never does. DECISION: leave as-is, do NOT run force fix.
- **10:44 CDT — Verified Prisma 7 schema/config syntax via `prisma init`.** Ran init in a
  temp dir to get authoritative v7 output: generator uses `provider = "prisma-client"` (not
  the old `prisma-client-js`) with a required custom `output` path; config lives in
  prisma.config.ts importing from `"prisma/config"` with `import "dotenv/config"`.
- **10:44 CDT — Wrote foundation files.** .gitignore (added *.db + generated client),
  prisma/schema.prisma (User, ApiKey, MasterResume, Job, GeneratedDocument; multi-user,
  one master resume per user, open self-registration, provider stored as string for
  portability), prisma.config.ts, .env.example, local .env (dev secrets).
- **10:44 CDT — Decisions baked into schema:** API keys stored AES-256-GCM encrypted
  (encryptedKey + iv + authTag columns), never plaintext. Job.status as string enum-by-
  convention. First-created user becomes admin.
- **10:44 CDT — Generated client + ran initial migration `init`.** All 7 tables created in
  local SQLite at prisma/dev.db. Schema valid end to end.
- **10:45 CDT — Wrote app/lib/prisma.ts** runtime singleton using the libSQL driver adapter
  (same code path for local SQLite and hosted Turso, switched by env vars).
- **10:45 CDT — BUG CAUGHT BY TESTING.** Adapter export is `PrismaLibSql` in v7, NOT
  `PrismaLibSQL` (the casing every blog and the old docs use). Fixed import + constructor.
  Smoke test then passed: connect, create (isAdmin=true), delete, all green. This would have
  shipped as a runtime crash if coded from memory without running it.
- **10:50 CDT — Auth phase delegated to Claude Code.** Wrote docs/HANDOFF-01-auth.md:
  full spec for session.ts, dal.ts, password.ts, validation.ts, setup.ts, actions/auth.ts,
  proxy.ts (NOT middleware.ts), and setup/login/signup/dashboard UI. Includes the verified
  version-specific facts (PrismaLibSql casing, prisma-client generator, proxy.ts rename,
  async cookies(), jose sessions, DAL+verifySession pattern), conventions, do-not-do list,
  9 acceptance tests, and the exact Claude Code prompt. Reason for delegating: highly
  interconnected multi-file build with a live dev server + tsc loop — significant time saver
  vs. write-here-then-copy.
- **10:52 CDT — Established docs/ series.** Created docs/README.md as the phase index +
  conventions for the numbered HANDOFF-NN spec series. Doubles as repo onboarding. Phase
  table: 01 auth (in progress), 02 API keys, 03 master resume, 04 jobs/tracker,
  05 generation, 06 TWC add-on, plus deploy/license/README.
- **10:58 CDT — Packaged foundation bundle for real repo.** Exported to outputs:
  schema.prisma, prisma.config.ts, init migration (+ lock), app/lib/prisma.ts, .env.example,
  all docs, TIMELINE.md, plus a PLACEMENT-GUIDE.md. Deliberately EXCLUDED the real .env
  (dev secrets) and the generated Prisma client (regenerated, gitignored). Confirmed split
  going forward: Claude builds + hands off self-contained files; Claude Code does
  interconnected phases. Sandbox at /home/claude/fieldwork is NOT the user's real repo —
  bundle bridges that gap.
- **11:04 CDT — Wrote docs/SETUP-02-repo.md (repo creation).** Verified current `gh repo
  create` syntax via web search (one-shot: --public --source=. --remote=origin --push,
  confirmed against May 2026 gh man page). Doc covers: place foundation, fix .gitignore with
  explicit `!.env.example` un-ignore, create local .env, install/generate/migrate, add full
  official AGPL-3.0 LICENSE text, a MANDATORY pre-commit secret-scan safety check (grep for
  staged .env/.db, must read "clean" before committing), starter README, first commit, public
  repo under Bluestem Systems. Claude Code instructed to PAUSE at the safety check and to ASK
  for the repo OWNER rather than guess. Updated docs index; copied both to outputs bundle.
