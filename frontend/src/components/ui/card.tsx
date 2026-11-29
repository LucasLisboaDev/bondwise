import { forwardRef } from 'react'
import type { HTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const cardVariants = cva('relative overflow-hidden rounded-card', {
  variants: {
    variant: {
      surface: 'bg-surface shadow-soft',
      soft: 'bg-surface-soft',
      sunken: 'bg-surface-sunken',
      glow: [
        'text-white shadow-soft',
        'bg-[radial-gradient(120%_90%_at_15%_10%,#a99cff_0%,#7b6bf0_38%,#5a49d6_75%,#4a3bc4_100%)]',
      ],
    },
    padding: {
      none: '',
      md: 'p-6',
      lg: 'p-7 sm:p-8',
    },
  },
  defaultVariants: { variant: 'surface', padding: 'lg' },
})

type CardProps = HTMLAttributes<HTMLDivElement> & VariantProps<typeof cardVariants>

export const Card = forwardRef<HTMLDivElement, CardProps>(
  ({ className, variant, padding, ...props }, ref) => (
    <div ref={ref} className={cn(cardVariants({ variant, padding }), className)} {...props} />
  ),
)
Card.displayName = 'Card'

export function CardEyebrow({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return (
    <p
      className={cn('text-xs font-semibold uppercase tracking-[0.14em] text-ink-soft', className)}
      {...props}
    />
  )
}

export function CardTitle({ className, ...props }: HTMLAttributes<HTMLHeadingElement>) {
  return <h3 className={cn('text-xl font-bold tracking-tight', className)} {...props} />
}

export function CardText({ className, ...props }: HTMLAttributes<HTMLParagraphElement>) {
  return <p className={cn('text-[15px] leading-relaxed text-ink-soft', className)} {...props} />
}
