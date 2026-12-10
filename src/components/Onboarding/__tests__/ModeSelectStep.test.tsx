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

import { useAppStore } from '../../../stores/appStore'
import { useAuthStore } from '../../../stores/authStore'
import { ModeSelectStep } from '../ModeSelectStep'

beforeEach(() => {
  useAppStore.setState({ onboardingMode: null })
  useAuthStore.setState({ user: null })
})
afterEach(cleanup)

describe('ModeSelectStep', () => {
  it('offers OpenRouter first and selects it', () => {
    render(<ModeSelectStep />)
    const options = screen.getAllByRole('radio')
    expect(options[0]).toHaveAccessibleName(/onboarding.mode.openrouterTitle/)
    fireEvent.click(options[0])
    expect(useAppStore.getState().onboardingMode).toBe('byok')
  })

  it('selects the private on-device mode', () => {
    render(<ModeSelectStep />)
    fireEvent.click(screen.getByRole('radio', { name: /onboarding.mode.localTitle/ }))
    expect(useAppStore.getState().onboardingMode).toBe('local')
  })

  it('shows Next Borno Cloud as coming soon with the Supabase account status', () => {
    useAuthStore.setState({
      user: { id: 'u', email: 'rahim@example.test', name: null, emailVerified: true },
    })
    render(<ModeSelectStep />)
    const cloud = screen.getByRole('radio', { name: /onboarding.mode.cloudTitle/ })
    expect(cloud).toBeDisabled()
    expect(cloud).toHaveTextContent('onboarding.mode.comingSoon')
    expect(cloud).toHaveTextContent('onboarding.mode.cloudAccountReady:rahim@example.test')
    fireEvent.click(cloud)
    expect(useAppStore.getState().onboardingMode).toBeNull()
  })
})
