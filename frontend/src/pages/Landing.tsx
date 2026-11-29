import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, AudioLines, Compass, Sprout } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { ReactNode } from 'react'

import { useAuth } from '@/auth/AuthProvider'
import { Orb } from '@/components/Orb'
import { Page } from '@/components/Page'
import { Button } from '@/components/ui/button'
import { Card, CardText, CardTitle } from '@/components/ui/card'
import { Chip } from '@/components/ui/chip'

const floatingChips = [
  { label: 'Partner', tone: 'accent', className: 'left-[-6%] top-[12%]' },
  { label: 'Close friends', tone: 'secure', className: 'right-[-10%] top-[26%]' },
  { label: 'Family', tone: 'anxious', className: 'left-[-2%] bottom-[18%]' },
  { label: 'Work', tone: 'avoidant', className: 'right-[2%] bottom-[6%]' },
] as const

const steps: { icon: ReactNode; title: string; body: string }[] = [
  {
    icon: <AudioLines />,
    title: 'Talk',
    body: 'A calm voice conversation about real moments with the people in your life.',
  },
  {
    icon: <Compass />,
    title: 'Understand',
    body: 'See how you show up with a partner, friends, family and at work.',
  },
  {
    icon: <Sprout />,
    title: 'Grow',
    body: 'One small practice a day, chosen for the way you connect.',
  },
]

export function Landing() {
  const { status } = useAuth()
  const reduceMotion = useReducedMotion()
  const startHref = status === 'signed-in' ? '/app' : '/login'

  return (
    <Page className="pt-4 sm:pt-10">
      <section className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-8">
        <div className="flex flex-col items-start gap-7">
          <Chip tone="warm" size="sm" dot>
            Coaching for every kind of relationship
          </Chip>
          <h1 className="font-display text-[44px] font-medium leading-[1.02] tracking-tight sm:text-6xl lg:text-7xl">
            Talk for ten minutes.
            <span className="block text-ink-soft">Understand how you connect.</span>
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-ink-soft">
            Learn how you love, trust and pull away. Then get a little better at it every day.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link to={startHref}>
                Start reflecting <ArrowRight />
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative mx-auto grid aspect-square w-full max-w-[420px] place-items-center">
          <Orb size={260} className="sm:hidden" />
          <Orb size={320} className="hidden sm:block" />
          {floatingChips.map((chip, index) => (
            <motion.div
              key={chip.label}
              className={`absolute ${chip.className}`}
              initial={{ opacity: 0, y: 10 }}
              animate={
                reduceMotion ? { opacity: 1, y: 0 } : { opacity: 1, y: [0, -6, 0] }
              }
              transition={
                reduceMotion
                  ? { duration: 0.3, delay: 0.2 + index * 0.08 }
                  : {
                      opacity: { duration: 0.4, delay: 0.2 + index * 0.08 },
                      y: { duration: 5 + index, repeat: Infinity, ease: 'easeInOut' },
                    }
              }
            >
              <Chip tone={chip.tone} dot className="bg-surface shadow-soft">
                {chip.label}
              </Chip>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="mt-16 grid gap-4 sm:mt-24 sm:grid-cols-3" aria-label="How Bondwise works">
        {steps.map((step, index) => (
          <Card key={step.title} variant={index === 1 ? 'soft' : 'surface'} className="flex flex-col gap-4">
            <span className="grid size-12 place-items-center rounded-2xl bg-accent-tint text-accent [&_svg]:size-5">
              {step.icon}
            </span>
            <CardTitle>{step.title}</CardTitle>
            <CardText>{step.body}</CardText>
          </Card>
        ))}
      </section>
    </Page>
  )
}
