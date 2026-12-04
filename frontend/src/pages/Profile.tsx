import { useQuery } from '@tanstack/react-query'
import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, ChevronDown, Mic, RefreshCw, Share2, Sprout } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'

import { BondMap } from '@/components/BondMap'
import { Page } from '@/components/Page'
import { ShareSheet } from '@/components/ShareSheet'
import { StyleOrb } from '@/components/StyleOrb'
import { Button } from '@/components/ui/button'
import { Card, CardText, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { ApiError, api, type Profile as ProfileData, type ProfileTrait } from '@/lib/api'
import { STYLES } from '@/lib/attachment'
import { cn } from '@/lib/utils'

function ProfileSkeleton() {
  return (
    <div className="flex flex-col gap-6" role="status" aria-label="Loading your profile">
      <Skeleton className="h-80 rounded-[36px]" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-72 rounded-card" />
        <Skeleton className="h-72 rounded-card" />
      </div>
    </div>
  )
}

function NoProfile() {
  return (
    <Card variant="soft" className="mx-auto flex max-w-xl flex-col items-center gap-5 text-center">
      <CardTitle className="font-display text-3xl font-medium">Your profile starts with a short talk</CardTitle>
      <CardText>
        Bond asks five quick questions, each with four options. It takes about three minutes, and your
        attachment style shows up here right after.
      </CardText>
      <Button asChild size="lg">
        <Link to="/app/talk">
          <Mic /> Talk to Bond
        </Link>
      </Button>
    </Card>
  )
}

function Trait({ trait, color, index }: { trait: ProfileTrait; color: string; index: number }) {
  const [open, setOpen] = useState(index === 0)
  return (
    <li className="rounded-3xl bg-surface shadow-soft">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-expanded={open}
        className="flex w-full items-center gap-4 px-5 py-4 text-left"
      >
        <span className="size-3 shrink-0 rounded-full" style={{ backgroundColor: color }} aria-hidden />
        <span className="flex-1 text-lg font-bold tracking-tight">{trait.name}</span>
        <ChevronDown
          className={cn('size-5 text-ink-soft transition-transform duration-300 ease-soft', open && 'rotate-180')}
          aria-hidden
        />
      </button>
      <motion.div
        initial={false}
        animate={{ height: open ? 'auto' : 0, opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="overflow-hidden"
      >
        <p className="px-5 pb-5 pl-12 text-[15px] leading-relaxed text-ink-soft">{trait.description}</p>
      </motion.div>
    </li>
  )
}

function ProfileView({ profile }: { profile: ProfileData }) {
  const reduceMotion = useReducedMotion()
  const meta = STYLES[profile.attachment_style]
  const content = profile.content
  const shareRef = useRef<HTMLDivElement>(null)

  return (
    <div className="flex flex-col gap-6">
      {/* The reveal: style on top, big and calm. */}
      <section
        className="relative overflow-hidden rounded-[36px] px-6 py-10 sm:px-12 sm:py-14"
        style={{ backgroundColor: meta.tint }}
        aria-labelledby="style-title"
      >
        <div className="relative z-10 grid items-center gap-10 md:grid-cols-[1.3fr_1fr]">
          <div className="flex flex-col items-start gap-5">
            <p className="text-sm font-semibold text-ink-soft">Your attachment style</p>
            <motion.h1
              id="style-title"
              className="font-display text-6xl font-medium leading-[0.95] tracking-tight sm:text-8xl"
              initial={reduceMotion ? false : { opacity: 0, y: 24, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
            >
              {content.title}
            </motion.h1>
            <p className="max-w-lg text-xl leading-snug text-ink sm:text-2xl">{content.tagline}</p>
            {content.confidence_note && (
              <p className="max-w-lg text-sm leading-relaxed text-ink-soft">{content.confidence_note}</p>
            )}
            <div className="mt-2 flex flex-wrap gap-3">
              <Button
                size="lg"
                onClick={() => shareRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' })}
              >
                <Share2 /> Share my result
              </Button>
              <Button asChild size="lg" variant="secondary">
                <Link to="/app/talk">
                  <RefreshCw /> Talk again
                </Link>
              </Button>
            </div>
          </div>
          <motion.div
            className="justify-self-center"
            initial={reduceMotion ? false : { scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 90, damping: 14, delay: 0.15 }}
          >
            <StyleOrb style={profile.attachment_style} size={140} className="sm:hidden" />
            <StyleOrb style={profile.attachment_style} size={220} className="hidden sm:block" />
          </motion.div>
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.15fr]">
        <Card className="flex flex-col gap-5">
          <CardTitle className="font-display text-2xl font-medium">Where you sit</CardTitle>
          <BondMap
            dot={{
              avoidance: profile.avoidance_score,
              anxiety: profile.anxiety_score,
              style: profile.attachment_style,
              label: 'You',
            }}
            active={profile.attachment_style}
          />
          <CardText>{content.summary}</CardText>
          {content.secondary_note && <CardText>{content.secondary_note}</CardText>}
        </Card>

        <Card className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <CardTitle className="font-display text-2xl font-medium">Why you got this result</CardTitle>
            <CardText>These are the answers that shaped your profile most.</CardText>
          </div>
          <ol className="flex flex-col gap-5">
            {content.reasons.map((reason) => (
              <li key={reason.question_number} className="flex flex-col gap-3">
                <p className="font-bold tracking-tight">{reason.title}</p>
                <blockquote
                  className="relative w-fit max-w-full rounded-3xl rounded-tl-md px-5 py-3 text-[15px] text-ink"
                  style={{ backgroundColor: STYLES[reason.style].tint }}
                >
                  “{reason.quote || reason.answer}”
                </blockquote>
                <p className="text-[15px] leading-relaxed text-ink-soft">{reason.meaning}</p>
              </li>
            ))}
          </ol>
        </Card>
      </div>

      <section className="grid gap-6 lg:grid-cols-[1fr_1.15fr]" aria-labelledby="connect-title">
        <div className="flex flex-col gap-3 lg:pt-6">
          <h2 id="connect-title" className="font-display text-4xl font-medium tracking-tight">
            How you connect
          </h2>
          <p className="max-w-md text-[15px] leading-relaxed text-ink-soft">
            A short portrait of how you tend to show up with the people in your life. These are
            tendencies, not a fixed label, and they can shift with time and practice.
          </p>
          {content.relationship_note && (
            <p className="max-w-md rounded-3xl bg-surface-sunken px-5 py-4 text-[15px] leading-relaxed">
              {content.relationship_note}
            </p>
          )}
        </div>
        <ul className="flex flex-col gap-3">
          {content.traits.map((trait, index) => (
            <Trait key={trait.name} trait={trait} color={meta.color} index={index} />
          ))}
        </ul>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <Card className="flex flex-col gap-4">
          <CardTitle>What you bring</CardTitle>
          <ul className="flex flex-col gap-3">
            {content.strengths.map((item) => (
              <li key={item} className="flex gap-3 text-[15px] leading-relaxed">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-secure" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </Card>
        <Card className="flex flex-col gap-4">
          <CardTitle>Where you can grow</CardTitle>
          <ul className="flex flex-col gap-3">
            {content.growth_edges.map((item) => (
              <li key={item} className="flex gap-3 text-[15px] leading-relaxed">
                <span className="mt-2 size-2 shrink-0 rounded-full bg-accent" aria-hidden />
                {item}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card variant="glow" className="flex flex-col gap-4 sm:flex-row sm:items-center sm:gap-8">
        <span className="grid size-16 shrink-0 place-items-center rounded-3xl bg-white/15 [&_svg]:size-7" aria-hidden>
          <Sprout />
        </span>
        <div className="flex flex-col gap-2">
          <p className="text-sm font-semibold text-white/75">Try this week</p>
          <h3 className="font-display text-2xl font-medium">{content.practice.title}</h3>
          <p className="max-w-2xl text-[15px] leading-relaxed text-white/85">{content.practice.body}</p>
        </div>
      </Card>

      <div ref={shareRef} className="scroll-mt-6">
        <Card className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <CardTitle className="font-display text-2xl font-medium">Share your result</CardTitle>
            <CardText>Post it to your story, send it to a friend, and ask them to find theirs.</CardText>
          </div>
          <ShareSheet profile={profile} />
        </Card>
      </div>

      <p className="text-center text-xs text-ink-soft">
        Profile {profile.version} from{' '}
        {new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}.
        Attachment styles are tendencies, not diagnoses.{' '}
        <Link to="/" className="font-semibold text-ink underline-offset-4 hover:underline">
          Learn about the four styles <ArrowRight className="inline size-3.5" />
        </Link>
      </p>
    </div>
  )
}

export function Profile() {
  const profile = useQuery({
    queryKey: ['profile'],
    queryFn: api.latestProfile,
    retry: (count, error) => !(error instanceof ApiError && error.status === 404) && count < 2,
  })

  return (
    <Page className="pt-4 sm:pt-8">
      {profile.isPending ? (
        <ProfileSkeleton />
      ) : profile.isError ? (
        profile.error instanceof ApiError && profile.error.status === 404 ? (
          <NoProfile />
        ) : (
          <Card className="mx-auto flex max-w-lg flex-col items-center gap-4 text-center">
            <CardTitle>Your profile did not load</CardTitle>
            <CardText>{profile.error.message}</CardText>
            <Button variant="secondary" onClick={() => profile.refetch()} loading={profile.isRefetching}>
              <RefreshCw /> Try again
            </Button>
          </Card>
        )
      ) : (
        <ProfileView profile={profile.data} />
      )}
    </Page>
  )
}
