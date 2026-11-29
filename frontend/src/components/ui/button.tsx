import { forwardRef } from 'react'
import type { ButtonHTMLAttributes } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  [
    'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold',
    'transition-[background-color,color,box-shadow,transform] duration-300 ease-soft',
    'active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45',
    '[&_svg]:size-[1.15em] [&_svg]:shrink-0',
  ],
  {
    variants: {
      variant: {
        primary:
          'bg-accent text-accent-foreground shadow-[0_10px_24px_-10px_var(--accent)] hover:bg-accent-strong hover:shadow-[0_14px_30px_-12px_var(--accent)]',
        secondary: 'bg-surface text-ink shadow-soft ring-1 ring-line hover:ring-ink-soft/40',
        soft: 'bg-accent-tint text-ink hover:bg-surface-soft',
        warm: 'bg-accent-warm text-[#1b1a23] shadow-[0_10px_24px_-12px_var(--accent-warm)] hover:brightness-105',
        ghost: 'text-ink hover:bg-surface-sunken',
      },
      size: {
        sm: 'h-10 px-4 text-sm',
        md: 'h-12 px-6 text-[15px]',
        lg: 'h-14 px-8 text-base',
        icon: 'size-11',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
    loading?: boolean
  }

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, loading = false, children, disabled, ...props }, ref) => {
    if (asChild) {
      return (
        <Slot ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props}>
          {children}
        </Slot>
      )
    }

    return (
      <button
        ref={ref}
        className={cn(buttonVariants({ variant, size }), className)}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        {...props}
      >
        <span className={cn('inline-flex items-center gap-2', loading && 'invisible')}>{children}</span>
        {loading && (
          <span className="absolute inset-0 flex items-center justify-center gap-1.5" aria-hidden>
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="size-1.5 animate-pulse rounded-full bg-current"
                style={{ animationDelay: `${dot * 160}ms` }}
              />
            ))}
          </span>
        )}
      </button>
    )
  },
)
Button.displayName = 'Button'

export { buttonVariants }
