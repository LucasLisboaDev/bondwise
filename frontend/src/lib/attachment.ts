import optionsJson from '@/data/interview_options.json'

export type AttachmentStyle = 'secure' | 'anxious' | 'avoidant' | 'disorganized'

export const STYLE_ORDER: AttachmentStyle[] = ['secure', 'anxious', 'avoidant', 'disorganized']

type StyleMeta = {
  label: string
  color: string
  tint: string
  /** Where the style sits on the map, 0 to 10 on each axis. */
  point: { avoidance: number; anxiety: number }
  oneLine: string
  feels: string
  gift: string
}

export const STYLES: Record<AttachmentStyle, StyleMeta> = {
  secure: {
    label: 'Secure',
    color: 'var(--secure)',
    tint: 'var(--secure-tint)',
    point: { avoidance: 2.2, anxiety: 2.2 },
    oneLine: 'Close when it matters, calm when it doesn’t.',
    feels: 'You trust people by default, ask for support without drama, and talk things through.',
    gift: 'People relax around you.',
  },
  anxious: {
    label: 'Anxious',
    color: 'var(--anxious)',
    tint: 'var(--anxious-tint)',
    point: { avoidance: 2.2, anxiety: 7.8 },
    oneLine: 'You love deeply and notice every shift.',
    feels: 'Connection matters a lot to you, and a slow reply can send your mind racing.',
    gift: 'You make people feel truly seen.',
  },
  avoidant: {
    label: 'Avoidant',
    color: 'var(--avoidant)',
    tint: 'var(--avoidant-tint)',
    point: { avoidance: 7.8, anxiety: 2.2 },
    oneLine: 'Steady, independent, protective of your space.',
    feels: 'You handle things on your own, and too much closeness can feel like a lot.',
    gift: 'You stay calm when others can’t.',
  },
  disorganized: {
    label: 'Disorganized',
    color: 'var(--disorganized)',
    tint: 'var(--disorganized-tint)',
    point: { avoidance: 7.8, anxiety: 7.8 },
    oneLine: 'You want closeness and space, at the same time.',
    feels: 'You reach out and pull back, and you feel everything with real intensity.',
    gift: 'You read people with rare depth.',
  },
}

/** Raw hex values for canvas drawing, where CSS variables are not available. */
export const STYLE_HEX: Record<AttachmentStyle, { color: string; deep: string; tint: string }> = {
  secure: { color: '#3dbe8b', deep: '#1f7a57', tint: '#dcf4ea' },
  anxious: { color: '#f5a524', deep: '#a5650a', tint: '#fdeccd' },
  avoidant: { color: '#5b8def', deep: '#2e5bb8', tint: '#dfe8fc' },
  disorganized: { color: '#e0679a', deep: '#a33a68', tint: '#fbe1ec' },
}

export function isStyle(value: unknown): value is AttachmentStyle {
  return typeof value === 'string' && value in STYLES
}

export type InterviewOption = { letter: string; code: AttachmentStyle; text: string }
export type InterviewQuestion = {
  number: number
  topic: string
  question: string
  options: InterviewOption[]
}

export const QUESTIONS = optionsJson.questions as InterviewQuestion[]

function normalize(text: string): string {
  return text.toLowerCase().replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim()
}

/**
 * Works out which question the agent is reading from its words, in case the show_options
 * tool is not attached. Matches the first few words of each question.
 */
export function questionFromAgentText(text: string): number | null {
  const said = normalize(text)
  for (const question of QUESTIONS) {
    const start = normalize(question.question).split(' ').slice(0, 6).join(' ')
    if (said.includes(start)) return question.number
  }
  return null
}
