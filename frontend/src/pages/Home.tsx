import { useQuery } from '@tanstack/react-query'
import { ArrowRight, RefreshCw } from 'lucide-react'
import { Link } from 'react-router-dom'

import { Orb } from '@/components/Orb'
import { Page } from '@/components/Page'
import { Button } from '@/components/ui/button'
import { Card, CardEyebrow, CardText, CardTitle } from '@/components/ui/card'
import { Chip } from '@/components/ui/chip'
import { Skeleton } from '@/components/ui/skeleton'
import { api } from '@/lib/api'

function greeting(date = new Date()): string {
  const hour = date.getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function HomeSkeleton() {
  return (
    <div className="flex flex-col gap-8" role="status" aria-label="Loading your home">
      <Skeleton className="h-14 w-72 max-w-full" />
      <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
        <Skeleton className="h-64 rounded-card" />
        <Skeleton className="h-64 rounded-card" />
      </div>
    </div>
  )
}

export function Home() {
  const me = useQuery({ queryKey: ['me'], queryFn: api.me })

  return (
    <Page className="pt-6 sm:pt-10">
      {me.isPending ? (
        <HomeSkeleton />
      ) : me.isError ? (
        <Card className="mx-auto flex max-w-lg flex-col items-center gap-4 text-center">
          <CardTitle>We could not load your space</CardTitle>
          <CardText>{me.error.message}</CardText>
          <Button variant="secondary" onClick={() => me.refetch()} loading={me.isRefetching}>
            <RefreshCw /> Try again
          </Button>
        </Card>
      ) : (
        <div className="flex flex-col gap-8">
          <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
            {greeting()}
            {me.data.display_name ? `, ${me.data.display_name.split(' ')[0]}` : ''}.
          </h1>

          <div className="grid gap-4 md:grid-cols-[1.4fr_1fr]">
            <Card variant="soft" className="flex flex-col justify-between gap-8 sm:flex-row sm:items-center">
              <div className="flex max-w-sm flex-col gap-4">
                <CardEyebrow>A ten minute talk</CardEyebrow>
                <CardTitle className="text-2xl">Tell your guide how you connect</CardTitle>
                <CardText>
                  A calm conversation about the people in your life. Your profile comes from what
                  you say here.
                </CardText>
                <Button asChild className="mt-2 w-fit">
                  <Link to="/app/talk">
                    Start talking <ArrowRight />
                  </Link>
                </Button>
              </div>
              <Orb size={128} className="self-center" />
            </Card>

            <Card className="flex flex-col gap-4">
              <div className="flex items-center justify-between gap-3">
                <CardEyebrow>Your account</CardEyebrow>
                <Chip tone="secure" size="sm" dot>
                  Connected
                </Chip>
              </div>
              <dl className="flex flex-col gap-3 text-sm">
                <div>
                  <dt className="text-ink-soft">Member since</dt>
                  <dd className="text-lg font-semibold">
                    {new Date(me.data.created_at).toLocaleDateString(undefined, {
                      month: 'long',
                      day: 'numeric',
                      year: 'numeric',
                    })}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-soft">Account id</dt>
                  <dd className="truncate font-mono text-xs text-ink-soft">{me.data.id}</dd>
                </div>
              </dl>
            </Card>
          </div>
        </div>
      )}
    </Page>
  )
}
