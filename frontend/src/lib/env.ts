const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() ?? ''
const supabasePublishableKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY?.trim() ?? ''

export const env = {
  apiUrl: (import.meta.env.VITE_API_URL?.trim() || 'http://localhost:8000').replace(/\/$/, ''),
  supabaseUrl,
  supabasePublishableKey,
  supabaseConfigured: Boolean(supabaseUrl && supabasePublishableKey),
  googleLoginEnabled: import.meta.env.VITE_ENABLE_GOOGLE_LOGIN === 'true',
}
