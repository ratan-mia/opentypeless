import { afterEach, describe, expect, it } from 'vitest'
import {
  convertUsdAmount,
  formatMoneyAmount,
  isPriceDisplayCurrency,
  readPriceDisplayCurrency,
  writePriceDisplayCurrency,
} from '../priceCurrency'

afterEach(() => {
  localStorage.clear()
})

describe('priceCurrency', () => {
  it('persists the selected display currency', () => {
    expect(readPriceDisplayCurrency()).toBe('USD')
    writePriceDisplayCurrency('BDT')
    expect(readPriceDisplayCurrency()).toBe('BDT')
    expect(isPriceDisplayCurrency('EUR')).toBe(true)
    expect(isPriceDisplayCurrency('XYZ')).toBe(false)
  })

  it('converts and formats amounts', () => {
    expect(convertUsdAmount(2, 'BDT', { USD: 1, BDT: 100 })).toBe(200)
    expect(formatMoneyAmount(0.6, 'BDT', { compact: true })).toMatch(/৳0\.6|BDT\s*0\.6/)
  })
})
