# Phase 2B: From the call to the profile

Goal: a person talks to Bond for about three minutes, hangs up, and lands on a profile page with their attachment style at the top, the reasons behind it, how they connect, and buttons to share it on Instagram, WhatsApp, Facebook, X and LinkedIn. Plus a new landing page.

Status: built. See `docs/debriefs/PHASE_2B.md` for what was built and why.

## Lucas: ElevenLabs dashboard checklist (about 15 minutes)

These are settings only you can change. The code expects them.

1. **Data collection fields.** In the agent's Analysis tab, make sure these five fields exist, type string:

   `q1_answer` to `q5_answer`, each with this description (change the number):
   ```
   The letter the user chose for question 1 (A, B, C or D). If two, both separated by a comma. If they answered in their own words, the closest letter. If skipped, write skipped.
   ```
   The backend scores these letters itself. The other fields you already have (style, scores, reasons, traits) can stay. The app uses `connection_traits` and `evidence_quotes` when present, and falls back to `primary_style` or `attachment_style` only when the letters are missing.

2. **Post call webhook.** In ElevenLabs, create a post call webhook (transcription event) pointing at `https://<your-backend>/webhooks/elevenlabs`. Copy its secret into `ELEVENLABS_WEBHOOK_SECRET` in `backend/.env` and in Railway. Attach the webhook to the Bond agent. For local testing, expose the backend with `cloudflared tunnel --url http://localhost:8000` or `ngrok http 8000` and use that URL.

3. **Turn on authentication** for the agent (Security tab). The app already starts calls with a signed token from the backend, so nothing breaks, and nobody can run calls on your account with just the agent id.

4. **Client tool `show_options`.** In Tools, add a client tool named `show_options` with one required integer parameter `question_number`, and "wait for response" off. The app shows the four answer cards when Bond calls it. If you skip this, the app still detects the question from Bond's words, but the tool is faster and more reliable.

5. **Success evaluation.** Replace the old criteria (open questions and spoken feedback) with: all five questions asked with four options each; no style revealed during the call; closing says the profile will be ready in the app.

6. **Remove the `first_name` dynamic variable** if the agent still defines one. The app no longer sends it.

## Deploy steps

1. `cd backend && uv run alembic upgrade head` against Supabase (adds migration 0003).
2. Set `ELEVENLABS_WEBHOOK_SECRET` (and optionally `ENCRYPTION_KEY`) on Railway.
3. Deploy the frontend. The share preview images live in `frontend/public/og/`.
4. Make sure `FRONTEND_ORIGIN` on the backend starts with your real frontend URL, because share links forward people there.

## How to test end to end

Sign in, open Talk, answer the five questions (tap the cards or speak), and end the call. The waiting screen polls every 2.5 seconds and opens the profile as soon as the webhook lands. If it takes longer than two minutes, the screen says so and links to the profile page.
