import { useQuery } from '@tanstack/react-query'
import { Mic } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'

import { BondMap } from '@/components/BondMap'
import { Page } from '@/components/Page'
import { StyleOrb } from '@/components/StyleOrb'
import { Button } from '@/components/ui/button'
import { Card, CardText, CardTitle } from '@/components/ui/card'
import { Skeleton } from '@/components/ui/skeleton'
import { api } from '@/lib/api'
import { STYLES } from '@/lib/attachment'

export function PublicProfile() {
  const { slug = '' } = useParams()
  const profile = useQuery({
    queryKey: ['public-profile', slug],
    queryFn: () => api.publicProfile(slug),
    retry: false,
  })

  if (profile.isPending) {
    return (
      <Page className="pt-6">
        <Skeleton className="h-96 rounded-[36px]" />
      </Page>
    )
  }

  if (profile.isError) {
    return (
      <Page className="pt-10">
        <Card variant="soft" className="mx-auto flex max-w-lg flex-col items-center gap-4 text-center">
          <CardTitle className="font-display text-3xl font-medium">This link is no longer shared</CardTitle>
          <CardText>The owner turned sharing off, or the link is wrong. You can still find your own style.</CardText>
          <Button asChild size="lg">
            <Link to="/login">
              <Mic /> Find my style
            </Link>
          </Button>
        </Card>
      </Page>
    )
  }

  const data = profile.data
  const meta = STYLES[data.attachment_style]

  return (
    <Page className="pt-4 sm:pt-8">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <section className="flex flex-col gap-6 rounded-[36px] px-6 py-10 sm:px-10" style={{ backgroundColor: meta.tint }}>
          <StyleOrb style={data.attachment_style} size={120} />
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold text-ink-soft">
              {data.first_name ? `${data.first_name}'s attachment style` : 'Attachment style'}
            </p>
            <h1 className="font-display text-6xl font-medium leading-none tracking-tight sm:text-7xl">{data.title}</h1>
            <p className="max-w-md text-xl leading-snug">{data.tagline}</p>
          </div>
          <p className="max-w-lg text-[15px] leading-relaxed text-ink-soft">{data.summary}</p>
          <ul className="flex flex-wrap gap-2">
            {data.traits.map((trait) => (
              <li key={trait.name} className="flex items-center gap-2 rounded-full bg-surface px-4 py-2 text-sm font-semibold shadow-soft">
                <span className="size-2 rounded-full" style={{ backgroundColor: meta.color }} aria-hidden />
                {trait.name}
              </li>
            ))}
          </ul>
        </section>

        <div className="flex flex-col gap-6">
          <Card className="flex flex-col gap-4">
            <BondMap
              dot={{ avoidance: data.avoidance_score, anxiety: data.anxiety_score, style: data.attachment_style }}
              active={data.attachment_style}
            />
          </Card>
          <Card variant="glow" className="flex flex-col items-start gap-4">
            <h2 className="font-display text-3xl font-medium">What’s your style?</h2>
            <p className="text-[15px] leading-relaxed text-white/85">
              Five quick questions with Bond, our voice guide. About three minutes, and your profile
              is ready right after.
            </p>
            <Button asChild variant="secondary" size="lg">
              <Link to="/login">
                <Mic /> Find my style
              </Link>
            </Button>
          </Card>
        </div>
      </div>
    </Page>
  )
}
