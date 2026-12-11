import { countCloudDictationHistory } from './dictationHistoryCloud'
import { ensureProfile, type Profile } from './nextBornoProfile'
import { getSupabase, isSupabaseConfigured, type NextBornoClient } from './supabase'

export type HomeCloudSnapshot = {
  profile: Profile | null
  cloudHistoryCount: number | null
}

/** Loads the signed-in person's profile + cloud history count for the Home surface. */
export async function loadHomeCloudSnapshot(
  userId: string,
  client?: NextBornoClient | null,
): Promise<HomeCloudSnapshot> {
  const resolved = client ?? getSupabase()
  if (!resolved || !isSupabaseConfigured()) {
    return { profile: null, cloudHistoryCount: null }
  }

  const [profile, cloudHistoryCount] = await Promise.all([
    ensureProfile(userId, resolved),
    countCloudDictationHistory(userId, resolved).catch(() => null),
  ])

  return { profile, cloudHistoryCount }
}
