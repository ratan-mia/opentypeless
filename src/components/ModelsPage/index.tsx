import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { AudioLines, Sparkles, SlidersHorizontal, UserRound, ArrowRight } from 'lucide-react'
import { useAppStore } from '../../stores/appStore'
import { SttPane } from '../Settings/SttPane'
import { LlmPane } from '../Settings/LlmPane'
import { useAutoSaveConfig } from '../Settings/shared/useAutoSaveConfig'
import { PageContainer } from '../shared/Page'
import { hasManagedCloudAccess, useAuthStore } from '../../stores/authStore'
import { useProfileStore } from '../../stores/profileStore'
import { ProviderLogo } from '../shared/ProviderLogo'
import { useRoute } from '../../lib/router'
import { LLM_PROVIDERS, STT_PROVIDERS } from '../../lib/constants'

type ModelsStage = 'speech' | 'writing' | 'processing'

const STAGES: {
  id: ModelsStage
  titleKey: string
  blurbKey: string
  icon: typeof AudioLines
}[] = [
  {
    id: 'speech',
    titleKey: 'modelsPage.pipelineSpeech',
    blurbKey: 'modelsPage.speechDescription',
    icon: AudioLines,
  },
  {
    id: 'writing',
    titleKey: 'modelsPage.pipelineWriting',
    blurbKey: 'modelsPage.polishDescription',
    icon: Sparkles,
  },
  {
    id: 'processing',
    titleKey: 'modelsPage.pipelineProcessing',
    blurbKey: 'modelsPage.processingDescription',
    icon: SlidersHorizontal,
  },
]

function stageFromHash(): ModelsStage {
  const [, query = ''] = window.location.hash.split('?')
  const section = new URLSearchParams(query).get('section')
  if (section === 'translation' || section === 'processing') return 'processing'
  if (section === 'writing' || section === 'llm') return 'writing'
  if (section === 'speech' || section === 'stt') return 'speech'
  return 'speech'
}

export function ModelsPage() {
  const { t } = useTranslation()
  const { navigate } = useRoute()
  const user = useAuthStore((state) => state.user)
  const cloudAccess = useAuthStore(hasManagedCloudAccess)
  const profile = useProfileStore((state) => state.profile)
  const loadProfile = useProfileStore((state) => state.load)
  const config = useAppStore((s) => s.config)
  const setSavedConfig = useAppStore((s) => s.setSavedConfig)
  const [stage, setStage] = useState<ModelsStage>(() => stageFromHash())
  useAutoSaveConfig()

  useEffect(() => {
    if (useAppStore.getState().savedConfig === null) setSavedConfig(config)
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (user?.id) void loadProfile(user.id)
  }, [user?.id, loadProfile])

  useEffect(() => {
    const sync = () => setStage(stageFromHash())
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])

  const accountName =
    profile?.preferred_name?.trim() ||
    profile?.full_name?.trim() ||
    user?.name?.trim() ||
    user?.email ||
    ''

  const sttMeta = STT_PROVIDERS.find((item) => item.value === config.stt_provider)
  const llmMeta = LLM_PROVIDERS.find((item) => item.value === config.llm_provider)
  const sttLabel = sttMeta ? t(sttMeta.labelKey) : config.stt_provider
  const llmLabel = llmMeta ? t(llmMeta.labelKey) : config.llm_provider
  const polishLabel = config.polish_enabled
    ? t('modelsPage.polishOn')
    : t('modelsPage.polishOff')

  const stageSummary = useMemo(
    () => ({
      speech: sttLabel,
      writing: llmLabel,
      processing: polishLabel,
    }),
    [sttLabel, llmLabel, polishLabel],
  )

  const selectStage = (next: ModelsStage) => {
    setStage(next)
    const section =
      next === 'speech' ? 'speech' : next === 'writing' ? 'writing' : 'processing'
    window.location.hash = `#/models?section=${section}`
  }

  return (
    <PageContainer>
      <div className="models-studio models-config">
        <header className="models-studio-hero">
          <div className="models-studio-hero-copy min-w-0 shrink-0">
            <p className="models-studio-kicker m-0">{t('modelsPage.currentSetup')}</p>
            <h1 className="models-studio-title m-0">{t('nav.models')}</h1>
            <p className="models-studio-lede m-0">{t('modelsPage.pipelineLede')}</p>
          </div>

          <div className="models-studio-status" aria-label={t('modelsPage.currentSetup')}>
            <StatusChip
              provider={config.stt_provider}
              label={sttLabel}
              hint={t('modelsPage.pipelineSpeech')}
              active={stage === 'speech'}
              onClick={() => selectStage('speech')}
            />
            <span className="models-studio-status-arrow" aria-hidden="true">
              <ArrowRight size={14} strokeWidth={1.8} />
            </span>
            <StatusChip
              provider={config.llm_provider}
              label={llmLabel}
              hint={t('modelsPage.pipelineWriting')}
              active={stage === 'writing'}
              onClick={() => selectStage('writing')}
            />
            <span className="models-studio-status-arrow" aria-hidden="true">
              <ArrowRight size={14} strokeWidth={1.8} />
            </span>
            <StatusChip
              label={polishLabel}
              hint={t('modelsPage.pipelineProcessing')}
              active={stage === 'processing'}
              onClick={() => selectStage('processing')}
              tone={config.polish_enabled ? 'accent' : 'muted'}
            />
          </div>
        </header>

        <div
          role="tablist"
          aria-label={t('nav.models')}
          className="models-studio-stages"
        >
          {STAGES.map(({ id, titleKey, blurbKey, icon: Icon }, index) => {
            const selected = stage === id
            return (
              <button
                key={id}
                type="button"
                role="tab"
                id={`models-stage-${id}`}
                aria-selected={selected}
                aria-controls={`models-panel-${id}`}
                tabIndex={selected ? 0 : -1}
                onClick={() => selectStage(id)}
                className={`models-studio-stage ${selected ? 'is-active' : ''}`}
              >
                <span className="models-studio-stage-index" aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className="models-studio-stage-icon" aria-hidden="true">
                  <Icon size={16} strokeWidth={1.7} />
                </span>
                <span className="models-studio-stage-copy">
                  <span className="models-studio-stage-title">{t(titleKey)}</span>
                  <span className="models-studio-stage-blurb">{t(blurbKey)}</span>
                  <span className="models-studio-stage-meta">{stageSummary[id]}</span>
                </span>
              </button>
            )
          })}
        </div>

        <div
          role="tabpanel"
          id={`models-panel-${stage}`}
          aria-labelledby={`models-stage-${stage}`}
          className="models-studio-panel"
        >
          {stage === 'speech' && (
            <section
              id="models-speech"
              aria-label={t('settings.speechRecognition')}
              className="models-studio-section"
            >
              <div className="models-studio-section-head">
                <AudioLines size={18} strokeWidth={1.7} aria-hidden="true" />
                <h2 className="m-0 text-[16px] font-semibold text-text-primary">
                  {t('settings.speechRecognition')}
                </h2>
              </div>
              <SttPane grouped />
            </section>
          )}

          {stage === 'writing' && <LlmPane grouped section="connection" />}
          {stage === 'processing' && <LlmPane grouped section="processing" />}
        </div>

        <div className="models-studio-account">
          <div className="flex min-w-0 items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-fill-tough text-text-secondary">
              <UserRound size={16} strokeWidth={1.7} aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="m-0 text-[14px] font-medium text-text-primary">
                {user
                  ? t('modelsPage.accountSignedIn', { name: accountName || user.email })
                  : t('modelsPage.accountSignedOut')}
              </p>
              <p className="m-0 mt-1 text-[12px] leading-5 text-text-tertiary">
                {cloudAccess ? t('settings.sttProActive') : t('modelsPage.cloudDescription')}
              </p>
            </div>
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
    </PageContainer>
  )
}

function StatusChip({
  provider,
  label,
  hint,
  active,
  onClick,
  tone = 'default',
}: {
  provider?: string
  label: string
  hint: string
  active: boolean
  onClick: () => void
  tone?: 'default' | 'accent' | 'muted'
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`models-studio-chip ${active ? 'is-active' : ''} is-${tone}`}
      title={hint}
    >
      {provider ? (
        <span className="shrink-0">
          <ProviderLogo provider={provider} />
        </span>
      ) : null}
      <span className="min-w-0">
        <span className="block truncate text-[10px] font-medium uppercase tracking-[0.06em] text-text-tertiary">
          {hint}
        </span>
        <span className="mt-0.5 block truncate text-[12px] font-medium text-text-primary">
          {label}
        </span>
      </span>
    </button>
  )
}
