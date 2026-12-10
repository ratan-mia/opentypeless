import { useState, useEffect, useCallback, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useAppStore, type LlmProvider } from '../../stores/appStore'
import {
  LLM_DEFAULT_CONFIG,
  ONBOARDING_LLM_PROVIDERS,
  llmProviderRequiresApiKey,
} from '../../lib/constants'
import { providerErrorMessage } from '../../lib/providerErrorMessage'
import { testLlmConnection, fetchLlmModels } from '../../lib/tauri'
import { Select } from '../shared/Select'
import { ModelInput } from '../shared/ModelInput'
import { CheckCircle2, XCircle, Loader2, RefreshCw } from 'lucide-react'

export function LlmSetupStep() {
  const { t } = useTranslation()
  const config = useAppStore((s) => s.config)
  const updateConfig = useAppStore((s) => s.updateConfig)
  const llmTestStatus = useAppStore((s) => s.llmTestStatus)
  const setLlmTestStatus = useAppStore((s) => s.setLlmTestStatus)

  const [models, setModels] = useState<string[]>([])
  const [fetchingModels, setFetchingModels] = useState(false)
  const [modelsError, setModelsError] = useState<string | null>(null)
  const [testErrorMessage, setTestErrorMessage] = useState<string | null>(null)
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const testRequestId = useRef(0)
  const testPending = useRef(false)
  const modelRequestId = useRef(0)
  const fallbackProvider =
    (ONBOARDING_LLM_PROVIDERS[0]?.value as LlmProvider | undefined) ?? 'openrouter'
  const selectedProvider: LlmProvider = ONBOARDING_LLM_PROVIDERS.some(
    (provider) => provider.value === config.llm_provider,
  )
    ? config.llm_provider
    : fallbackProvider
  const requiresApiKey = llmProviderRequiresApiKey(selectedProvider)
  const providerDefaults = LLM_DEFAULT_CONFIG[selectedProvider]
  const resolvedBaseUrl = config.llm_base_url.trim() || providerDefaults?.baseUrl || ''
  const resolvedModel = config.llm_model.trim() || providerDefaults?.model || ''
  const endpointIdentity = JSON.stringify([
    selectedProvider,
    config.llm_api_key,
    resolvedBaseUrl,
  ])
  const testIdentity = JSON.stringify([endpointIdentity, resolvedModel])
  const previousEndpointIdentity = useRef(endpointIdentity)
  const previousTestIdentity = useRef(testIdentity)

  useEffect(() => {
    if (previousTestIdentity.current === testIdentity) return
    const previous = previousTestIdentity.current
    previousTestIdentity.current = testIdentity
    // Onboarding save clears in-memory keys after writing them to the keychain.
    if (onlyClearedLlmSecrets(previous, testIdentity)) return
    testRequestId.current += 1
    testPending.current = false
    setLlmTestStatus('idle')
    setTestErrorMessage(null)
  }, [testIdentity, setLlmTestStatus])

  useEffect(() => {
    if (previousEndpointIdentity.current === endpointIdentity) return
    previousEndpointIdentity.current = endpointIdentity
    modelRequestId.current += 1
    setModels([])
    setModelsError(null)
    setFetchingModels(false)
  }, [endpointIdentity])

  useEffect(
    () => () => {
      testRequestId.current += 1
      modelRequestId.current += 1
      if (testPending.current) {
        testPending.current = false
        setLlmTestStatus('idle')
      }
    },
    [setLlmTestStatus],
  )

  useEffect(() => {
    if (selectedProvider === config.llm_provider) {
      const patch: Partial<typeof config> = {}
      if (!config.llm_base_url.trim() && providerDefaults?.baseUrl) {
        patch.llm_base_url = providerDefaults.baseUrl
      }
      if (!config.llm_model.trim() && providerDefaults?.model) {
        patch.llm_model = providerDefaults.model
      }
      if (Object.keys(patch).length > 0) updateConfig(patch)
      return
    }
    const defaults = LLM_DEFAULT_CONFIG[selectedProvider]
    updateConfig({
      llm_provider: selectedProvider,
      llm_base_url: defaults?.baseUrl ?? config.llm_base_url,
      llm_model: defaults?.model ?? config.llm_model,
    })
    setLlmTestStatus('idle')
    setTestErrorMessage(null)
    setModels([])
    setModelsError(null)
  }, [
    config.llm_base_url,
    config.llm_model,
    config.llm_provider,
    providerDefaults?.baseUrl,
    providerDefaults?.model,
    selectedProvider,
    setLlmTestStatus,
    updateConfig,
  ])

  const doFetchModels = useCallback(async (apiKey: string, provider: string, baseUrl: string) => {
    if (!baseUrl.trim()) return
    const requestId = ++modelRequestId.current
    setFetchingModels(true)
    setModelsError(null)
    try {
      const list = await fetchLlmModels(apiKey, provider, baseUrl)
      if (requestId !== modelRequestId.current) return
      setModels(list)
      if (list.length === 0) {
        setModelsError(t('onboarding.llm.modelsEmpty'))
      }
    } catch (err) {
      if (requestId !== modelRequestId.current) return
      setModels([])
      setModelsError(
        providerErrorMessage(err, apiKey, t('onboarding.llm.modelsFetchFail')) ??
          t('onboarding.llm.modelsFetchFail'),
      )
    } finally {
      if (requestId === modelRequestId.current) setFetchingModels(false)
    }
  }, [t])

  // Auto-fetch when API key changes (debounced)
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current)
    if ((requiresApiKey && !config.llm_api_key) || !resolvedBaseUrl) return
    debounceRef.current = setTimeout(() => {
      doFetchModels(config.llm_api_key, selectedProvider, resolvedBaseUrl)
    }, 500)
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current)
    }
  }, [
    config.llm_api_key,
    doFetchModels,
    requiresApiKey,
    resolvedBaseUrl,
    selectedProvider,
  ])

  const handleTest = async () => {
    if (testPending.current) return
    const baseUrl = resolvedBaseUrl
    const model = resolvedModel
    if (!baseUrl || (requiresApiKey && !config.llm_api_key.trim()) || !model) {
      setTestErrorMessage(t('onboarding.llm.connectionFail'))
      setLlmTestStatus('error')
      return
    }
    if (baseUrl !== config.llm_base_url || model !== config.llm_model) {
      updateConfig({
        ...(baseUrl !== config.llm_base_url ? { llm_base_url: baseUrl } : {}),
        ...(model !== config.llm_model ? { llm_model: model } : {}),
      })
    }
    const requestId = ++testRequestId.current
    testPending.current = true
    setLlmTestStatus('testing')
    setTestErrorMessage(null)
    try {
      const ok = await testLlmConnection(
        config.llm_api_key,
        selectedProvider,
        baseUrl,
        model,
      )
      if (requestId !== testRequestId.current) return
      if (ok) {
        setLlmTestStatus('success')
        setTestErrorMessage(null)
        // Refresh model list after a successful probe so the picker is populated.
        void doFetchModels(config.llm_api_key, selectedProvider, baseUrl)
      } else {
        setLlmTestStatus('error')
        setTestErrorMessage(t('onboarding.llm.connectionFail'))
      }
    } catch (err) {
      if (requestId !== testRequestId.current) return
      setLlmTestStatus('error')
      setTestErrorMessage(
        providerErrorMessage(err, config.llm_api_key, t('onboarding.llm.connectionFail')) ??
          t('onboarding.llm.connectionFail'),
      )
    } finally {
      if (requestId === testRequestId.current) testPending.current = false
    }
  }

  return (
    <div className="space-y-5">
      <Field label={t('onboarding.llm.serviceLabel')}>
        <Select
          aria-label={t('onboarding.llm.serviceLabel')}
          value={selectedProvider}
          onChange={(value) => {
            const provider = value as typeof config.llm_provider
            const defaults = LLM_DEFAULT_CONFIG[provider]
            updateConfig({
              llm_provider: provider,
              llm_base_url: defaults?.baseUrl ?? config.llm_base_url,
              llm_model: defaults?.model ?? config.llm_model,
            })
            setLlmTestStatus('idle')
            setTestErrorMessage(null)
            setModels([])
            setModelsError(null)
          }}
          options={ONBOARDING_LLM_PROVIDERS.map((p) => ({ value: p.value, label: t(p.labelKey) }))}
        />
      </Field>

      {requiresApiKey && (
        <Field label={t('onboarding.llm.apiKeyLabel')}>
          <div className="flex gap-2">
            <input
              type="password"
              aria-label={t('onboarding.llm.apiKeyLabel')}
              value={config.llm_api_key}
              onChange={(e) => {
                updateConfig({ llm_api_key: e.target.value })
                setLlmTestStatus('idle')
                setTestErrorMessage(null)
              }}
              placeholder={t('onboarding.llm.apiKeyPlaceholder')}
              className="field-control min-w-0 flex-1"
            />
            <button
              type="button"
              onClick={handleTest}
              disabled={!config.llm_api_key || llmTestStatus === 'testing'}
              className="btn-outline flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-[13px] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {llmTestStatus === 'testing' && <Loader2 size={14} className="animate-spin" />}
              {t('onboarding.llm.testButton')}
            </button>
          </div>
          <TestStatusHint status={llmTestStatus} errorMessage={testErrorMessage} />
        </Field>
      )}

      <Field label={t('onboarding.llm.modelLabel')}>
        <div className="flex gap-2">
          <div className="relative min-w-0 flex-1">
            <ModelInput
              label={t('onboarding.llm.modelLabel')}
              value={config.llm_model || resolvedModel}
              models={models}
              onChange={(model) => {
                updateConfig({ llm_model: model })
                setLlmTestStatus('idle')
                setTestErrorMessage(null)
              }}
              placeholder={
                providerDefaults?.model ?? t('onboarding.llm.modelPlaceholder')
              }
            />
          </div>
          <button
            type="button"
            onClick={() => doFetchModels(config.llm_api_key, selectedProvider, resolvedBaseUrl)}
            disabled={
              fetchingModels || !resolvedBaseUrl || (requiresApiKey && !config.llm_api_key)
            }
            className="btn-outline grid h-10 w-10 shrink-0 cursor-pointer place-items-center disabled:cursor-not-allowed disabled:opacity-40"
            title={t('onboarding.llm.fetchModelsTitle')}
          >
            <RefreshCw size={14} className={fetchingModels ? 'animate-spin' : ''} />
          </button>
        </div>
        {models.length > 0 && (
          <p className="text-[11px] text-text-tertiary mt-1">
            {t('onboarding.llm.modelsAvailable', { count: models.length })}
          </p>
        )}
        {modelsError && models.length === 0 && (
          <p className="mt-1 flex items-start gap-1 text-[11px] text-error">
            <XCircle size={12} className="mt-[1px] shrink-0" />
            <span>{modelsError}</span>
          </p>
        )}
      </Field>

      <Field label={t('onboarding.llm.baseUrlLabel')}>
        <div className="flex gap-2">
          <input
            aria-label={t('onboarding.llm.baseUrlLabel')}
            value={config.llm_base_url || resolvedBaseUrl}
            onChange={(e) => {
              updateConfig({ llm_base_url: e.target.value })
              setLlmTestStatus('idle')
              setTestErrorMessage(null)
            }}
            placeholder={
              providerDefaults?.baseUrl ?? 'https://openrouter.ai/api/v1'
            }
            className="field-control min-w-0 flex-1"
          />
          {!requiresApiKey && (
            <button
              type="button"
              onClick={handleTest}
              disabled={!resolvedBaseUrl || llmTestStatus === 'testing'}
              className="btn-outline flex h-10 shrink-0 cursor-pointer items-center gap-1.5 px-4 text-[13px] disabled:cursor-not-allowed disabled:opacity-40"
            >
              {llmTestStatus === 'testing' && <Loader2 size={14} className="animate-spin" />}
              {t('onboarding.llm.testButton')}
            </button>
          )}
        </div>
        {!requiresApiKey && (
          <TestStatusHint status={llmTestStatus} errorMessage={testErrorMessage} />
        )}
      </Field>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-[13px] font-medium text-text-secondary mb-2">{label}</label>
      {children}
    </div>
  )
}

function onlyClearedLlmSecrets(previous: string, next: string): boolean {
  try {
    const before = JSON.parse(previous) as unknown[]
    const after = JSON.parse(next) as unknown[]
    if (!Array.isArray(before) || !Array.isArray(after) || before.length !== 2 || after.length !== 2) {
      return false
    }
    if (!Object.is(before[1], after[1])) return false
    if (typeof before[0] !== 'string' || typeof after[0] !== 'string') return false
    const beforeEndpoint = JSON.parse(before[0]) as unknown[]
    const afterEndpoint = JSON.parse(after[0]) as unknown[]
    if (
      !Array.isArray(beforeEndpoint) ||
      !Array.isArray(afterEndpoint) ||
      beforeEndpoint.length !== 3 ||
      afterEndpoint.length !== 3
    ) {
      return false
    }
    // endpointIdentity: [provider, api_key, base_url]
    return (
      Object.is(beforeEndpoint[0], afterEndpoint[0]) &&
      Object.is(beforeEndpoint[2], afterEndpoint[2]) &&
      typeof beforeEndpoint[1] === 'string' &&
      beforeEndpoint[1].trim() !== '' &&
      afterEndpoint[1] === ''
    )
  } catch {
    return false
  }
}

function TestStatusHint({
  status,
  errorMessage,
}: {
  status: string
  errorMessage: string | null
}) {
  const { t } = useTranslation()
  if (status === 'success') {
    return (
      <div className="mt-2 flex flex-col items-start gap-1">
        <p className="m-0 flex items-center gap-1 text-[12px] text-success">
          <CheckCircle2 size={13} /> {t('onboarding.llm.connectionOk')}
        </p>
        <p className="m-0 text-[12px] text-text-secondary">{t('onboarding.llm.connectionNext')}</p>
      </div>
    )
  }
  if (status === 'error' || errorMessage) {
    return (
      <p className="mt-2 flex items-start gap-1 text-[12px] text-error">
        <XCircle size={13} className="mt-[1px] shrink-0" />
        <span>{errorMessage || t('onboarding.llm.connectionFail')}</span>
      </p>
    )
  }
  return null
}
