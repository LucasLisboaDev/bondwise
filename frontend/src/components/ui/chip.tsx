import { forwardRef } from 'react'
import type { ButtonHTMLAttributes, HTMLAttributes } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const chipVariants = cva(
  'inline-flex items-center gap-2 rounded-full font-semibold whitespace-nowrap [&_svg]:size-4 [&_svg]:shrink-0',
  {
    variants: {
      tone: {
        neutral: 'bg-surface-sunken text-ink',
        accent: 'bg-accent-tint text-ink',
        warm: 'bg-accent-warm-tint text-ink',
        secure: 'bg-secure-tint text-ink',
        anxious: 'bg-anxious-tint text-ink',
        avoidant: 'bg-avoidant-tint text-ink',
      },
      size: {
        sm: 'h-8 px-3 text-xs',
        md: 'h-10 px-4 text-sm',
      },
    },
    defaultVariants: { tone: 'neutral', size: 'md' },
  },
)

const dotColor = {
  neutral: 'bg-ink-soft',
  accent: 'bg-accent',
  warm: 'bg-accent-warm',
  secure: 'bg-secure',
  anxious: 'bg-anxious',
  avoidant: 'bg-avoidant',
} as const

type ChipProps = HTMLAttributes<HTMLSpanElement> &
  VariantProps<typeof chipVariants> & { dot?: boolean }

export function Chip({ className, tone, size, dot = false, children, ...props }: ChipProps) {
  return (
    <span className={cn(chipVariants({ tone, size }), className)} {...props}>
      {dot && <span className={cn('size-2 rounded-full', dotColor[tone ?? 'neutral'])} aria-hidden />}
      {children}
    </span>
  )
}

type ToggleChipProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'onChange'> & {
  selected: boolean
  onSelectedChange: (selected: boolean) => void
}

export const ToggleChip = forwardRef<HTMLButtonElement, ToggleChipProps>(
  ({ className, selected, onSelectedChange, children, ...props }, ref) => (
    <button
      ref={ref}
      type="button"
      aria-pressed={selected}
      onClick={() => onSelectedChange(!selected)}
      className={cn(
        'inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold',
        'transition-[background-color,color,box-shadow] duration-300 ease-soft [&_svg]:size-4',
        selected
          ? 'bg-ink text-bg shadow-soft'
          : 'bg-surface text-ink ring-1 ring-line hover:ring-ink-soft/40',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  ),
)
ToggleChip.displayName = 'ToggleChip'
