import { useState } from 'react'
import type { FormEvent } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { MailCheck } from 'lucide-react'
import { Navigate, useLocation } from 'react-router-dom'

import { useAuth } from '@/auth/AuthProvider'
import { Orb } from '@/components/Orb'
import { Page } from '@/components/Page'
import { Button } from '@/components/ui/button'
import { Card, CardText } from '@/components/ui/card'
import { Field, Input } from '@/components/ui/input'
import { env } from '@/lib/env'
import { supabase } from '@/lib/supabase'

type FormState =
  | { step: 'idle' }
  | { step: 'sending' }
  | { step: 'sent'; email: string }
  | { step: 'error'; message: string }

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function friendlyError(message: string): string {
  if (/rate limit|seconds/i.test(message)) {
    return 'We just sent you a link. Please wait a minute before asking for another.'
  }
  return 'We could not send your link right now. Please try again in a moment.'
}

export function Login() {
  const { status } = useAuth()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [fieldError, setFieldError] = useState<string>()
  const [state, setState] = useState<FormState>({ step: 'idle' })

  const from = (location.state as { from?: string } | null)?.from ?? '/app'
  if (status === 'signed-in') return <Navigate to={from} replace />

  async function sendLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const trimmed = email.trim()
    if (!EMAIL_PATTERN.test(trimmed)) {
      setFieldError('Please enter a valid email address.')
      return
    }
    setFieldError(undefined)
    if (!supabase) return

    setState({ step: 'sending' })
    const { error } = await supabase.auth.signInWithOtp({
      email: trimmed,
      options: { emailRedirectTo: `${window.location.origin}${from}` },
    })
    setState(error ? { step: 'error', message: friendlyError(error.message) } : { step: 'sent', email: trimmed })
  }

  async function signInWithGoogle() {
    await supabase?.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: `${window.location.origin}${from}` },
    })
  }

  return (
    <Page className="flex min-h-[70dvh] items-center justify-center pt-6">
      <Card className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 w-fit">
          <Orb size={88} />
        </div>

        <AnimatePresence mode="wait" initial={false}>
          {state.step === 'sent' ? (
            <motion.div
              key="sent"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center gap-4"
            >
              <span className="grid size-12 place-items-center rounded-2xl bg-secure-tint text-ink [&_svg]:size-5">
                <MailCheck />
              </span>
              <h1 className="font-display text-3xl font-medium tracking-tight">Check your inbox</h1>
              <CardText>
                We sent a sign in link to <strong className="text-ink">{state.email}</strong>. It
                works once and expires in an hour.
              </CardText>
              <Button variant="ghost" onClick={() => setState({ step: 'idle' })}>
                Use a different email
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col gap-6"
            >
              <div className="flex flex-col gap-2">
                <h1 className="font-display text-3xl font-medium tracking-tight">Welcome to Bondwise</h1>
                <CardText>Enter your email and we will send you a link. No password needed.</CardText>
              </div>

              {!env.supabaseConfigured ? (
                <p className="rounded-2xl bg-anxious-tint px-5 py-4 text-left text-sm leading-relaxed text-ink">
                  Sign in is not set up on this machine yet. Add your Supabase values to
                  frontend/.env.local and restart the dev server.
                </p>
              ) : (
                <form onSubmit={sendLink} noValidate className="flex flex-col gap-4 text-left">
                  <Field label="Email" error={fieldError}>
                    {(fieldProps) => (
                      <Input
                        {...fieldProps}
                        type="email"
                        inputMode="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                      />
                    )}
                  </Field>
                  {state.step === 'error' && (
                    <p role="alert" className="rounded-2xl bg-danger-tint px-4 py-3 text-sm text-danger-ink">
                      {state.message}
                    </p>
                  )}
                  <Button type="submit" size="lg" loading={state.step === 'sending'}>
                    Send my link
                  </Button>
                  {env.googleLoginEnabled && (
                    <Button type="button" variant="secondary" size="lg" onClick={signInWithGoogle}>
                      Continue with Google
                    </Button>
                  )}
                </form>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </Page>
  )
}
