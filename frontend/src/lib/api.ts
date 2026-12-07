import type { AttachmentStyle } from '@/lib/attachment'
import { env } from '@/lib/env'
import { supabase } from '@/lib/supabase'

export class ApiError extends Error {
  readonly status: number

  constructor(status: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

async function accessToken(): Promise<string | null> {
  if (!supabase) return null
  const { data } = await supabase.auth.getSession()
  return data.session?.access_token ?? null
}

export async function apiFetch<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers)
  headers.set('Accept', 'application/json')
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const token = await accessToken()
  if (token) headers.set('Authorization', `Bearer ${token}`)

  let response: Response
  try {
    response = await fetch(`${env.apiUrl}${path}`, { ...init, headers })
  } catch {
    throw new ApiError(0, 'We could not reach Bondwise. Check your connection and try again.')
  }

  if (!response.ok) {
    let detail = response.statusText
    try {
      const body = (await response.json()) as { detail?: unknown }
      if (typeof body.detail === 'string') detail = body.detail
    } catch {
      // Non JSON error body; keep the status text.
    }
    throw new ApiError(response.status, detail)
  }

  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

export type Me = {
  id: string
  display_name: string | null
  locale: string
  created_at: string
}

export type InterviewStart = {
  interview_id: string
  conversation_token: string
  dynamic_variables: Record<string, string>
}

export type InterviewStatus = {
  interview_id: string
  status: 'pending' | 'in_progress' | 'completed' | 'incomplete' | 'safety'
  profile_id: string | null
}

export type ProfileReason = {
  question_number: number
  title: string
  answer: string
  meaning: string
  style: AttachmentStyle
  quote: string
}

export type ProfileTrait = { name: string; description: string }

export type ProfileContent = {
  title: string
  tagline: string
  summary: string
  confidence_note: string
  secondary_note: string
  reasons: ProfileReason[]
  traits: ProfileTrait[]
  relationship_note: string
  strengths: string[]
  growth_edges: string[]
  practice: { title: string; body: string }
}

export type Profile = {
  id: string
  version: number
  attachment_style: AttachmentStyle
  secondary_style: AttachmentStyle | null
  anxiety_score: number
  avoidance_score: number
  confidence: 'high' | 'medium' | 'low'
  content: ProfileContent
  created_at: string
}

export type ShareLink = { slug: string; created_at: string }

export type PublicProfile = {
  first_name: string | null
  attachment_style: AttachmentStyle
  anxiety_score: number
  avoidance_score: number
  title: string
  tagline: string
  summary: string
  traits: ProfileTrait[]
  strengths: string[]
}

export type ContactTopic = 'feedback' | 'partnership' | 'press' | 'hiring' | 'other'

export type ContactMessage = {
  name: string
  email: string
  topic: ContactTopic
  message: string
  website: string
}

export const api = {
  me: () => apiFetch<Me>('/me'),
  startInterview: () => apiFetch<InterviewStart>('/interviews/start', { method: 'POST' }),
  linkConversation: (interviewId: string, conversationId: string) =>
    apiFetch<void>(`/interviews/${interviewId}/conversation`, {
      method: 'POST',
      body: JSON.stringify({ conversation_id: conversationId }),
    }),
  interviewStatus: (interviewId: string) =>
    apiFetch<InterviewStatus>(`/interviews/${interviewId}`),
  latestProfile: () => apiFetch<Profile>('/profiles/latest'),
  shareProfile: () => apiFetch<ShareLink>('/profiles/latest/share', { method: 'POST' }),
  stopSharing: () => apiFetch<void>('/profiles/latest/share', { method: 'DELETE' }),
  publicProfile: (slug: string) => apiFetch<PublicProfile>(`/public/profiles/${slug}`),
  sendContact: (body: ContactMessage) =>
    apiFetch<{ status: string }>('/contact', { method: 'POST', body: JSON.stringify(body) }),
}

/** The link people share. It points at the API so chat apps get a rich preview. */
export function shareUrl(slug: string): string {
  return `${env.apiUrl.replace(/\/$/, '')}/s/${slug}`
}
