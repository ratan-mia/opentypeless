import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

vi.mock('react-i18next', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-i18next')>()),
  useTranslation: () => ({ t: (key: string) => key, i18n: { language: 'en' } }),
}))

import { useProfileStore } from '../../../stores/profileStore'
import { ProfileSection } from '../ProfileSection'

const save = vi.fn()
const profile = {
  id: 'u1',
  full_name: 'Rahim Uddin',
  preferred_name: null,
  current_designation: null,
  company: null,
  location: null,
  preferred_language: 'en',
  linkedin_url: null,
  portfolio_url: null,
  professional_summary: null,
} as never

beforeEach(() => {
  save.mockReset().mockResolvedValue(undefined)
  useProfileStore.setState({ profile, loading: false, saving: false, error: null, save })
})
afterEach(cleanup)

describe('ProfileSection', () => {
  it('shows the stored profile and saves only changed fields', () => {
    render(<ProfileSection />)
    expect(screen.getByLabelText('account.profile.fullName')).toHaveValue('Rahim Uddin')
    const button = screen.getByRole('button', { name: 'account.profile.save' })
    expect(button).toBeDisabled()
    fireEvent.change(screen.getByLabelText('account.profile.location'), {
      target: { value: 'Dhaka' },
    })
    fireEvent.change(screen.getByLabelText('account.profile.language'), {
      target: { value: 'bn' },
    })
    fireEvent.click(button)
    expect(save).toHaveBeenCalledWith({ location: 'Dhaka', preferred_language: 'bn' })
  })

  it('rejects links that are not web addresses', () => {
    render(<ProfileSection />)
    fireEvent.change(screen.getByLabelText('account.profile.linkedin'), {
      target: { value: 'linkedin.com/in/rahim' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'account.profile.save' }))
    expect(save).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('account.profile.invalidUrl')
  })

  it('explains when the profile cannot be loaded', () => {
    useProfileStore.setState({ profile: null, error: 'offline' })
    render(<ProfileSection />)
    expect(screen.getByRole('alert')).toHaveTextContent('account.profile.loadFailed')
  })
})
