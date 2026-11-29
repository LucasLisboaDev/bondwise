# Architecture

## System overview

```
            +----------------+        +---------------------+
 Browser -> |  Web app       | <----> |  ElevenLabs Agent   |
            |  React + Vite  |  WebRTC|  (voice interview)  |
            +-------+--------+        +----------+----------+
                    | REST (JWT)                 | post call webhook (HMAC)
                    v                            v
            +---------------------------------------------+
            |               FastAPI backend               |
            |  auth | assessment | interview | profile    |
            |  coach | sharing | safety guard             |
            +------+----------------+---------------+-----+
                   |                |               |
              Supabase          Anthropic        Qdrant
              Postgres          (Claude)         (Phase 4 memory)
```

## Repo layout (monorepo)

```
bondwise/
  frontend/          React + Vite + TS app
  backend/
    app/
      main.py
      core/          config, security (JWT verify), logging
      db/            SQLAlchemy models, session, Alembic migrations
      routers/       auth, assessment, interview, profile, coach, share, webhooks
      services/
        scoring/     questionnaire scoring (pure functions, fully tested)
        analysis/    transcript analysis with Claude
        safety/      safety guard
        coach/       daily coaching logic (Phase 4)
        memory/      Qdrant client (Phase 4)
      prompts/       versioned prompt files (.md), never inline in code
    tests/
  docs/
  .github/workflows/ci.yml
```

## Core data model (first version)

`users`: id (Supabase user id), display_name, created_at, locale.
`assessments`: id, user_id, instrument (for example `ecr_rs`), domain (`partner`, `friend`, `family`, `work`), answers (jsonb), anxiety_score, avoidance_score, created_at.
`interviews`: id, user_id, elevenlabs_conversation_id, status, transcript (jsonb, encrypted at rest), duration_sec, created_at.
`profiles`: id, user_id, version, summary, domains (jsonb with per domain scores and narrative), strengths, growth_edges, evidence (jsonb quotes with interview reference), model_name, prompt_version, created_at.
`safety_events`: id, user_id, source (`interview`, `checkin`, `chat`), category, severity, action_taken, created_at. Store no raw text here.
`shares`: id, user_id, slug, visibility_scope (jsonb: which sections), created_at, revoked_at.
`checkins` (Phase 4): id, user_id, mood, note, practice_id, completed, created_at.
`practices` (Phase 4): id, domain, target_pattern, title, body, duration_min.

## Key flows

### Onboarding

The user signs up through Supabase Auth, picks which relationship areas matter to them (at least one), and answers the questionnaire for each area. The backend scores it right away and shows a preview. Then the user starts the voice interview. The frontend asks the backend for a signed URL, so the ElevenLabs API key never reaches the browser, and the conversation runs over WebRTC through the `@elevenlabs/react` SDK. The interview context (selected domains, first name, preview scores) is passed as dynamic variables.

When the call ends, ElevenLabs sends the post call webhook to `/webhooks/elevenlabs`. The backend verifies the HMAC signature, stores the transcript, runs the safety guard first and then the analysis pipeline. The frontend polls (or uses Supabase Realtime) until the profile is ready, then shows the reveal animation.

### Analysis pipeline

Step one is the safety guard: classify the transcript for crisis, abuse or harm to others. If it flags something, stop the analysis, store a safety event, and show the support screen.
Step two is evidence extraction. Claude reads the transcript and returns structured JSON: for each domain, the behaviors described, with short verbatim quotes and turn indexes.
Step three is synthesis. Claude receives the questionnaire scores (ground truth) plus the extracted evidence and writes the narrative: summary, strengths, growth edges, per domain description. It may not change the scores.
Step four is validation. Pydantic validates the output; a second cheap check makes sure every evidence quote actually appears in the transcript. Anything that fails is dropped.

## Environment variables

Backend: `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_JWT_SECRET` (or the JWKS URL), `ANTHROPIC_API_KEY`, `ANTHROPIC_MODEL`, `ELEVENLABS_API_KEY`, `ELEVENLABS_AGENT_ID`, `ELEVENLABS_WEBHOOK_SECRET`, `LANGSMITH_API_KEY`, `ENCRYPTION_KEY`, `QDRANT_URL`, `QDRANT_API_KEY`, `FRONTEND_ORIGIN`.
Frontend: `VITE_API_URL`, `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`.
