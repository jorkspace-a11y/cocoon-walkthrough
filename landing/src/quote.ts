export type Quote = {
  total: number
  sold: number
  left: number
  price: number
  step: number
  launch: number
  delivery: number
  future: number[]
}

// K-Club renders a dated snapshot in its HTML, then updates prices in the browser.
// Match its UTC launch/delivery schedule. The displayed daily increment is rounded.
const day = 86_400_000
const start = Date.UTC(2026, 5, 1)
const duration = (Date.UTC(2027, 7, 1) - start) / day
const offsets = [1, 7, 30, 180, 365]

// The asking price on K-Club's schedule, a number of days after the listing was read.
export function priceOn({launch, delivery}: Pick<Quote, 'launch' | 'delivery'>, at: number, days: number) {
  const elapsed = Math.floor((at - start) / day)
  const fraction = Math.min(duration, Math.max(0, elapsed + days)) / duration
  return Math.round(launch + (delivery - launch) * fraction)
}

export function readListing(text: string, at: number): Record<string, Quote> {
  const elapsed = Math.floor((at - start) / day)
  const units: Record<string, Quote> = {}
  const cards = text.replace(/\s+/g, ' ').replace(/,/g, '').split(/(?=\b\d+ Units? • )/)
  for (const name of ['Kokoon', 'Elegant Cocoon']) {
    const card = cards.find(row => row.includes(' Available ' + name + ' '))
    const inventory = card?.match(/^(\d+) Units? • (\d+) Sold • (\d+) Available /)
    const amounts = card?.match(/Launch: €\s*(\d+) .*?Delivery: €\s*(\d+)\b/)
    const increment = card?.match(/Daily Appreciation \+€\s*(\d+)\b/)
    if (!inventory || !amounts || (!increment && elapsed < duration)) throw Error('Missing listing for ' + name)
    const [total, sold, left] = inventory.slice(1).map(Number)
    const [launch, delivery] = amounts.slice(1).map(Number)
    const step = elapsed >= duration ? 0 : Number(increment?.[1])
    if (![total, sold, left, launch, delivery, step].every(Number.isSafeInteger) ||
        total < 1 || sold + left !== total || launch <= 0 || delivery < launch) {
      throw Error('Inconsistent listing for ' + name)
    }
    const priceIn = (days: number) => priceOn({launch, delivery}, at, days)
    units[name] = {total, sold, left, launch, delivery, step, price: priceIn(0), future: offsets.map(priceIn)}
  }
  return units
}
