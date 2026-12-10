import { create } from 'zustand'
import type { Session } from '@supabase/supabase-js'
import { openUrl } from '@tauri-apps/plugin-opener'
import type {
  BillingProvider,
  LicenseStatus,
  QuotaModel,
  SubscriptionPlan,
  SubscriptionSource,
} from '../lib/api'
import { isActiveCloudPlan } from '../lib/constants'
import { isLastKnownSubscriptionUsable } from '../lib/last-known-subscription'
import type { AskWebSearchCapability } from '../lib/askWebSearchCapability'
import {
  beginOAuthSignIn,
  completeAuthCallback,
  getCurrentSession,
  hasPasswordIdentity,
  onAuthChange,
  requestPasswordReset as sendPasswordReset,
  resendSignupConfirmation,
  signInWithEmail,
  signOut as supabaseSignOut,
  signUpWithEmail,
  toNextBornoUser,
  updatePassword,
  type OAuthProviderId,
} from '../lib/nextBornoAuth'

/**
 * Next Borno account state, backed by Supabase Auth.
 *
 * The subscription / quota fields are kept so existing screens keep compiling;
 * Next Borno has no managed cloud plan yet, so they always hold the free defaults.
 */

export interface AuthUser {
  id: string
  email: string
  name: string | null
  emailVerified: boolean
}

export type CredentialCapability = 'unknown' | 'present' | 'none'
export type SubscriptionRefreshState = 'unknown' | 'fresh' | 'stale' | 'unavailable'
export type OAuthPending = OAuthProviderId | null

interface AuthState {
  user: AuthUser | null
  plan: SubscriptionPlan
  source: SubscriptionSource
  displayName: string
  subscriptionEnd: string | null
  subscriptionStatus: string | null
  licenseStatus: LicenseStatus | null
  billingProvider: BillingProvider
  cancelAtPeriodEnd: boolean
  canManageBilling: boolean
  canMigrateToStripe: boolean
  quotaModel: QuotaModel
  quotaDataAvailable?: boolean
  credentialCapability: CredentialCapability
  subscriptionRefreshState: SubscriptionRefreshState
  subscriptionRefreshLoading: boolean
  subscriptionLastVerifiedAt: string | null
  subscriptionRefreshError: string | null
  askWebSearchCapability: AskWebSearchCapability | null
  askWebSearchAccountId: string | null
  displayWordsUsedEstimate: number
  displayWordsLimit: number
  displayWordsResetAt: string | null
  sttSecondsUsed: number
  sttSecondsLimit: number
  llmTokensUsed: number
  llmTokensLimit: number
  cloudWordsUsed: number
  cloudWordsLimit: number
  cloudWordsResetAt: string | null
  byokUnlimited: boolean

  loading: boolean
  error: string | null
  emailVerificationPending: boolean
  pendingEmail: string | null
  /** Set while the browser is open for Google / GitHub sign-in. */
  oauthPending: OAuthPending
  /** True after a password-reset link was opened: the user must choose a new password. */
  passwordRecovery: boolean

  checkoutPending: boolean
  subscriptionRefreshedAt: number | null

  initialize: () => Promise<void>
  signIn: (email: string, password: string) => Promise<void>
  signUp: (email: string, password: string, name: string) => Promise<void>
  startOAuth: (provider: OAuthProviderId) => Promise<void>
  cancelOAuth: () => void
  completeCallback: (url: string) => Promise<boolean>
  resendVerification: () => Promise<void>
  requestPasswordReset: (email: string, locale?: string) => Promise<void>
  completePasswordRecovery: (newPassword: string) => Promise<void>
  refreshCredentialCapability: () => Promise<void>
  changePassword: (currentPassword: string | null, newPassword: string) => Promise<void>
  invalidateCloudSession: () => Promise<void>
  signOut: () => Promise<void>
  refreshSubscription: () => Promise<void>
  /** Legacy OpenTypeless deep-link token hand-off; not used by Supabase. */
  handleDeepLinkToken: (
    token: string,
    isCurrentOwner?: () => boolean,
    signal?: AbortSignal,
  ) => Promise<void>
}

/** Kept for screens that still read plan fields; Next Borno currently always has the free defaults. */
export function hasManagedCloudAccess(
  state: Pick<AuthState, 'plan' | 'source' | 'cloudWordsLimit' | 'licenseStatus'> &
    Partial<Pick<AuthState, 'subscriptionRefreshState' | 'subscriptionLastVerifiedAt'>>,
): boolean {
  if (state.subscriptionRefreshState === 'unavailable') return false
  if (
    state.subscriptionRefreshState === 'stale' &&
    !isLastKnownSubscriptionUsable(state.subscriptionLastVerifiedAt ?? null)
  ) {
    return false
  }
  if (state.licenseStatus === 'refunded' || state.licenseStatus === 'deactivated') return false
  if (state.source === 'appsumo') {
    return state.cloudWordsLimit > 0 && state.licenseStatus === 'active'
  }
  if (state.source === 'lifetime') {
    return state.cloudWordsLimit > 0 || state.plan === 'lifetime_starter'
  }
  if ((state.source === 'creem' || state.source === 'stripe') && state.cloudWordsLimit > 0) {
    return true
  }
  return isActiveCloudPlan(state.plan)
}

const freePlanState = {
  plan: 'free' as SubscriptionPlan,
  source: 'free' as SubscriptionSource,
  displayName: 'Free',
  subscriptionEnd: null,
  subscriptionStatus: null,
  licenseStatus: null,
  billingProvider: null as BillingProvider,
  cancelAtPeriodEnd: false,
  canManageBilling: false,
  canMigrateToStripe: false,
  quotaModel: 'legacy_dual_meter' as QuotaModel,
  subscriptionRefreshState: 'unknown' as SubscriptionRefreshState,
  subscriptionRefreshLoading: false,
  subscriptionLastVerifiedAt: null,
  subscriptionRefreshError: null,
  askWebSearchCapability: null,
  askWebSearchAccountId: null,
  displayWordsUsedEstimate: 0,
  displayWordsLimit: 0,
  displayWordsResetAt: null,
  sttSecondsUsed: 0,
  sttSecondsLimit: 0,
  llmTokensUsed: 0,
  llmTokensLimit: 0,
  cloudWordsUsed: 0,
  cloudWordsLimit: 0,
  cloudWordsResetAt: null,
  byokUnlimited: true,
  checkoutPending: false,
  subscriptionRefreshedAt: null,
}

function userFromSession(session: Session | null): AuthUser | null {
  const user = toNextBornoUser(session)
  if (!user) return null
  return {
    id: user.id,
    email: user.email ?? '',
    name: user.name,
    emailVerified: user.emailVerified,
  }
}

function messageOf(error: unknown): string {
  return error instanceof Error ? error.message : String(error)
}

function isUnconfirmedEmailError(message: string): boolean {
  return /email not confirmed/i.test(message)
}

let unsubscribeAuthChange: (() => void) | null = null

export const useAuthStore = create<AuthState>((set, get) => {
  const applySession = (session: Session | null) => {
    const user = userFromSession(session)
    const previous = get().user
    set({
      user,
      credentialCapability: session
        ? hasPasswordIdentity(session)
          ? 'present'
          : 'none'
        : 'unknown',
      ...(user ? { emailVerificationPending: false, pendingEmail: null, oauthPending: null } : {}),
      ...(previous?.id !== user?.id ? freePlanState : {}),
    })
  }

  return {
    user: null,
    ...freePlanState,
    credentialCapability: 'unknown',
    loading: false,
    error: null,
    emailVerificationPending: false,
    pendingEmail: null,
    oauthPending: null,
    passwordRecovery: false,

    initialize: async () => {
      set({ loading: true, error: null })
      try {
        unsubscribeAuthChange?.()
        unsubscribeAuthChange = onAuthChange((event, session) => {
          if (event === 'PASSWORD_RECOVERY') set({ passwordRecovery: true })
          if (event === 'SIGNED_OUT') set({ passwordRecovery: false })
          applySession(session)
        })
        applySession(await getCurrentSession())
      } catch (error) {
        // An unconfigured build or an offline start leaves the user signed out.
        set({ error: messageOf(error) })
      } finally {
        set({ loading: false })
      }
    },

    signIn: async (email, password) => {
      set({ loading: true, error: null })
      try {
        applySession(await signInWithEmail(email.trim(), password))
      } catch (error) {
        const message = messageOf(error)
        if (isUnconfirmedEmailError(message)) {
          set({ emailVerificationPending: true, pendingEmail: email.trim() })
        } else {
          set({ error: message })
        }
        throw error
      } finally {
        set({ loading: false })
      }
    },

    signUp: async (email, password, name) => {
      set({ loading: true, error: null })
      try {
        const session = await signUpWithEmail(email.trim(), password, name.trim() || undefined)
        if (session) applySession(session)
        else set({ emailVerificationPending: true, pendingEmail: email.trim() })
      } catch (error) {
        set({ error: messageOf(error) })
        throw error
      } finally {
        set({ loading: false })
      }
    },

    startOAuth: async (provider) => {
      set({ error: null, oauthPending: provider })
      try {
        await openUrl(await beginOAuthSignIn(provider))
      } catch (error) {
        set({ error: messageOf(error), oauthPending: null })
        throw error
      }
    },

    cancelOAuth: () => set({ oauthPending: null }),

    completeCallback: async (url) => {
      set({ loading: true, error: null })
      try {
        applySession(await completeAuthCallback(url))
        return true
      } catch (error) {
        set({ error: messageOf(error), oauthPending: null })
        return false
      } finally {
        set({ loading: false })
      }
    },

    resendVerification: async () => {
      const email = get().pendingEmail
      if (!email) return
      set({ loading: true, error: null })
      try {
        await resendSignupConfirmation(email)
      } catch (error) {
        set({ error: messageOf(error) })
        throw error
      } finally {
        set({ loading: false })
      }
    },

    requestPasswordReset: async (email) => {
      set({ loading: true, error: null })
      try {
        await sendPasswordReset(email.trim())
      } catch (error) {
        set({ error: messageOf(error) })
        throw error
      } finally {
        set({ loading: false })
      }
    },

    completePasswordRecovery: async (newPassword) => {
      set({ loading: true, error: null })
      try {
        await updatePassword(newPassword)
        set({ passwordRecovery: false, credentialCapability: 'present' })
      } catch (error) {
        set({ error: messageOf(error) })
        throw error
      } finally {
        set({ loading: false })
      }
    },

    refreshCredentialCapability: async () => {
      const session = await getCurrentSession()
      set({ credentialCapability: hasPasswordIdentity(session) ? 'present' : 'none' })
    },

    changePassword: async (currentPassword, newPassword) => {
      const user = get().user
      if (!user) throw new Error('Not signed in')
      // Re-check the current password when the account already has one.
      if (currentPassword !== null) await signInWithEmail(user.email, currentPassword)
      await updatePassword(newPassword)
      set({ credentialCapability: 'present' })
    },

    invalidateCloudSession: async () => {
      await get().signOut()
    },

    signOut: async () => {
      try {
        await supabaseSignOut()
      } finally {
        set({
          user: null,
          ...freePlanState,
          credentialCapability: 'unknown',
          error: null,
          emailVerificationPending: false,
          pendingEmail: null,
          oauthPending: null,
          passwordRecovery: false,
        })
      }
    },

    refreshSubscription: async () => {},

    handleDeepLinkToken: async () => {
      throw new Error('Legacy sign-in links are not supported')
    },
  }
})
