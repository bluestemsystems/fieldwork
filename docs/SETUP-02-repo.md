# Fieldwork — Repo Setup & First Commit (Claude Code instructions)

**Purpose:** Place the foundation files, wire up the database, add the AGPL license, and create
the public GitHub repository under Bluestem Systems, WITHOUT ever committing secrets.

Hand this whole file to Claude Code along with the foundation bundle. The prompt to paste is
in **Section 9** at the bottom.

> ⚠️ The single most important rule: **never commit `.env` or the SQLite `.db` file.** A public
> repo with a leaked `SESSION_SECRET`/`ENCRYPTION_KEY` or database is a serious problem. Steps 5
> and 6 verify this BEFORE the first commit. Do not skip them.

---

## 0. Assumptions

- You are in the root of the local `fieldwork` project directory.
- The foundation bundle files have been placed (or are about to be placed) per
  `PLACEMENT-GUIDE.md`.
- `git` and the GitHub CLI (`gh`) are installed. Check with `git --version` and `gh --version`.
- You are authenticated to GitHub. If `gh auth status` fails, run `gh auth login` first
  (this is interactive — Wren does it, not you).

---

## 1. Place the foundation files

If not already done, copy every file from the bundle to the matching path in the repo, per the
table in `PLACEMENT-GUIDE.md`. After placing, the repo should contain at least:

```
prisma/schema.prisma
prisma/migrations/20260609154428_init/migration.sql
prisma/migrations/migration_lock.toml
prisma.config.ts
app/lib/prisma.ts
.env.example
docs/README.md
docs/HANDOFF-01-auth.md
docs/SETUP-02-repo.md   ← this file
TIMELINE.md
```

Do NOT place a `.env` from the bundle (there isn't one — that's intentional).

---

## 2. Confirm / fix `.gitignore`

Open `.gitignore`. Ensure it contains ALL of these lines (add any missing):

```
# dependencies
/node_modules

# next.js
/.next/
/out/

# env — NEVER commit real secrets
.env*

# Fieldwork: database + generated client — NEVER commit
/prisma/*.db
/prisma/*.db-journal
*.db
*.db-journal
/app/generated
/generated

# misc
.DS_Store
*.pem
*.tsbuildinfo
```

The `.env*` line must NOT have an exception that re-includes `.env`. `.env.example` is safe to
commit because the pattern `.env*` would normally ignore it too — so add this explicit
un-ignore line right AFTER the `.env*` line so the example (which has no real secrets) is
tracked:

```
.env*
!.env.example
```

---

## 3. Create your local `.env` (NOT committed)

```
cp .env.example .env
```

Fill `.env` with the local dev values (these are dev-only and safe for your machine):

```
DATABASE_URL="file:./prisma/dev.db"
SESSION_SECRET="dev-only-session-secret-replace-in-prod-aaaaaaaaaaaa"
ENCRYPTION_KEY="ZGV2LW9ubHktMzJieXRlLWVuY3J5cHRpb24ta2V5IQ=="
```

---

## 4. Install deps, generate client, run migration

```
npm install
npx prisma generate
npx prisma migrate dev
```

- `migrate dev` should detect the bundled `init` migration and create `prisma/dev.db`.
- If it reports the DB is already in sync, that's fine.
- If it tries to create a NEW migration or reports drift, STOP and report back — a file is
  probably misplaced. Do not apply unexpected migrations.

Then confirm the app compiles:

```
npm run dev
```

It should start on http://localhost:3000 with no build errors, then stop it (Ctrl+C).

---

## 5. Add the AGPL-3.0 license

The project is licensed AGPL-3.0-or-later. Fetch the official license text and add the
standard files. Use the GitHub-hosted canonical text:

1. Create a `LICENSE` file containing the full GNU Affero General Public License v3.0 text.
   The canonical source is https://www.gnu.org/licenses/agpl-3.0.txt — fetch it and save the
   complete, unmodified text as `LICENSE`.
2. Confirm `package.json` has `"license": "AGPL-3.0-or-later"` (it should already).
3. Add a short license notice near the top of the README (Section 7 handles the README).

Do not paraphrase or trim the license text — it must be the complete official text.

---

## 6. PRE-COMMIT SAFETY CHECK (do this before any commit)

Run these and confirm the expected output:

```
git init            # if not already a git repo
git add -A
git status
```

Now inspect `git status` output carefully. **CONFIRM ALL OF THE FOLLOWING:**

- `.env` is **NOT** listed as staged or tracked. (It must be ignored.)
- `prisma/dev.db` is **NOT** listed. (It must be ignored.)
- `app/generated/` is **NOT** listed. (It must be ignored.)
- `node_modules/` is **NOT** listed.
- `.env.example` **IS** listed (this one is safe and should be tracked).

Double-check secrets aren't staged with:

```
git diff --cached --name-only | grep -E '(^|/)\.env$|\.db$' && echo "DANGER: secret/db staged" || echo "clean — no secrets staged"
```

It must print `clean — no secrets staged`. If it prints DANGER, run `git rm --cached <file>`
for the offending file, fix `.gitignore`, and re-check. **Do not proceed until clean.**

---

## 7. Add a starter README

Create `README.md` at the repo root. Keep it short for now (it grows as phases land):

```markdown
# Fieldwork

Self-hostable job-application tracking, role aggregation, and resume generation.
Bring your own AI API key (Anthropic, OpenAI, or Google Gemini) — you only ever pay for your
own usage. Runs locally or hosted, multi-user, with all data in your own database.

A project by **Bluestem Systems**.

## Status

Early development. See [`docs/`](./docs) for the build record and
[`TIMELINE.md`](./TIMELINE.md) for a detailed change log.

## Stack

Next.js 16 (App Router) · React 19 · Tailwind v4 · Prisma 7 with libSQL (SQLite local /
Turso hosted) · TypeScript.

## License

[AGPL-3.0-or-later](./LICENSE). If you host a modified version, you must make your source
available under the same license.
```

(If a default `create-next-app` README exists, replace it with this.)

---

## 8. First commit and create the public repo

After Section 6 reports clean:

```
git add -A
git commit -m "Initial commit: foundation (Prisma schema, libSQL client, auth handoff docs, AGPL license)"
git branch -M main
```

Create the public repo under Bluestem Systems and push. Replace `OWNER` with the correct
GitHub account or org name (e.g. the Bluestem Systems org, or Wren's username if publishing
personally):

```
gh repo create OWNER/fieldwork --public --source=. --remote=origin --push \
  --description "Self-hostable job-application tracking, role aggregation, and resume generation. BYO AI key. By Bluestem Systems."
```

If you are unsure what `OWNER` should be, STOP and ask Wren rather than guessing — pushing to
the wrong account is annoying to undo.

After it pushes, verify:

```
gh repo view --web
```

and confirm on GitHub that `.env` and `*.db` are NOT present in the file list.

---

## 9. Prompt to paste to Claude Code

> Read `docs/SETUP-02-repo.md` in full, then execute it step by step. Place the foundation
> files, fix `.gitignore`, create my local `.env` from the example, install deps, generate the
> Prisma client, and run the migration. Add the full official AGPL-3.0 license text as
> `LICENSE`. Then do the Section 6 pre-commit safety check and SHOW ME the `git status` and the
> secret-scan output before committing anything — do not commit until I confirm it's clean.
> For the `gh repo create` step, ask me what the OWNER should be rather than guessing. Work
> step by step and pause at the safety check.

---

## 10. After the repo exists

Then proceed to `docs/HANDOFF-01-auth.md` to build the auth phase. Report back to chat:
the repo URL, confirmation that no secrets were committed, and the migration result.
