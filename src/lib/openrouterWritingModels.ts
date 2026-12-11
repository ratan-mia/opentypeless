import { OPENROUTER_IMPROVE_MODEL } from './constants'
import {
  convertUsdAmount,
  formatMoneyAmount,
  type PriceDisplayCurrency,
  USD_FX_FALLBACK,
} from './priceCurrency'
import { getSupabase, isSupabaseConfigured } from './supabase'

export type OpenRouterWritingModel = {
  id: string
  name: string
  promptPriceLabel: string
  completionPriceLabel: string
  priceSort: number
  isFree: boolean
}

/** Fallback catalog from OpenRouter MCP, used offline. */
export const OPENROUTER_WRITING_MODELS_FALLBACK: OpenRouterWritingModel[] = [
  {
    id: 'google/gemma-4-31b-it:free',
    name: 'Google: Gemma 4 31B (free)',
    promptPriceLabel: '$0/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 0,
    isFree: true,
  },
  {
    id: 'qwen/qwen3.7-flash',
    name: 'Qwen: Qwen3.7 Flash',
    promptPriceLabel: '$0.03/M tokens',
    completionPriceLabel: '$0.13/M tokens',
    priceSort: 0.03,
    isFree: false,
  },
  {
    id: 'deepseek/deepseek-v4.1-flash-1017',
    name: 'DeepSeek: DeepSeek V4.1 Flash 1017',
    promptPriceLabel: '$0.045/M tokens',
    completionPriceLabel: '$0.25/M tokens',
    priceSort: 0.045,
    isFree: false,
  },
  {
    id: OPENROUTER_IMPROVE_MODEL,
    name: 'DeepSeek: DeepSeek V4.1 Flash',
    promptPriceLabel: '$0.05/M tokens',
    completionPriceLabel: '$0.20/M tokens',
    priceSort: 0.05,
    isFree: false,
  },
  {
    id: 'google/gemini-2.5-flash-lite',
    name: 'Google: Gemini 2.5 Flash Lite',
    promptPriceLabel: '$0.10/M tokens',
    completionPriceLabel: '$0.40/M tokens',
    priceSort: 0.1,
    isFree: false,
  },
  {
    id: 'anthropic/claude-haiku-5.5',
    name: 'Anthropic: Claude Haiku 5.5',
    promptPriceLabel: '$0.10/M tokens',
    completionPriceLabel: '$0.50/M tokens',
    priceSort: 0.1,
    isFree: false,
  },
  {
    id: 'z-ai/glm-5.3-flash',
    name: 'Z.ai: GLM 5.3 Flash',
    promptPriceLabel: '$0.105/M tokens',
    completionPriceLabel: '$0.34/M tokens',
    priceSort: 0.105,
    isFree: false,
  },
]

function compactTokenPrice(label: string): string {
  return label.replace(/\s*\/\s*M\s+tokens$/i, '/M').trim()
}

function parseUsdFromTokenLabel(label: string): number | null {
  const match = compactTokenPrice(label).match(/\$([0-9]+(?:\.[0-9]+)?)/)
  if (!match) return null
  const value = Number(match[1])
  return Number.isFinite(value) ? value : null
}

export type WritingPriceFormatOptions = {
  currency?: PriceDisplayCurrency
  rates?: Record<string, number>
}

export function formatOpenRouterWritingPrice(
  model: OpenRouterWritingModel,
  options: WritingPriceFormatOptions = {},
): string {
  if (model.isFree) return 'Free'
  const currency = options.currency ?? 'USD'
  const rates = options.rates ?? USD_FX_FALLBACK
  const promptUsd = parseUsdFromTokenLabel(model.promptPriceLabel)
  const completionUsd = parseUsdFromTokenLabel(model.completionPriceLabel)
  if (promptUsd == null || completionUsd == null) {
    return `${compactTokenPrice(model.promptPriceLabel)} → ${compactTokenPrice(model.completionPriceLabel)}`
  }
  const prompt = formatMoneyAmount(convertUsdAmount(promptUsd, currency, rates), currency, {
    compact: true,
  })
  const completion = formatMoneyAmount(
    convertUsdAmount(completionUsd, currency, rates),
    currency,
    { compact: true },
  )
  return `${prompt}/M → ${completion}/M`
}

export function formatOpenRouterWritingModelLabel(model: OpenRouterWritingModel): string {
  return model.name
}

export async function loadOpenRouterWritingModels(): Promise<OpenRouterWritingModel[]> {
  if (!isSupabaseConfigured()) {
    return OPENROUTER_WRITING_MODELS_FALLBACK
  }
  const client = getSupabase()
  if (!client) {
    return OPENROUTER_WRITING_MODELS_FALLBACK
  }

  const { data, error } = await client
    .from('openrouter_writing_models')
    .select('id, name, prompt_price_label, completion_price_label, price_sort, is_free')
    .order('price_sort', { ascending: true })
    .order('name', { ascending: true })

  if (error || !data?.length) {
    console.error('[openrouterWritingModels] failed to load catalog', error)
    return OPENROUTER_WRITING_MODELS_FALLBACK
  }

  return data.map((row) => ({
    id: row.id,
    name: row.name,
    promptPriceLabel: row.prompt_price_label,
    completionPriceLabel: row.completion_price_label,
    priceSort: Number(row.price_sort),
    isFree: row.is_free,
  }))
}
