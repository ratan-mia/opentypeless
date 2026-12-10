import { describe, expect, it, vi } from 'vitest'
import type { SupabaseClient } from '@supabase/supabase-js'
import {
  NextBornoAuthError,
  beginOAuthSignIn,
  completeAuthCallback,
  isAuthCallbackUrl,
  signInWithEmail,
  signUpWithEmail,
  toNextBornoUser,
} from '../nextBornoAuth'
import { AUTH_REDIRECT_URL, isSupabaseConfigured } from '../supabase'

const session = {
  access_token: 'a',
  refresh_token: 'r',
  user: {
    id: 'u1',
    email: 'user@example.com',
    email_confirmed_at: '2026-12-11T00:00:00Z',
    user_metadata: { full_name: 'Rahim Uddin' },
  },
}

function fakeClient(auth: Record<string, unknown>): SupabaseClient {
  return { auth } as unknown as SupabaseClient
}

describe('supabase configuration', () => {
  it('requires an https URL and a key', () => {
    expect(isSupabaseConfigured('', 'k')).toBe(false)
    expect(isSupabaseConfigured('https://x.supabase.co', '')).toBe(false)
    expect(isSupabaseConfigured('http://x.supabase.co', 'k')).toBe(false)
    expect(isSupabaseConfigured('https://x.supabase.co', 'k')).toBe(true)
  })
})

describe('next borno auth', () => {
  it('maps a session to a user', () => {
    expect(toNextBornoUser(session as never)).toEqual({
      id: 'u1',
      email: 'user@example.com',
      name: 'Rahim Uddin',
      emailVerified: true,
    })
    expect(toNextBornoUser(null)).toBeNull()
  })

  it('signs in with email and surfaces provider errors', async () => {
    const ok = fakeClient({
      signInWithPassword: vi.fn().mockResolvedValue({ data: { session }, error: null }),
    })
    await expect(signInWithEmail('a@b.c', 'pw', ok)).resolves.toBe(session)

    const bad = fakeClient({
      signInWithPassword: vi
        .fn()
        .mockResolvedValue({ data: { session: null }, error: { message: 'Invalid login' } }),
    })
    await expect(signInWithEmail('a@b.c', 'pw', bad)).rejects.toThrow('Invalid login')
  })

  it('sends the deep link as the sign-up confirmation redirect', async () => {
    const signUp = vi.fn().mockResolvedValue({ data: { session: null }, error: null })
    await expect(signUpWithEmail('a@b.c', 'pw', 'Name', fakeClient({ signUp }))).resolves.toBeNull()
    expect(signUp).toHaveBeenCalledWith({
      email: 'a@b.c',
      password: 'pw',
      options: { emailRedirectTo: AUTH_REDIRECT_URL, data: { full_name: 'Name' } },
    })
  })

  it('starts OAuth without redirecting the webview', async () => {
    const signInWithOAuth = vi
      .fn()
      .mockResolvedValue({ data: { url: 'https://auth.example/authorize' }, error: null })
    await expect(beginOAuthSignIn('google', fakeClient({ signInWithOAuth }))).resolves.toBe(
      'https://auth.example/authorize',
    )
    expect(signInWithOAuth).toHaveBeenCalledWith({
      provider: 'google',
      options: { redirectTo: AUTH_REDIRECT_URL, skipBrowserRedirect: true },
    })
  })

  it('recognises only nextborno auth callbacks', () => {
    expect(isAuthCallbackUrl('nextborno://auth/callback?code=1')).toBe(true)
    expect(isAuthCallbackUrl('nextborno://checkout/success')).toBe(false)
    expect(isAuthCallbackUrl('https://evil.example/auth/callback?code=1')).toBe(false)
    expect(isAuthCallbackUrl('not a url')).toBe(false)
  })

  it('exchanges the callback code for a session', async () => {
    const exchangeCodeForSession = vi.fn().mockResolvedValue({ data: { session }, error: null })
    const client = fakeClient({ exchangeCodeForSession })
    await expect(completeAuthCallback('nextborno://auth/callback?code=abc', client)).resolves.toBe(
      session,
    )
    expect(exchangeCodeForSession).toHaveBeenCalledWith('abc')
  })

  it('rejects callbacks without a code or with a provider error', async () => {
    const client = fakeClient({ exchangeCodeForSession: vi.fn() })
    await expect(completeAuthCallback('nextborno://auth/callback', client)).rejects.toBeInstanceOf(
      NextBornoAuthError,
    )
    await expect(
      completeAuthCallback('nextborno://auth/callback?error=access_denied', client),
    ).rejects.toThrow('access_denied')
  })
})

describe('test isolation', () => {
  it('never creates a real Supabase client during unit tests', async () => {
    const { getSupabase, __setSupabaseClientForTests } = await import('../supabase')
    __setSupabaseClientForTests(null)
    expect(getSupabase()).toBeNull()
  })
})
