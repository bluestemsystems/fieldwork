# Fieldwork — Build Docs

This folder is the running build record for Fieldwork. Each phase of work is captured as a
numbered `HANDOFF-NN-*.md` spec. Together they document how the project was built, decision by
decision, and double as onboarding for anyone cloning the repo.

## How these docs work

- **Handoff docs** (`HANDOFF-NN-name.md`) are phase specifications: what to build, the verified
  version-specific facts that apply, conventions, what NOT to do, and acceptance tests that
  define "done." Some phases are built directly; some are delegated to Claude Code, in which
  case the doc includes the exact prompt used.
- **`../TIMELINE.md`** (project root) is the timestamped log of every change and execution,
  finer-grained than these phase docs.

## Conventions that apply across all phases

- Verify current docs for any API/framework question before relying on memory, unless that
  exact thing was already confirmed earlier. Versions in this project (Next.js 16, Prisma 7)
  are newer than common training data, so several conventions differ from older examples.
- Each handoff doc's "verified facts" section is authoritative for that phase. Do not revert
  those to older conventions.

## Phase index

| #  | Doc | Phase | Status |
|----|-----|-------|--------|
| 02 | [SETUP-02-repo.md](./SETUP-02-repo.md) | Repo creation: place foundation, AGPL license, pre-commit secret check, public GitHub repo | Ready (do first) |
| 01 | [HANDOFF-01-auth.md](./HANDOFF-01-auth.md) | Auth layer, route protection (`proxy.ts`), first-run setup wizard, open self-registration | Ready (after repo exists) |
| 02 | _planned_ | API-key management: AES-256-GCM encrypted storage + server-side provider proxy (Anthropic, OpenAI, Gemini) | Not started |
| 03 | _planned_ | Master resume: DOCX upload (mammoth) + parse-to-structured-JSON via user's chosen model | Not started |
| 04 | _planned_ | Job aggregation + application tracker (persistent, filterable) | Not started |
| 05 | _planned_ | Resume + cover-letter generation from master resume + job | Not started |
| 06 | _planned_ | TWC work-search log (add-on module, not base) | Not started |
| -- | _planned_ | Docker, deployment, AGPL licensing, public README | Not started |

The plan may shift as we go; this table is updated when a phase is added or completed.
