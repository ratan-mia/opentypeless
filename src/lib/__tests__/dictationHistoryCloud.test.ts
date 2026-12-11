import { describe, expect, it, vi } from 'vitest'
import type { HistoryEntry } from '../../stores/appStore'
import { syncDictationHistoryToCloud } from '../dictationHistoryCloud'

const entry: HistoryEntry = {
  id: 42,
  created_at: '2026-12-11T04:00:00.000Z',
  context_profile_id: 'chat.slack',
  context_label: 'Slack',
  context_icon_key: 'slack',
  context_family: 'work_chat',
  browser_access_status: 'not_applicable',
  provider_kind: 'local',
  raw_text: 'hello',
  polished_text: 'Hello',
  language: 'en',
  duration_ms: 1200,
  active_scene_id: null,
  active_scene_source: null,
  active_scene_name: null,
  active_scene_prompt_chars: null,
  active_scene_prompt_truncated: false,
  output_status: null,
  output_error: null,
  mode: 'dictate',
}

describe('dictationHistoryCloud', () => {
  it('upserts text rows keyed by user and local id', async () => {
    const select = vi.fn().mockResolvedValue({ data: [{ id: 'row-1' }], error: null })
    const upsert = vi.fn().mockReturnValue({ select })
    const from = vi.fn().mockReturnValue({ upsert })
    const client = { from } as never

    const synced = await syncDictationHistoryToCloud('user-1', [entry], {
      deviceLabel: 'Test',
      client,
    })

    expect(synced).toBe(1)
    expect(from).toHaveBeenCalledWith('dictation_history')
    expect(upsert).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          user_id: 'user-1',
          local_id: 42,
          polished_text: 'Hello',
          raw_text: 'hello',
          mode: 'dictate',
          device_label: 'Test',
        }),
      ],
      { onConflict: 'user_id,local_id' },
    )
  })
})
