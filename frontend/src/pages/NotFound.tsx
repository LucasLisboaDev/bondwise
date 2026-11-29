import { Link } from 'react-router-dom'

import { Page } from '@/components/Page'
import { Button } from '@/components/ui/button'

export function NotFound() {
  return (
    <Page className="flex min-h-[60dvh] flex-col items-center justify-center gap-5 text-center">
      <p className="font-display text-7xl font-medium text-accent">404</p>
      <h1 className="text-2xl font-bold tracking-tight">This page wandered off</h1>
      <p className="max-w-sm text-ink-soft">The link may be old, or the page may have moved.</p>
      <Button asChild variant="secondary">
        <Link to="/">Back home</Link>
      </Button>
    </Page>
  )
}
