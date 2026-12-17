// Run with: npm test
import assert from 'node:assert/strict'
import { nextDay, whatsappUrl } from './src/booking.ts'

assert.equal(nextDay('2026-12-31'), '2027-01-01')
assert.equal(nextDay('2028-02-28'), '2028-02-29')

const url = new URL(
  whatsappUrl('62800', 'St. Lucia', {
    checkIn: '2027-01-12', checkOut: '2027-01-15', guests: '2',
    name: 'Ana & Co', email: 'a@b.co', message: ' Late arrival?\nAfter 22:00 ',
  }),
)
const text = url.searchParams.get('text')
assert.equal(url.pathname, '/62800')
assert.match(text, /Check in: 12 January 2027\nCheck out: 15 January 2027\nGuests: 2\nName: Ana & Co/)
assert.ok(text.endsWith('\n\nLate arrival?\nAfter 22:00'))
console.log('booking ok')

// Film timeline: frames only move forward, every stop lands on its frame, and the end is the last frame.
const { timeline, frameAt, positionOf } = await import('./src/film.ts')
const tour = [{ frame: 124, name: 'a' }, { frame: 212, name: 'b' }, { frame: 522, name: 'c' }]
for (const [count, stops] of [[534, tour], [534, []], [300, [{ frame: 299, name: 'last' }]]]) {
  const { keys, holds, length } = timeline(count, stops)
  let last = -1
  for (let p = 0; p <= length; p += 0.5) {
    const f = frameAt(keys, p)
    assert.ok(f >= last && f <= count - 1, `frame ${f} at ${p}`)
    last = f
  }
  assert.equal(Math.round(frameAt(keys, length)), count - 1)
  stops.forEach((s, i) => assert.ok(Math.abs(frameAt(keys, (holds[i].start + holds[i].end) / 2) - s.frame) <= 5, s.name))
  assert.ok(Math.abs(frameAt(keys, positionOf(keys, 180)) - 180) < 0.01)
}
console.log('film ok')

// Sale pages: the enquiry message.
const { enquiryUrl } = await import('./src/booking.ts')
const enquiry = new URL(enquiryUrl('62800', 'Cocoon', { unit: 'Kokoon', timeline: 'Now', name: 'Ana', email: 'a@b.co', phone: '+62 811', message: '' }))
assert.equal(enquiry.searchParams.get('text'), 'Hello, I would like the investment details for Cocoon.\n\nVilla: Kokoon\nTimeline: Now\nName: Ana\nEmail: a@b.co\nWhatsApp: +62 811')
console.log('enquiry ok')
