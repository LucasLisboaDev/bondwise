import { useMutation } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Check, Copy, Mail, Send } from 'lucide-react'
import { useState } from 'react'
import type { FormEvent } from 'react'

import { Page } from '@/components/Page'
import { PageIntro } from '@/components/marketing'
import { Button } from '@/components/ui/button'
import { Field, Input } from '@/components/ui/input'
import { ApiError, api, type ContactTopic } from '@/lib/api'
import { FOUNDER } from '@/lib/site'
import { cn } from '@/lib/utils'

const TOPICS: { value: ContactTopic; label: string }[] = [
  { value: 'feedback', label: 'Feedback' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'hiring', label: 'Work with Lucas' },
  { value: 'press', label: 'Press' },
  { value: 'other', label: 'Something else' },
]

type Errors = Partial<Record<'name' | 'email' | 'message', string>>

function validate(name: string, email: string, message: string): Errors {
  const errors: Errors = {}
  if (!name.trim()) errors.name = 'Enter your name.'
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(email.trim())) errors.email = 'Enter a valid email address.'
  if (message.trim().length < 10) errors.message = 'Write at least a short sentence, 10 characters or more.'
  return errors
}

export function Contact() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [topic, setTopic] = useState<ContactTopic>('feedback')
  const [message, setMessage] = useState('')
  const [website, setWebsite] = useState('')
  const [errors, setErrors] = useState<Errors>({})
  const [copied, setCopied] = useState(false)

  const send = useMutation({ mutationFn: api.sendContact })

  function submit(event: FormEvent) {
    event.preventDefault()
    const found = validate(name, email, message)
    setErrors(found)
    if (Object.keys(found).length) return
    send.mutate({ name, email, topic, message, website })
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(FOUNDER.email)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard blocked; the address is visible on the page anyway.
    }
  }

  const sendError =
    send.error instanceof ApiError ? send.error.message : send.error ? 'Your message did not send. Try again.' : null

  return (
    <Page>
      <PageIntro
        title="Say hello"
        lead="Feedback on Bondwise, an idea for a partnership, or a role you think Lucas would be great for. Every message is read by a real person."
      />

      <section className="mt-14 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="rounded-[36px] bg-surface p-7 shadow-soft sm:p-10">
          <AnimatePresence mode="wait">
            {send.isSuccess ? (
              <motion.div
                key="sent"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex flex-col items-start gap-4 py-6"
                role="status"
              >
                <span className="grid size-14 place-items-center rounded-2xl bg-secure-tint text-secure [&_svg]:size-7">
                  <Check />
                </span>
                <h2 className="font-display text-4xl font-medium tracking-tight">Message sent</h2>
                <p className="max-w-md text-[15px] leading-relaxed text-ink-soft">
                  Thanks, {name.trim().split(' ')[0]}. Lucas will reply to {email.trim()} soon.
                </p>
                <Button
                  variant="secondary"
                  onClick={() => {
                    send.reset()
                    setMessage('')
                  }}
                >
                  Send another message
                </Button>
              </motion.div>
            ) : (
              <motion.form key="form" onSubmit={submit} noValidate className="flex flex-col gap-5">
                <div className="grid gap-5 sm:grid-cols-2">
                  <Field label="Your name" error={errors.name}>
                    {(props) => (
                      <Input
                        {...props}
                        autoComplete="name"
                        value={name}
                        onChange={(event) => {
                          setName(event.target.value)
                          setErrors((current) => ({ ...current, name: undefined }))
                        }}
                      />
                    )}
                  </Field>
                  <Field label="Email" error={errors.email}>
                    {(props) => (
                      <Input
                        {...props}
                        type="email"
                        autoComplete="email"
                        value={email}
                        onChange={(event) => {
                          setEmail(event.target.value)
                          setErrors((current) => ({ ...current, email: undefined }))
                        }}
                      />
                    )}
                  </Field>
                </div>

                <fieldset className="flex flex-col gap-2">
                  <legend className="mb-2 pl-1 text-sm font-semibold">What is it about?</legend>
                  <div className="flex flex-wrap gap-2">
                    {TOPICS.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        aria-pressed={topic === item.value}
                        onClick={() => setTopic(item.value)}
                        className={cn(
                          'h-10 rounded-full px-4 text-sm font-semibold transition-colors duration-300',
                          topic === item.value ? 'bg-ink text-bg' : 'bg-surface-sunken text-ink hover:bg-accent-tint',
                        )}
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                </fieldset>

                <Field label="Message" error={errors.message}>
                  {(props) => (
                    <textarea
                      {...props}
                      rows={6}
                      value={message}
                      maxLength={4000}
                      onChange={(event) => {
                        setMessage(event.target.value)
                        setErrors((current) => ({ ...current, message: undefined }))
                      }}
                      className={cn(
                        'w-full resize-y rounded-input bg-surface px-5 py-4 text-base text-ink ring-1 ring-line',
                        'transition-[box-shadow] duration-300 ease-soft hover:ring-ink-soft/40',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent',
                        'aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-danger-ink/60',
                      )}
                    />
                  )}
                </Field>

                {/* Honeypot for spam bots. Hidden from people and screen readers. */}
                <div className="absolute -left-[9999px] h-0 w-0 overflow-hidden" aria-hidden>
                  <label>
                    Website
                    <input tabIndex={-1} autoComplete="off" value={website} onChange={(event) => setWebsite(event.target.value)} />
                  </label>
                </div>

                {sendError && (
                  <p role="alert" className="rounded-2xl bg-danger-tint px-4 py-3 text-sm text-danger-ink">
                    {sendError}
                  </p>
                )}

                <Button type="submit" size="lg" className="w-fit" loading={send.isPending}>
                  <Send /> Send message
                </Button>
              </motion.form>
            )}
          </AnimatePresence>
        </div>

        <aside className="flex flex-col gap-4">
          <div className="flex flex-col gap-4 rounded-[36px] bg-ink p-7 text-bg sm:p-8">
            <span className="grid size-12 place-items-center rounded-2xl bg-bg/10 [&_svg]:size-6">
              <Mail />
            </span>
            <p className="text-lg font-bold">Prefer email?</p>
            <p className="break-all font-display text-2xl">{FOUNDER.email}</p>
            <div className="flex flex-wrap gap-2">
              <Button asChild variant="warm" size="sm">
                <a href={`mailto:${FOUNDER.email}?subject=${encodeURIComponent('Hello from Bondwise')}`}>Write an email</a>
              </Button>
              <Button variant="ghost" size="sm" className="text-bg hover:bg-bg/10" onClick={() => void copyEmail()}>
                {copied ? <Check /> : <Copy />} {copied ? 'Copied' : 'Copy address'}
              </Button>
            </div>
          </div>
          <div className="flex flex-col gap-2 rounded-[36px] bg-surface-soft p-7 sm:p-8">
            <p className="mb-1 font-bold">Find Lucas online</p>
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
                className="flex items-center justify-between rounded-2xl bg-surface px-4 py-3 font-semibold shadow-soft"
              >
                {link.label}
                <ArrowUpRight className="size-4 text-ink-soft" aria-hidden />
              </a>
            ))}
          </div>
        </aside>
      </section>
    </Page>
  )
}
