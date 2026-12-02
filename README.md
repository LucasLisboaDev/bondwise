# Bondwise

A web app where you talk to a voice agent about your relationships (partner, friends, family, coworkers) and get back your attachment profile, plus daily coaching on how to communicate better.

Phase 0 is in place: the API, the web app, Supabase login, and CI. Later phases still come from the files in `docs/phases/`, one at a time.

## Run it locally

You need Python 3.12, Node 20, and [uv](https://docs.astral.sh/uv/). If `uv` is not found, add it to your shell:

```bash
echo 'export PATH="$HOME/Library/Python/3.12/bin:$PATH"' >> ~/.zshrc && source ~/.zshrc
```

1. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to `frontend/.env.local`. Fill in the Supabase project URL, the publishable key, and the database connection strings. Use the Session pooler string (port 5432) for both `DATABASE_URL` and `DIRECT_URL` if the direct host does not resolve. That host is IPv6 only.
2. In Supabase, set the Site URL to `http://localhost:5173` and add `http://localhost:5173/**` under Authentication, URL Configuration.
3. Create the tables, then start the API:

```bash
cd backend
uv sync
uv run alembic upgrade head
uv run uvicorn app.main:app --reload
```

4. In a second terminal, start the web app:

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173. Sign in with the email link. The home page calls `GET /me` and shows a Connected chip when the API accepts your login token.

`GET /health` on http://localhost:8000/health returns the API version. The visual building blocks live at http://localhost:5173/styleguide.

## How to use this with Cursor

1. Unzip this folder somewhere like `~/Desktop/EVERYTHING ELSE/portfolio_Projects/bondwise`.
2. Run `git init` inside it and push it to a new GitHub repo (for example `LucasLisboaDev/bondwise`).
3. Open the folder in Cursor. The rules in `.cursor/rules/` load automatically, so every chat already knows the stack, the style and the safety rules.
4. Open Cursor's Agent chat and paste this kickoff prompt:

```
Read README.md, docs/00_VISION.md, docs/01_ARCHITECTURE.md,
docs/02_DESIGN_SYSTEM.md and docs/03_SAFETY_AND_PRIVACY.md.
Then execute docs/phases/PHASE_0_FOUNDATION.md step by step.
Stop at every checkpoint marked CHECKPOINT and wait for my approval.
When the phase is done, write the debrief using docs/DEBRIEF_TEMPLATE.md.
```

5. When a phase is finished and its debrief is written, start a new chat (fresh context) and run the next phase with the same prompt, changing only the phase file name.

## Phase map

| Phase | File | Outcome |
|---|---|---|
| 0 | `PHASE_0_FOUNDATION.md` | Monorepo, frontend and backend running, auth, CI |
| 1 | `PHASE_1_ASSESSMENT.md` | Questionnaire, scoring, first profile page (text only) |
| 2 | `PHASE_2_VOICE_AGENT.md` | ElevenLabs voice interview, transcript analysis, safety guard |
| 3 | `PHASE_3_PROFILE_AND_SHARING.md` | Beautiful profile, share cards, public link, compare with a friend |
| 4 | `PHASE_4_DAILY_COACH.md` | Daily check ins, micro practices, memory, progress |
| 5 | `PHASE_5_LAUNCH.md` | Hardening, evals, deploy, portfolio case study |

Future ideas (message rewriting, email help and more) live in `docs/ROADMAP_FUTURE.md`. Cursor should not build them until Phase 5 is done.

## Accounts you will need

You'll need an Anthropic API key (for the LLM analysis), an ElevenLabs account with Agents access, a Supabase project (for auth and Postgres), Railway (for the backend), Vercel (for the frontend), and a Qdrant Cloud free tier cluster starting in Phase 4.
