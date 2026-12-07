import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'

import { useAuth } from '@/auth/AuthProvider'
import { Logo } from '@/components/Logo'
import { ThemeToggle } from '@/components/ThemeToggle'
import { Button } from '@/components/ui/button'
import { FOUNDER, SITE_NAV } from '@/lib/site'
import { cn } from '@/lib/utils'

const APP_NAV = [
  { to: '/app', label: 'Home' },
  { to: '/app/profile', label: 'Profile' },
  { to: '/settings', label: 'Settings' },
] as const

function NavItem({ to, children, onClick }: { to: string; children: string; onClick?: () => void }) {
  return (
    <NavLink
      to={to}
      end
      onClick={onClick}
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

function isAppPath(pathname: string): boolean {
  return pathname.startsWith('/app') || pathname.startsWith('/settings')
}

function Footer() {
  return (
    <footer className="mx-auto w-full max-w-6xl px-5 pb-10 pt-6 sm:px-8">
      <div className="grid gap-10 rounded-[36px] bg-surface px-6 py-10 shadow-soft sm:px-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="flex flex-col gap-4">
          <Logo />
          <p className="max-w-sm text-[15px] leading-relaxed text-ink-soft">
            A three minute voice conversation that shows how you connect with the people in your life,
            and helps you communicate a little better every day.
          </p>
          <p className="max-w-sm text-xs leading-relaxed text-ink-soft">
            Bondwise is a tool for self reflection and coaching. It is not therapy. If you are in danger,
            please contact your local emergency services.
          </p>
        </div>

        <nav aria-label="Footer" className="flex flex-col gap-3">
          <p className="text-sm font-bold">Explore</p>
          {SITE_NAV.map((item) => (
            <Link key={item.to} to={item.to} className="w-fit text-[15px] text-ink-soft hover:text-ink">
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex flex-col gap-3">
          <p className="text-sm font-bold">Built by {FOUNDER.name}</p>
          {[
            { href: FOUNDER.portfolio, label: 'Portfolio' },
            { href: FOUNDER.linkedin, label: 'LinkedIn' },
            { href: FOUNDER.github, label: 'GitHub' },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              target="_blank"
              rel="noreferrer"
              className="flex w-fit items-center gap-1 text-[15px] text-ink-soft hover:text-ink"
            >
              {link.label}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </a>
          ))}
          <a href={`mailto:${FOUNDER.email}`} className="w-fit text-[15px] text-ink-soft hover:text-ink">
            {FOUNDER.email}
          </a>
        </div>
      </div>
      <p className="mt-6 px-2 text-xs text-ink-soft">© {new Date().getFullYear()} Bondwise. Made in South Florida.</p>
    </footer>
  )
}

export function AppShell() {
  const { status } = useAuth()
  const { pathname } = useLocation()
  const signedIn = status === 'signed-in'
  const inApp = signedIn && isAppPath(pathname)
  const [menuOpen, setMenuOpen] = useState(false)

  const links = inApp ? APP_NAV : SITE_NAV

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-surface focus:px-4 focus:py-2"
      >
        Skip to content
      </a>

      <header className="relative z-30 mx-auto flex w-full max-w-6xl items-center justify-between gap-3 px-5 py-5 sm:px-8">
        <Logo compact={inApp} />

        <nav className="hidden items-center gap-1 rounded-full bg-surface-sunken/70 p-1 lg:flex" aria-label="Main">
          {links.map((item) => (
            <NavItem key={item.to} to={item.to}>
              {item.label}
            </NavItem>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          {inApp ? (
            <nav className="flex items-center gap-0.5 lg:hidden" aria-label="App">
              {APP_NAV.map((item) => (
                <NavItem key={item.to} to={item.to}>
                  {item.label}
                </NavItem>
              ))}
            </nav>
          ) : signedIn ? (
            <Button asChild size="sm">
              <Link to="/app">Open app</Link>
            </Button>
          ) : (
            pathname !== '/login' && (
              <Button asChild variant="secondary" size="sm">
                <Link to="/login">Sign in</Link>
              </Button>
            )
          )}
          <ThemeToggle />
          {!inApp && (
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full text-ink hover:bg-surface lg:hidden"
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
              aria-controls="site-menu"
              onClick={() => setMenuOpen((open) => !open)}
            >
              {menuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          )}
        </div>

        <AnimatePresence>
          {menuOpen && !inApp && (
            <motion.nav
              id="site-menu"
              aria-label="Main"
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-x-5 top-full flex flex-col gap-1 rounded-[28px] bg-surface p-3 shadow-soft lg:hidden"
            >
              {SITE_NAV.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'rounded-2xl px-4 py-3 text-base font-semibold',
                      isActive ? 'bg-accent-tint text-ink' : 'text-ink-soft hover:text-ink',
                    )
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <div className="flex-1">
        <Outlet />
      </div>

      <Footer />
    </div>
  )
}
