export const PRICE_DISPLAY_CURRENCIES = [
  { code: 'USD', label: 'USD ($)', symbol: '$', locale: 'en-US' },
  { code: 'BDT', label: 'BDT (৳)', symbol: '৳', locale: 'en-BD' },
  { code: 'EUR', label: 'EUR (€)', symbol: '€', locale: 'en-IE' },
  { code: 'GBP', label: 'GBP (£)', symbol: '£', locale: 'en-GB' },
  { code: 'INR', label: 'INR (₹)', symbol: '₹', locale: 'en-IN' },
  { code: 'CAD', label: 'CAD (C$)', symbol: 'C$', locale: 'en-CA' },
  { code: 'AUD', label: 'AUD (A$)', symbol: 'A$', locale: 'en-AU' },
  { code: 'JPY', label: 'JPY (¥)', symbol: '¥', locale: 'ja-JP' },
] as const

export type PriceDisplayCurrency = (typeof PRICE_DISPLAY_CURRENCIES)[number]['code']

const STORAGE_KEY = 'nextborno.priceDisplayCurrency'
const RATES_CACHE_KEY = 'nextborno.usdFxRates'
const RATES_CACHE_TTL_MS = 12 * 60 * 60 * 1000

/** Offline fallbacks used when FX fetch fails (approx. market rates). */
export const USD_FX_FALLBACK: Record<PriceDisplayCurrency, number> = {
  USD: 1,
  BDT: 122,
  EUR: 0.92,
  GBP: 0.79,
  INR: 83,
  CAD: 1.36,
  AUD: 1.53,
  JPY: 150,
}

export function isPriceDisplayCurrency(value: string): value is PriceDisplayCurrency {
  return PRICE_DISPLAY_CURRENCIES.some((currency) => currency.code === value)
}

export function readPriceDisplayCurrency(): PriceDisplayCurrency {
  try {
    const stored = localStorage.getItem(STORAGE_KEY)
    if (stored && isPriceDisplayCurrency(stored)) return stored
  } catch {
    // Ignore storage failures (private mode, SSR).
  }
  return 'USD'
}

export function writePriceDisplayCurrency(currency: PriceDisplayCurrency): void {
  try {
    localStorage.setItem(STORAGE_KEY, currency)
  } catch {
    // Ignore storage failures.
  }
}

type CachedRates = {
  fetchedAt: number
  rates: Record<string, number>
}

function readCachedRates(): CachedRates | null {
  try {
    const raw = localStorage.getItem(RATES_CACHE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as CachedRates
    if (!parsed?.rates || typeof parsed.fetchedAt !== 'number') return null
    if (Date.now() - parsed.fetchedAt > RATES_CACHE_TTL_MS) return null
    return parsed
  } catch {
    return null
  }
}

function writeCachedRates(rates: Record<string, number>): void {
  try {
    const payload: CachedRates = { fetchedAt: Date.now(), rates }
    localStorage.setItem(RATES_CACHE_KEY, JSON.stringify(payload))
  } catch {
    // Ignore storage failures.
  }
}

export async function loadUsdFxRates(): Promise<Record<PriceDisplayCurrency, number>> {
  const cached = readCachedRates()
  if (cached) {
    return { ...USD_FX_FALLBACK, ...pickSupportedRates(cached.rates) }
  }

  try {
    const response = await fetch('https://open.er-api.com/v6/latest/USD', {
      method: 'GET',
      headers: { Accept: 'application/json' },
    })
    if (!response.ok) throw new Error(`FX HTTP ${response.status}`)
    const body = (await response.json()) as { result?: string; rates?: Record<string, number> }
    if (body.result !== 'success' || !body.rates) throw new Error('FX payload invalid')
    const rates = pickSupportedRates(body.rates)
    writeCachedRates(rates)
    return { ...USD_FX_FALLBACK, ...rates }
  } catch (error) {
    console.error('[priceCurrency] failed to load FX rates', error)
    return { ...USD_FX_FALLBACK }
  }
}

function pickSupportedRates(rates: Record<string, number>): Partial<Record<PriceDisplayCurrency, number>> {
  const next: Partial<Record<PriceDisplayCurrency, number>> = { USD: 1 }
  for (const currency of PRICE_DISPLAY_CURRENCIES) {
    const rate = rates[currency.code]
    if (typeof rate === 'number' && Number.isFinite(rate) && rate > 0) {
      next[currency.code] = rate
    }
  }
  return next
}

export function convertUsdAmount(
  amountUsd: number,
  currency: PriceDisplayCurrency,
  rates: Record<string, number>,
): number {
  if (!Number.isFinite(amountUsd)) return 0
  if (currency === 'USD') return amountUsd
  const rate = rates[currency] ?? USD_FX_FALLBACK[currency] ?? 1
  return amountUsd * rate
}

export function formatMoneyAmount(
  amount: number,
  currency: PriceDisplayCurrency,
  options?: { compact?: boolean },
): string {
  const meta = PRICE_DISPLAY_CURRENCIES.find((item) => item.code === currency) ?? PRICE_DISPLAY_CURRENCIES[0]
  if (!Number.isFinite(amount) || amount <= 0) {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      maximumFractionDigits: 0,
    }).format(0)
  }

  const abs = Math.abs(amount)
  let maximumFractionDigits = 2
  let minimumFractionDigits = 0
  if (options?.compact) {
    if (abs < 0.001) maximumFractionDigits = 5
    else if (abs < 0.01) maximumFractionDigits = 4
    else if (abs < 1) maximumFractionDigits = 3
    else if (currency === 'JPY' || currency === 'BDT' || currency === 'INR') maximumFractionDigits = 0
    else maximumFractionDigits = 2
  } else if (currency === 'JPY') {
    maximumFractionDigits = 0
  } else if (abs < 0.01) {
    maximumFractionDigits = 5
  }

  try {
    return new Intl.NumberFormat(meta.locale, {
      style: 'currency',
      currency,
      currencyDisplay: 'narrowSymbol',
      minimumFractionDigits,
      maximumFractionDigits,
    }).format(amount)
  } catch {
    const digits = Math.min(maximumFractionDigits, 4)
    return `${meta.symbol}${amount.toFixed(digits)}`
  }
}
