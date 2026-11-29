import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'

import { useAuth } from '@/auth/AuthProvider'
import { Orb } from '@/components/Orb'

export function RequireAuth({ children }: { children: ReactNode }) {
  const { status } = useAuth()
  const location = useLocation()

  if (status === 'loading') {
    return (
      <div className="grid min-h-[60dvh] place-items-center" role="status" aria-label="Loading">
        <Orb size={96} />
      </div>
    )
  }

  if (status !== 'signed-in') {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  return <>{children}</>
}
