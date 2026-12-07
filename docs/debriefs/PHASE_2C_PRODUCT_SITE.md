# Phase 2C debrief: the product site

## What was built

Bondwise now reads like a product, not a single page. The header has five tabs (Product, How it works, The styles, About, Contact) with a mobile menu, and every page ends with a full footer that links to Lucas's portfolio, LinkedIn, GitHub and email.

The home page keeps the interactive Bond Map hero and the sample question, and adds the mission ("most of us repeat the same pattern with every person we love"), a "What you get" feature grid, a "For every relationship" section (partners, friends, family, work), a public roadmap (daily coach, message coach, compare with a friend) and an FAQ.

New pages: **How it works** walks through the call, the scoring, the profile and sharing, explains the two scales, and states the privacy promises. **The styles** lets visitors explore each style on the map, with what it can look like, its gift, its growth edge, a practice, and a short note on the research behind it. **About** tells the Encountr origin story and introduces Lucas with his links. **Contact** has a form that saves messages to the database plus the email address as a backup, with copy and mailto buttons.

## Engineering decisions

**Contact messages live in their own table** (`contact_messages`, migration 0004) with Row Level Security turned on and no policies. Beginner flag: that means the Supabase public API can never read these rows, only the backend can write them. Lucas reads them in the Supabase table editor.

**Spam protection without a captcha.** A hidden honeypot field catches most bots, which get a fake success so they learn nothing, and a small in memory limiter allows five messages per IP per hour.

**The header adapts.** Visitors see the site tabs. Signed in users see the app tabs (Home, Profile, Settings) inside the app, and an "Open app" button while browsing the marketing pages.

**Shared pieces.** `PageIntro`, `SectionTitle`, `StartCta` and `Faq` live in `components/marketing.tsx`, so new pages stay consistent. Founder links live in one place, `lib/site.ts`.

## Metrics

Backend tests 72 to 79, all passing, Ruff clean. Migration 0004 run up, down and up on Postgres 16. Frontend typecheck, ESLint and production build clean. All five public pages checked at 1280px and 390px with no console errors and no horizontal overflow. The contact form was tested end to end in a browser: validation errors, successful send, and the thank you state.

## To ship it

Run `uv run alembic upgrade head` against Supabase once (adds `contact_messages`), then push. Vercel and Railway redeploy on their own.

## Next

The roadmap section promises the daily coach next. Before that, the webhook backup (fetch results from ElevenLabs if the webhook is late) would make the core flow sturdier for real users.
