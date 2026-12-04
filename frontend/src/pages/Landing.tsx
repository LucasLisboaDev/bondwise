import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, AudioLines, Mic, Sparkles, UserRound } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { useAuth } from '@/auth/AuthProvider'
import { BondMap } from '@/components/BondMap'
import { Orb } from '@/components/Orb'
import { Page } from '@/components/Page'
import { StyleOrb } from '@/components/StyleOrb'
import { Button } from '@/components/ui/button'
import { QUESTIONS, STYLES, STYLE_ORDER, type AttachmentStyle } from '@/lib/attachment'
import { cn } from '@/lib/utils'

const SAMPLE_QUESTION = QUESTIONS.find((question) => question.number === 2) ?? QUESTIONS[0]

const STEPS: { icon: ReactNode; title: string; body: string }[] = [
  {
    icon: <AudioLines />,
    title: 'Talk to Bond',
    body: 'Five quick questions about the people close to you. Each has four options, so you never have to search for words.',
  },
  {
    icon: <Sparkles />,
    title: 'Bond looks at your answers',
    body: 'Right after the call, your answers are scored against the four attachment styles.',
  },
  {
    icon: <UserRound />,
    title: 'Open your profile',
    body: 'Your style, why you got it, how you connect, and one small thing to try this week.',
  },
]

function StyleCaption({ style }: { style: AttachmentStyle | null }) {
  const reduceMotion = useReducedMotion()
  return (
    <div className="min-h-[112px]" aria-live="polite">
      <AnimatePresence mode="wait">
        {style ? (
          <motion.div
            key={style}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col gap-1.5"
          >
            <p className="flex items-center gap-2 font-display text-2xl font-medium tracking-tight">
              <span className="size-3 rounded-full" style={{ backgroundColor: STYLES[style].color }} aria-hidden />
              {STYLES[style].label}
            </p>
            <p className="text-[15px] font-semibold">{STYLES[style].oneLine}</p>
            <p className="text-[15px] leading-relaxed text-ink-soft">{STYLES[style].feels}</p>
          </motion.div>
        ) : (
          <motion.p key="hint" className="pt-2 text-[15px] text-ink-soft" exit={{ opacity: 0 }}>
            Tap a corner of the map to meet each style. Which one sounds like you?
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

function TryAQuestion() {
  const reduceMotion = useReducedMotion()
  const [picked, setPicked] = useState<string | null>(null)
  const option = SAMPLE_QUESTION.options.find((item) => item.letter === picked)
  const style = option?.code ?? null

  return (
    <section
      id="try"
      className="mt-20 grid scroll-mt-8 items-center gap-10 rounded-[40px] bg-surface-soft px-6 py-10 sm:mt-28 sm:px-12 sm:py-14 lg:grid-cols-[1.25fr_1fr]"
      aria-labelledby="try-title"
    >
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-3">
          <h2 id="try-title" className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
            Try one of Bond’s questions
          </h2>
          <p className="max-w-lg text-[15px] leading-relaxed text-ink-soft">
            This is question two of five, exactly as Bond asks it. Pick the answer that sounds most like you.
          </p>
        </div>
        <p className="text-xl font-bold leading-snug tracking-tight">{SAMPLE_QUESTION.question}</p>
        <div className="grid gap-2.5" role="radiogroup" aria-label={SAMPLE_QUESTION.question}>
          {SAMPLE_QUESTION.options.map((item) => {
            const chosen = picked === item.letter
            return (
              <button
                key={item.letter}
                type="button"
                role="radio"
                aria-checked={chosen}
                onClick={() => setPicked(item.letter)}
                className={cn(
                  'flex items-center gap-4 rounded-3xl px-5 py-4 text-left text-[15px] leading-snug',
                  'transition-[background-color,box-shadow,transform] duration-300 ease-soft active:scale-[0.99]',
                  chosen
                    ? 'bg-ink text-bg shadow-soft'
                    : 'bg-surface text-ink shadow-soft hover:ring-1 hover:ring-accent/40',
                )}
              >
                <span
                  className={cn(
                    'grid size-8 shrink-0 place-items-center rounded-full text-sm font-bold',
                    chosen ? 'bg-bg/15' : 'bg-accent-tint',
                  )}
                >
                  {item.letter}
                </span>
                {item.text}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex flex-col gap-5">
        <BondMap
          compact
          dot={
            style
              ? { ...STYLES[style].point, style, label: 'This answer' }
              : null
          }
          active={style}
        />
        <div className="min-h-[96px]" aria-live="polite">
          <AnimatePresence mode="wait">
            {style ? (
              <motion.div
                key={style}
                initial={reduceMotion ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="flex flex-col gap-2"
              >
                <p className="text-[15px] leading-relaxed">
                  That answer leans <strong>{STYLES[style].label.toLowerCase()}</strong>. One answer is
                  just a hint. Bond asks four more to see your real pattern.
                </p>
                <Link to="/login" className="w-fit text-[15px] font-semibold text-accent underline-offset-4 hover:underline">
                  Answer all five with Bond
                </Link>
              </motion.div>
            ) : (
              <motion.p key="wait" exit={{ opacity: 0 }} className="text-[15px] text-ink-soft">
                Your pick lands on the map.
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}

function SampleProfile() {
  const sample: AttachmentStyle = 'anxious'
  const meta = STYLES[sample]
  return (
    <div className="relative mx-auto w-full max-w-[360px]">
      <div className="rounded-[44px] bg-ink p-2.5 shadow-[0_30px_80px_-30px_rgba(27,26,35,0.45)]">
        <div className="flex flex-col gap-4 overflow-hidden rounded-[36px] bg-bg p-4">
          <div className="flex flex-col gap-3 rounded-[28px] p-5" style={{ backgroundColor: meta.tint }}>
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs font-semibold text-ink-soft">Your attachment style</p>
                <p className="font-display text-4xl font-medium tracking-tight">Anxious</p>
              </div>
              <StyleOrb style={sample} size={56} />
            </div>
            <p className="text-sm leading-snug">You love deeply and notice every small shift in the people you care about.</p>
          </div>
          <div className="flex flex-col gap-2 rounded-[24px] bg-surface p-4 shadow-soft">
            <p className="text-sm font-bold">Why you got this result</p>
            <p className="w-fit rounded-2xl rounded-tl-md px-3 py-2 text-xs" style={{ backgroundColor: meta.tint }}>
              “I start overthinking, check my phone, or text again.”
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {['Deeply attuned', 'All in', 'Repair seeker'].map((trait) => (
              <span key={trait} className="flex items-center gap-1.5 rounded-full bg-surface px-3 py-1.5 text-xs font-semibold shadow-soft">
                <span className="size-1.5 rounded-full" style={{ backgroundColor: meta.color }} aria-hidden />
                {trait}
              </span>
            ))}
          </div>
          <div className="flex items-center justify-between rounded-[24px] bg-surface p-3 shadow-soft">
            <p className="pl-1 text-sm font-bold">Share</p>
            <div className="flex gap-1.5" aria-hidden>
              {[
                'bg-[radial-gradient(circle_at_30%_110%,#fdd36b_0%,#f8743a_30%,#d6249f_60%,#5851db_100%)]',
                'bg-[#25d366]',
                'bg-[#1877f2]',
                'bg-ink',
              ].map((tone) => (
                <span key={tone} className={cn('size-8 rounded-xl', tone)} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function Landing() {
  const { status } = useAuth()
  const reduceMotion = useReducedMotion()
  const [explored, setExplored] = useState<AttachmentStyle | null>(null)
  const startHref = status === 'signed-in' ? '/app/talk' : '/login'

  return (
    <Page className="pt-4 sm:pt-8">
      <section className="grid items-center gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="flex flex-col items-start gap-7">
          <motion.h1
            className="font-display text-[46px] font-medium leading-[0.98] tracking-tight sm:text-7xl lg:text-[84px]"
            initial={reduceMotion ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            How do you love, trust and pull away?
          </motion.h1>
          <p className="max-w-md text-lg leading-relaxed text-ink-soft">
            Talk to Bond for three minutes. Then see your attachment style, why you got it, and how you
            show up with the people in your life.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link to={startHref}>
                <Mic /> Talk to Bond
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <a href="#try">Try a question first</a>
            </Button>
          </div>
          <div className="flex flex-wrap gap-2 pt-2" aria-label="The four attachment styles">
            {STYLE_ORDER.map((style) => (
              <button
                key={style}
                type="button"
                onClick={() => setExplored(style)}
                aria-pressed={explored === style}
                className={cn(
                  'flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors duration-300',
                  explored === style ? 'bg-ink text-bg' : 'bg-surface text-ink shadow-soft hover:bg-surface-soft',
                )}
              >
                <span className="size-2 rounded-full" style={{ backgroundColor: STYLES[style].color }} aria-hidden />
                {STYLES[style].label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-5">
          <BondMap
            active={explored}
            onPick={setExplored}
            dot={explored ? { ...STYLES[explored].point, style: explored } : null}
          />
          <StyleCaption style={explored} />
        </div>
      </section>

      <TryAQuestion />

      <section className="mt-20 grid items-center gap-14 sm:mt-28 lg:grid-cols-[1fr_1fr]" aria-labelledby="how-title">
        <div className="flex flex-col gap-8">
          <h2 id="how-title" className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
            From hello to your profile in three minutes
          </h2>
          <ol className="flex flex-col gap-6">
            {STEPS.map((step, index) => (
              <li key={step.title} className="flex gap-5">
                <span className="relative grid size-14 shrink-0 place-items-center rounded-2xl bg-accent-tint text-accent [&_svg]:size-6">
                  {step.icon}
                  <span className="absolute -right-1.5 -top-1.5 grid size-6 place-items-center rounded-full bg-ink text-xs font-bold text-bg">
                    {index + 1}
                  </span>
                </span>
                <div className="flex flex-col gap-1">
                  <p className="text-lg font-bold tracking-tight">{step.title}</p>
                  <p className="max-w-md text-[15px] leading-relaxed text-ink-soft">{step.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <SampleProfile />
      </section>

      <section className="mt-20 sm:mt-28" aria-labelledby="styles-title">
        <h2 id="styles-title" className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
          Every style has a gift
        </h2>
        <p className="mt-3 max-w-xl text-[15px] leading-relaxed text-ink-soft">
          None of these is good or bad. They are patterns we learn early, and they can shift with
          practice. Knowing yours is the first step.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {STYLE_ORDER.map((style) => (
            <div
              key={style}
              className="flex items-center gap-5 rounded-[32px] p-6 sm:p-7"
              style={{ backgroundColor: STYLES[style].tint }}
            >
              <StyleOrb style={style} size={64} />
              <div className="flex flex-col gap-1">
                <p className="font-display text-2xl font-medium tracking-tight">{STYLES[style].label}</p>
                <p className="text-[15px] leading-relaxed">{STYLES[style].gift}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 flex flex-col items-center gap-6 rounded-[40px] bg-ink px-6 py-14 text-center text-bg sm:mt-28 sm:py-20">
        <Orb size={120} />
        <h2 className="max-w-2xl font-display text-4xl font-medium tracking-tight sm:text-6xl">
          Five questions. One clearer picture of you.
        </h2>
        <p className="max-w-md text-[15px] leading-relaxed text-bg/70">
          Free, about three minutes, and your profile is ready the moment you hang up.
        </p>
        <Button asChild size="lg" variant="warm">
          <Link to={startHref}>
            Talk to Bond <ArrowRight />
          </Link>
        </Button>
      </section>
    </Page>
  )
}
