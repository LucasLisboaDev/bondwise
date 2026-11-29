import type { ReactNode } from 'react'
import { motion } from 'framer-motion'

import { cn } from '@/lib/utils'

export function Page({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <motion.main
      id="main"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
      className={cn('mx-auto w-full max-w-6xl px-5 pb-16 sm:px-8', className)}
    >
      {children}
    </motion.main>
  )
}
