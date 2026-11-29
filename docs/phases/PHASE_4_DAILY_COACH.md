# Phase 4: Daily coach

Goal: the profile becomes daily change. Each day the user gets one check in and one small practice that fits their pattern, and the coach remembers what they said before.

## Steps

### 4.1 Practice library
Write 40 short practices in `backend/app/services/coach/practices.yaml`, each tied to a domain and a target pattern (for example "anxious, partner: wait 20 minutes before sending a follow up text, and notice what the urge feels like"). Each has a title, a body under 60 words, an estimated time, and a reflection question. CHECKPOINT: Lucas reviews the library.

### 4.2 Daily check in
`/app` home shows the greeting, a mood pick (5 options), an optional note or 60 second voice note, and today's practice. The next day the coach asks how the practice went. Check in notes pass through the safety guard.

### 4.3 Memory
Store a short Claude written summary of each check in and the interview in Qdrant (one collection, filtered by `user_id`). When picking a practice or writing the daily message, retrieve the most relevant memories. Beginner flag: explain embeddings and why we filter by user id on every query.

### 4.4 Practice selection
Choose the practice with simple rules first (domain with the biggest growth edge, not repeated in 7 days, adjusted by mood), then let Claude write a one sentence personal intro using memory. Log the choice reason so it can be evaluated.

### 4.5 Progress
A weekly view with a soft chart of moods and practices completed, a streak that forgives one missed day, and a monthly "retake the short check" prompt that re-scores one domain so the map can move over time.

### 4.6 Reminders
Optional email reminder (Resend) at a time the user picks. Push notifications can wait.

## Done when

A test user can go 7 days with a different, relevant practice each day, the coach references earlier check ins correctly, and the safety guard covers check ins.

## Debrief
Write `docs/debriefs/PHASE_4.md`.
