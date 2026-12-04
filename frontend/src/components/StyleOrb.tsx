import { motion, useReducedMotion } from 'framer-motion'

import { STYLE_HEX, type AttachmentStyle } from '@/lib/attachment'
import { cn } from '@/lib/utils'

/** The Bond orb, painted in the colour of an attachment style. */
export function StyleOrb({
  style,
  size = 160,
  className,
}: {
  style: AttachmentStyle
  size?: number
  className?: string
}) {
  const reduceMotion = useReducedMotion()
  const hex = STYLE_HEX[style]

  return (
    <div className={cn('relative isolate shrink-0', className)} style={{ width: size, height: size }} aria-hidden>
      <motion.div
        className="absolute -inset-[22%] -z-10 rounded-full blur-2xl"
        style={{ background: `radial-gradient(circle, ${hex.color} 0%, transparent 68%)`, opacity: 0.45 }}
        {...(reduceMotion
          ? {}
          : {
              animate: { scale: [0.95, 1.07, 0.95] },
              transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
            })}
      />
      <motion.div
        className="absolute inset-0 rounded-full"
        style={{
          background: `radial-gradient(circle at 32% 26%, #ffffff 0%, ${hex.tint} 18%, ${hex.color} 55%, ${hex.deep} 100%)`,
          boxShadow: `inset 0 -14px 34px ${hex.deep}55, inset 0 6px 16px rgba(255,255,255,0.4)`,
        }}
        {...(reduceMotion
          ? {}
          : {
              animate: { scale: [1, 1.04, 1] },
              transition: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
            })}
      />
      <div
        className="absolute rounded-full bg-white/55 blur-md"
        style={{ left: '20%', top: '14%', width: '30%', height: '20%' }}
      />
    </div>
  )
}
