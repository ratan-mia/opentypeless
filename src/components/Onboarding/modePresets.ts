import {
  APPLE_SPEECH_PROVIDER,
  CUSTOM_WHISPER_PROVIDER,
  LLM_DEFAULT_CONFIG,
} from '../../lib/constants'
import type { AppConfig } from '../../stores/appStore'

export type SetupMode = 'cloud' | 'byok' | 'local'

/** Speech service suggested with OpenRouter: multilingual Whisper, handles Bangla, free tier. */
export const BYOK_DEFAULT_STT = 'groq-whisper' as const

/**
 * Settings a setup mode starts from. Later setup steps still let the person change any of them.
 * Returns only the fields that change.
 */
export function presetForMode(
  mode: SetupMode,
  config: AppConfig,
  isMac: boolean,
): Partial<AppConfig> {
  if (mode === 'byok') {
    const openrouter = LLM_DEFAULT_CONFIG.openrouter
    const keepModel = config.llm_provider === 'openrouter' && config.llm_model
    return {
      llm_provider: 'openrouter',
      llm_base_url: openrouter.baseUrl,
      llm_model: keepModel ? config.llm_model : openrouter.model,
      polish_enabled: true,
      ...(config.stt_provider === 'cloud' ? { stt_provider: BYOK_DEFAULT_STT } : {}),
    }
  }
  if (mode === 'local') {
    const ollama = LLM_DEFAULT_CONFIG.ollama
    const keepModel = config.llm_provider === 'ollama' && config.llm_model
    return {
      stt_provider: isMac ? APPLE_SPEECH_PROVIDER : CUSTOM_WHISPER_PROVIDER,
      llm_provider: 'ollama',
      llm_base_url: keepModel ? config.llm_base_url : ollama.baseUrl,
      llm_model: keepModel ? config.llm_model : ollama.model,
      polish_enabled: true,
    }
  }
  return {}
}

/** Next Borno Cloud needs speech and writing servers on Supabase, which do not exist yet. */
export const CLOUD_MODE_AVAILABLE = false
