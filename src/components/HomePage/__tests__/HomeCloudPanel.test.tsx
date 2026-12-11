import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { HomeCloudPanel } from '../HomeCloudPanel'

const loadHomeCloudSnapshot = vi.fn()
const loadProfile = vi.fn()

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key: string, opts?: { count?: number }) =>
      key === 'homeCloud.backupCount' ? `backup:${opts?.count}` : key,
  }),
}))

vi.mock('../../../lib/supabase', () => ({
  isSupabaseConfigured: () => true,
}))

vi.mock('../../../lib/homeCloud', () => ({
  loadHomeCloudSnapshot: (...args: unknown[]) => loadHomeCloudSnapshot(...args),
}))

vi.mock('../../../stores/authStore', () => ({
  useAuthStore: (selector: (state: { user: { id: string; email: string; name: string } }) => unknown) =>
    selector({ user: { id: 'user-1', email: 'a@example.test', name: 'Ratan Mia' } }),
}))

vi.mock('../../../stores/profileStore', () => ({
  displayName: () => 'Ratan Mia',
  useProfileStore: Object.assign(
    (selector: (state: {
      profile: { preferred_language: string; preferred_tone: string; current_designation: null; company: null }
      loading: boolean
      load: typeof loadProfile
    }) => unknown) =>
      selector({
        profile: {
          preferred_language: 'en',
          preferred_tone: 'natural',
          current_designation: null,
          company: null,
        },
        loading: false,
        load: loadProfile,
      }),
  ),
}))

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe('HomeCloudPanel', () => {
  it('loads the cloud snapshot and links to account', async () => {
    loadHomeCloudSnapshot.mockResolvedValue({
      profile: { full_name: 'Ratan Mia' },
      cloudHistoryCount: 4,
    })
    loadProfile.mockResolvedValue(undefined)
    render(<HomeCloudPanel />)
    expect(await screen.findByText('backup:4')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'nav.account' }))
    await waitFor(() => expect(window.location.hash).toContain('pane=account'))
  })
})
