# Phase 3: Profile experience and sharing

Goal: turn the profile into the moment people screenshot and send to friends, while keeping private things private.

## Steps

### 3.1 Profile reveal
The first time a profile is ready, play the story sequence from `02_DESIGN_SYSTEM.md` (5 to 7 full screen cards, tap or swipe to advance, progress segments at the top like Instagram stories). Each card has one big idea and, where relevant, one short quote from the user's conversation. The final card offers "See my full profile" and "Share".

### 3.2 Full profile page redesign
Upgrade `/app/profile` to the final design: the animated map, domain cards with expandable "why we think this" evidence drawers, strengths, growth edges, and a "your first practice" card (static content for now; Phase 4 makes it dynamic). Add profile versions so a user can redo the interview later and see change over time.

### 3.3 Share links
`POST /shares` creates a share with an unguessable slug and a visibility scope (map, summary line, strengths, which domains). The public page is `/p/{slug}`. It never shows quotes, evidence, names of people in the user's life, or work domain details unless explicitly chosen. Settings lists all active shares, each with a revoke button.

### 3.4 Share images
Generate a 1080x1920 story image and a 1200x630 Open Graph image on the server (Satori or a Playwright screenshot of a hidden route, choose one and explain why). Add proper OG meta tags so links look great in iMessage, WhatsApp and Instagram DMs. Add "Download image" and native share (`navigator.share`) buttons.

### 3.5 Compare with a friend
A user sends an invite link. The friend must create an account and complete at least the "Close friend" domain. Both see an overlay of their two maps and a short Claude written "how you two communicate" note based on scores only (never on transcripts). Either person can end the comparison at any time. CHECKPOINT: Lucas reviews the compare copy, since it is the riskiest place for hurtful wording.

### 3.6 Landing page
Build the real landing page from the design doc, including a sample profile card and a short voice sample. Add a waitlist or sign up CTA.

## Done when

Reveal, profile, share link, share image and compare all work on mobile. A privacy test confirms that no quote or third party name can appear on any public route.

## Debrief
Write `docs/debriefs/PHASE_3.md`.
