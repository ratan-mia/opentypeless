import type { Tables, TablesUpdate } from './database.types'
import { getSupabase, type NextBornoClient } from './supabase'

/** The signed-in person's row in `public.profiles` (created by a database trigger at sign-up). */
export type Profile = Tables<'profiles'>

/** Profile fields the person edits in the app. */
export const EDITABLE_PROFILE_FIELDS = [
  'full_name',
  'preferred_name',
  'current_designation',
  'company',
  'location',
  'preferred_language',
  'preferred_tone',
  'linkedin_url',
  'portfolio_url',
  'professional_summary',
] as const

export type EditableProfileField = (typeof EDITABLE_PROFILE_FIELDS)[number]
export type ProfilePatch = Partial<Pick<TablesUpdate<'profiles'>, EditableProfileField>>

export const PROFILE_LANGUAGES = ['en', 'bn', 'banglish'] as const
export const PROFILE_TONES = ['natural', 'professional', 'concise'] as const

function requireClient(client?: NextBornoClient | null): NextBornoClient {
  const resolved = client ?? getSupabase()
  if (!resolved) throw new Error('Next Borno account service is not configured')
  return resolved
}

/** Loads the person's profile. Row-level security only ever returns their own row. */
export async function fetchProfile(
  userId: string,
  client?: NextBornoClient | null,
): Promise<Profile | null> {
  const { data, error } = await requireClient(client)
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw new Error(error.message)
  return data
}

/**
 * Returns the profile row, creating it when signup happened before the DB trigger
 * (or the row was otherwise missing).
 */
export async function ensureProfile(
  userId: string,
  client?: NextBornoClient | null,
): Promise<Profile> {
  const existing = await fetchProfile(userId, client)
  if (existing) return existing

  const resolved = requireClient(client)
  const { data: authData, error: authError } = await resolved.auth.getUser()
  if (authError) throw new Error(authError.message)
  if (!authData.user || authData.user.id !== userId) {
    throw new Error('Not signed in')
  }

  const metadata = (authData.user.user_metadata ?? {}) as Record<string, unknown>
  const fullName =
    typeof metadata.full_name === 'string'
      ? metadata.full_name
      : typeof metadata.name === 'string'
        ? metadata.name
        : null

  const { data, error } = await resolved
    .from('profiles')
    .upsert({ id: userId, full_name: fullName }, { onConflict: 'id' })
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  return data
}

/** Keeps only editable fields, trims text and turns empty text into null. */
export function cleanProfilePatch(patch: ProfilePatch): ProfilePatch {
  const cleaned: Record<string, string | null> = {}
  for (const field of EDITABLE_PROFILE_FIELDS) {
    if (!(field in patch)) continue
    const value = patch[field]
    if (field === 'preferred_language' || field === 'preferred_tone') {
      if (typeof value === 'string' && value) cleaned[field] = value
      continue
    }
    const text = typeof value === 'string' ? value.trim() : ''
    cleaned[field] = text === '' ? null : text
  }
  return cleaned as ProfilePatch
}

export function isValidProfileUrl(value: string | null | undefined): boolean {
  if (!value) return true
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

/** Saves edited fields and returns the stored row. */
export async function updateProfile(
  userId: string,
  patch: ProfilePatch,
  client?: NextBornoClient | null,
): Promise<Profile> {
  const cleaned = cleanProfilePatch(patch)
  const resolved = requireClient(client)
  await ensureProfile(userId, resolved)
  const { data, error } = await resolved
    .from('profiles')
    .update(cleaned)
    .eq('id', userId)
    .select('*')
    .single()
  if (error) throw new Error(error.message)
  if ('full_name' in cleaned) {
    // Keep the sign-in record's display name in step with the profile.
    await resolved.auth.updateUser({ data: { full_name: cleaned.full_name ?? null } })
  }
  return data
}
