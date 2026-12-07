import { AudioLines, Calculator, Lock, Share2, Sparkles, UserRound } from 'lucide-react'
import type { ReactNode } from 'react'

import { BondMap } from '@/components/BondMap'
import { Page } from '@/components/Page'
import { PageIntro, SectionTitle, StartCta } from '@/components/marketing'
import { QUESTIONS, STYLES } from '@/lib/attachment'

const STEPS: { icon: ReactNode; title: string; body: string; detail: string }[] = [
  {
    icon: <AudioLines />,
    title: 'You talk to Bond',
    body: 'Bond is a calm voice guide. It asks if you are ready, then reads five short questions about the people close to you.',
    detail: 'Every question comes with four options, read out loud and shown as cards on your screen. Answer by voice or by tapping. There are no right or wrong answers.',
  },
  {
    icon: <Calculator />,
    title: 'Your answers are scored',
    body: 'When you hang up, each answer adds points to two scales: how much you worry about closeness, and how much you pull away from it.',
    detail: 'The scoring runs in code, not in the AI, so the same answers always give the same result. Bond never tells you your style during the call. It saves the reveal for your profile.',
  },
  {
    icon: <Sparkles />,
    title: 'Your profile appears',
    body: 'About a minute later your profile opens on its own, with your style at the top.',
    detail: 'You see where you sit on the Bond Map, the answers that shaped your result, three traits that describe how you connect, your strengths, where you can grow, and one practice for this week.',
  },
  {
    icon: <Share2 />,
    title: 'You share it, if you want',
    body: 'Post a story card to Instagram, send your link on WhatsApp, or keep it to yourself.',
    detail: 'Shared links show your style, summary and traits only. Your answers stay private, and one tap turns sharing off.',
  },
]

export function HowItWorks() {
  return (
    <Page>
      <PageIntro
        title="How Bondwise works"
        lead="From hello to your profile in about three minutes. Here is exactly what happens, and what happens to your answers."
      />

      <ol className="mt-14 flex flex-col gap-4">
        {STEPS.map((step, index) => (
          <li
            key={step.title}
            className="grid gap-6 rounded-[36px] bg-surface p-7 shadow-soft sm:p-10 md:grid-cols-[auto_1fr_1fr] md:items-start md:gap-10"
          >
            <span className="relative grid size-16 place-items-center rounded-3xl bg-accent-tint text-accent [&_svg]:size-7">
              {step.icon}
              <span className="absolute -right-2 -top-2 grid size-7 place-items-center rounded-full bg-ink text-sm font-bold text-bg">
                {index + 1}
              </span>
            </span>
            <div className="flex flex-col gap-2">
              <h2 className="font-display text-3xl font-medium tracking-tight">{step.title}</h2>
              <p className="text-[17px] leading-relaxed">{step.body}</p>
            </div>
            <p className="text-[15px] leading-relaxed text-ink-soft">{step.detail}</p>
          </li>
        ))}
      </ol>

      <section className="mt-20 grid items-center gap-12 sm:mt-28 lg:grid-cols-[1.1fr_1fr]" aria-labelledby="scoring-title">
        <div className="flex flex-col gap-6">
          <SectionTitle
            id="scoring-title"
            title="Two scales, four styles"
            lead="Researchers describe adult attachment with two dimensions. Bondwise uses the same idea."
          />
          <div className="flex flex-col gap-4 text-[15px] leading-relaxed">
            <p>
              <strong>Anxiety</strong> is how much you worry about being let down or left. High anxiety
              shows up as overthinking a slow reply or needing to fix a fight right away.
            </p>
            <p>
              <strong>Avoidance</strong> is how much you pull back from closeness. High avoidance shows
              up as needing space when things get emotional or handling everything alone.
            </p>
            <p className="text-ink-soft">
              Each of the {QUESTIONS.length} questions has one option for each style. Low on both scales
              is {STYLES.secure.label.toLowerCase()}, high anxiety is {STYLES.anxious.label.toLowerCase()},
              high avoidance is {STYLES.avoidant.label.toLowerCase()}, and high on both is{' '}
              {STYLES.disorganized.label.toLowerCase()}. Your profile also tells you how clear the result
              was, because mixed answers are common.
            </p>
          </div>
        </div>
        <BondMap />
      </section>

      <section className="mt-20 grid gap-4 sm:mt-28 md:grid-cols-3" aria-label="Privacy">
        {[
          {
            icon: <Lock />,
            title: 'Your answers stay yours',
            body: 'Bond records the option you picked for each question. Transcripts are only stored encrypted.',
          },
          {
            icon: <UserRound />,
            title: 'You control sharing',
            body: 'Nothing is public until you tap share, and you can switch it off at any time.',
          },
          {
            icon: <Sparkles />,
            title: 'Not a diagnosis',
            body: 'Styles are tendencies that can change with practice. Bondwise is coaching, not therapy.',
          },
        ].map((item) => (
          <div key={item.title} className="flex flex-col gap-3 rounded-[32px] bg-surface-soft p-7">
            <span className="text-accent [&_svg]:size-6" aria-hidden>
              {item.icon}
            </span>
            <p className="text-lg font-bold tracking-tight">{item.title}</p>
            <p className="text-[15px] leading-relaxed text-ink-soft">{item.body}</p>
          </div>
        ))}
      </section>

      <StartCta />
    </Page>
  )
}
