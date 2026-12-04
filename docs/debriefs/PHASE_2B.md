# Phase 2B debrief

## What was built

The loop from the voice call to a shareable profile now works end to end, and the landing page was rebuilt.

**Backend.** A signed webhook at `POST /webhooks/elevenlabs` receives the post call results from ElevenLabs, finds the matching interview, scores the five answers in code, writes the profile, and marks the interview completed. `GET /interviews/{id}` lets the waiting screen poll for the result. `POST /interviews/{id}/conversation` lets the browser record the ElevenLabs conversation id the moment the call connects. `GET /profiles/latest` feeds the dashboard. `POST` and `DELETE /profiles/latest/share` turn a public link on and off. `GET /public/profiles/{slug}` returns only the shareable parts, and `GET /s/{slug}` is a tiny server rendered page with Open Graph tags so WhatsApp, Facebook, X and LinkedIn show a rich preview card.

**Frontend.** The call screen shows the four answer cards for each question, so people can tap instead of talking. After the call, a waiting screen opens the profile automatically. The new profile page puts the attachment style on top, then the Bond Map with the user's dot, "Why you got this result" with the exact answers they picked, "How you connect" as three expandable personality traits, strengths and growth edges, a practice for the week, and a share panel. The share panel covers Instagram (a 1080x1920 story image drawn in the browser), WhatsApp, Facebook, X, LinkedIn, copy link, more apps, save image and stop sharing. A public page at `/p/{slug}` shows a friend's result with a "Find my style" button. Home shows your style once you have one.

**Landing page.** The Bond Map is now the signature element. Visitors tap a corner (or a style chip) to meet each style, then try a real question from the call and watch their answer land on the map. Below that: how it works in three steps next to a phone preview of a real profile, the four styles with their gifts, and a closing call to action.

## Engineering decisions

**The LLM collects, the code decides.** ElevenLabs stores the letters the person chose. `app/services/scoring/interview.py` turns letters into anxiety and avoidance points and picks the style with fixed thresholds. LLMs are unreliable at arithmetic and can drift between calls; code is deterministic and has 100 percent tested rules. ElevenLabs text (traits, quotes) is layered on top only when it parses cleanly.

**One answer key, three readers.** `interview_options.json` is used by the backend scorer, the frontend cards and the landing page demo. A test fails if the frontend copy ever drifts from the backend copy.

**Webhook safety.** Every request is checked with an HMAC SHA256 signature and a 30 minute timestamp window, so nobody can fake a result or replay an old one. The handler is idempotent: if ElevenLabs retries, the second call returns the same profile instead of creating another. Unknown conversations get a 200 so ElevenLabs stops retrying.

**Two ways to match a call to a user.** First by conversation id (from the token response or linked by the browser on connect), then by the Supabase user id the browser passes into the session. This covers the case where the token endpoint does not return a conversation id.

**Profile words are written ahead of time.** The style copy, traits, strengths, growth edges and practices live in `app/services/profile_content.py`, reviewed once, so every profile reads warm and correct even if the LLM fields are empty. Tests check that no clinical or harsh words and no dashes ever appear.

**Sharing is private by default.** Nothing is public until the person taps a share button. Shared pages never include answers, reasons or quotes. Slugs are random and unguessable, and "Stop sharing" kills every link at once.

**Transcripts are only stored encrypted.** With `ENCRYPTION_KEY` set, the transcript is saved with Fernet encryption. Without it, nothing is stored. The profile does not need the transcript.

## Metrics

Backend tests went from 22 to 72, all passing. Ruff is clean. The migration was run up, down and up again on a real Postgres 16 database. Frontend typecheck, ESLint and the production build are clean. All pages were checked with screenshots at 1280px and 390px, in light and dark mode, with no console errors. The story image renders at 1080x1920.

## Concepts to learn

**HMAC signatures.** A shared secret plus a hash of the exact request body. If even one byte changes, the signature no longer matches. Read: the "Verifying webhooks" section of the ElevenLabs docs.

**Idempotency.** Doing the same operation twice has the same effect as doing it once. Webhooks are delivered "at least once", so handlers must be idempotent.

**Open Graph tags.** The `og:title`, `og:image` meta tags chat apps read to build link previews. Their bots do not run JavaScript, which is why the preview page is rendered by the server.

**Web Share API.** `navigator.share` opens the phone's native share sheet, which is the only reliable way to hand an image to Instagram Stories from a website.

## Lessons and surprises

Instagram has no web share URL, so the story image plus the native share sheet is the right path on phones; on desktop the image downloads and the link is copied. The header navigation was overflowing on small phones once the Profile link was added, so the wordmark now hides on mobile when signed in.

## Open issues and next phase readiness

The ElevenLabs checklist in `PHASE_2B_RESULTS.md` must be done before real calls produce profiles. `/s/{slug}` must be served from the backend domain, so share links point to the API URL. The JS bundle is above 500 KB; code splitting the landing page from the app is a good small task for later. Next up: Phase 3 polish (compare with a friend) or Phase 4 (daily coach), whichever you prefer.
