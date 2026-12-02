# Phase 0 debrief

## What was built

Bondwise now runs as two local apps that share a login. The API is FastAPI on port 8000. `GET /health` returns `ok` and version `0.1.0`. `GET /me` checks a Supabase login token and creates your user row the first time it succeeds. The web app is React on port 5173, with routes for the landing page, login, a protected home, settings, and a styleguide. Signing in with an email link and landing on the home page with the Connected chip works against the real Supabase project.

The database has the six tables from the architecture doc, plus Row Level Security. Alembic applies both. The styleguide shows the type, buttons, chips, inputs, cards, loading skeletons, and the breathing orb in light and dark mode. You approved that direction for now.

To try it, follow "Run it locally" in the README. The short version is `uv run uvicorn app.main:app --reload` inside `backend`, and `npm run dev` inside `frontend`.

## Engineering decisions

**Supabase for both login and Postgres.** A database on the laptop cannot send magic link emails or issue login tokens. One free Supabase project does both, which is what this phase had to prove.

**Session pooler, not the direct database host.** The direct host `db.<project>.supabase.co` published only an IPv6 address. This network has no IPv6 route, so the name looked like it did not exist. The Session pooler hostname works over IPv4 and still uses port 5432, which Alembic needs. The transaction pooler on port 6543 would break migrations.

**Verify tokens with the public JWKS keys, and refuse HS256.** New Supabase projects sign tokens with an elliptic curve key (ES256). The API downloads the public keys from the project's JWKS URL and checks the signature, expiry, audience, and issuer. A token signed with a shared secret is rejected, so a leaked old JWT secret cannot be used to mint a login.

**FastAPI connects with the database password and filters by user id.** The safety doc wants Postgres itself to block cross user reads. Doing that for real means a second database role and setting the user id on every transaction. That was too much machinery for a foundation with no product queries yet. Row Level Security is still on, so the public Supabase data API cannot read another person's rows. The API is the only writer. Phase 5 should test this story again.

**Transcripts will be stored as encrypted text.** The architecture doc said jsonb. Fernet output is a string, so the column is `transcript_encrypted` and it is empty until the voice phase.

**Plus Jakarta Sans and Fraunces.** The design doc allowed Manrope or Plus Jakarta Sans. Plus Jakarta Sans is the warmer of the two, which fits the wellness mood. Fraunces is only for a few large headings.

**Publishable key, not the anon key.** Supabase is retiring the long `anon` JWT. The browser uses the new publishable key (`sb_publishable_...`). The architecture doc still says `VITE_SUPABASE_ANON_KEY`. The example env file uses the new name.

## Metrics

18 backend tests pass. Coverage of the app package is 96 percent. The JWT tests cover a missing token, a first login that creates the user, a second call that does not duplicate the row, expired tokens, the wrong audience, the wrong project, a bad user id, a token signed by a different key, an unknown key id, and HS256.

Ruff, the TypeScript build, ESLint, and the production frontend build pass locally. GitHub Actions is defined in `.github/workflows/ci.yml` and will run those same checks on the next push. It has not run on GitHub yet, because this repo has no remote.

The frontend production bundle is about 632 KB, and about 191 KB after gzip. Most of that is the app libraries in one file. Splitting it can wait until there are more screens.

## Concepts to learn

**A migration.** Alembic scripts are an ordered history of database changes. `0001` creates the tables. `0002` turns on Row Level Security. `uv run alembic upgrade head` applies any that have not run yet, and the `alembic_version` table remembers the last one. That is how your laptop and a future production database stay identical. https://alembic.sqlalchemy.org/en/latest/tutorial.html

**Checking a JWT.** A JWT is three parts: a header, a payload, and a signature. Supabase signs it with a private key. Our API fetches the matching public key and checks that the signature is real, that the token is not expired, and that it was issued for this project. The user id in the payload can then be trusted. https://supabase.com/docs/guides/auth/jwts

**Row Level Security.** Postgres can add a hidden filter to every query, for example "only rows whose user id is the logged in user." A bug in a query still cannot return someone else's rows, but only when the connection is not the table owner. Our API connects as the owner, so the policies protect the public data API, not the FastAPI queries. https://supabase.com/docs/guides/database/postgres/row-level-security

**Fernet.** It is symmetric encryption from the Python cryptography library. The same secret encrypts and decrypts. We will encrypt transcripts before saving them, so a database copy is not readable without `ENCRYPTION_KEY`. https://cryptography.io/en/latest/fernet/

**Why the API key stays off the browser.** The publishable key is safe to ship because Row Level Security limits it. The database password and the future Anthropic and ElevenLabs keys are not. Those stay in `backend/.env`, which git ignores.

## Lessons and surprises

The direct Supabase host was the first real failure. The error said the host name was unknown, which looks like a typo. It was an IPv6 only address on an IPv4 network. The Session pooler was the fix, and the README now says so.

Pasting a shell command into the terminal once arrived with hidden control characters, so zsh rejected the line. Writing the `uv` PATH line into `~/.zshrc` directly avoided that.

Port 5173 and port 8000 were already taken by another project's dev servers. Bondwise needs those ports because the Supabase redirect points at 5173.

The first generated check constraint names were doubled (`ck_assessments_ck_assessments_domain`) because Alembic adds the `ck_` prefix itself. Naming them with `op.f(...)` made the migration match the models. `alembic check` now reports no drift.

## Open issues and next phase readiness

GitHub Actions is written and matches the local checks, but it has not gone green on GitHub until the repo is pushed.

The frontend bundle should be split before launch. It is not a problem for local use.

Google sign in is hidden until `VITE_ENABLE_GOOGLE_LOGIN=true` and a Google client exists in Supabase.

There is no country on the user row. Crisis resources in Phase 2 need a country, and locale is not a country.

The ECR-RS questionnaire is the first decision of Phase 1. The item text and scoring key are on R. Chris Fraley's lab page. Catalogues describe the scale as free for research and clinical use, and they warn that a public product may need permission. That has to be settled before the items are copied into the app.

Phase 0 is otherwise ready. Login, `/me`, the schema, and the visual direction are in place.
