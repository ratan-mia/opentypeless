import { useState, type FormEvent } from 'react'
import { useTranslation } from 'react-i18next'
import { ClipboardCheck, Loader2, Mail, ShieldCheck } from 'lucide-react'
import { readText } from '@tauri-apps/plugin-clipboard-manager'
import { isSupabaseConfigured } from '../../lib/supabase'
import { useAuthStore } from '../../stores/authStore'
import { handleDeepLinkUrl } from '../../lib/deep-link'
import { AppLogo } from '../shared/AppLogo'
import { PasswordField } from '../AccountPage/PasswordField'
import { GitHubIcon, GoogleIcon } from './ProviderIcons'
import { authErrorMessage } from './authErrors'

type Mode = 'signin' | 'signup' | 'forgot' | 'resetSent'

const MIN_PASSWORD = 8
const MAX_PASSWORD = 128

/**
 * Next Borno sign-in, used on the Account page and in onboarding.
 * Email + password and Google / GitHub sign-in through Supabase Auth.
 */
export function SignInPanel({ variant = 'page' }: { variant?: 'page' | 'onboarding' }) {
  const { t } = useTranslation()
  const {
    loading,
    error,
    emailVerificationPending,
    pendingEmail,
    oauthPending,
    signIn,
    signUp,
    startOAuth,
    cancelOAuth,
    resendVerification,
    requestPasswordReset,
  } = useAuthStore()
  const [mode, setMode] = useState<Mode>('signin')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)
  const [resent, setResent] = useState(false)

  const shownError = localError ?? authErrorMessage(error, t)
  const containerClass = `account-auth account-auth-form text-[14px]${
    variant === 'onboarding' ? ' account-auth-onboarding' : ''
  }`

  const switchMode = (next: Mode) => {
    setMode(next)
    setLocalError(null)
    useAuthStore.setState({ error: null })
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    setLocalError(null)
    try {
      if (mode === 'forgot') {
        await requestPasswordReset(email)
        setMode('resetSent')
        return
      }
      if (mode === 'signup') {
        if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
          setLocalError(t('account.passwordTooShort'))
          return
        }
        await signUp(email, password, name)
        return
      }
      await signIn(email, password)
    } catch {
      // The store holds the error; it is shown below the form.
    }
  }

  if (oauthPending) {
    return (
      <div className={`${containerClass} text-center`} data-testid="auth-oauth-pending">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[12px] bg-bg-secondary">
          {oauthPending === 'google' ? <GoogleIcon size={24} /> : <GitHubIcon size={24} />}
        </div>
        <div className="space-y-1.5">
          <p className="text-[15px] font-medium text-text-primary">
            {t('account.oauthPendingTitle')}
          </p>
          <p className="text-[12px] text-text-secondary">{t('account.oauthPendingDesc')}</p>
        </div>
        <Loader2
          size={18}
          className="mx-auto animate-spin text-accent motion-reduce:animate-none"
          aria-hidden="true"
        />
        <p className="text-[11px] leading-relaxed text-text-tertiary">
          {t('account.oauthPendingHint')}
        </p>
        {shownError && <p className="text-[12px] text-error">{shownError}</p>}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={async () => {
              setLocalError(null)
              try {
                const handled = await handleDeepLinkUrl((await readText()).trim())
                if (!handled) setLocalError(t('account.oauthClipboardInvalid'))
              } catch {
                setLocalError(t('account.oauthClipboardInvalid'))
              }
            }}
            className="btn-outline inline-flex min-h-10 items-center justify-center gap-2 px-4"
          >
            <ClipboardCheck size={14} aria-hidden="true" />
            {t('account.completeFromClipboard')}
          </button>
          <button type="button" onClick={cancelOAuth} className="btn-outline min-h-10 px-4">
            {t('account.cancel')}
          </button>
        </div>
      </div>
    )
  }

  if (emailVerificationPending) {
    return (
      <div className={`${containerClass} text-center`} data-testid="auth-verify-email">
        <Mail size={32} className="mx-auto text-text-secondary" aria-hidden="true" />
        <h2 className="text-[16px] font-semibold text-text-primary">
          {t('account.verifyEmailTitle')}
        </h2>
        <p className="text-text-secondary">
          {t('account.confirmationSent', { email: pendingEmail ?? '' })}
        </p>
        {resent && (
          <p className="text-[12px] text-text-secondary">{t('account.verificationResent')}</p>
        )}
        {shownError && <p className="text-[12px] text-error">{shownError}</p>}
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={loading}
            onClick={async () => {
              try {
                await resendVerification()
                setResent(true)
              } catch {
                setResent(false)
              }
            }}
            className="btn-primary min-h-10 px-4 disabled:opacity-50"
          >
            {loading ? t('account.sending') : t('account.resendVerification')}
          </button>
          <button
            type="button"
            onClick={() => {
              setResent(false)
              useAuthStore.setState({ emailVerificationPending: false, pendingEmail: null })
              switchMode('signin')
            }}
            className="btn-outline min-h-10 px-4"
          >
            {t('account.backToSignIn')}
          </button>
        </div>
      </div>
    )
  }

  if (mode === 'resetSent') {
    return (
      <div className={`${containerClass} text-center`} data-testid="auth-reset-sent">
        <Mail size={32} className="mx-auto text-text-secondary" aria-hidden="true" />
        <h2 className="text-[16px] font-semibold text-text-primary">
          {t('account.resetLinkSent')}
        </h2>
        <p className="text-text-secondary">{t('account.resetLinkSentDesc')}</p>
        <button
          type="button"
          onClick={() => switchMode('signin')}
          className="btn-outline min-h-10 px-4"
        >
          {t('account.backToSignIn')}
        </button>
      </div>
    )
  }

  const heading =
    mode === 'signup'
      ? t('account.createAccount')
      : mode === 'forgot'
        ? t('account.forgotPasswordTitle')
        : t('account.signIn')
  const subheading =
    mode === 'signup'
      ? t('account.createAccountSubtitle')
      : mode === 'forgot'
        ? t('account.forgotPasswordDescription')
        : t('account.subtitle')
  const submitLabel =
    mode === 'signup'
      ? t('account.createAccount')
      : mode === 'forgot'
        ? t('account.sendResetLink')
        : t('account.signIn')

  return (
    <div className={containerClass}>
      <div data-auth-heading className="mb-2">
        <div className="mb-4 flex justify-center">
          <AppLogo size={48} />
        </div>
        <h1 className="text-[30px] font-medium leading-[34px] text-text-primary">{heading}</h1>
        <p className="mt-2 text-[16px] leading-5 text-text-secondary">{subheading}</p>
        {!isSupabaseConfigured() && (
          <p className="mt-2 text-[12px] leading-5 text-error">{t('account.supabaseNotConfigured')}</p>
        )}
      </div>

      <form onSubmit={submit} className="space-y-3">
        {mode === 'signup' && (
          <label className="block text-[13px] text-text-secondary">
            {t('account.name')}
            <input
              type="text"
              autoComplete="name"
              placeholder={t('onboarding.account.namePlaceholder')}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="field-control mt-2"
            />
          </label>
        )}
        <label className="block text-[13px] text-text-secondary">
          {t('account.email')}
          <input
            type="email"
            autoComplete="email"
            placeholder={t('onboarding.account.emailPlaceholder')}
            value={email}
            onChange={(e) => {
              setEmail(e.target.value)
              useAuthStore.setState({ error: null })
            }}
            className="field-control mt-2"
            required
          />
        </label>
        {mode !== 'forgot' && (
          <PasswordField
            label={t('account.password')}
            value={password}
            onChange={(value) => {
              setPassword(value)
              setLocalError(null)
              useAuthStore.setState({ error: null })
            }}
            autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            minLength={mode === 'signup' ? MIN_PASSWORD : undefined}
            showLabel
          />
        )}
        {mode === 'signin' && (
          <div className="text-right">
            <button
              type="button"
              onClick={() => switchMode('forgot')}
              className="cursor-pointer border-none bg-transparent p-0 text-[12px] text-accent hover:underline"
            >
              {t('account.forgotPassword')}
            </button>
          </div>
        )}
        {shownError && (
          <p role="alert" className="text-[12px] text-error [overflow-wrap:anywhere]">
            {shownError}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] border-none bg-accent py-2 text-[13px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
          {submitLabel}
        </button>
      </form>

      {mode === 'forgot' ? (
        <button
          type="button"
          onClick={() => switchMode('signin')}
          className="w-full cursor-pointer border-none bg-transparent py-2 text-[12px] text-accent hover:underline"
        >
          {t('account.backToSignIn')}
        </button>
      ) : (
        <>
          <div data-auth-divider className="flex items-center gap-3">
            <div className="h-px flex-1 bg-border" />
            <span className="text-[12px] text-text-tertiary">{t('account.orContinueWith')}</span>
            <div className="h-px flex-1 bg-border" />
          </div>
          <div className="account-provider-actions space-y-2">
            {(['google', 'github'] as const).map((provider) => (
              <button
                key={provider}
                type="button"
                onClick={() => void startOAuth(provider).catch(() => {})}
                className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-[8px] border border-border bg-transparent py-2 text-[13px] font-medium text-text-primary transition-colors hover:bg-bg-secondary"
              >
                {provider === 'google' ? <GoogleIcon /> : <GitHubIcon />}
                {provider === 'google'
                  ? t('account.continueWithGoogle')
                  : t('account.continueWithGithub')}
              </button>
            ))}
          </div>
          <p className="text-center text-[12px] text-text-secondary">
            {mode === 'signup' ? t('account.haveAccount') : t('account.noAccount')}{' '}
            <button
              type="button"
              onClick={() => switchMode(mode === 'signup' ? 'signin' : 'signup')}
              className="cursor-pointer border-none bg-transparent p-0 text-[12px] font-medium text-accent hover:underline"
            >
              {mode === 'signup' ? t('account.signIn') : t('account.signUp')}
            </button>
          </p>
          <p className="flex items-center justify-center gap-1.5 text-[11px] text-text-tertiary">
            <ShieldCheck size={12} aria-hidden="true" />
            {t('account.localFirstNote')}
          </p>
        </>
      )}
    </div>
  )
}

/** Shown after a password-reset link is opened: the user picks a new password. */
export function PasswordRecoveryPanel() {
  const { t } = useTranslation()
  const { loading, error, completePasswordRecovery } = useAuthStore()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [localError, setLocalError] = useState<string | null>(null)
  const shownError = localError ?? authErrorMessage(error, t)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (password.length < MIN_PASSWORD || password.length > MAX_PASSWORD) {
      setLocalError(t('account.passwordTooShort'))
      return
    }
    if (password !== confirm) {
      setLocalError(t('account.passwordMismatch'))
      return
    }
    setLocalError(null)
    try {
      await completePasswordRecovery(password)
    } catch {
      // Error shown from the store.
    }
  }

  return (
    <div className="account-auth account-auth-form text-[14px]" data-testid="auth-recovery">
      <div data-auth-heading className="mb-2">
        <h1 className="text-[24px] font-medium leading-8 text-text-primary">
          {t('account.recoveryTitle')}
        </h1>
      </div>
      <form onSubmit={submit} className="space-y-3">
        <PasswordField
          label={t('account.newPassword')}
          value={password}
          onChange={setPassword}
          autoComplete="new-password"
          minLength={MIN_PASSWORD}
          showLabel
        />
        <PasswordField
          label={t('account.confirmPassword')}
          value={confirm}
          onChange={setConfirm}
          autoComplete="new-password"
          minLength={MIN_PASSWORD}
          showLabel
        />
        {shownError && (
          <p role="alert" className="text-[12px] text-error">
            {shownError}
          </p>
        )}
        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-[8px] border-none bg-accent py-2 text-[13px] font-medium text-white disabled:opacity-50"
        >
          {loading && <Loader2 size={14} className="animate-spin" aria-hidden="true" />}
          {t('account.resetPassword')}
        </button>
      </form>
    </div>
  )
}
