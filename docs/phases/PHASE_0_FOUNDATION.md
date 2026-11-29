# Phase 0: Foundation

Goal: a clean monorepo where the frontend and the backend both run locally, talk to each other, share authentication, and pass CI. No product features yet, but the design tokens and app shell should already look like Bondwise.

## Steps

### 0.1 Scope check
Read every file in `docs/`. Write `docs/PHASE_0_NOTES.md` listing any questions or conflicts you noticed in the docs. CHECKPOINT: wait for Lucas to answer.

### 0.2 Backend skeleton
Create `backend/` with FastAPI, a `pyproject.toml` (use `uv` for dependency management), and the folder layout from `01_ARCHITECTURE.md`. Add `core/config.py` with Pydantic Settings reading the env vars listed in the architecture doc, and `GET /health` that returns status and version. Add Ruff and pytest. Add a `Dockerfile` for Railway.

### 0.3 Database
Connect SQLAlchemy 2 to Supabase Postgres. Set up Alembic and create the first migration with the `users`, `assessments`, `interviews`, `profiles`, `safety_events` and `shares` tables from the architecture doc. Write the SQL for Row Level Security policies in `backend/app/db/rls.sql` and explain how to apply it. Beginner flag: explain what a migration is.

### 0.4 Auth
Frontend signs in with Supabase Auth (email magic link plus Google). Backend dependency `get_current_user` verifies the Supabase JWT and upserts the user row. Add `GET /me`. Write tests with a mocked JWT. Beginner flag: explain JWT verification.

### 0.5 Frontend skeleton
Create `frontend/` with Vite + React + TypeScript, Tailwind, shadcn/ui, Framer Motion, TanStack Query and React Router. Implement the design tokens from `02_DESIGN_SYSTEM.md` as CSS variables and Tailwind theme values, with light and dark mode. Load the fonts. Create the app shell with routes `/` (landing placeholder), `/login`, `/app` (protected home placeholder) and `/settings`. Build a small API client that attaches the Supabase token.

### 0.6 Design proof
Build a single `/styleguide` route showing buttons, cards, chips, inputs, the type scale and a placeholder breathing orb (Framer Motion). CHECKPOINT: send Lucas mobile and desktop screenshots and wait for approval of the visual direction before moving on. This is the most important checkpoint of the phase.

### 0.7 CI and env
Add `.github/workflows/ci.yml` that runs Ruff, pytest, `tsc --noEmit`, ESLint and the frontend build. Add `.env.example` files for both apps and a root `.gitignore`. Update the README with local run commands.

## Done when

`uvicorn` and `npm run dev` both run. Logging in on the frontend and calling `/me` works end to end. CI is green. The styleguide was approved.

## Debrief
Write `docs/debriefs/PHASE_0.md` using `docs/DEBRIEF_TEMPLATE.md`.
