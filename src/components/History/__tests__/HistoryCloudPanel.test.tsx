import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HistoryCloudPanel } from '../HistoryCloudPanel'

const syncDictationHistoryToCloud = vi.fn()
const countCloudDictationHistory = vi.fn()

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string, opts?: { count?: number }) => {
    if (key === 'historyCloud.synced') return `synced:${opts?.count}`
    if (key === 'historyCloud.count') return `count:${opts?.count}`
    return key
  } }),
}))

vi.mock('../../../lib/supabase', () => ({
  isSupabaseConfigured: () => true,
}))

vi.mock('../../../lib/dictationHistoryCloud', () => ({
  syncDictationHistoryToCloud: (...args: unknown[]) => syncDictationHistoryToCloud(...args),
  countCloudDictationHistory: (...args: unknown[]) => countCloudDictationHistory(...args),
}))

vi.mock('../../../stores/authStore', () => ({
  useAuthStore: (selector: (state: { user: { id: string; email: string } }) => unknown) =>
    selector({ user: { id: 'user-1', email: 'a@example.test' } }),
}))

vi.mock('../../toast-service', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('HistoryCloudPanel', () => {
  it('shows cloud count and syncs local text entries', async () => {
    countCloudDictationHistory.mockResolvedValue(3)
    syncDictationHistoryToCloud.mockResolvedValue(1)
    render(
      <HistoryCloudPanel
        entries={[
          {
            id: 1,
            created_at: '2026-12-11T04:00:00.000Z',
            context_profile_id: 'x',
            context_label: 'Slack',
            context_icon_key: 'slack',
            context_family: 'work_chat',
            browser_access_status: 'not_applicable',
            provider_kind: 'local',
            raw_text: 'hi',
            polished_text: 'Hi',
            language: 'en',
            duration_ms: 1,
            active_scene_id: null,
            active_scene_source: null,
            active_scene_name: null,
            active_scene_prompt_chars: null,
            active_scene_prompt_truncated: false,
            output_status: null,
            output_error: null,
          },
        ]}
      />,
    )

    expect(await screen.findByText('count:3')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'historyCloud.syncNow' }))
    await waitFor(() => expect(syncDictationHistoryToCloud).toHaveBeenCalledTimes(1))
  })
})
