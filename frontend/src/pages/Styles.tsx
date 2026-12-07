import { useState } from 'react'

import { BondMap } from '@/components/BondMap'
import { Page } from '@/components/Page'
import { StyleOrb } from '@/components/StyleOrb'
import { PageIntro, SectionTitle, StartCta } from '@/components/marketing'
import { STYLES, STYLE_ORDER, type AttachmentStyle } from '@/lib/attachment'
import { cn } from '@/lib/utils'

const DETAILS: Record<
  AttachmentStyle,
  { looksLike: string[]; strength: string; growth: string; practice: string }
> = {
  secure: {
    looksLike: [
      'You can be close to someone and still have your own life.',
      'A slow reply rarely worries you.',
      'In a disagreement, you say how you feel and work it out.',
    ],
    strength: 'People feel safe around you, and conflict tends to end in repair.',
    growth: 'Remember that not everyone communicates as clearly as you do, and say your own needs out loud too.',
    practice: 'Notice one moment this week where you calmed a situation, and what you did.',
  },
  anxious: {
    looksLike: [
      'You notice small shifts in someone’s tone or timing.',
      'Silence can send your mind looking for reasons.',
      'You want a disagreement fixed as soon as possible.',
    ],
    strength: 'You are deeply attuned and you show up with your whole heart.',
    growth: 'Learning to calm yourself first makes your reaching out feel steadier, to you and to them.',
    practice: 'Before a follow up text, wait twenty minutes and name the feeling.',
  },
  avoidant: {
    looksLike: [
      'You value your independence and your own space.',
      'When things get very emotional, you want some air.',
      'You prefer to handle hard things on your own.',
    ],
    strength: 'You stay calm under pressure and respect other people’s space.',
    growth: 'Letting people help, and sharing small feelings, is how closeness grows.',
    practice: 'Tell someone you trust one small, true feeling this week.',
  },
  disorganized: {
    looksLike: [
      'You want closeness, and part of you also fears it.',
      'You might reach out, then pull back.',
      'Trust can feel hard, even with good people.',
    ],
    strength: 'You read people with rare depth and you feel things fully.',
    growth: 'Slowing down and naming what you feel, before acting on it, makes closeness feel safer.',
    practice: 'When you want to pull away, say it: “I need a little space, but I’m not going anywhere.”',
  },
}

export function Styles() {
  const [active, setActive] = useState<AttachmentStyle>('secure')
  const meta = STYLES[active]
  const detail = DETAILS[active]

  return (
    <Page>
      <PageIntro
        title="The four attachment styles"
        lead="Attachment styles describe how we tend to act when we need closeness, comfort or space. They start early in life, they show up in every kind of relationship, and they can change."
      />

      <section className="mt-14 grid items-start gap-10 lg:grid-cols-[1fr_1.15fr]" aria-label="Explore the styles">
        <div className="flex flex-col gap-4 lg:sticky lg:top-6">
          <BondMap
            active={active}
            onPick={setActive}
            dot={{ ...meta.point, style: active }}
          />
          <div className="flex flex-wrap gap-2" role="tablist" aria-label="Attachment styles">
            {STYLE_ORDER.map((style) => (
              <button
                key={style}
                type="button"
                role="tab"
                aria-selected={active === style}
                onClick={() => setActive(style)}
                className={cn(
                  'flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors duration-300',
                  active === style ? 'bg-ink text-bg' : 'bg-surface text-ink shadow-soft',
                )}
              >
                <span className="size-2 rounded-full" style={{ backgroundColor: STYLES[style].color }} aria-hidden />
                {STYLES[style].label}
              </button>
            ))}
          </div>
        </div>

        <article
          key={active}
          className="flex flex-col gap-7 rounded-[36px] p-7 sm:p-10"
          style={{ backgroundColor: meta.tint }}
          aria-live="polite"
        >
          <div className="flex items-center justify-between gap-6">
            <div className="flex flex-col gap-2">
              <h2 className="font-display text-5xl font-medium tracking-tight sm:text-6xl">{meta.label}</h2>
              <p className="text-lg font-semibold">{meta.oneLine}</p>
            </div>
            <StyleOrb style={active} size={88} />
          </div>
          <p className="text-[17px] leading-relaxed">{meta.feels}</p>
          <div className="flex flex-col gap-3">
            <p className="font-bold">What it can look like</p>
            <ul className="flex flex-col gap-2">
              {detail.looksLike.map((line) => (
                <li key={line} className="rounded-2xl bg-surface/70 px-4 py-3 text-[15px] leading-relaxed">
                  {line}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2 rounded-3xl bg-surface p-5">
              <p className="font-bold">The gift</p>
              <p className="text-[15px] leading-relaxed text-ink-soft">{detail.strength}</p>
            </div>
            <div className="flex flex-col gap-2 rounded-3xl bg-surface p-5">
              <p className="font-bold">The growth</p>
              <p className="text-[15px] leading-relaxed text-ink-soft">{detail.growth}</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 rounded-3xl bg-ink p-5 text-bg">
            <p className="text-sm font-semibold text-bg/70">A practice to try</p>
            <p className="text-[15px] leading-relaxed">{detail.practice}</p>
          </div>
        </article>
      </section>

      <section className="mt-20 grid gap-10 sm:mt-28 lg:grid-cols-[1fr_1.2fr]" aria-labelledby="science-title">
        <SectionTitle id="science-title" title="Where this comes from" />
        <div className="flex flex-col gap-5 text-[15px] leading-relaxed text-ink-soft sm:text-base">
          <p>
            Attachment theory started with John Bowlby and Mary Ainsworth, who studied how children bond
            with the people who care for them. In the late 1980s, Cindy Hazan and Phillip Shaver showed
            that adults bring similar patterns into their romantic relationships.
          </p>
          <p>
            Later research described adult attachment with two dimensions, anxiety and avoidance, instead
            of fixed boxes. Bondwise follows that model: your answers place you on both scales, and the
            four styles are simply the four corners of that map.
          </p>
          <p className="text-ink">
            Bondwise is a reflection tool inspired by this research, not a clinical assessment. Your
            result is a starting point for better conversations, not a label.
          </p>
        </div>
      </section>

      <StartCta title="Which corner are you in?" body="Five questions with Bond, about three minutes, and your map is ready." />
    </Page>
  )
}
