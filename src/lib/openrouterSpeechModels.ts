import {
  convertUsdAmount,
  formatMoneyAmount,
  type PriceDisplayCurrency,
  USD_FX_FALLBACK,
} from './priceCurrency'
import { getSupabase, isSupabaseConfigured } from './supabase'

export type OpenRouterSpeechModel = {
  id: string
  name: string
  promptPriceLabel: string
  completionPriceLabel: string
  priceSort: number
  isFree: boolean
}

/** Fallback catalog from OpenRouter MCP (transcription endpoint), used offline. */
export const OPENROUTER_SPEECH_MODELS_FALLBACK: OpenRouterSpeechModel[] = [
  {
    id: 'fish-audio/transcribe-2-pro:free',
    name: 'Fish Audio: Transcribe 2 Pro (free)',
    promptPriceLabel: '$0/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 0,
    isFree: true,
  },
  {
    id: 'qwen/qwen-audio-3.1-asr-flash',
    name: 'Qwen: Qwen-Audio-3.1-ASR Flash',
    promptPriceLabel: '$0.15/M tokens',
    completionPriceLabel: '$0.47/M tokens',
    priceSort: 0.15,
    isFree: false,
  },
  {
    id: 'qwen/qwen-audio-3.1-asr-flash-filetrans',
    name: 'Qwen: Qwen-Audio-3.1-ASR Flash Filetrans',
    promptPriceLabel: '$0.15/M tokens',
    completionPriceLabel: '$0.47/M tokens',
    priceSort: 0.15,
    isFree: false,
  },
  {
    id: 'openai/gpt-4o-mini-transcribe',
    name: 'OpenAI: GPT-4o Mini Transcribe',
    promptPriceLabel: '$1.25/M tokens',
    completionPriceLabel: '$5/M tokens',
    priceSort: 1.25,
    isFree: false,
  },
  {
    id: 'google/gemini-3.5-transcribe',
    name: 'Google: Gemini 3.5 Transcribe',
    promptPriceLabel: '$2/M tokens',
    completionPriceLabel: '$12/M tokens',
    priceSort: 2,
    isFree: false,
  },
  {
    id: 'openai/gpt-4o-transcribe',
    name: 'OpenAI: GPT-4o Transcribe',
    promptPriceLabel: '$2.5/M tokens',
    completionPriceLabel: '$10/M tokens',
    priceSort: 2.5,
    isFree: false,
  },
  {
    id: 'nvidia/nemotron-3.5-asr-streaming-multilingual-0.6b',
    name: 'NVIDIA: Nemotron 3.5 ASR Streaming 0.6B',
    promptPriceLabel: '$3.325/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 3.325,
    isFree: false,
  },
  {
    id: 'openai/whisper-large-v3-turbo',
    name: 'OpenAI: Whisper Large V3 Turbo',
    promptPriceLabel: '$3.33/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 3.33,
    isFree: false,
  },
  {
    id: 'qwen/qwen3-asr-0.6b',
    name: 'Qwen: Qwen3 ASR 0.6B',
    promptPriceLabel: '$3.33/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 3.33,
    isFree: false,
  },
  {
    id: 'openai/whisper-large-v3',
    name: 'OpenAI: Whisper Large V3',
    promptPriceLabel: '$7.5/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 7.5,
    isFree: false,
  },
  {
    id: 'qwen/qwen3-asr-1.7b',
    name: 'Qwen: Qwen3 ASR 1.7B',
    promptPriceLabel: '$7.5/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 7.5,
    isFree: false,
  },
  {
    id: 'cohere/transcribe-2-nano',
    name: 'Cohere: Transcribe 2 Nano',
    promptPriceLabel: '$8.33/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 8.33,
    isFree: false,
  },
  {
    id: 'nvidia/nemotron-3.5-transcribe',
    name: 'NVIDIA: Nemotron 3.5 Transcribe',
    promptPriceLabel: '$16.66/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 16.66,
    isFree: false,
  },
  {
    id: 'mistralai/voxtral-mini-3b-2507',
    name: 'Mistral: Voxtral Mini 3B 2507',
    promptPriceLabel: '$16.67/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 16.67,
    isFree: false,
  },
  {
    id: 'moondream/parakeet-ultra',
    name: 'Moondream: Parakeet Ultra',
    promptPriceLabel: '$16.67/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 16.67,
    isFree: false,
  },
  {
    id: 'nvidia/parakeet-tdt-0.6b-v3',
    name: 'NVIDIA: Parakeet TDT 0.6B v3',
    promptPriceLabel: '$16.67/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 16.67,
    isFree: false,
  },
  {
    id: 'cohere/transcribe-2',
    name: 'Cohere: Transcribe 2',
    promptPriceLabel: '$25/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 25,
    isFree: false,
  },
  {
    id: 'x-ai/grok-stt-2.0',
    name: 'xAI: Grok STT 2.0',
    promptPriceLabel: '$27.78/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 27.78,
    isFree: false,
  },
  {
    id: 'meta/muse-voice-transcribe-1.0',
    name: 'Meta: Muse Voice Transcribe 1.0',
    promptPriceLabel: '$50/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 50,
    isFree: false,
  },
  {
    id: 'mistralai/voxtral-mini-transcribe',
    name: 'Mistral: Voxtral Mini Transcribe',
    promptPriceLabel: '$50/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 50,
    isFree: false,
  },
  {
    id: 'mistralai/voxtral-small-24b-2507-stt',
    name: 'Mistral: Voxtral Small 24B STT',
    promptPriceLabel: '$50/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 50,
    isFree: false,
  },
  {
    id: 'mistralai/voxtral-mini-transcribe-3-0',
    name: 'Mistral: Voxtral Mini Transcribe 3',
    promptPriceLabel: '$58.33/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 58.33,
    isFree: false,
  },
  {
    id: 'elevenlabs/scribe-v2',
    name: 'ElevenLabs: Scribe v2',
    promptPriceLabel: '$61.11/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 61.11,
    isFree: false,
  },
  {
    id: 'elevenlabs/scribe-v2-medical',
    name: 'ElevenLabs: Scribe v2 Medical',
    promptPriceLabel: '$61.11/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 61.11,
    isFree: false,
  },
  {
    id: 'mistralai/voxtral-small-transcribe-3-0',
    name: 'Mistral: Voxtral Small Transcribe 3',
    promptPriceLabel: '$66.67/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 66.67,
    isFree: false,
  },
  {
    id: 'deepgram/nova-3',
    name: 'Deepgram: Nova-3',
    promptPriceLabel: '$71.67/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 71.67,
    isFree: false,
  },
  {
    id: 'openai/gpt-transcribe',
    name: 'OpenAI: GPT Transcribe',
    promptPriceLabel: '$75/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 75,
    isFree: false,
  },
  {
    id: 'assemblyai/universal-3-5-pro',
    name: 'AssemblyAI: Universal-3.5 Pro',
    promptPriceLabel: '$83.33/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 83.33,
    isFree: false,
  },
  {
    id: 'assemblyai/universal-3-6-pro',
    name: 'AssemblyAI: Universal-3.6 Pro',
    promptPriceLabel: '$83.33/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 83.33,
    isFree: false,
  },
  {
    id: 'fish-audio/transcribe-1',
    name: 'Fish Audio: Transcribe 1',
    promptPriceLabel: '$100/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 100,
    isFree: false,
  },
  {
    id: 'fish-audio/transcribe-1-pro',
    name: 'Fish Audio: Transcribe 1 Pro',
    promptPriceLabel: '$100/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 100,
    isFree: false,
  },
  {
    id: 'openai/whisper-1',
    name: 'OpenAI: Whisper 1',
    promptPriceLabel: '$100/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 100,
    isFree: false,
  },
  {
    id: 'google/chirp-3',
    name: 'Google: Chirp 3',
    promptPriceLabel: '$266.67/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 266.67,
    isFree: false,
  },
  {
    id: 'microsoft/mai-transcribe-2',
    name: 'Microsoft AI: MAI-Transcribe 2',
    promptPriceLabel: '$100000/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 100000,
    isFree: false,
  },
  {
    id: 'microsoft/mai-transcribe-2.5',
    name: 'Microsoft AI: MAI-Transcribe 2.5',
    promptPriceLabel: '$100000/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 100000,
    isFree: false,
  },
  {
    id: 'microsoft/azure-llm-speech',
    name: 'Microsoft: Azure LLM Speech',
    promptPriceLabel: '$360000/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 360000,
    isFree: false,
  },
  {
    id: 'microsoft/mai-transcribe-1.5',
    name: 'Microsoft AI: MAI-Transcribe 1.5',
    promptPriceLabel: '$360000/M tokens',
    completionPriceLabel: '$0/M tokens',
    priceSort: 360000,
    isFree: false,
  },
]

function compactTokenPrice(label: string): string {
  return label.replace(/\s*\/\s*M\s+tokens$/i, '/M').trim()
}

function isZeroPriceLabel(label: string): boolean {
  const compact = compactTokenPrice(label)
  return !compact || compact === '$0' || compact === '$0/M'
}

/**
 * OpenRouter's catalog often exposes duration STT rates as a synthetic "$/M tokens"
 * figure (per-second × 1e6). Those models bill per second of audio — show $/min instead.
 * Token-priced models (non-zero completion) keep the in→out token labels.
 */
export function isOpenRouterSpeechDurationPriced(model: OpenRouterSpeechModel): boolean {
  return !model.isFree && isZeroPriceLabel(model.completionPriceLabel)
}

export type SpeechPriceFormatOptions = {
  currency?: PriceDisplayCurrency
  rates?: Record<string, number>
}

function parseUsdFromTokenLabel(label: string): number | null {
  const match = compactTokenPrice(label).match(/\$([0-9]+(?:\.[0-9]+)?)/)
  if (!match) return null
  const value = Number(match[1])
  return Number.isFinite(value) ? value : null
}

function formatConvertedPerMinute(
  perMinuteUsd: number,
  currency: PriceDisplayCurrency,
  rates: Record<string, number>,
): string {
  const amount = convertUsdAmount(perMinuteUsd, currency, rates)
  return `${formatMoneyAmount(amount, currency, { compact: true })}/min`
}

function formatConvertedTokenRate(
  amountUsdPerMillion: number,
  currency: PriceDisplayCurrency,
  rates: Record<string, number>,
): string {
  const amount = convertUsdAmount(amountUsdPerMillion, currency, rates)
  return `${formatMoneyAmount(amount, currency, { compact: true })}/M`
}

/** Short price for the select trailing column, e.g. `$0.00045/min` or `Free`. */
export function formatOpenRouterSpeechPrice(
  model: OpenRouterSpeechModel,
  options: SpeechPriceFormatOptions = {},
): string {
  if (model.isFree) return 'Free'
  const currency = options.currency ?? 'USD'
  const rates = options.rates ?? USD_FX_FALLBACK
  if (!isOpenRouterSpeechDurationPriced(model)) {
    const promptUsd = parseUsdFromTokenLabel(model.promptPriceLabel)
    const completionUsd = parseUsdFromTokenLabel(model.completionPriceLabel)
    if (promptUsd == null || completionUsd == null) {
      return `${compactTokenPrice(model.promptPriceLabel)} → ${compactTokenPrice(model.completionPriceLabel)}`
    }
    return `${formatConvertedTokenRate(promptUsd, currency, rates)} → ${formatConvertedTokenRate(completionUsd, currency, rates)}`
  }
  // price_sort mirrors OpenRouter's synthetic $/M (= $/sec × 1e6) for duration models.
  return formatConvertedPerMinute((model.priceSort * 60) / 1_000_000, currency, rates)
}

/** Readable model title without the price (price goes in Select `detail`). */
export function formatOpenRouterSpeechModelLabel(model: OpenRouterSpeechModel): string {
  return model.name
}

/** Accessible / searchable combined label. */
export function formatOpenRouterSpeechModelOptionLabel(
  model: OpenRouterSpeechModel,
  options: SpeechPriceFormatOptions = {},
): string {
  return `${model.name} · ${formatOpenRouterSpeechPrice(model, options)}`
}

export async function loadOpenRouterSpeechModels(): Promise<OpenRouterSpeechModel[]> {
  if (!isSupabaseConfigured()) {
    return OPENROUTER_SPEECH_MODELS_FALLBACK
  }
  const client = getSupabase()
  if (!client) {
    return OPENROUTER_SPEECH_MODELS_FALLBACK
  }

  const { data, error } = await client
    .from('openrouter_speech_models')
    .select('id, name, prompt_price_label, completion_price_label, price_sort, is_free')
    .order('price_sort', { ascending: true })
    .order('name', { ascending: true })

  if (error || !data?.length) {
    console.error('[openrouterSpeechModels] failed to load catalog', error)
    return OPENROUTER_SPEECH_MODELS_FALLBACK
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
