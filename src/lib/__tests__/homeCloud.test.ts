import { describe, expect, it, vi } from 'vitest'
import { loadHomeCloudSnapshot } from '../homeCloud'

vi.mock('../nextBornoProfile', () => ({
  ensureProfile: vi.fn(async () => ({
    id: 'user-1',
    full_name: 'Ratan Mia',
    preferred_name: null,
    preferred_language: 'en',
    preferred_tone: 'natural',
  })),
}))

vi.mock('../dictationHistoryCloud', () => ({
  countCloudDictationHistory: vi.fn(async () => 7),
}))

vi.mock('../supabase', () => ({
  isSupabaseConfigured: () => true,
  getSupabase: () => ({}) as never,
}))

describe('loadHomeCloudSnapshot', () => {
  it('loads profile and cloud history count together', async () => {
    const snapshot = await loadHomeCloudSnapshot('user-1', {} as never)
    expect(snapshot.profile?.full_name).toBe('Ratan Mia')
    expect(snapshot.cloudHistoryCount).toBe(7)
  })
})
