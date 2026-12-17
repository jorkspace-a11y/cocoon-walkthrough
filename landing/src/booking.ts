export type StayRequest = {
  checkIn: string // yyyy-mm-dd, as date inputs give it
  checkOut: string
  guests: string
  name: string
  email: string
  message: string
}

// Dates and guests, shared by the bar on the film and the form at the end.
export type Stay = { checkIn: string; checkOut: string; guests: string; unit?: string }
export type StayProps = { stay: Stay; setStay: (stay: Stay) => void }

export const today = new Date().toLocaleDateString('en-CA') // en-CA gives yyyy-mm-dd in the visitor's own time zone

export function nextDay(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}

const readable = (iso: string) =>
  new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })

export function whatsappUrl(phone: string, villa: string, r: StayRequest) {
  const lines = [
    `Hello, I would like to stay at ${villa}.`,
    '',
    `Check in: ${readable(r.checkIn)}`,
    `Check out: ${readable(r.checkOut)}`,
    `Guests: ${r.guests}`,
    `Name: ${r.name}`,
    `Email: ${r.email}`,
  ]
  if (r.message.trim()) lines.push('', r.message.trim())
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`
}

// Sale pages ask for the investment details instead of dates.
export type EnquiryRequest = { currency?: string; unit: string; timeline: string; name: string; email: string; phone: string; message: string }

export function enquiryUrl(phone: string, villa: string, r: EnquiryRequest, offer?: string) {
  const lines = [
    `Hello, I would like the investment details for ${villa}.`,
    ...(offer ? [offer] : []),
    '',
    `Villa: ${r.unit}`,
    `Timeline: ${r.timeline}`,
    ...(r.currency?.trim() ? [`Document currency: ${r.currency.trim()}`] : []),
    `Name: ${r.name}`,
    `Email: ${r.email}`,
    `WhatsApp: ${r.phone}`,
  ]
  if (r.message.trim()) lines.push('', r.message.trim())
  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`
}
