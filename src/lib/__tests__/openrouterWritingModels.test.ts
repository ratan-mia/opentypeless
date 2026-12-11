import { describe, expect, it } from 'vitest'
import { OPENROUTER_IMPROVE_MODEL } from '../constants'
import {
  formatOpenRouterWritingModelLabel,
  formatOpenRouterWritingPrice,
  OPENROUTER_WRITING_MODELS_FALLBACK,
} from '../openrouterWritingModels'

describe('openrouterWritingModels', () => {
  it('includes the default DeepSeek Improve model in the fallback catalog', () => {
    expect(
      OPENROUTER_WRITING_MODELS_FALLBACK.some((model) => model.id === OPENROUTER_IMPROVE_MODEL),
    ).toBe(true)
  })

  it('formats model labels and token prices', () => {
    const model = OPENROUTER_WRITING_MODELS_FALLBACK.find(
      (entry) => entry.id === OPENROUTER_IMPROVE_MODEL,
    )!
    expect(formatOpenRouterWritingModelLabel(model)).toContain('DeepSeek')
    expect(formatOpenRouterWritingPrice(model)).toMatch(/\/M/)
    expect(formatOpenRouterWritingPrice({ ...model, isFree: true })).toBe('Free')
  })
})
