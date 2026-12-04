import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { ConversationProvider, useConversation } from '@elevenlabs/react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { Link, useNavigate } from 'react-router-dom'
import { Captions, Mic, MicOff, PhoneOff } from 'lucide-react'

import { useAuth } from '@/auth/AuthProvider'
import { Logo } from '@/components/Logo'
import { Orb } from '@/components/Orb'
import { Button } from '@/components/ui/button'
import { ApiError, api } from '@/lib/api'
import { QUESTIONS, questionFromAgentText } from '@/lib/attachment'
import { cn } from '@/lib/utils'

type Phase = 'ready' | 'connecting' | 'live' | 'analyzing'
type Line = { id: number; role: 'user' | 'agent'; text: string }

const POLL_MS = 2500
const GIVE_UP_MS = 120_000

function statusLabel(mode: 'speaking' | 'listening', paused: boolean): string {
  if (paused) return 'Paused'
  if (mode === 'speaking') return 'Bond is speaking'
  return 'Listening'
}

function OptionCards({
  questionNumber,
  picked,
  onPick,
}: {
  questionNumber: number
  picked: string | undefined
  onPick: (letter: string) => void
}) {
  const reduceMotion = useReducedMotion()
  const question = QUESTIONS.find((item) => item.number === questionNumber)
  if (!question) return null

  return (
    <motion.div
      key={question.number}
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      className="flex w-full flex-col gap-4"
    >
      <div className="flex items-center justify-between gap-4 text-left">
        <p className="text-lg font-bold leading-snug tracking-tight">{question.question}</p>
        <span className="shrink-0 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-ink-soft shadow-soft">
          {question.number} of {QUESTIONS.length}
        </span>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2" role="radiogroup" aria-label={question.question}>
        {question.options.map((option) => {
          const chosen = picked === option.letter
          return (
            <button
              key={option.letter}
              type="button"
              role="radio"
              aria-checked={chosen}
              onClick={() => onPick(option.letter)}
              className={cn(
                'flex items-start gap-3 rounded-3xl px-4 py-3.5 text-left text-[15px] leading-snug',
                'transition-[background-color,box-shadow,transform] duration-300 ease-soft active:scale-[0.99]',
                chosen
                  ? 'bg-accent text-accent-foreground shadow-[0_12px_28px_-12px_var(--accent)]'
                  : 'bg-surface text-ink shadow-soft hover:ring-1 hover:ring-accent/40',
              )}
            >
              <span
                className={cn(
                  'grid size-7 shrink-0 place-items-center rounded-full text-sm font-bold',
                  chosen ? 'bg-white/20' : 'bg-accent-tint text-ink',
                )}
              >
                {option.letter}
              </span>
              {option.text}
            </button>
          )
        })}
      </div>
    </motion.div>
  )
}

function Analyzing({ interviewId }: { interviewId: string }) {
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const [gaveUp, setGaveUp] = useState(false)

  const status = useQuery({
    queryKey: ['interview-status', interviewId],
    queryFn: () => api.interviewStatus(interviewId),
    refetchInterval: (query) => {
      const state = query.state.data?.status
      if (gaveUp || (state && state !== 'in_progress' && state !== 'pending')) return false
      return POLL_MS
    },
  })

  useEffect(() => {
    const timer = setTimeout(() => setGaveUp(true), GIVE_UP_MS)
    return () => clearTimeout(timer)
  }, [])

  const state = status.data?.status
  useEffect(() => {
    if (state !== 'completed') return
    void queryClient.invalidateQueries({ queryKey: ['profile'] })
    const timer = setTimeout(() => navigate('/app/profile'), 1200)
    return () => clearTimeout(timer)
  }, [state, navigate, queryClient])

  let title = 'Putting your profile together'
  let body = 'Bond is looking at your answers. This usually takes less than a minute.'
  let action: ReactNode = null

  if (state === 'completed') {
    title = 'Your profile is ready'
    body = 'Opening it now.'
  } else if (state === 'incomplete') {
    title = 'We need a few more answers'
    body = 'The call ended before enough questions were answered. Talk to Bond again to get your profile.'
    action = (
      <Button onClick={() => window.location.reload()}>
        <Mic /> Talk again
      </Button>
    )
  } else if (state === 'safety') {
    title = 'Thank you for sharing that'
    body =
      'What you mentioned deserves real support from someone you trust or a professional. We did not create a profile from this call.'
    action = (
      <Button asChild variant="secondary">
        <Link to="/app">Back home</Link>
      </Button>
    )
  } else if (gaveUp) {
    title = 'This is taking longer than usual'
    body = 'Your answers are safe. Your profile will appear on your profile page as soon as it is ready.'
    action = (
      <Button asChild>
        <Link to="/app/profile">Go to my profile</Link>
      </Button>
    )
  }

  return (
    <div className="flex max-w-md flex-col items-center gap-4" role="status" aria-live="polite">
      <h1 className="font-display text-4xl font-medium tracking-tight">{title}</h1>
      <p className="text-ink-soft">{body}</p>
      {action}
    </div>
  )
}

function InterviewSession() {
  const { session } = useAuth()
  const [phase, setPhase] = useState<Phase>('ready')
  const [error, setError] = useState<string>()
  const [captionsOn, setCaptionsOn] = useState(false)
  const [lines, setLines] = useState<Line[]>([])
  const [level, setLevel] = useState(0)
  const [questionNumber, setQuestionNumber] = useState<number | null>(null)
  const [picks, setPicks] = useState<Record<number, string>>({})
  const interviewId = useRef<string | null>(null)
  const [activeInterview, setActiveInterview] = useState<string | null>(null)
  const phaseRef = useRef<Phase>('ready')

  useEffect(() => {
    phaseRef.current = phase
  }, [phase])

  const conversation = useConversation({
    clientTools: {
      // Called by the agent right before it reads a question.
      show_options: (parameters: Record<string, unknown>) => {
        const number = Number(parameters.question_number)
        if (QUESTIONS.some((question) => question.number === number)) setQuestionNumber(number)
        return 'shown'
      },
    },
    onMessage: ({ message, role, event_id }) => {
      if (!message.trim()) return
      if (role === 'agent') {
        // Backup for when the show_options tool is not attached to the agent.
        const spoken = questionFromAgentText(message)
        if (spoken) setQuestionNumber(spoken)
      }
      setLines((current) => {
        const without = current.filter((line) => line.id !== event_id)
        return [...without, { id: event_id, role, text: message }].slice(-8)
      })
    },
    onConnect: ({ conversationId }) => {
      setPhase('live')
      if (interviewId.current && conversationId) {
        api.linkConversation(interviewId.current, conversationId).catch(() => undefined)
      }
    },
    onDisconnect: () => {
      if (phaseRef.current === 'live') setPhase(interviewId.current ? 'analyzing' : 'ready')
    },
    onError: (message) => {
      setError(message || 'The conversation stopped. You can try again.')
      setPhase('ready')
    },
  })

  const live = phase === 'live' && conversation.status === 'connected'
  const paused = conversation.isMuted
  const conversationRef = useRef(conversation)

  useEffect(() => {
    conversationRef.current = conversation
  })

  useEffect(() => {
    if (!live) return
    let frame = 0
    const tick = () => {
      const current = conversationRef.current
      const volume = current.isSpeaking ? current.getOutputVolume() : current.getInputVolume()
      setLevel(Number.isFinite(volume) ? volume : 0)
      frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [live])

  async function begin() {
    setError(undefined)
    setLines([])
    setPicks({})
    setQuestionNumber(null)
    setPhase('connecting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach((track) => track.stop())
      const started = await api.startInterview()
      interviewId.current = started.interview_id
      setActiveInterview(started.interview_id)
      conversation.startSession({
        conversationToken: started.conversation_token,
        connectionType: 'webrtc',
        userId: session?.user.id,
        dynamicVariables: started.dynamic_variables,
      })
    } catch (caught) {
      const denied = caught instanceof DOMException && caught.name === 'NotAllowedError'
      setError(
        denied
          ? 'Bondwise needs the microphone for this conversation. Allow it in the browser, then try again.'
          : caught instanceof ApiError
            ? caught.message
            : 'We could not start the conversation. Please try again.',
      )
      setPhase('ready')
    }
  }

  function pick(letter: string) {
    if (questionNumber === null) return
    setPicks((current) => ({ ...current, [questionNumber]: letter }))
    conversation.sendUserMessage(`I choose ${letter}`)
  }

  function finish() {
    conversation.endSession()
    setPhase(interviewId.current ? 'analyzing' : 'ready')
  }

  const orbSize = phase === 'live' ? (questionNumber ? 150 : 240) : 180

  return (
    <div className="flex min-h-dvh flex-col bg-bg text-ink">
      <header className="mx-auto flex w-full max-w-3xl items-center justify-between px-5 py-5">
        <Logo />
        {live && (
          <span className="rounded-full bg-surface px-4 py-2 text-sm font-semibold shadow-soft">
            {statusLabel(conversation.mode, paused)}
          </span>
        )}
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col items-center justify-center gap-8 px-5 pb-10 text-center">
        <motion.div
          animate={{ width: orbSize, height: orbSize }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          style={{ transform: `scale(${1 + Math.min(level, 1) * 0.08})` }}
          className="grid place-items-center"
        >
          <Orb size={orbSize} />
        </motion.div>

        {phase === 'ready' && (
          <div className="flex max-w-md flex-col items-center gap-4">
            <h1 className="font-display text-4xl font-medium tracking-tight">Three minutes with Bond</h1>
            <p className="text-ink-soft">
              Five quick questions about how you connect with the people close to you. Each one has
              four options. Answer out loud or tap a card. Your profile is ready right after.
            </p>
            <p className="text-xs text-ink-soft">
              Bondwise is a reflection tool, not therapy. Bondwise needs the microphone to hear you.
            </p>
            {error && (
              <p role="alert" className="rounded-2xl bg-danger-tint px-4 py-3 text-sm text-danger-ink">
                {error}
              </p>
            )}
            <Button size="lg" onClick={() => void begin()}>
              <Mic /> Start talking
            </Button>
          </div>
        )}

        {phase === 'connecting' && (
          <p className="text-lg text-ink-soft" role="status">
            Getting a quiet line ready.
          </p>
        )}

        {live && (
          <div className="flex w-full max-w-2xl flex-col items-center gap-6">
            <AnimatePresence mode="wait">
              {questionNumber !== null && (
                <OptionCards questionNumber={questionNumber} picked={picks[questionNumber]} onPick={pick} />
              )}
            </AnimatePresence>
            {captionsOn && (
              <div className="flex min-h-16 w-full flex-col gap-2 text-left" aria-live="polite">
                {lines.slice(-2).map((line) => (
                  <p key={line.id} className={line.role === 'agent' ? 'text-ink' : 'text-ink-soft'}>
                    <span className="mr-2 text-xs font-semibold text-ink-soft">
                      {line.role === 'agent' ? 'Bond' : 'You'}
                    </span>
                    {line.text}
                  </p>
                ))}
              </div>
            )}
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Button variant="secondary" onClick={() => conversation.setMuted(!paused)}>
                {paused ? <Mic /> : <MicOff />}
                {paused ? 'Resume' : 'Pause'}
              </Button>
              <Button variant="secondary" onClick={() => setCaptionsOn((on) => !on)} aria-pressed={captionsOn}>
                <Captions />
                {captionsOn ? 'Hide captions' : 'Show captions'}
              </Button>
              <Button variant="warm" onClick={finish}>
                <PhoneOff /> End
              </Button>
            </div>
          </div>
        )}

        {phase === 'analyzing' && activeInterview && <Analyzing interviewId={activeInterview} />}
      </main>
    </div>
  )
}

export function Interview() {
  return (
    <ConversationProvider>
      <InterviewSession />
    </ConversationProvider>
  )
}
