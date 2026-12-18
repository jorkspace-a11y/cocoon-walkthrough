import type { Quote } from './quote'

export type Basis = 'launch' | 'price' | 'delivery'

// K-Club's published illustration. Neither the deposit nor the resale value
// is a financing requirement or a contractual buyback price.
export const example = { deposit: 150_000, resale: 499_000 }
export const projection = [15, 16] as const

export function estimate(price: number, deposit: number, resale: number) {
  if (!Number.isSafeInteger(price) || price <= 0) throw new Error('Missing purchase price')
  const valid = (amount: number) => Number.isSafeInteger(amount) && amount >= 0
  return {
    balance: valid(deposit) && deposit <= price ? price - deposit : null,
    annual: projection.map(rate => Math.round(price * rate / 100)),
    difference: valid(resale) ? resale - price : null,
  }
}

export function pricePoints(quote: Quote | undefined, unit: { launch?: string; delivery?: string }) {
  // In the absence of a quote, keep the two known endpoints available.
  // Never turn an offline launch figure into a current asking price.
  const listed = (s?: string) => {
    const value = s && /^€[\d,]+$/.test(s) ? Number(s.slice(1).replaceAll(',', '')) : 0
    return value > 0 ? value : null
  }
  return {
    launch: quote?.launch ?? listed(unit.launch),
    price: quote?.price ?? null,
    delivery: quote?.delivery ?? listed(unit.delivery),
  }
}
