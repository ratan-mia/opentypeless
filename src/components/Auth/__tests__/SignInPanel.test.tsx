import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({
    t: (key: string, values?: Record<string, string>) =>
      values?.email ? `${key}:${values.email}` : key,
    i18n: { language: 'en' },
  }),
}))
vi.mock('@tauri-apps/plugin-clipboard-manager', () => ({ readText: vi.fn() }))
vi.mock('@tauri-apps/plugin-opener', () => ({ openUrl: vi.fn() }))

import { useAuthStore } from '../../../stores/authStore'
import { PasswordRecoveryPanel, SignInPanel } from '../SignInPanel'

const actions = {
  signIn: vi.fn(),
  signUp: vi.fn(),
  startOAuth: vi.fn(),
  requestPasswordReset: vi.fn(),
  completePasswordRecovery: vi.fn(),
}

beforeEach(() => {
  vi.clearAllMocks()
  for (const fn of Object.values(actions)) fn.mockResolvedValue(undefined)
  useAuthStore.setState({ ...useAuthStore.getInitialState(), ...actions })
})
afterEach(cleanup)

function fill(label: string, value: string) {
  fireEvent.change(screen.getByLabelText(label), { target: { value } })
}

describe('SignInPanel', () => {
  it('signs in with email and password', () => {
    render(<SignInPanel />)
    fill('account.email', 'rahim@example.test')
    fill('account.password', 'secret123')
    fireEvent.submit(screen.getByLabelText('account.email').closest('form')!)
    expect(actions.signIn).toHaveBeenCalledWith('rahim@example.test', 'secret123')
  })

  it('creates an account with a name', () => {
    render(<SignInPanel />)
    fireEvent.click(screen.getByRole('button', { name: 'account.signUp' }))
    fill('account.name', 'Rahim')
    fill('account.email', 'rahim@example.test')
    fill('account.password', 'secret123')
    fireEvent.submit(screen.getByLabelText('account.email').closest('form')!)
    expect(actions.signUp).toHaveBeenCalledWith('rahim@example.test', 'secret123', 'Rahim')
  })

  it('rejects a short password before calling Supabase', () => {
    render(<SignInPanel />)
    fireEvent.click(screen.getByRole('button', { name: 'account.signUp' }))
    fill('account.email', 'rahim@example.test')
    fill('account.password', 'short')
    fireEvent.submit(screen.getByLabelText('account.email').closest('form')!)
    expect(actions.signUp).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('account.passwordTooShort')
  })

  it('starts Google and GitHub sign-in', () => {
    render(<SignInPanel />)
    fireEvent.click(screen.getByRole('button', { name: /account.continueWithGoogle/ }))
    fireEvent.click(screen.getByRole('button', { name: /account.continueWithGithub/ }))
    expect(actions.startOAuth).toHaveBeenNthCalledWith(1, 'google')
    expect(actions.startOAuth).toHaveBeenNthCalledWith(2, 'github')
  })

  it('maps Supabase errors to friendly text', () => {
    useAuthStore.setState({ error: 'Invalid login credentials' })
    render(<SignInPanel />)
    expect(screen.getByRole('alert')).toHaveTextContent('account.invalidCredentials')
  })

  it('shows the confirmation screen while an email waits to be verified', () => {
    useAuthStore.setState({ emailVerificationPending: true, pendingEmail: 'new@b.test' })
    render(<SignInPanel />)
    expect(screen.getByTestId('auth-verify-email')).toHaveTextContent(
      'account.confirmationSent:new@b.test',
    )
  })

  it('sends a reset link and confirms it', async () => {
    render(<SignInPanel />)
    fireEvent.click(screen.getByRole('button', { name: 'account.forgotPassword' }))
    fill('account.email', 'rahim@example.test')
    fireEvent.submit(screen.getByLabelText('account.email').closest('form')!)
    expect(actions.requestPasswordReset).toHaveBeenCalledWith('rahim@example.test')
    expect(await screen.findByTestId('auth-reset-sent')).toBeInTheDocument()
  })
})

describe('PasswordRecoveryPanel', () => {
  it('requires matching passwords', () => {
    render(<PasswordRecoveryPanel />)
    fill('account.newPassword', 'brand-new-pass')
    fill('account.confirmPassword', 'different-pass')
    fireEvent.click(screen.getByRole('button', { name: 'account.resetPassword' }))
    expect(actions.completePasswordRecovery).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('account.passwordMismatch')

    fill('account.confirmPassword', 'brand-new-pass')
    fireEvent.click(screen.getByRole('button', { name: 'account.resetPassword' }))
    expect(actions.completePasswordRecovery).toHaveBeenCalledWith('brand-new-pass')
  })
})

describe('auth error text', () => {
  it('explains the Supabase email sending limit separately', () => {
    useAuthStore.setState({ error: 'email rate limit exceeded' })
    render(<SignInPanel />)
    expect(screen.getByRole('alert')).toHaveTextContent('account.emailRateLimited')
  })
})
