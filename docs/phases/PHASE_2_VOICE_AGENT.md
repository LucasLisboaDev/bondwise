# Phase 2: Voice agent and analysis

Goal: after the questionnaire, the user has a 10 to 12 minute voice conversation with the agent. When it ends, the backend safely turns the transcript into a richer profile with evidence from the user's own words.

## Steps

### 2.1 Agent design (document before code)
Write `backend/app/prompts/interview_agent_v1.md`. This is the agent's system prompt, which Lucas will paste into the ElevenLabs dashboard (or you configure through their API). It must cover several things. The persona is warm, curious, unhurried, never clinical. The structure has chapters: a short welcome and consent reminder, then 2 to 3 minutes per selected domain, then a closing. Questions ask for concrete stories ("Tell me about the last time you and your partner disagreed. What did you do right after?") rather than opinions ("Are you jealous?"). It uses the dynamic variables `{{first_name}}`, `{{domains}}`, `{{domain_names}}` and the preview scores to go deeper where the questionnaire showed tension. The rules: never diagnose, never advise during the interview, never take sides. The safety rule from `03_SAFETY_AND_PRIVACY.md` applies, and the agent must end politely at around 12 minutes. Pick a calm voice in ElevenLabs and document the choice. CHECKPOINT: Lucas tests the agent in the ElevenLabs dashboard before you build the UI.

### 2.2 Signed URL endpoint
`POST /interviews/start` creates an `interviews` row and returns a signed conversation URL from the ElevenLabs API plus the dynamic variables. Beginner flag: explain why the API key must stay on the server.

### 2.3 Interview screen
Build the screen described in `02_DESIGN_SYSTEM.md` using `@elevenlabs/react` (`useConversation`) and the ElevenLabs UI orb restyled to our tokens. Handle microphone permission (a friendly pre-permission screen first), connection states, pause, end, and live captions. Test on mobile Safari and Chrome.

### 2.4 Post call webhook
`POST /webhooks/elevenlabs` verifies the HMAC signature, matches the conversation id to the interview row, encrypts and stores the transcript, and enqueues analysis (FastAPI background task is fine for now). The endpoint must be idempotent: the same webhook twice should do nothing the second time. Beginner flag: explain HMAC signatures and idempotency. For local testing, document how to expose the backend with a tunnel (ngrok or cloudflared).

### 2.5 Safety guard
Implement `services/safety/` exactly as described in the safety doc, with the 40+ example fixture test. It runs first. If it flags medium or high, analysis stops and the profile page shows the support screen.

### 2.6 Analysis pipeline
Implement the four steps from `01_ARCHITECTURE.md` (safety, evidence extraction, synthesis, validation). Use Claude tool use for structured output and define the schemas with Pydantic. Store `model_name` and `prompt_version` on every profile. Trace everything in LangSmith. Prompts live in `backend/app/prompts/analysis_extract_v1.md` and `analysis_synthesis_v1.md`.

### 2.7 Evaluation set
Write 10 synthetic transcripts in `backend/tests/fixtures/transcripts/` covering different patterns and domains, plus 3 with safety disclosures. Write a script `scripts/eval_profiles.py` that runs the pipeline on all of them and reports: schema validity, quote faithfulness (every quote really exists in the transcript), safety recall on the 3 risky ones, and score consistency (the narrative never contradicts the questionnaire). CHECKPOINT: share the eval report with Lucas.

### 2.8 Waiting state
While analysis runs (30 to 60 seconds), show a calm animated screen ("Putting your story together"), not a spinner.

## Done when

A real voice conversation produces a stored profile with faithful evidence. The safety fixtures pass. The eval report meets these thresholds: 100 percent schema valid, 100 percent quote faithfulness, 3 of 3 safety catches.

## Debrief
Write `docs/debriefs/PHASE_2.md`. Include latency and cost per interview.
