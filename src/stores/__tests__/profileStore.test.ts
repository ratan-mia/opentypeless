import { beforeEach, describe, expect, it, vi } from 'vitest'

const api = vi.hoisted(() => ({ ensureProfile: vi.fn(), updateProfile: vi.fn() }))
vi.mock('../../lib/nextBornoProfile', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../lib/nextBornoProfile')>()),
  ...api,
}))

import { useAuthStore } from '../authStore'
import { displayName, startProfileSync, useProfileStore } from '../profileStore'

const user = { id: 'u1', email: 'r@example.test', name: 'Rahim', emailVerified: true }
const profile = { id: 'u1', full_name: 'Rahim Uddin', preferred_name: null } as never

beforeEach(() => {
  vi.clearAllMocks()
  useAuthStore.setState({ user: null })
  useProfileStore.setState(useProfileStore.getInitialState())
})

describe('profile store', () => {
  it('loads on sign-in and clears on sign-out', async () => {
    api.ensureProfile.mockResolvedValue(profile)
    const stop = startProfileSync()
    useAuthStore.setState({ user })
    await vi.waitFor(() => expect(useProfileStore.getState().profile).toBe(profile))
    expect(api.ensureProfile).toHaveBeenCalledWith('u1')
    useAuthStore.setState({ user: null })
    expect(useProfileStore.getState().profile).toBeNull()
    stop()
  })

  it('drops a late answer after sign-out', async () => {
    let resolve: (value: unknown) => void = () => {}
    api.ensureProfile.mockReturnValue(new Promise((r) => (resolve = r)))
    useAuthStore.setState({ user })
    const pending = useProfileStore.getState().load('u1')
    useAuthStore.setState({ user: null })
    resolve(profile)
    await pending
    expect(useProfileStore.getState().profile).toBeNull()
  })

  it('saves and updates the shown name', async () => {
    useAuthStore.setState({ user })
    api.updateProfile.mockResolvedValue({ ...(profile as object), full_name: 'Rahim U.' })
    await useProfileStore.getState().save({ full_name: 'Rahim U.' })
    expect(api.updateProfile).toHaveBeenCalledWith('u1', { full_name: 'Rahim U.' })
    expect(useAuthStore.getState().user?.name).toBe('Rahim U.')
  })

  it('keeps the error when saving fails', async () => {
    useAuthStore.setState({ user })
    api.updateProfile.mockRejectedValue(new Error('offline'))
    await expect(useProfileStore.getState().save({ location: 'Dhaka' })).rejects.toThrow()
    expect(useProfileStore.getState()).toMatchObject({ saving: false, error: 'offline' })
  })

  it('prefers the preferred name for greetings', () => {
    expect(displayName({ preferred_name: 'Ratan', full_name: 'Ratan Mia' } as never, 'x')).toBe(
      'Ratan',
    )
    expect(displayName(null, 'Sign-in Name')).toBe('Sign-in Name')
  })
})
