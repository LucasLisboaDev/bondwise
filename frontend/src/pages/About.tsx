import { ArrowUpRight, Mail } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Page } from '@/components/Page'
import { StyleOrb } from '@/components/StyleOrb'
import { PageIntro, SectionTitle } from '@/components/marketing'
import { Button } from '@/components/ui/button'
import { FOUNDER } from '@/lib/site'

const LINKS = [
  { href: FOUNDER.portfolio, label: 'Portfolio', detail: 'lucaslisboadev.com' },
  { href: FOUNDER.linkedin, label: 'LinkedIn', detail: 'in/lucaslisboadev' },
  { href: FOUNDER.github, label: 'GitHub', detail: 'LucasLisboaDev' },
]

export function About() {
  return (
    <Page>
      <PageIntro
        title="Built by someone who couldn’t let the idea go"
        lead="Bondwise is an independent project by Lucas Lisboa, an AI engineer in South Florida. It started at a startup, and it kept going after the startup didn’t."
      />

      <section className="mt-14 grid gap-6 lg:grid-cols-[1.3fr_1fr]" aria-labelledby="story-title">
        <div className="flex flex-col gap-6 rounded-[36px] bg-surface p-7 shadow-soft sm:p-10">
          <h2 id="story-title" className="font-display text-4xl font-medium tracking-tight">
            Where it started
          </h2>
          <div className="flex flex-col gap-4 text-[17px] leading-relaxed text-ink-soft">
            <p>
              At Encountr, Lucas led AI and data work on a voice agent built with ElevenLabs. You
              answered a few questions, the agent analyzed your attachment profile, and then it coached
              you day by day on how to communicate better with the people in your life.
            </p>
            <p>
              People loved hearing their pattern explained out loud, with their own words as the
              evidence. When Encountr shut down, the product went with it. Lucas decided the idea was
              too useful to disappear.
            </p>
            <p className="text-ink">
              Bondwise is the rebuild, done from scratch: a calmer voice conversation, scoring that is
              transparent and consistent, a profile you can actually understand, and room to grow into
              a daily communication coach for every kind of relationship.
            </p>
          </div>
        </div>

        <aside className="flex flex-col gap-6 rounded-[36px] bg-surface-soft p-7 sm:p-10" aria-label="About Lucas">
          <StyleOrb style="secure" size={72} />
          <div className="flex flex-col gap-2">
            <p className="font-display text-3xl font-medium tracking-tight">{FOUNDER.name}</p>
            <p className="text-[15px] leading-relaxed text-ink-soft">
              AI engineer and software developer. Brazilian, trilingual, based in South Florida, studying
              Applied Artificial Intelligence at Miami Dade College. He builds production software across
              web, data and AI, and teaches Brazilian Jiu-Jitsu on the side.
            </p>
          </div>
          <ul className="flex flex-col gap-2">
            {LINKS.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center justify-between gap-4 rounded-2xl bg-surface px-4 py-3 shadow-soft transition-transform duration-300 ease-soft hover:-translate-y-0.5"
                >
                  <span className="flex flex-col">
                    <span className="font-bold">{link.label}</span>
                    <span className="text-sm text-ink-soft">{link.detail}</span>
                  </span>
                  <ArrowUpRight className="size-5 text-ink-soft" aria-hidden />
                </a>
              </li>
            ))}
          </ul>
          <Button asChild variant="secondary">
            <Link to="/contact">
              <Mail /> Get in touch
            </Link>
          </Button>
        </aside>
      </section>

      <section className="mt-20 grid gap-10 sm:mt-28 lg:grid-cols-[1fr_1.2fr]" aria-labelledby="believe-title">
        <SectionTitle id="believe-title" title="What Bondwise believes" />
        <ul className="flex flex-col gap-4">
          {[
            {
              title: 'Insight should lead to action.',
              body: 'A label alone changes nothing. Every profile ends with one small, concrete practice.',
            },
            {
              title: 'No style is broken.',
              body: 'Every pattern made sense once, and every one has a gift. The goal is more choice, not a new identity.',
            },
            {
              title: 'Your story is yours.',
              body: 'Answers stay private, sharing is opt in, and you can delete everything at any time.',
            },
          ].map((item) => (
            <li key={item.title} className="flex flex-col gap-1.5 rounded-[28px] bg-surface p-6 shadow-soft">
              <p className="text-lg font-bold tracking-tight">{item.title}</p>
              <p className="text-[15px] leading-relaxed text-ink-soft">{item.body}</p>
            </li>
          ))}
        </ul>
      </section>
    </Page>
  )
}
