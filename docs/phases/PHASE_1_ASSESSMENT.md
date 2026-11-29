# Phase 1: Assessment core

Goal: a user can pick relationship areas, answer a validated questionnaire for each one, and see an honest first profile. No voice yet. If the scoring is not solid, nothing built later will matter.

## Background (read first)

Bondwise uses the ECR-RS (Experiences in Close Relationships, Relationship Structures) by Fraley, Heffernan, Vicary and Brumbaugh (2011). It asks the same 9 items for each relationship, on a 1 to 7 scale, and produces two scores per relationship: attachment anxiety and attachment avoidance. Beginner flag: the four familiar styles come from these two numbers. Low anxiety and low avoidance is secure, high anxiety and low avoidance is anxious (preoccupied), low anxiety and high avoidance is avoidant (dismissing), and high on both is fearful. Bondwise shows the two scores as the main result and uses the style names only as friendly descriptions.

The original instrument covers mother, father, romantic partner and best friend. Bondwise maps them to four areas: Partner (original partner version), Close friend (original best friend version), Family (the user chooses one family member; uses the parent wording adapted to "this family member"), and Work (an adaptation to "a coworker or manager I work closely with"). Work is not part of the validated instrument, so the UI must label it "experimental".

## Steps

### 1.1 Source the instrument
Get the item text and scoring key from the official source (R. Chris Fraley's lab website). Confirm the usage terms and record them in `docs/INSTRUMENT_NOTES.md`, including the citation. Do not invent or paraphrase items. Store the items in `backend/app/services/scoring/instruments/ecr_rs.json` with item id, text template, which subscale it belongs to, and whether it is reverse scored. CHECKPOINT: show Lucas the notes and the terms.

### 1.2 Scoring service
Write pure functions in `services/scoring/` that validate answers, apply reverse scoring, compute anxiety and avoidance per domain, and map them to a descriptive region using the scale midpoint (4) as a soft boundary. Return a "confidence" flag when scores sit close to the boundary so the UI can say "you sit between secure and anxious" instead of forcing a label. Get 100 percent test coverage on this module with hand calculated fixtures.

### 1.3 API
`POST /assessments` (domain plus answers) returns scores. `GET /assessments` lists the user's results. Validate every input with Pydantic.

### 1.4 Questionnaire UI
This is the first real screen, so make it delightful. Show one question per screen with a 7 point pill scale, keyboard shortcuts 1 to 7, a smooth slide transition, a progress bar per domain, and the ability to go back. Add a short intro card per domain ("Think about your closest friend") and let the user type a first name or nickname for that person, which is used only in their own UI. Save progress so a refresh does not lose answers.

### 1.5 First profile page (text based)
`/app/profile` shows the anxiety and avoidance map (Recharts or a custom SVG) with one labeled dot per domain, then a card per domain with scores and a warm, template based description (no LLM yet). Write the description templates in `backend/app/prompts/descriptions_v1.md` so they can be reviewed. Keep the tone warm, non clinical and never judgmental.

### 1.6 Methodology page
A public `/how-it-works` page explaining the science in plain language, the citation, and what Bondwise is not. CHECKPOINT: Lucas reviews all copy.

## Done when

A user can complete one to four domains and see their map. Scoring tests pass. The methodology page is live. Copy was approved.

## Debrief
Write `docs/debriefs/PHASE_1.md`.
