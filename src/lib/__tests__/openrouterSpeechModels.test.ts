import { describe, expect, it } from 'vitest'
import {
  formatOpenRouterSpeechPrice,
  isOpenRouterSpeechDurationPriced,
  type OpenRouterSpeechModel,
} from '../openrouterSpeechModels'

function model(partial: Partial<OpenRouterSpeechModel>): OpenRouterSpeechModel {
  return {
    id: 'test',
    name: 'Test',
    promptPriceLabel: '$0/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 0,
    isFree: false,
    ...partial,
  }
}

describe('formatOpenRouterSpeechPrice', () => {
  it('shows Free for free models', () => {
    expect(
      formatOpenRouterSpeechPrice(
        model({ isFree: true, promptPriceLabel: '$0/M tokens', priceSort: 0 }),
      ),
    ).toBe('Free')
  })

  it('shows per-minute rates for duration-priced Whisper models', () => {
    expect(
      formatOpenRouterSpeechPrice(
        model({
          id: 'openai/whisper-large-v3',
          promptPriceLabel: '$7.5/M tokens',
          completionPriceLabel: '$0/M tokens',
          priceSort: 7.5,
        }),
      ),
    ).toMatch(/\$0\.00045\/min/)

    expect(
      formatOpenRouterSpeechPrice(
        model({
          id: 'openai/whisper-1',
          promptPriceLabel: '$100/M tokens',
          completionPriceLabel: '$0/M tokens',
          priceSort: 100,
        }),
      ),
    ).toMatch(/\$0\.006\/min/)
  })

  it('keeps token in→out labels for token-priced models', () => {
    const gpt = model({
      id: 'openai/gpt-4o-mini-transcribe',
      promptPriceLabel: '$1.25/M tokens',
      completionPriceLabel: '$5/M tokens',
      priceSort: 1.25,
    })
    expect(isOpenRouterSpeechDurationPriced(gpt)).toBe(false)
    expect(formatOpenRouterSpeechPrice(gpt)).toMatch(/\$1\.25\/M → \$5\/M/)
  })

  it('converts duration prices into the selected currency', () => {
    expect(
      formatOpenRouterSpeechPrice(
        model({
          id: 'openai/whisper-1',
          promptPriceLabel: '$100/M tokens',
          completionPriceLabel: '$0/M tokens',
          priceSort: 100,
        }),
        { currency: 'BDT', rates: { USD: 1, BDT: 100 } },
      ),
    ).toMatch(/৳0\.6\/min|BDT\s*0\.6\/min/)
  })
})
