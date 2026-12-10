import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { AudioLines, UserRound } from 'lucide-react'
import { useAppStore } from '../../stores/appStore'
import { SttPane } from '../Settings/SttPane'
import { LlmPane } from '../Settings/LlmPane'
import { SettingsSection } from '../Settings/shared/SettingsRow'
import { useAutoSaveConfig } from '../Settings/shared/useAutoSaveConfig'
import { PageContainer, PageHeader } from '../shared/Page'
import { hasManagedCloudAccess, useAuthStore } from '../../stores/authStore'
import { useProfileStore } from '../../stores/profileStore'
import { ProviderLogo } from '../shared/ProviderLogo'
import { useRoute } from '../../lib/router'

export function ModelsPage() {
  const { t } = useTranslation()
  const { navigate } = useRoute()
  const user = useAuthStore((state) => state.user)
  const cloudAccess = useAuthStore(hasManagedCloudAccess)
  const profile = useProfileStore((state) => state.profile)
  const loadProfile = useProfileStore((state) => state.load)
  const config = useAppStore((s) => s.config)
  const setSavedConfig = useAppStore((s) => s.setSavedConfig)
  useAutoSaveConfig()

  useEffect(() => {
    if (useAppStore.getState().savedConfig === null) setSavedConfig(config)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (user?.id) void loadProfile(user.id)
  }, [user?.id, loadProfile])

  const accountName =
    profile?.preferred_name?.trim() ||
    profile?.full_name?.trim() ||
    user?.name?.trim() ||
    user?.email ||
    ''

  return (
    <PageContainer>
      <div className="models-config max-w-[900px]">
        <PageHeader title={t('nav.models')} />

        <div className="mb-8 grid gap-3 sm:grid-cols-2">
          <div className="relative overflow-hidden rounded-[14px] border border-border-thin bg-[linear-gradient(135deg,color-mix(in_srgb,var(--color-accent)_12%,transparent),transparent_55%)] px-4 py-3.5">
            <div className="flex items-start gap-3">
              <ProviderLogo provider="openrouter" />
              <div className="min-w-0 flex-1">
                <div className="text-[14px] font-medium text-text-primary">
                  OpenRouter · {t('modelsPage.recommended')}
                </div>
                <p className="m-0 mt-1 text-[12px] leading-5 text-text-tertiary">
                  {t('modelsPage.openrouterSpeechHint')}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3 rounded-[14px] border border-border-thin bg-fill-thin px-4 py-3.5">
            <UserRound size={18} className="shrink-0 text-text-tertiary" strokeWidth={1.7} />
            <div className="min-w-0 flex-1">
              <div className="text-[14px] font-medium text-text-primary">
                {user
                  ? t('modelsPage.accountSignedIn', { name: accountName || user.email })
                  : t('modelsPage.accountSignedOut')}
              </div>
              <p className="m-0 mt-1 text-[12px] leading-5 text-text-tertiary">
                {cloudAccess
                  ? t('settings.sttProActive')
                  : t('modelsPage.cloudDescription')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate(user ? 'account' : 'upgrade')}
              className="btn-outline min-h-9 shrink-0 cursor-pointer px-3 text-[13px]"
            >
              {user ? t('modelsPage.accountOpen') : t('nav.upgrade')}
            </button>
          </div>
        </div>

        <SettingsSection
          id="models-speech"
          icon={AudioLines}
          title={t('settings.speechRecognition')}
        >
          <SttPane grouped />
        </SettingsSection>
        <LlmPane grouped />
      </div>
    </PageContainer>
  )
}
