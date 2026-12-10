import type { TFunction } from 'i18next'

/** Maps Supabase Auth error messages to friendly, translated text. */
export function authErrorMessage(message: string | null, t: TFunction): string | null {
  if (!message) return null
  const normalized = message.toLowerCase()
  if (normalized.includes('not configured')) return t('account.notConfigured')
  if (normalized.includes('invalid login credentials')) return t('account.invalidCredentials')
  if (normalized.includes('already registered') || normalized.includes('already exists')) {
    return t('account.emailInUse')
  }
  if (normalized.includes('password should be') || normalized.includes('weak password')) {
    return t('account.passwordTooShort')
  }
  if (
    normalized.includes('failed to fetch') ||
    normalized.includes('load failed') ||
    normalized.includes('network')
  ) {
    return t('account.networkError')
  }
  if (normalized.includes('email rate limit')) return t('account.emailRateLimited')
  if (normalized.includes('rate limit') || normalized.includes('too many')) {
    return t('account.rateLimited')
  }
  return t('account.signInUnavailable')
}
