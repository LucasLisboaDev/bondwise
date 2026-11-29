import { LogOut, Monitor, Moon, Sun } from 'lucide-react'
import type { ReactNode } from 'react'

import { useAuth } from '@/auth/AuthProvider'
import { Page } from '@/components/Page'
import { Button } from '@/components/ui/button'
import { Card, CardEyebrow, CardText, CardTitle } from '@/components/ui/card'
import { ToggleChip } from '@/components/ui/chip'
import { useTheme, type ThemePreference } from '@/lib/theme'

const themeOptions: { value: ThemePreference; label: string; icon: ReactNode }[] = [
  { value: 'light', label: 'Light', icon: <Sun /> },
  { value: 'dark', label: 'Dark', icon: <Moon /> },
  { value: 'system', label: 'Match my device', icon: <Monitor /> },
]

export function Settings() {
  const { session, signOut } = useAuth()
  const { preference, setPreference } = useTheme()

  return (
    <Page className="pt-6 sm:pt-10">
      <h1 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">Settings</h1>

      <div className="mt-8 grid max-w-2xl gap-4">
        <Card className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <CardEyebrow>Appearance</CardEyebrow>
            <CardTitle>Choose how Bondwise looks</CardTitle>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Theme">
            {themeOptions.map((option) => (
              <ToggleChip
                key={option.value}
                selected={preference === option.value}
                onSelectedChange={() => setPreference(option.value)}
              >
                {option.icon}
                {option.label}
              </ToggleChip>
            ))}
          </div>
        </Card>

        <Card className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 flex-col gap-1">
            <CardEyebrow>Account</CardEyebrow>
            <CardTitle className="truncate">{session?.user.email ?? 'Signed in'}</CardTitle>
          </div>
          <Button variant="secondary" onClick={() => signOut()}>
            <LogOut /> Sign out
          </Button>
        </Card>

        <Card variant="sunken" className="flex flex-col gap-2">
          <CardEyebrow>About Bondwise</CardEyebrow>
          <CardText>
            Bondwise is a tool for self reflection and coaching. It is not therapy and it does not
            replace a professional. If you are in danger, please contact your local emergency
            services.
          </CardText>
        </Card>
      </div>
    </Page>
  )
}
