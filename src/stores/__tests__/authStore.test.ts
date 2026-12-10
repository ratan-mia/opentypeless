import { beforeEach, describe, expect, it, vi } from 'vitest'

const auth = vi.hoisted(() => ({
  getCurrentSession: vi.fn(),
  signInWithEmail: vi.fn(),
  signUpWithEmail: vi.fn(),
  beginOAuthSignIn: vi.fn(),
  completeAuthCallback: vi.fn(),
  resendSignupConfirmation: vi.fn(),
  requestPasswordReset: vi.fn(),
  updatePassword: vi.fn(),
  signOut: vi.fn(),
  onAuthChange: vi.fn(),
}))
const opener = vi.hoisted(() => ({ openUrl: vi.fn() }))

vi.mock('@tauri-apps/plugin-opener', () => opener)
vi.mock('../../lib/nextBornoAuth', async (importOriginal) => ({
  ...(await importOriginal<typeof import('../../lib/nextBornoAuth')>()),
  ...auth,
}))

import { useAuthStore } from '../authStore'

function session(overrides: Record<string, unknown> = {}) {
  return {
    access_token: 'a',
    refresh_token: 'r',
    user: {
      id: 'user-1',
      email: 'rahim@example.test',
      email_confirmed_at: '2026-12-11T00:00:00Z',
      user_metadata: { full_name: 'Rahim' },
      identities: [{ provider: 'email' }],
      ...overrides,
    },
  }
}

beforeEach(() => {
  vi.clearAllMocks()
  auth.onAuthChange.mockReturnValue(() => {})
  useAuthStore.setState(useAuthStore.getInitialState())
})

describe('auth store (Supabase)', () => {
  it('restores an existing session on startup', async () => {
    auth.getCurrentSession.mockResolvedValue(session())
    await useAuthStore.getState().initialize()
    const state = useAuthStore.getState()
    expect(state.user).toEqual({
      id: 'user-1',
      email: 'rahim@example.test',
      name: 'Rahim',
      emailVerified: true,
    })
    expect(state.credentialCapability).toBe('present')
    expect(state.loading).toBe(false)
  })

  it('stays signed out when the build has no Supabase configuration', async () => {
    auth.getCurrentSession.mockRejectedValue(
      new Error('Next Borno account service is not configured'),
    )
    await useAuthStore.getState().initialize()
    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().error).toContain('not configured')
  })

  it('signs in with email and password', async () => {
    auth.signInWithEmail.mockResolvedValue(session())
    await useAuthStore.getState().signIn(' rahim@example.test ', 'secret123')
    expect(auth.signInWithEmail).toHaveBeenCalledWith('rahim@example.test', 'secret123')
    expect(useAuthStore.getState().user?.id).toBe('user-1')
  })

  it('asks for email confirmation when sign-in hits an unconfirmed address', async () => {
    auth.signInWithEmail.mockRejectedValue(new Error('Email not confirmed'))
    await expect(useAuthStore.getState().signIn('a@b.test', 'secret123')).rejects.toThrow()
    expect(useAuthStore.getState()).toMatchObject({
      emailVerificationPending: true,
      pendingEmail: 'a@b.test',
      error: null,
    })
  })

  it('keeps wrong-password errors for the form', async () => {
    auth.signInWithEmail.mockRejectedValue(new Error('Invalid login credentials'))
    await expect(useAuthStore.getState().signIn('a@b.test', 'nope')).rejects.toThrow()
    expect(useAuthStore.getState().error).toBe('Invalid login credentials')
    expect(useAuthStore.getState().user).toBeNull()
  })

  it('waits for email confirmation after sign-up when no session is returned', async () => {
    auth.signUpWithEmail.mockResolvedValue(null)
    await useAuthStore.getState().signUp('new@b.test', 'secret123', ' New Person ')
    expect(auth.signUpWithEmail).toHaveBeenCalledWith('new@b.test', 'secret123', 'New Person')
    expect(useAuthStore.getState()).toMatchObject({
      user: null,
      emailVerificationPending: true,
      pendingEmail: 'new@b.test',
    })
  })

  it('opens Google sign-in in the system browser', async () => {
    auth.beginOAuthSignIn.mockResolvedValue('https://auth.example/authorize')
    await useAuthStore.getState().startOAuth('google')
    expect(opener.openUrl).toHaveBeenCalledWith('https://auth.example/authorize')
    expect(useAuthStore.getState().oauthPending).toBe('google')
  })

  it('finishes OAuth from the callback link', async () => {
    useAuthStore.setState({ oauthPending: 'github' })
    auth.completeAuthCallback.mockResolvedValue(session({ identities: [{ provider: 'github' }] }))
    await expect(
      useAuthStore.getState().completeCallback('nextborno://auth/callback?code=abc'),
    ).resolves.toBe(true)
    const state = useAuthStore.getState()
    expect(state.user?.id).toBe('user-1')
    expect(state.oauthPending).toBeNull()
    expect(state.credentialCapability).toBe('none')
  })

  it('reports a failed callback without signing in', async () => {
    auth.completeAuthCallback.mockRejectedValue(new Error('access_denied'))
    await expect(
      useAuthStore.getState().completeCallback('nextborno://auth/callback?error=access_denied'),
    ).resolves.toBe(false)
    expect(useAuthStore.getState().user).toBeNull()
    expect(useAuthStore.getState().error).toBe('access_denied')
  })

  it('enters password recovery when Supabase reports a reset link', async () => {
    let listener: ((event: string, s: unknown) => void) | undefined
    auth.onAuthChange.mockImplementation((fn) => {
      listener = fn
      return () => {}
    })
    auth.getCurrentSession.mockResolvedValue(null)
    await useAuthStore.getState().initialize()
    listener?.('PASSWORD_RECOVERY', session())
    expect(useAuthStore.getState().passwordRecovery).toBe(true)

    auth.updatePassword.mockResolvedValue(undefined)
    await useAuthStore.getState().completePasswordRecovery('brand-new-pass')
    expect(auth.updatePassword).toHaveBeenCalledWith('brand-new-pass')
    expect(useAuthStore.getState().passwordRecovery).toBe(false)
  })

  it('re-checks the current password before changing it', async () => {
    auth.signInWithEmail.mockResolvedValue(session())
    await useAuthStore.getState().signIn('rahim@example.test', 'old-pass')
    auth.signInWithEmail.mockClear()
    await useAuthStore.getState().changePassword('old-pass', 'new-pass-123')
    expect(auth.signInWithEmail).toHaveBeenCalledWith('rahim@example.test', 'old-pass')
    expect(auth.updatePassword).toHaveBeenCalledWith('new-pass-123')
  })

  it('clears the account on sign-out even if the network call fails', async () => {
    auth.signInWithEmail.mockResolvedValue(session())
    await useAuthStore.getState().signIn('rahim@example.test', 'secret123')
    auth.signOut.mockRejectedValue(new Error('offline'))
    await expect(useAuthStore.getState().signOut()).rejects.toThrow('offline')
    expect(useAuthStore.getState().user).toBeNull()
  })
})
