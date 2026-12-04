import { NavLink, Outlet, useLocation } from 'react-router-dom'

import { useAuth } from '@/auth/AuthProvider'
import { Logo } from '@/components/Logo'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

function NavItem({ to, children }: { to: string; children: string }) {
  return (
    <NavLink
      to={to}
      end
      className={({ isActive }) =>
        cn(
          'rounded-full px-3 py-2 text-sm font-semibold transition-colors duration-300 sm:px-4',
          isActive ? 'bg-surface text-ink shadow-soft' : 'text-ink-soft hover:text-ink',
        )
      }
    >
      {children}
    </NavLink>
  )
}

export function AppShell() {
  const { status } = useAuth()
  const { pathname } = useLocation()
  const signedIn = status === 'signed-in'

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <Logo compact={signedIn} />
        <nav className="flex items-center gap-0.5 sm:gap-1" aria-label="Main">
          {signedIn ? (
            <>
              <NavItem to="/app">Home</NavItem>
              <NavItem to="/app/profile">Profile</NavItem>
              <NavItem to="/settings">Settings</NavItem>
            </>
          ) : (
            pathname !== '/login' && (
              <Button asChild variant="secondary" size="sm">
                <NavLink to="/login">Sign in</NavLink>
              </Button>
            )
          )}
          <ThemeToggle />
        </nav>
      </header>

      <div className="flex-1">
        <Outlet />
      </div>

      <footer className="mx-auto w-full max-w-6xl px-5 pb-8 pt-4 sm:px-8">
        <p className="max-w-xl text-xs leading-relaxed text-ink-soft">
          Bondwise is a tool for self reflection and coaching. It is not therapy. If you are in
          danger, please contact your local emergency services.
        </p>
      </footer>
    </div>
  )
}
