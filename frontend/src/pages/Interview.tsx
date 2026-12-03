import { useEffect, useRef, useState } from 'react'
import { ConversationProvider, useConversation } from '@elevenlabs/react'
import { Link } from 'react-router-dom'
import { Captions, Mic, MicOff, PhoneOff } from 'lucide-react'

import { useAuth } from '@/auth/AuthProvider'
import { Logo } from '@/components/Logo'
import { Orb } from '@/components/Orb'
import { Button } from '@/components/ui/button'
import { ApiError, api } from '@/lib/api'

type Phase = 'ready' | 'connecting' | 'live' | 'ended'
type Line = { id: number; role: 'user' | 'agent'; text: string }

function statusLabel(mode: 'speaking' | 'listening', paused: boolean): string {
  if (paused) return 'Paused'
  if (mode === 'speaking') return 'Speaking'
  return 'Listening'
}

function InterviewSession() {
  const { session } = useAuth()
  const [phase, setPhase] = useState<Phase>('ready')
  const [error, setError] = useState<string>()
  const [captionsOn, setCaptionsOn] = useState(true)
  const [lines, setLines] = useState<Line[]>([])
  const [level, setLevel] = useState(0)

  const conversation = useConversation({
    onMessage: ({ message, role, event_id }) => {
      if (!message.trim()) return
      setLines((current) => {
        const without = current.filter((line) => line.id !== event_id)
        return [...without, { id: event_id, role, text: message }].slice(-8)
      })
    },
    onConnect: () => setPhase('live'),
    onDisconnect: () => setPhase((current) => (current === 'ready' ? current : 'ended')),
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
    setPhase('connecting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      stream.getTracks().forEach((track) => track.stop())
      const started = await api.startInterview()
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

  function finish() {
    conversation.endSession()
    setPhase('ended')
  }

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
        <div style={{ transform: `scale(${1 + Math.min(level, 1) * 0.08})`, transition: 'transform 120ms linear' }}>
          <Orb size={phase === 'ready' || phase === 'ended' ? 180 : 240} />
        </div>

        {phase === 'ready' && (
          <div className="flex max-w-md flex-col items-center gap-4">
            <h1 className="font-display text-4xl font-medium tracking-tight">A quiet ten minutes</h1>
            <p className="text-ink-soft">
              Your guide will ask about real moments with the people in your life. You can pause or
              end whenever you want. Bondwise needs the microphone to hear you.
            </p>
            {error && (
              <p role="alert" className="rounded-2xl bg-danger-tint px-4 py-3 text-sm text-danger-ink">
                {error}
              </p>
            )}
            <Button size="lg" onClick={() => void begin()} loading={false}>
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
          <div className="flex w-full max-w-lg flex-col items-center gap-6">
            {captionsOn && (
              <div className="flex min-h-24 w-full flex-col gap-2 text-left" aria-live="polite">
                {lines.slice(-3).map((line) => (
                  <p key={line.id} className={line.role === 'agent' ? 'text-ink' : 'text-ink-soft'}>
                    <span className="mr-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                      {line.role === 'agent' ? 'Guide' : 'You'}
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

        {phase === 'ended' && (
          <div className="flex max-w-md flex-col items-center gap-4">
            <h1 className="font-display text-4xl font-medium tracking-tight">That's the conversation</h1>
            <p className="text-ink-soft">
              Your words are with your guide. The written profile arrives once Bondwise receives the
              transcript.
            </p>
            <Button asChild variant="secondary">
              <Link to="/app">Back home</Link>
            </Button>
          </div>
        )}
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
