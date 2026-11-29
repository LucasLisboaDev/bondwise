# Design system and inspiration

The frontend is the product. People will judge Bondwise in the first five seconds, so it has to feel calm, premium and personal, closer to a beautiful wellness app than to a SaaS dashboard.

## Primary direction: Dymas Alfin

Lucas wants every screen to follow the visual style of Dribbble designer Dymas Alfin. Before designing any screen, study his Dribbble shots (search "Dymas Alfin" on dribbble.com) and take away the patterns, not the exact layouts.

The traits to carry over are soft, airy layouts with generous whitespace and large rounded cards (24 to 32px radius). The palette is soft and slightly warm, with one confident accent color, gentle gradients used sparingly inside cards, and never harsh neon. Typography has strong hierarchy: big friendly numerals and headings, quiet secondary text. Illustrations or 3D style objects act as focal points, there are pill shaped chips and toggles, and the overall mood is friendly and optimistic.

If Lucas shares specific shots, those override anything below.

## Starting tokens (adjust after studying the references)

```
--bg:            #F7F5F2   warm off white
--surface:       #FFFFFF
--surface-soft:  #EFEBFF   lavender tint for highlight cards
--ink:           #1B1A23   primary text
--ink-soft:      #6B6878   secondary text
--accent:        #6C5CE7   calm violet (primary actions, the orb)
--accent-warm:   #FF8A65   warm coral (streaks, celebration)
--secure:        #3DBE8B   green tint for secure range
--anxious:       #F5A524   amber for anxiety dimension
--avoidant:      #5B8DEF   blue for avoidance dimension
radius:          card 28px, button 999px (pill), input 16px
shadow:          one soft shadow only: 0 8px 30px rgba(27,26,35,0.06)
font:            "Plus Jakarta Sans" or "Manrope" for UI; "Fraunces" for a few editorial headings
```

Support dark mode from day one with a deep plum background (#141220), not pure black.

Never use red to describe anyone's attachment. No style is "bad". The anxiety and avoidance colors are neutral and friendly.

## Where to look for inspiration

For the visual style, go to Dribbble (Dymas Alfin first, then searches like "wellness app", "journal app", "mental health dashboard", "AI voice assistant") and Behance for full case studies of wellness apps.

For real product patterns, use Mobbin (mobbin.com) for screen by screen flows of shipped apps. Study onboarding and paywall free flows of Headspace, Calm, Finch, Stoic, Bearable and How We Feel. Refero (refero.design) is another library of real web app screens, good for settings, profile and sharing pages.

For landing pages, look at Godly (godly.website), Land-book and Lapa Ninja. Study how premium consumer AI products present a single hero idea.

For the voice experience, check the ElevenLabs UI component library (search "ElevenLabs UI"); it includes an animated orb and voice components built on shadcn. Use it as the base for the interview screen and restyle it to our tokens. Look at how ChatGPT voice mode, Pi and Sesame show a calm "listening / thinking / speaking" state.

For results and sharing, study 16Personalities (shareable type pages and clear explanations), Co-Star (minimal, very shareable, friend comparisons), Spotify Wrapped (story style reveal and share cards that people actually post) and The Pattern (relationship compatibility framing).

For components and motion, use shadcn/ui as the base, Magic UI and Aceternity UI for a few hero effects (use sparingly), Framer Motion for all transitions, and Rive or Lottie if we add a character or animated illustration later.

## Signature screens and what makes them great

**Landing page.** One sentence hero, a living orb that breathes slowly, a 15 second sample of the agent's voice, and three scroll sections: talk, understand, grow. End with a sample profile card so visitors see the result before signing up.

**Interview screen.** Full screen, nearly empty. The orb sits in the center and reacts to voice volume (input when the user talks, output when the agent talks). A soft progress ring shows the conversation's chapters (partner, friends, family, work). Show an optional live caption toggle and a visible "pause" and "end" button. The user must always feel in control.

**Profile reveal.** A story style sequence of 5 to 7 cards, like Spotify Wrapped: your overall map, then one card per relationship area, then your strengths, your growth edge, and finally "your first practice". Each card has one big idea and one quote from the user's own conversation as evidence.

**Profile page.** A two dimensional map (anxiety on one axis, avoidance on the other) with one dot per relationship area, so people instantly see "I'm secure with friends but anxious with my partner". Below it, expandable domain cards, then strengths, growth edges, and the evidence drawer.

**Share card.** A 1080x1920 story image and a 1200x630 link preview, generated on the server, showing the map and one line summary only. Never quotes. Never private details.

**Compare with a friend.** Two maps overlaid, plus a short "how you two communicate" section. Requires both people to accept.

**Daily home.** One greeting, one check in question, one practice card, streak, and a soft weekly chart. Nothing else.

## Quality bar

Every screen gets designed in three states: empty, loading (skeletons, never spinners alone) and error.
Every interaction animates with Framer Motion, 200 to 400ms, ease out. Respect `prefers-reduced-motion`.
Mobile first. Test at 375px wide before desktop.
Accessibility: WCAG AA contrast, keyboard navigation, visible focus rings, captions for all voice content.
Before marking any UI task done, take a screenshot at mobile and desktop width and compare it honestly against the references. If it looks like a default template, iterate.
