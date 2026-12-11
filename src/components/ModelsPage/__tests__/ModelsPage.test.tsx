import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { ModelsPage } from '../index'

vi.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key }),
}))
vi.mock('../../Settings/SttPane', () => ({
  SttPane: () => <div data-testid="speech-config" />,
}))
vi.mock('../../Settings/LlmPane', () => ({
  LlmPane: ({
    grouped,
    section = 'connection',
  }: {
    grouped?: boolean
    section?: 'connection' | 'processing'
  }) =>
    section === 'connection' ? (
      <section
        aria-label="modelsPage.aiModel"
        data-testid="polish-config"
        data-grouped={grouped}
      />
    ) : (
      <section aria-label="modelsPage.textProcessing" />
    ),
}))
vi.mock('../../../stores/authStore', () => ({
  hasManagedCloudAccess: () => false,
  useAuthStore: (selector: (state: { user: null }) => unknown) => selector({ user: null }),
}))
vi.mock('../../../stores/profileStore', () => ({
  useProfileStore: (selector: (state: { profile: null; load: () => Promise<void> }) => unknown) =>
    selector({ profile: null, load: async () => undefined }),
}))
vi.mock('../../Settings/shared/useAutoSaveConfig', () => ({
  useAutoSaveConfig: vi.fn(),
}))

afterEach(() => {
  cleanup()
  window.location.hash = ''
})

describe('models studio page', () => {
  it('keeps a single page title and opens speech configuration by default', () => {
    render(<ModelsPage />)
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1)
    expect(screen.getByRole('region', { name: 'settings.speechRecognition' })).toContainElement(
      screen.getByTestId('speech-config'),
    )
    expect(screen.queryByRole('region', { name: 'modelsPage.aiModel' })).toBeNull()
    expect(screen.queryByText('modelsPage.description')).toBeNull()
  })

  it('switches stages into writing and processing configuration', () => {
    render(<ModelsPage />)
    const tabs = screen.getByRole('tablist', { name: 'nav.models' })
    fireEvent.click(within(tabs).getByRole('tab', { name: /modelsPage.pipelineWriting/ }))
    expect(screen.getByRole('region', { name: 'modelsPage.aiModel' })).toHaveAttribute(
      'data-grouped',
      'true',
    )
    fireEvent.click(within(tabs).getByRole('tab', { name: /modelsPage.pipelineProcessing/ }))
    expect(screen.getByRole('region', { name: 'modelsPage.textProcessing' })).toBeInTheDocument()
  })

  it('opens the existing upgrade route from the cloud entry', () => {
    render(<ModelsPage />)
    fireEvent.click(screen.getByRole('button', { name: 'nav.upgrade' }))
    expect(window.location.hash).toBe('#/upgrade')
  })
})
