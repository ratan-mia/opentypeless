import { expect, it } from 'vitest'
import accountSource from '../index.tsx?raw'
import onboardingSource from '../../Onboarding/AccountStep.tsx?raw'
import panelSource from '../../Auth/SignInPanel.tsx?raw'

it('uses one branded sign-in panel in both desktop entry points', () => {
  expect(accountSource).toContain('<SignInPanel />')
  expect(onboardingSource).toContain('<SignInPanel variant="onboarding" />')
  expect(panelSource).toContain('data-auth-heading')
  expect(panelSource).toContain('<AppLogo size={48}')
  expect(panelSource).toContain('account-auth-onboarding')
})

it('does not present decorative fake progress or heavy shadows during authentication', () => {
  for (const source of [panelSource, onboardingSource]) {
    expect(source).not.toContain('shimmer-sweep')
    expect(source).not.toContain('soft-pulse')
    expect(source).not.toContain('0 10px 40px')
  }
})

it('signs up inside the app instead of sending people to a website', () => {
  expect(panelSource).toContain("t('account.createAccount')")
  expect(panelSource).not.toContain('signUpInBrowser')
})
