import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from './database.types'

export type NextBornoClient = SupabaseClient<Database>

/**
 * Next Borno cloud backend (Supabase).
 *
 * Only the project URL and the *publishable* key are ever shipped in the app.
 * Service-role keys and user AI provider keys must never appear in frontend code.
 */
export const SUPABASE_URL: string = import.meta.env.VITE_SUPABASE_URL ?? ''
export const SUPABASE_PUBLISHABLE_KEY: string = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? ''

/** Deep link that Supabase redirects to after OAuth, sign-up confirmation or password recovery. */
export const AUTH_REDIRECT_URL = 'nextborno://auth/callback'

export function isSupabaseConfigured(
  url: string = SUPABASE_URL,
  key: string = SUPABASE_PUBLISHABLE_KEY,
): boolean {
  if (!url || !key) return false
  try {
    return new URL(url).protocol === 'https:'
  } catch {
    return false
  }
}

let client: NextBornoClient | null = null

/** Returns the shared Supabase client, or null when the build has no Supabase configuration. */
export function getSupabase(): NextBornoClient | null {
  if (client) return client
  // Unit tests must never reach the real project: they would create accounts and use up
  // the project's email allowance. Tests that need a client inject one instead.
  if (import.meta.env.MODE === 'test') return null
  if (!isSupabaseConfigured()) return null
  client = createClient<Database>(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: {
      flowType: 'pkce',
      persistSession: true,
      autoRefreshToken: true,
      // Desktop app: callbacks arrive through the nextborno:// deep link, never the page URL.
      detectSessionInUrl: false,
      storageKey: 'nextborno.auth',
    },
  })
  return client
}

/** Test seam: replace or reset the shared client. */
export function __setSupabaseClientForTests(next: NextBornoClient | null): void {
  client = next
}
