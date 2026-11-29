import { forwardRef, useId } from 'react'
import type { InputHTMLAttributes, ReactNode } from 'react'

import { cn } from '@/lib/utils'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className, ...props }, ref) => (
    <input
      ref={ref}
      className={cn(
        'h-14 w-full rounded-input bg-surface px-5 text-base text-ink ring-1 ring-line',
        'placeholder:text-ink-soft/70 transition-[box-shadow] duration-300 ease-soft',
        'hover:ring-ink-soft/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
        'aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-danger-ink/60',
        'disabled:cursor-not-allowed disabled:opacity-50',
        className,
      )}
      {...props}
    />
  ),
)
Input.displayName = 'Input'

type FieldProps = {
  label: string
  hint?: string
  error?: string
  children: (props: { id: string; 'aria-describedby'?: string; 'aria-invalid'?: boolean }) => ReactNode
}

export function Field({ label, hint, error, children }: FieldProps) {
  const id = useId()
  const messageId = `${id}-message`
  const message = error ?? hint

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="pl-1 text-sm font-semibold text-ink">
        {label}
      </label>
      {children({
        id,
        'aria-describedby': message ? messageId : undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {message && (
        <p
          id={messageId}
          className={cn('pl-1 text-sm', error ? 'text-danger-ink' : 'text-ink-soft')}
          role={error ? 'alert' : undefined}
        >
          {message}
        </p>
      )}
    </div>
  )
}
