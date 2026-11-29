import { useState } from 'react'
import type { ReactNode } from 'react'
import { ArrowRight, Flame, Heart, Mic, Sparkles, Users } from 'lucide-react'

import { Orb } from '@/components/Orb'
import { Page } from '@/components/Page'
import { Button } from '@/components/ui/button'
import { Card, CardEyebrow, CardText, CardTitle } from '@/components/ui/card'
import { Chip, ToggleChip } from '@/components/ui/chip'
import { Field, Input } from '@/components/ui/input'
import { Skeleton } from '@/components/ui/skeleton'

function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  return (
    <section className="flex flex-col gap-6 border-t border-line pt-10">
      <div className="flex max-w-xl flex-col gap-2">
        <h2 className="text-2xl font-bold tracking-tight">{title}</h2>
        <p className="text-ink-soft">{description}</p>
      </div>
      {children}
    </section>
  )
}

const swatches = [
  { name: 'Background', token: '--bg', className: 'bg-bg ring-1 ring-line' },
  { name: 'Surface', token: '--surface', className: 'bg-surface ring-1 ring-line' },
  { name: 'Soft', token: '--surface-soft', className: 'bg-surface-soft' },
  { name: 'Ink', token: '--ink', className: 'bg-ink' },
  { name: 'Accent', token: '--accent', className: 'bg-accent' },
  { name: 'Warm', token: '--accent-warm', className: 'bg-accent-warm' },
  { name: 'Secure', token: '--secure', className: 'bg-secure' },
  { name: 'Anxiety', token: '--anxious', className: 'bg-anxious' },
  { name: 'Avoidance', token: '--avoidant', className: 'bg-avoidant' },
]

const domains = [
  { id: 'partner', label: 'Partner', icon: <Heart /> },
  { id: 'friend', label: 'Close friends', icon: <Users /> },
  { id: 'family', label: 'Family', icon: <Sparkles /> },
  { id: 'work', label: 'Work', icon: <Mic /> },
]

export function Styleguide() {
  const [selected, setSelected] = useState<string[]>(['partner', 'friend'])
  const [name, setName] = useState('')

  const toggle = (id: string, on: boolean) =>
    setSelected((current) => (on ? [...current, id] : current.filter((item) => item !== id)))

  return (
    <Page className="flex flex-col gap-14 pt-6 sm:pt-10">
      <header className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex flex-col items-start gap-5">
          <Chip tone="accent" size="sm" dot>
            Styleguide
          </Chip>
          <h1 className="font-display text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl">
            Calm, warm and a little bit glowing.
          </h1>
          <p className="max-w-lg text-lg leading-relaxed text-ink-soft">
            The building blocks for every Bondwise screen. Soft surfaces, one confident violet, and
            plenty of room to breathe.
          </p>
        </div>
        <Card variant="soft" className="grid place-items-center py-12">
          <Orb size={220} />
          <p className="mt-8 text-sm font-semibold text-ink-soft">The orb breathes every six seconds</p>
        </Card>
      </header>

      <Section title="Color" description="Warm neutrals, a calm violet for action, coral for celebration. No style is ever shown in red.">
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {swatches.map((swatch) => (
            <div key={swatch.token} className="flex flex-col gap-2">
              <div className={`aspect-square rounded-2xl ${swatch.className}`} />
              <div>
                <p className="text-sm font-semibold">{swatch.name}</p>
                <p className="font-mono text-[11px] text-ink-soft">{swatch.token}</p>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Type" description="Fraunces for a few editorial moments. Plus Jakarta Sans for everything else.">
        <Card className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold text-ink-soft">Display, Fraunces 64</p>
            <p className="font-display text-5xl font-medium tracking-tight sm:text-6xl">How you connect</p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold text-ink-soft">Heading 1, Jakarta 36 bold</p>
            <p className="text-4xl font-bold tracking-tight">Your relationship map</p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold text-ink-soft">Heading 2, Jakarta 24 bold</p>
            <p className="text-2xl font-bold tracking-tight">Secure with your closest friend</p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold text-ink-soft">Body, Jakarta 17</p>
            <p className="max-w-xl text-[17px] leading-relaxed">
              When someone you love goes quiet, you tend to reach out quickly. That care is a
              strength. Today, try noticing the urge before you act on it.
            </p>
          </div>
          <div className="flex flex-col gap-1">
            <p className="text-xs font-semibold text-ink-soft">Secondary, Jakarta 15</p>
            <p className="text-[15px] text-ink-soft">Based on your answers and your own words.</p>
          </div>
          <div className="flex items-end gap-8">
            <div>
              <p className="text-xs font-semibold text-ink-soft">Numeral</p>
              <p className="text-7xl font-extrabold tracking-tighter">
                12<span className="ml-1.5 text-3xl font-bold tracking-normal text-ink-soft">min</span>
              </p>
            </div>
          </div>
        </Card>
      </Section>

      <Section title="Buttons" description="Always pill shaped. One primary action per screen.">
        <Card className="flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-3">
            <Button>
              Start talking <ArrowRight />
            </Button>
            <Button variant="secondary">Maybe later</Button>
            <Button variant="soft">Pause</Button>
            <Button variant="warm">
              <Flame /> Keep my streak
            </Button>
            <Button variant="ghost">Skip</Button>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button size="lg">Large</Button>
            <Button size="md">Medium</Button>
            <Button size="sm">Small</Button>
            <Button size="icon" variant="secondary" aria-label="Microphone">
              <Mic />
            </Button>
            <Button loading>Saving</Button>
            <Button disabled>Disabled</Button>
          </div>
        </Card>
      </Section>

      <Section title="Chips and toggles" description="Labels for relationship areas and dimensions, plus pill toggles for choices.">
        <Card className="flex flex-col gap-6">
          <div className="flex flex-wrap gap-2">
            <Chip tone="secure" dot>Secure range</Chip>
            <Chip tone="anxious" dot>Anxiety</Chip>
            <Chip tone="avoidant" dot>Avoidance</Chip>
            <Chip tone="accent">Partner</Chip>
            <Chip tone="warm">
              <Flame /> 5 day streak
            </Chip>
            <Chip size="sm">Experimental</Chip>
          </div>
          <div className="flex flex-col gap-3">
            <p className="text-sm font-semibold">Which relationships matter to you right now?</p>
            <div className="flex flex-wrap gap-2">
              {domains.map((domain) => (
                <ToggleChip
                  key={domain.id}
                  selected={selected.includes(domain.id)}
                  onSelectedChange={(on) => toggle(domain.id, on)}
                >
                  {domain.icon}
                  {domain.label}
                </ToggleChip>
              ))}
            </div>
          </div>
        </Card>
      </Section>

      <Section title="Inputs" description="Large, soft and clearly labeled. Errors are gentle, never red alarms.">
        <Card className="grid gap-6 md:grid-cols-3">
          <Field label="A first name or nickname" hint="Only you will see this.">
            {(props) => (
              <Input {...props} placeholder="Sam" value={name} onChange={(event) => setName(event.target.value)} />
            )}
          </Field>
          <Field label="Email" error="Please enter a valid email address.">
            {(props) => <Input {...props} defaultValue="lucas@" />}
          </Field>
          <Field label="Disabled">
            {(props) => <Input {...props} disabled placeholder="Not available yet" />}
          </Field>
        </Card>
      </Section>

      <Section title="Cards" description="Large radius, one soft shadow, gradients only inside highlight cards.">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card className="flex flex-col gap-3">
            <CardEyebrow>Surface</CardEyebrow>
            <CardTitle>Today's practice</CardTitle>
            <CardText>Wait twenty minutes before sending a follow up text. Notice what the urge feels like.</CardText>
            <Chip tone="neutral" size="sm" className="mt-auto w-fit">
              5 min
            </Chip>
          </Card>

          <Card variant="soft" className="flex flex-col gap-3">
            <CardEyebrow>Soft highlight</CardEyebrow>
            <p className="text-6xl font-extrabold tracking-tighter">
              2.4<span className="ml-1 text-2xl font-bold tracking-normal text-ink-soft">/ 7</span>
            </p>
            <CardText>Anxiety with your closest friend</CardText>
            <Chip tone="secure" size="sm" dot className="mt-auto w-fit">
              Secure range
            </Chip>
          </Card>

          <Card variant="glow" className="flex flex-col gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-white/75">Glow</p>
            <p className="text-xl font-bold tracking-tight">Ready when you are</p>
            <p className="text-[15px] leading-relaxed text-white/80">A ten minute conversation about the people in your life.</p>
            <Button variant="secondary" size="sm" className="mt-auto w-fit">
              <Mic /> Start
            </Button>
          </Card>

          <Card variant="sunken" className="flex flex-col gap-3">
            <CardEyebrow>Sunken</CardEyebrow>
            <CardTitle>A quiet note</CardTitle>
            <CardText>For context that should sit in the background, like the privacy reminder.</CardText>
          </Card>
        </div>
      </Section>

      <Section title="Loading" description="Skeletons that match the shape of what is coming. Never a spinner on its own.">
        <div className="grid gap-4 md:grid-cols-2">
          <Card className="flex flex-col gap-4" role="status" aria-label="Loading example">
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-7 w-3/4" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="mt-2 h-10 w-32 rounded-full" />
          </Card>
          <Card variant="soft" className="flex items-center gap-6">
            <Orb size={96} />
            <div className="flex flex-col gap-1">
              <CardTitle>Putting your story together</CardTitle>
              <CardText>This takes about a minute.</CardText>
            </div>
          </Card>
        </div>
      </Section>
    </Page>
  )
}
