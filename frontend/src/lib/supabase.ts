import { createClient, type SupabaseClient } from '@supabase/supabase-js'

import { env } from '@/lib/env'

// Null until .env.local is filled in, so public pages like the styleguide still render.
export const supabase: SupabaseClient | null = env.supabaseConfigured
  ? createClient(env.supabaseUrl, env.supabasePublishableKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null
