import { motion, useReducedMotion } from 'framer-motion'

import { cn } from '@/lib/utils'

type OrbProps = {
  size?: number
  className?: string
}

const BREATH_SECONDS = 6

export function Orb({ size = 240, className }: OrbProps) {
  const reduceMotion = useReducedMotion()
  const breathe = reduceMotion
    ? undefined
    : {
        animate: { scale: [1, 1.05, 1] },
        transition: { duration: BREATH_SECONDS, repeat: Infinity, ease: 'easeInOut' as const },
      }

  return (
    <div
      className={cn('relative isolate shrink-0', className)}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <motion.div
        className="absolute -inset-[18%] -z-10 rounded-full opacity-60 blur-2xl dark:opacity-70"
        style={{
          background:
            'radial-gradient(circle at 50% 50%, var(--accent) 0%, rgba(255,138,101,0.35) 45%, transparent 70%)',
        }}
        {...(reduceMotion
          ? {}
          : {
              animate: { scale: [0.94, 1.08, 0.94], opacity: [0.45, 0.7, 0.45] },
              transition: { duration: BREATH_SECONDS, repeat: Infinity, ease: 'easeInOut' },
            })}
      />

      <motion.div className="absolute inset-0 overflow-hidden rounded-full" {...breathe}>
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 34% 28%, #ffffff 0%, #ddd6ff 14%, #a597ff 34%, #6c5ce7 58%, #4b3cc9 82%, #33289a 100%)',
          }}
        />
        <motion.div
          className="absolute -inset-1/4 mix-blend-soft-light"
          style={{
            background:
              'conic-gradient(from 0deg at 60% 40%, rgba(255,138,101,0.9), transparent 28%, rgba(255,255,255,0.75) 50%, transparent 72%, rgba(255,138,101,0.9))',
            filter: `blur(${Math.max(6, size * 0.08)}px)`,
          }}
          {...(reduceMotion
            ? {}
            : {
                animate: { rotate: 360 },
                transition: { duration: 24, repeat: Infinity, ease: 'linear' },
              })}
        />
        <div
          className="absolute rounded-full bg-white/60 blur-md"
          style={{ left: '20%', top: '14%', width: '30%', height: '20%' }}
        />
        <div
          className="absolute inset-0 rounded-full"
          style={{ boxShadow: 'inset 0 -18px 40px rgba(27,18,90,0.35), inset 0 6px 18px rgba(255,255,255,0.35)' }}
        />
      </motion.div>
    </div>
  )
}
