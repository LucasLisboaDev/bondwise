import { useAuth } from '@/auth/AuthProvider'

/** Where "Talk to Bond" buttons go: the call if signed in, otherwise sign in first. */
export function useStartHref(): string {
  const { status } = useAuth()
  return status === 'signed-in' ? '/app/talk' : '/login'
}
