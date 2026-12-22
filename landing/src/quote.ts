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

// Days on K-Club's schedule: 0 is launch, length is delivery.
export const schedule = {start, length: duration, today: (at: number) => Math.min(duration, Math.max(0, Math.floor((at - start) / day)))}
// The asking price on a day of the schedule.
export function priceOnDay({launch, delivery}: Pick<Quote, 'launch' | 'delivery'>, d: number) {
  return Math.round(launch + (delivery - launch) * Math.min(duration, Math.max(0, d)) / duration)
}
// The asking price on a day, with K-Club's own figure for today.
export function priceAt(q: Pick<Quote, 'launch' | 'delivery' | 'price'>, d: number, today: number) {
  return d === today ? q.price : priceOnDay(q, d)
}
// A day of the schedule in words, counted from today.
export function dayWords(d: number, today: number | null, end: number) {
  if (d === today) return 'Today'
  if (d === 0) return 'Launch'
  if (d === end) return 'Delivery'
  if (today === null) return ''
  const a = Math.abs(d - today)
  const span = a < 14 ? `${a} day${a > 1 ? 's' : ''}` : a < 61 ? `${Math.round(a / 7)} weeks` : `${Math.round(a / 30.44)} months`
  return d > today ? 'In ' + span : span + ' ago'
}
// The asking price a number of days after the listing was read.
export function priceOn(q: Pick<Quote, 'launch' | 'delivery'>, at: number, days: number) {
  return priceOnDay(q, Math.floor((at - start) / day) + days)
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
