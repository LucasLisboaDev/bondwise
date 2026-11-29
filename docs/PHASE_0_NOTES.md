# Phase 0 notes

Read on 29 Nov 2026, before any app code. The folder is the starter kit from the README: `docs/`, `.cursor/rules/project.mdc`, `.gitignore`, and `README.md`. No `frontend/`, no `backend/`, no CI.

These notes are the checkpoint for step 0.1. Nothing else in Phase 0 starts until Lucas answers the questions at the bottom.

## What the docs agree on

Bondwise is a self reflection and coaching web app. A person picks relationship areas, answers the ECR-RS questionnaire, talks with a voice agent, and gets an attachment profile. A daily check in comes later. It is not therapy, not a diagnosis, and not a dating app.

The build order is fixed. Phase 0 is the monorepo, auth, design tokens, and CI. Product features wait for later phase files. `docs/ROADMAP_FUTURE.md` stays parked until Phase 5 is done.

The stack is fixed too. React 18, Vite, TypeScript, Tailwind, shadcn/ui, Framer Motion, TanStack Query, and React Router on Vercel. Python 3.12, FastAPI, SQLAlchemy 2, Alembic, and Pydantic v2 on Railway. Supabase for Postgres and Auth. Claude through the Anthropic SDK. ElevenLabs for voice. Qdrant in Phase 4. LangSmith on every LLM call.

Scores come from the questionnaire. The model may explain them and attach quotes. It may not invent or change scores. Every transcript and every coaching reply goes through the safety guard. Export and delete stay available. Sharing is opt in, per item, and revocable. Quotes never appear on a public page.

## Conflicts and gaps

### 1. Transcript column versus encryption

`docs/01_ARCHITECTURE.md` defines `interviews.transcript` as jsonb, "encrypted at rest". `docs/03_SAFETY_AND_PRIVACY.md` requires application level encryption with Fernet and `ENCRYPTION_KEY` before anything is written.

A Fernet token is a string, not a JSON document. A jsonb column cannot hold the ciphertext unless we wrap it, for example `{"ciphertext": "..."}`, which is an awkward fit. Disk encryption from Supabase is a separate layer and does not replace Fernet.

Recommendation: store the transcript as `text` (the Fernet token) and add that column in the Phase 0 migration, nullable, since interviews do not exist until Phase 2. Decrypt only inside the analysis service.

### 2. Row Level Security versus the FastAPI connection

The safety doc says Postgres itself checks that a row belongs to the logged in user, so an API bug cannot leak another person's data. Phase 5 even tests that one user cannot read another user's rows.

The architecture also says the browser talks to FastAPI, and FastAPI talks to Postgres through SQLAlchemy and `DATABASE_URL`. That URL is usually the `postgres` role or the Supabase `service_role`. Both bypass Row Level Security. In that setup the safety doc's promise is not true. RLS only protects the Supabase Data API if someone uses the anon key directly.

Recommendation for Phase 0:

- The frontend uses Supabase only for Auth. Product data goes through FastAPI.
- The API connects as a non owner role (`bondwise_app`) that does not bypass RLS.
- Each request sets the user id on the transaction, and policies compare against that setting.
- Policies for the `authenticated` role stay in `backend/app/db/rls.sql` so the Data API stays closed even if the anon key leaks.
- Phase 5's cross user test uses `bondwise_app`, not a superuser.

This is the decision most likely to affect step 0.3. If you would rather ship the simpler service role connection and enforce `user_id` only in Python, say so. That is faster, and it means the safety doc overclaims until we revisit it.

### 3. Environment variables are listed as one flat set

The architecture lists database, Supabase, Anthropic, ElevenLabs, LangSmith, encryption, Qdrant, and `FRONTEND_ORIGIN` together. Phase 0 can boot with only a subset. Failing startup because Qdrant is missing would block the health check for no product reason.

Also missing from the list:

- `DIRECT_URL` for Alembic. Supabase's pooler (port 6543, transaction mode) breaks migrations. App runtime can use the pooler. Migrations need the direct connection (port 5432).
- `SUPABASE_SERVICE_ROLE_KEY` for Phase 5 account deletion. Deleting rows in `public.users` does not delete the Auth user. That call needs the admin API. Not required in Phase 0.

Recommendation: required in Phase 0 are `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, `SUPABASE_JWT_SECRET` or the JWKS URL, and `FRONTEND_ORIGIN`. Everything else is optional until the phase that uses it.

### 4. JWT verification method is left open

The architecture allows `SUPABASE_JWT_SECRET` or a JWKS URL. Supabase has been moving new projects to asymmetric signing keys, checked via JWKS. The legacy shared secret still exists on older projects.

This is not a doc bug. It is a choice that depends on your Supabase project. I will follow the current Supabase docs at implementation time. I need to know which project we are hitting.

### 5. Dark mode tokens are only a background color

Light mode has a full palette. Dark mode is specified as a deep plum background (`#141220`) and nothing else. I will need surface, ink, and accent values before the styleguide. Proposed dark tokens, to confirm at the visual checkpoint:

```
--bg:           #141220
--surface:      #1E1C2A
--surface-soft: #2A2640
--ink:          #F4F1EA
--ink-soft:     #A9A4B8
--accent:       #8B7CF7
--accent-warm:  #FF8A65
```

Anxiety, avoidance, and secure colors stay the same in both themes. No red for attachment.

### 6. Fonts are an either or

The design doc says Plus Jakarta Sans or Manrope, plus Fraunces for a few editorial headings. Recommendation: Plus Jakarta Sans for UI and Fraunces for those headings. It is warmer and closer to the wellness mood than Manrope.

### 7. Visual references outrank the tokens, and none are attached

The design doc says to study Dymas Alfin on Dribbble before any screen, and that shots you share override the starting tokens. The styleguide in step 0.6 is the most important checkpoint of this phase. If you have two or three shots you care about, send them before that step. If you do not, I will design from the tokens in the doc and we will judge the styleguide on its own.

### 8. Country is not on the user model

Crisis resources depend on the user's country. The `users` table has `locale`, which is language, not country. `en` can be the United States, the United Kingdom, or somewhere else. Phase 0 can still ship `locale` with a default of `en`. We should add `country` before the safety guard in Phase 2, not invent it silently inside the first migration.

### 9. CI cannot need a live database

Phase 0 CI runs Ruff, pytest, `tsc`, ESLint, and the frontend build. JWT tests are mocked. A migration against Supabase cannot run in GitHub Actions without secrets and a database. Recommendation: CI does not apply migrations. Pytest does not open a real connection. We can add a Postgres service later if we want migration tests.

### 10. Small things I will assume unless you object

- npm, not pnpm or yarn.
- `uv` for Python, as the phase file says.
- App version comes from `backend/pyproject.toml`. `GET /health` returns that version.
- `shares.slug` is unique. `interviews.elevenlabs_conversation_id` is unique when present.
- First user upsert sets `display_name` from the Supabase user metadata when it exists, and `locale` to `en`.
- Google sign in is wired in the UI, and it works only after a Google client exists in the Supabase dashboard. Magic link is the path we can prove locally first.
- Routes in this phase: `/`, `/login`, `/app`, `/settings`, `/styleguide`. Later routes stay out.

## Decisions (29 Nov 2026)

Lucas had no Supabase project yet. These are the choices for Phase 0.

1. Create one free Supabase project. It provides both login and Postgres. A separate local Postgres cannot send magic link emails or issue login tokens, so we will not run a second database.
2. New Supabase projects sign tokens with asymmetric keys. The API will verify them through the project JWKS URL. No legacy JWT secret in the app.
3. Database access stays simple. FastAPI connects with the database password and every query filters by the logged in user id. RLS policies still ship in `backend/app/db/rls.sql` so the public Data API cannot read rows. We will not add a second restricted database role in this phase.
4. When transcripts exist (Phase 2), they are encrypted before storage and saved as text. The column can be created now and left empty.
5. Phase 0 requires `DATABASE_URL`, `DIRECT_URL`, `SUPABASE_URL`, and `FRONTEND_ORIGIN`. Anthropic, ElevenLabs, LangSmith, Qdrant, and `ENCRYPTION_KEY` stay optional until their phases. `SUPABASE_SERVICE_ROLE_KEY` waits for account deletion.
6. UI font is Plus Jakarta Sans. A few editorial headings use Fraunces.
7. No reference shots yet. The styleguide follows the tokens in `docs/02_DESIGN_SYSTEM.md`. Lucas approves the look at the next checkpoint.
8. Email magic link is the login we prove in this phase. The Google button can sit in the UI and stay unwired until a Google client exists in the Supabase dashboard.

## Small deviations from the architecture doc

- The frontend reads `VITE_SUPABASE_PUBLISHABLE_KEY` instead of `VITE_SUPABASE_ANON_KEY`. Supabase is retiring the `anon` key in early 2027 and new projects issue publishable keys (`sb_publishable_...`).
- The transcript column is named `interviews.transcript_encrypted` and typed `text`, so nobody mistakes it for readable JSON.
- `GET /health` reads its version from `backend/pyproject.toml`.
- The Google button only renders when `VITE_ENABLE_GOOGLE_LOGIN=true`.
