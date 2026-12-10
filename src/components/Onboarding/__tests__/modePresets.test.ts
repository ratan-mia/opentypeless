import { describe, expect, it } from 'vitest'
import { useAppStore } from '../../../stores/appStore'
import { BYOK_DEFAULT_STT, presetForMode } from '../modePresets'

const base = () => useAppStore.getInitialState().config

describe('setup mode presets', () => {
  it('points AI writing at OpenRouter and replaces the old cloud speech service', () => {
    const preset = presetForMode(
      'byok',
      { ...base(), llm_provider: 'cloud', stt_provider: 'cloud' },
      true,
    )
    expect(preset).toMatchObject({
      llm_provider: 'openrouter',
      llm_base_url: 'https://openrouter.ai/api/v1',
      llm_model: 'anthropic/claude-haiku-5.5',
      polish_enabled: true,
      stt_provider: BYOK_DEFAULT_STT,
    })
  })

  it('keeps a model already chosen for OpenRouter and the chosen speech service', () => {
    const preset = presetForMode(
      'byok',
      {
        ...base(),
        llm_provider: 'openrouter',
        llm_model: 'deepseek/deepseek-v4-flash',
        stt_provider: 'deepgram',
      },
      true,
    )
    expect(preset.llm_model).toBe('deepseek/deepseek-v4-flash')
    expect(preset).not.toHaveProperty('stt_provider')
  })

  it('uses on-device speech on Mac and a Whisper server elsewhere for the private mode', () => {
    expect(presetForMode('local', base(), true)).toMatchObject({
      stt_provider: 'apple-speech',
      llm_provider: 'ollama',
      llm_base_url: 'http://localhost:11434/v1',
    })
    expect(presetForMode('local', base(), false).stt_provider).toBe('custom-whisper')
  })

  it('changes nothing for the cloud mode', () => {
    expect(presetForMode('cloud', base(), true)).toEqual({})
  })
})
