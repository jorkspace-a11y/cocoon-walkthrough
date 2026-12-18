// Run with: npm test
import assert from 'node:assert/strict'
import { nextDay } from './src/booking.ts'

assert.equal(nextDay('2026-12-31'), '2027-01-01')
assert.equal(nextDay('2028-02-28'), '2028-02-29')

const { phoneDetails, leadEndpoint } = await import('./src/enquiry.ts')
assert.deepEqual(phoneDetails('0812 3456 7890', 'ID'), {code:'ID', number:'+6281234567890'})
assert.deepEqual(phoneDetails('+44 (20) 7946 0123', 'ID'), {code:'GB', number:'+442079460123'})
assert.deepEqual(phoneDetails('0061 412 345 678', 'ID'), {code:'AU', number:'+61412345678'})
assert.deepEqual(phoneDetails('06 12 34 56 78', 'FR'), {code:'FR', number:'+33612345678'})
for (const invalid of ['+62', '   ', 'abc081234567890', '081234567890 ext 99']) assert.equal(phoneDetails(invalid, 'ID'), undefined)
const site = 'https://k-club-cocoon.pages.dev'
const lead = site + '/api/investment-details'
assert.equal(leadEndpoint(new URL(site + '/#reserve')), lead)
assert.equal(leadEndpoint(new URL('https://jorkspace-a11y.github.io/cocoon-walkthrough/?utm_source=ig&email=test&gclid=ad&name=Ana#reserve')), lead + '?utm_source=ig&gclid=ad')
console.log('enquiry ok')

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
