import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronDown } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { Orb } from '@/components/Orb'
import { Button } from '@/components/ui/button'
import { useStartHref } from '@/lib/useStartHref'
import { cn } from '@/lib/utils'

/** The opening of every marketing page: a big headline and one calm paragraph. */
export function PageIntro({ title, lead, children }: { title: string; lead: string; children?: ReactNode }) {
  const reduceMotion = useReducedMotion()
  return (
    <section className="flex max-w-3xl flex-col gap-6 pt-4 sm:pt-10">
      <motion.h1
        className="font-display text-5xl font-medium leading-[1] tracking-tight sm:text-7xl"
        initial={reduceMotion ? false : { opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      >
        {title}
      </motion.h1>
      <p className="max-w-2xl text-lg leading-relaxed text-ink-soft">{lead}</p>
      {children}
    </section>
  )
}

export function SectionTitle({ id, title, lead }: { id?: string; title: string; lead?: string }) {
  return (
    <div className="flex max-w-2xl flex-col gap-3">
      <h2 id={id} className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
        {title}
      </h2>
      {lead && <p className="text-[15px] leading-relaxed text-ink-soft sm:text-base">{lead}</p>}
    </div>
  )
}

export function StartCta({
  title = 'Five questions. One clearer picture of you.',
  body = 'Three minutes with Bond. Your profile is ready the moment you hang up.',
}: {
  title?: string
  body?: string
}) {
  const startHref = useStartHref()
  return (
    <section className="mt-20 flex flex-col items-center gap-6 rounded-[40px] bg-ink px-6 py-14 text-center text-bg sm:mt-28 sm:py-20">
      <Orb size={120} />
      <h2 className="max-w-2xl font-display text-4xl font-medium tracking-tight sm:text-6xl">{title}</h2>
      <p className="max-w-md text-[15px] leading-relaxed text-bg/70">{body}</p>
      <Button asChild size="lg" variant="warm">
        <Link to={startHref}>
          Talk to Bond <ArrowRight />
        </Link>
      </Button>
    </section>
  )
}

export type FaqItem = { question: string; answer: string }

function FaqRow({ item, defaultOpen }: { item: FaqItem; defaultOpen: boolean }) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <li className="border-b border-line last:border-b-0">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center justify-between gap-6 py-5 text-left"
      >
        <span className="text-lg font-bold tracking-tight">{item.question}</span>
        <ChevronDown
          className={cn('size-5 shrink-0 text-ink-soft transition-transform duration-300', open && 'rotate-180')}
          aria-hidden
        />
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden"
      >
        <p className="max-w-2xl pb-6 text-[15px] leading-relaxed text-ink-soft">{item.answer}</p>
      </motion.div>
    </li>
  )
}

export function Faq({ items }: { items: FaqItem[] }) {
  return (
    <ul className="rounded-[32px] bg-surface px-6 shadow-soft sm:px-8">
      {items.map((item, index) => (
        <FaqRow key={item.question} item={item} defaultOpen={index === 0} />
      ))}
    </ul>
  )
}
