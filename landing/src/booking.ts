// Dates and guests, shared by the bar on the film and the form at the end.
export type Stay = { checkIn: string; checkOut: string; guests: string; unit?: string }
export type StayProps = { stay: Stay; setStay: (stay: Stay) => void }

export const today = new Date().toLocaleDateString('en-CA') // en-CA gives yyyy-mm-dd in the visitor's own time zone

export function nextDay(iso: string) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}
