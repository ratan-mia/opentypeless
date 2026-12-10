import type { Provider, Session, SupabaseClient } from '@supabase/supabase-js'
import { AUTH_REDIRECT_URL, getSupabase } from './supabase'

export type OAuthProviderId = Extract<Provider, 'google' | 'github'>

export interface NextBornoUser {
  id: string
  email: string | null
  name: string | null
  emailVerified: boolean
}

export class NextBornoAuthError extends Error {
  constructor(
    message: string,
    readonly code: 'not_configured' | 'invalid_callback' | 'provider_error',
  ) {
    super(message)
    this.name = 'NextBornoAuthError'
  }
}

function requireClient(client?: SupabaseClient | null): SupabaseClient {
  const resolved = client ?? getSupabase()
  if (!resolved) {
    throw new NextBornoAuthError('Next Borno account service is not configured', 'not_configured')
  }
  return resolved
}

function fail(error: { message: string } | null): void {
  if (error) throw new NextBornoAuthError(error.message, 'provider_error')
}

export function toNextBornoUser(session: Session | null): NextBornoUser | null {
  const user = session?.user
  if (!user) return null
  const metadata = (user.user_metadata ?? {}) as Record<string, unknown>
  const name =
    typeof metadata.full_name === 'string'
      ? metadata.full_name
      : typeof metadata.name === 'string'
        ? metadata.name
        : null
  return {
    id: user.id,
    email: user.email ?? null,
    name,
    emailVerified: Boolean(user.email_confirmed_at),
  }
}

export async function getCurrentSession(client?: SupabaseClient | null): Promise<Session | null> {
  const { data, error } = await requireClient(client).auth.getSession()
  fail(error)
  return data.session
}

export async function signInWithEmail(
  email: string,
  password: string,
  client?: SupabaseClient | null,
): Promise<Session> {
  const { data, error } = await requireClient(client).auth.signInWithPassword({ email, password })
  fail(error)
  if (!data.session) throw new NextBornoAuthError('No session returned', 'provider_error')
  return data.session
}

/** Returns the session when email confirmation is disabled, otherwise null (confirmation email sent). */
export async function signUpWithEmail(
  email: string,
  password: string,
  fullName?: string,
  client?: SupabaseClient | null,
): Promise<Session | null> {
  const { data, error } = await requireClient(client).auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: AUTH_REDIRECT_URL,
      data: fullName ? { full_name: fullName } : undefined,
    },
  })
  fail(error)
  return data.session
}

export async function requestPasswordReset(
  email: string,
  client?: SupabaseClient | null,
): Promise<void> {
  const { error } = await requireClient(client).auth.resetPasswordForEmail(email, {
    redirectTo: AUTH_REDIRECT_URL,
  })
  fail(error)
}

export async function updatePassword(
  password: string,
  client?: SupabaseClient | null,
): Promise<void> {
  const { error } = await requireClient(client).auth.updateUser({ password })
  fail(error)
}

/**
 * Starts OAuth in the system browser. The caller opens the returned URL;
 * the browser comes back through `nextborno://auth/callback?code=...`.
 */
export async function beginOAuthSignIn(
  provider: OAuthProviderId,
  client?: SupabaseClient | null,
): Promise<string> {
  const { data, error } = await requireClient(client).auth.signInWithOAuth({
    provider,
    options: { redirectTo: AUTH_REDIRECT_URL, skipBrowserRedirect: true },
  })
  fail(error)
  if (!data.url) throw new NextBornoAuthError('No authorization URL returned', 'provider_error')
  return data.url
}

/** True when a deep link is a Next Borno auth callback. */
export function isAuthCallbackUrl(raw: string): boolean {
  try {
    const url = new URL(raw)
    return url.protocol === 'nextborno:' && url.host === 'auth' && url.pathname === '/callback'
  } catch {
    return false
  }
}

/** Completes a PKCE callback deep link and returns the new session. */
export async function completeAuthCallback(
  raw: string,
  client?: SupabaseClient | null,
): Promise<Session> {
  if (!isAuthCallbackUrl(raw)) {
    throw new NextBornoAuthError('Not a Next Borno auth callback', 'invalid_callback')
  }
  const url = new URL(raw)
  const providerError = url.searchParams.get('error_description') ?? url.searchParams.get('error')
  if (providerError) throw new NextBornoAuthError(providerError, 'provider_error')
  const code = url.searchParams.get('code')
  if (!code) throw new NextBornoAuthError('Callback has no authorization code', 'invalid_callback')
  const { data, error } = await requireClient(client).auth.exchangeCodeForSession(code)
  fail(error)
  if (!data.session) throw new NextBornoAuthError('No session returned', 'provider_error')
  return data.session
}

export async function resendSignupConfirmation(
  email: string,
  client?: SupabaseClient | null,
): Promise<void> {
  const { error } = await requireClient(client).auth.resend({
    type: 'signup',
    email,
    options: { emailRedirectTo: AUTH_REDIRECT_URL },
  })
  fail(error)
}

/** True when the account has an email + password identity (not only Google/GitHub). */
export function hasPasswordIdentity(session: Session | null): boolean {
  return Boolean(session?.user?.identities?.some((identity) => identity.provider === 'email'))
}

export type AuthChangeEvent = 'SIGNED_IN' | 'SIGNED_OUT' | 'PASSWORD_RECOVERY' | 'OTHER'

/** Subscribes to session changes. Returns an unsubscribe function, or a no-op when unconfigured. */
export function onAuthChange(
  listener: (event: AuthChangeEvent, session: Session | null) => void,
  client?: SupabaseClient | null,
): () => void {
  const resolved = client ?? getSupabase()
  if (!resolved) return () => {}
  const { data } = resolved.auth.onAuthStateChange((event, session) => {
    const mapped: AuthChangeEvent =
      event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'PASSWORD_RECOVERY'
        ? event
        : 'OTHER'
    listener(mapped, session)
  })
  return () => data.subscription.unsubscribe()
}

export async function signOut(client?: SupabaseClient | null): Promise<void> {
  const { error } = await requireClient(client).auth.signOut()
  fail(error)
}
