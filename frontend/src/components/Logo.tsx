import { Link } from 'react-router-dom'

import { cn } from '@/lib/utils'

export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link
      to="/"
      className={cn('inline-flex items-center gap-2.5 rounded-full pr-2 text-ink', className)}
      aria-label="Bondwise home"
    >
      <span
        className="size-7 rounded-full shadow-[0_6px_16px_-6px_var(--accent)]"
        style={{
          background:
            'radial-gradient(circle at 34% 28%, #ffffff 0%, #c9bfff 20%, #8b7cf7 50%, #5a49d6 100%)',
        }}
        aria-hidden
      />
      <span className={cn('font-display text-[22px] font-semibold tracking-tight', compact && 'hidden sm:inline')}>
        bondwise
      </span>
    </Link>
  )
}
