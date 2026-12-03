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

export const api = {
  me: () => apiFetch<Me>('/me'),
  startInterview: () => apiFetch<InterviewStart>('/interviews/start', { method: 'POST' }),
}
