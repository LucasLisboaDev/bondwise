import { useMutation, useQueryClient } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, Copy, Download, Link2Off, Share2 } from 'lucide-react'
import { useState } from 'react'
import type { ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { api, shareUrl, type Profile } from '@/lib/api'
import { renderStoryImage } from '@/lib/storyImage'
import { cn } from '@/lib/utils'

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden>
      {children}
    </svg>
  )
}

const ICONS = {
  instagram: (
    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4.2" />
      <circle cx="17.4" cy="6.6" r="1" fill="currentColor" stroke="none" />
    </svg>
  ),
  whatsapp: (
    <Glyph>
      <path d="M12 2.2a9.7 9.7 0 0 0-8.4 14.6L2.3 21.7l5-1.3A9.7 9.7 0 1 0 12 2.2Zm0 17.6a7.9 7.9 0 0 1-4-1.1l-.3-.2-3 .8.8-2.9-.2-.3A7.9 7.9 0 1 1 12 19.8Zm4.4-5.9c-.2-.1-1.4-.7-1.7-.8-.2-.1-.4-.1-.5.1l-.8.9c-.1.2-.3.2-.5.1a6.5 6.5 0 0 1-3.2-2.8c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.5-.4h-.5a.9.9 0 0 0-.7.3 2.8 2.8 0 0 0-.9 2.1 4.9 4.9 0 0 0 1 2.6 11.2 11.2 0 0 0 4.3 3.8c1.6.7 2.2.7 3 .6.5-.1 1.4-.6 1.6-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z" />
    </Glyph>
  ),
  facebook: (
    <Glyph>
      <path d="M13.5 21.8v-8h2.7l.4-3.2h-3.1V8.6c0-.9.3-1.5 1.6-1.5h1.6V4.3a22 22 0 0 0-2.4-.1c-2.4 0-4 1.4-4 4.1v2.3H7.6v3.2h2.7v8Z" />
    </Glyph>
  ),
  x: (
    <Glyph>
      <path d="M17.8 3h3l-6.6 7.6L22 21h-6.1l-4.8-6.2L5.6 21h-3l7.1-8.1L2.2 3h6.2l4.3 5.7Zm-1 16.2h1.7L7.3 4.7H5.5Z" />
    </Glyph>
  ),
  linkedin: (
    <Glyph>
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11H3Zm6.5 0h3.8v1.5h.06c.53-1 1.83-2.06 3.77-2.06 4.03 0 4.77 2.65 4.77 6.1v5.46h-4v-4.84c0-1.16-.02-2.64-1.61-2.64-1.61 0-1.86 1.26-1.86 2.56v4.92h-4Z" />
    </Glyph>
  ),
}

type Channel = {
  key: string
  label: string
  icon: ReactNode
  tone: string
  href?: (url: string, text: string) => string
}

const CHANNELS: Channel[] = [
  {
    key: 'whatsapp',
    label: 'WhatsApp',
    icon: ICONS.whatsapp,
    tone: 'bg-[#25d366] text-white',
    href: (url, text) => `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`,
  },
  {
    key: 'facebook',
    label: 'Facebook',
    icon: ICONS.facebook,
    tone: 'bg-[#1877f2] text-white',
    href: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
  },
  {
    key: 'x',
    label: 'X',
    icon: ICONS.x,
    tone: 'bg-ink text-bg',
    href: (url, text) =>
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
  },
  {
    key: 'linkedin',
    label: 'LinkedIn',
    icon: ICONS.linkedin,
    tone: 'bg-[#0a66c2] text-white',
    href: (url) => `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
  },
]

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}

export function ShareSheet({ profile }: { profile: Profile }) {
  const queryClient = useQueryClient()
  const [note, setNote] = useState<string>()
  const [copied, setCopied] = useState(false)
  const [drawing, setDrawing] = useState(false)

  const link = useMutation({ mutationFn: api.shareProfile })
  const stop = useMutation({
    mutationFn: api.stopSharing,
    onSuccess: () => {
      link.reset()
      setNote('Sharing is off. Old links now show nothing.')
      void queryClient.invalidateQueries({ queryKey: ['profile'] })
    },
  })

  const text = `My attachment style is ${profile.content.title}. ${profile.content.tagline} Find yours on Bondwise:`

  async function ensureLink(): Promise<string> {
    const share = link.data ?? (await link.mutateAsync())
    return shareUrl(share.slug)
  }

  async function storyBlob(): Promise<Blob> {
    return renderStoryImage({
      style: profile.attachment_style,
      title: profile.content.title,
      tagline: profile.content.tagline,
      traits: profile.content.traits.map((trait) => trait.name),
      anxiety: profile.anxiety_score,
      avoidance: profile.avoidance_score,
    })
  }

  async function shareToInstagram() {
    setNote(undefined)
    setDrawing(true)
    try {
      const [blob, url] = await Promise.all([storyBlob(), ensureLink()])
      const file = new File([blob], `bondwise-${profile.attachment_style}.png`, { type: 'image/png' })
      if (navigator.canShare?.({ files: [file] })) {
        // On phones this opens the share sheet, where Instagram Stories is one of the options.
        await navigator.share({ files: [file], title: 'My Bondwise profile', text: `${text} ${url}` })
      } else {
        download(blob, file.name)
        setNote('Your story image is saved. Open Instagram, add it to your story, and paste your link as a sticker.')
        await navigator.clipboard?.writeText(url).catch(() => undefined)
      }
    } catch (error) {
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
        setNote('We could not create the image. Try again.')
      }
    } finally {
      setDrawing(false)
    }
  }

  async function openChannel(channel: Channel) {
    setNote(undefined)
    // Open the window first so pop up blockers allow it, then point it at the link.
    const target = window.open('', '_blank')
    if (target) target.opener = null
    try {
      const url = await ensureLink()
      const href = channel.href?.(url, text) ?? url
      if (target) target.location.href = href
      else window.location.assign(href)
    } catch {
      target?.close()
      setNote('We could not create your link. Check your connection and try again.')
    }
  }

  async function copyLink() {
    try {
      const url = await ensureLink()
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch {
      setNote('Copy did not work in this browser. Your link will show here once it is ready.')
    }
  }

  async function nativeShare() {
    try {
      const url = await ensureLink()
      await navigator.share({ title: 'My Bondwise profile', text, url })
    } catch {
      // The person closed the share sheet.
    }
  }

  async function downloadImage() {
    setDrawing(true)
    try {
      download(await storyBlob(), `bondwise-${profile.attachment_style}.png`)
    } finally {
      setDrawing(false)
    }
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
        <button
          type="button"
          onClick={() => void shareToInstagram()}
          disabled={drawing}
          className="group flex flex-col items-center gap-2 rounded-3xl p-2 text-sm font-semibold text-ink disabled:opacity-60"
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-[radial-gradient(circle_at_30%_110%,#fdd36b_0%,#f8743a_30%,#d6249f_60%,#5851db_100%)] text-white shadow-soft transition-transform duration-300 ease-soft group-hover:-translate-y-0.5">
            {ICONS.instagram}
          </span>
          {drawing ? 'Drawing…' : 'Instagram'}
        </button>
        {CHANNELS.map((channel) => (
          <button
            key={channel.key}
            type="button"
            onClick={() => void openChannel(channel)}
            className="group flex flex-col items-center gap-2 rounded-3xl p-2 text-sm font-semibold text-ink"
          >
            <span
              className={cn(
                'grid size-14 place-items-center rounded-2xl shadow-soft transition-transform duration-300 ease-soft group-hover:-translate-y-0.5',
                channel.tone,
              )}
            >
              {channel.icon}
            </span>
            {channel.label}
          </button>
        ))}
        <button
          type="button"
          onClick={() => void copyLink()}
          className="group flex flex-col items-center gap-2 rounded-3xl p-2 text-sm font-semibold text-ink"
        >
          <span className="grid size-14 place-items-center rounded-2xl bg-surface text-ink shadow-soft ring-1 ring-line transition-transform duration-300 ease-soft group-hover:-translate-y-0.5 [&_svg]:size-5">
            {copied ? <Check /> : <Copy />}
          </span>
          {copied ? 'Copied' : 'Copy link'}
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {typeof navigator !== 'undefined' && 'share' in navigator && (
          <Button variant="soft" size="sm" onClick={() => void nativeShare()}>
            <Share2 /> More apps
          </Button>
        )}
        <Button variant="ghost" size="sm" onClick={() => void downloadImage()} loading={drawing}>
          <Download /> Save story image
        </Button>
        {link.data && (
          <Button variant="ghost" size="sm" onClick={() => stop.mutate()} loading={stop.isPending}>
            <Link2Off /> Stop sharing
          </Button>
        )}
      </div>

      <AnimatePresence>
        {note && (
          <motion.p
            role="status"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="rounded-2xl bg-surface-sunken px-4 py-3 text-sm text-ink"
          >
            {note}
          </motion.p>
        )}
      </AnimatePresence>

      <p className="text-xs leading-relaxed text-ink-soft">
        Shared links show your style, summary, traits and strengths. Your answers and the reasons
        behind them stay private.
      </p>
    </div>
  )
}
