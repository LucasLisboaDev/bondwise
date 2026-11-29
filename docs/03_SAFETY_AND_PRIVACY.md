# Safety and privacy

People will tell this app things they have never told anyone. That is what makes it valuable, and it is also the biggest responsibility. These rules apply to every phase.

## Positioning in the product

Onboarding shows a short, plain screen: Bondwise is a self reflection and coaching tool, it is not therapy, and if you are in danger you should contact local emergency services. The user taps "I understand" before the interview. The same note lives in the footer and in the settings page.

## The safety guard

The safety guard is a backend service (`services/safety/`) that runs before any coaching or analysis. It checks transcripts, check in notes and any free text chat.

It detects four categories:

1. Risk of self harm or suicide.
2. Abuse or violence the user is experiencing (physical, sexual, emotional, coercive control).
3. Intent to harm someone else.
4. A medical or psychiatric emergency.

Implementation: a fast keyword and pattern prefilter, then a Claude classification call with structured output (`category`, `severity` low/medium/high, `rationale`). Test it with a fixture set of at least 40 examples including tricky negatives ("this argument is killing me" is not a crisis).

When something is flagged at medium or high severity, the app stops normal coaching and shows a calm support screen with crisis resources based on the user's country (in the US, the 988 Suicide and Crisis Lifeline and the National Domestic Violence Hotline). It logs a `safety_event` with the category only, never the raw text. The voice agent also has this rule in its system prompt: if the user discloses danger, it gently pauses the interview, shares resources and does not continue with profiling questions.

Keep the resource list in one config file so it can be reviewed and updated. Verify every phone number and link before launch.

## Things the agent and the coach never do

They never give a diagnosis or a clinical label. They never tell the user to break up, cut someone off or confront someone. They never take sides against a named third party ("your mom is toxic"). They never encourage dependence on the app ("you only need me"). They never give legal, medical or medication advice.

## Data handling

Transcripts and check in notes are encrypted at the application level (Fernet with `ENCRYPTION_KEY`) before storage.
Row Level Security is on in Supabase for every table. Beginner flag: RLS means Postgres itself checks that a row belongs to the logged in user, so even a bug in the API cannot leak another person's data.
Settings has "Download my data" (JSON export) and "Delete my account" (hard delete of all rows plus the ElevenLabs conversation via their API).
Turn off ElevenLabs and Anthropic data retention options where the account allows it, and document what each provider keeps.
No analytics tool ever receives transcript text. Track events only (for example `interview_completed`).
A privacy page in plain language explains all of this.

## Sharing rules

Share links show only what the user picked: the map, the summary line, strengths. Quotes and evidence are never shareable. Links have unguessable slugs and can be revoked instantly. Compare mode requires explicit acceptance from both people, and either can leave at any time.

## Questionnaire licensing

Before using the ECR-RS items in a public app, confirm the usage terms on R. Chris Fraley's site and credit the authors on the methodology page. If the terms do not allow it, ask Lucas before choosing an alternative.
