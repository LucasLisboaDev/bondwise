import { motion, useReducedMotion } from 'framer-motion'

import { STYLES, STYLE_ORDER, type AttachmentStyle } from '@/lib/attachment'
import { cn } from '@/lib/utils'

export type MapDot = {
  avoidance: number
  anxiety: number
  label?: string
  style: AttachmentStyle
}

type BondMapProps = {
  dot?: MapDot | null
  active?: AttachmentStyle | null
  onPick?: (style: AttachmentStyle) => void
  className?: string
  compact?: boolean
}

// Quadrant positions on a map where avoidance runs left to right and anxiety bottom to top.
const QUADRANT: Record<AttachmentStyle, string> = {
  anxious: 'col-start-1 row-start-1',
  disorganized: 'col-start-2 row-start-1',
  secure: 'col-start-1 row-start-2',
  avoidant: 'col-start-2 row-start-2',
}

const LABEL_ALIGN: Record<AttachmentStyle, string> = {
  anxious: 'items-start justify-start text-left',
  disorganized: 'items-end justify-start text-right',
  secure: 'items-start justify-end text-left',
  avoidant: 'items-end justify-end text-right',
}

function clamp(value: number): number {
  return Math.min(10, Math.max(0, value))
}

/**
 * The Bond Map: attachment anxiety on the vertical axis, avoidance on the horizontal one.
 * Each quarter is one style. Used on the landing page, the profile and the shared page.
 */
export function BondMap({ dot, active, onPick, className, compact = false }: BondMapProps) {
  const reduceMotion = useReducedMotion()
  const interactive = Boolean(onPick)
  const left = dot ? 6 + (clamp(dot.avoidance) / 10) * 88 : 50
  const top = dot ? 6 + (1 - clamp(dot.anxiety) / 10) * 88 : 50

  return (
    <div className={cn('relative w-full', className)}>
      <div
        className="relative grid aspect-square w-full grid-cols-2 grid-rows-2 gap-1.5 rounded-[36px] bg-surface p-1.5 shadow-soft"
        role={interactive ? 'radiogroup' : 'img'}
        aria-label={
          interactive
            ? 'Attachment styles map. Pick a style to explore it.'
            : `Attachment map${dot ? `, showing ${STYLES[dot.style].label}` : ''}`
        }
      >
        {STYLE_ORDER.map((style) => {
          const meta = STYLES[style]
          const isActive = active === style
          const dimmed = Boolean(active) && !isActive
          const content = (
            <span
              className={cn(
                'flex h-full w-full flex-col gap-1',
                compact ? 'p-3' : 'p-4 sm:p-5',
                LABEL_ALIGN[style],
              )}
            >
              <span
                className={cn(
                  'font-display font-medium tracking-tight text-ink',
                  compact ? 'text-base' : 'text-lg sm:text-xl',
                )}
              >
                {meta.label}
              </span>
            </span>
          )
          const shared = cn(
            QUADRANT[style],
            'relative overflow-hidden transition-[opacity,transform,background-color] duration-500 ease-soft',
            style === 'anxious' && 'rounded-[14px] rounded-tl-[30px]',
            style === 'disorganized' && 'rounded-[14px] rounded-tr-[30px]',
            style === 'secure' && 'rounded-[14px] rounded-bl-[30px]',
            style === 'avoidant' && 'rounded-[14px] rounded-br-[30px]',
            dimmed ? 'opacity-60' : 'opacity-100',
          )
          // With nothing picked, every corner shows its own colour. Once one is picked, it stands out.
          const background = { backgroundColor: active && !isActive ? 'var(--surface-sunken)' : meta.tint }

          return interactive ? (
            <button
              key={style}
              type="button"
              role="radio"
              aria-checked={isActive}
              onClick={() => onPick?.(style)}
              className={cn(shared, 'cursor-pointer hover:opacity-100')}
              style={background}
            >
              {content}
            </button>
          ) : (
            <div key={style} className={shared} style={background}>
              {content}
            </div>
          )
        })}

        <span className="pointer-events-none absolute inset-x-6 bottom-1/2 h-px translate-y-1/2 bg-line" aria-hidden />
        <span className="pointer-events-none absolute inset-y-6 left-1/2 w-px -translate-x-1/2 bg-line" aria-hidden />

        {dot && (
          <motion.div
            className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-1/2"
            initial={false}
            animate={{ left: `${left}%`, top: `${top}%` }}
            transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 18 }}
            aria-hidden
          >
            <span
              className="absolute left-1/2 top-1/2 size-16 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-md"
              style={{ backgroundColor: STYLES[dot.style].color }}
            />
            <span
              className="relative block size-7 rounded-full ring-4 ring-surface"
              style={{
                background: `radial-gradient(circle at 35% 30%, #fff 0%, ${STYLES[dot.style].color} 55%)`,
                boxShadow: `0 10px 24px -8px ${STYLES[dot.style].color}`,
              }}
            />
            {dot.label && (
              <span className="absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink px-3 py-1 text-xs font-semibold text-bg">
                {dot.label}
              </span>
            )}
          </motion.div>
        )}
      </div>

      {!compact && (
        <div className="mt-3 flex justify-between px-2 text-xs font-medium text-ink-soft" aria-hidden>
          <span>Comfortable with closeness</span>
          <span>Needs more space</span>
        </div>
      )}
    </div>
  )
}
