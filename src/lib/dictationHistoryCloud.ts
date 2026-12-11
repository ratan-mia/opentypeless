import type { HistoryEntry } from '../stores/appStore'
import type { Tables, TablesInsert } from './database.types'
import { getSupabase, type NextBornoClient } from './supabase'

export type CloudDictationRow = Tables<'dictation_history'>

function requireClient(client?: NextBornoClient | null): NextBornoClient {
  const resolved = client ?? getSupabase()
  if (!resolved) throw new Error('Next Borno account service is not configured')
  return resolved
}

function rowFromEntry(
  userId: string,
  entry: HistoryEntry,
  deviceLabel?: string | null,
): TablesInsert<'dictation_history'> {
  return {
    user_id: userId,
    local_id: entry.id,
    created_at: entry.created_at,
    mode: entry.mode ?? 'dictate',
    raw_text: entry.raw_text ?? '',
    polished_text: entry.polished_text ?? '',
    answer_text: entry.answer_text ?? null,
    language: entry.language,
    duration_ms: entry.duration_ms,
    context_label: entry.context_label ?? '',
    context_icon_key: entry.context_icon_key ?? '',
    context_family: entry.context_family ?? 'other',
    context_profile_id: entry.context_profile_id ?? '',
    provider_kind: entry.provider_kind ?? 'byok',
    browser_access_status: entry.browser_access_status ?? 'not_applicable',
    output_status: entry.output_status,
    output_error: entry.output_error,
    device_label: deviceLabel ?? null,
    synced_at: new Date().toISOString(),
  }
}

/** Count of cloud-backed history rows for the signed-in person. */
export async function countCloudDictationHistory(
  userId: string,
  client?: NextBornoClient | null,
): Promise<number> {
  const { count, error } = await requireClient(client)
    .from('dictation_history')
    .select('id', { count: 'exact', head: true })
    .eq('user_id', userId)
  if (error) throw new Error(error.message)
  return count ?? 0
}

/** Upsert local history text rows to the person's cloud backup (no audio). */
export async function syncDictationHistoryToCloud(
  userId: string,
  entries: HistoryEntry[],
  options?: { deviceLabel?: string | null; client?: NextBornoClient | null },
): Promise<number> {
  if (entries.length === 0) return 0
  const client = requireClient(options?.client)
  const rows = entries.map((entry) => rowFromEntry(userId, entry, options?.deviceLabel))
  const { data, error } = await client
    .from('dictation_history')
    .upsert(rows, { onConflict: 'user_id,local_id' })
    .select('id')
  if (error) throw new Error(error.message)
  return data?.length ?? rows.length
}

/** Newest cloud backup rows (text only). */
export async function listCloudDictationHistory(
  userId: string,
  limit = 20,
  client?: NextBornoClient | null,
): Promise<CloudDictationRow[]> {
  const { data, error } = await requireClient(client)
    .from('dictation_history')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw new Error(error.message)
  return data ?? []
}
