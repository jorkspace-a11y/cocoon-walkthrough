// Run with node prices.test.mjs
import assert from 'node:assert/strict'
import { readListing } from './src/quote.ts'

// K-Club's static HTML on 17 December 2026 still contained prices from November.
const text = `
  11 Units • 3 Sold • 8 Available Elegant Cocoon Today's Price €389,188 Daily Appreciation +€117
  Launch: €369,000 40% Appreciated Delivery: €419,000
  8 Units • 2 Sold • 6 Available Kokoon Today's Price €365,150 Daily Appreciation +€94
  Launch: €349,000 40% Appreciated Delivery: €389,000
`
const at = Date.parse('2026-12-17T09:56:00Z')
const units = readListing(text, at)
const kokoon = units.Kokoon
const elegant = units['Elegant Cocoon']
assert.deepEqual([kokoon.price, ...kokoon.future], [367685, 367779, 368343, 370502, 384587, 389000])
assert.deepEqual([elegant.price, ...elegant.future], [392357, 392474, 393178, 395878, 413484, 419000])
assert.deepEqual([kokoon.left, elegant.left], [6, 8])
assert.equal(readListing(text.replace('2 Sold • 6', '3 Sold • 5'), at).Kokoon.left, 5)
assert.throws(() => readListing(text.replace('2 Sold', '3 Sold'), at))
assert.throws(() => readListing(text.replace('Launch: €369,000', ''), at))
assert.equal(readListing(text, Date.parse('2026-05-31')).Kokoon.price, 349000)
assert.equal(readListing(text, Date.parse('2026-12-18') - 1).Kokoon.price, kokoon.price)
assert.equal(readListing(text, Date.parse('2026-12-18')).Kokoon.price, kokoon.future[0])
assert.equal(readListing(text, Date.parse('2027-08-02')).Kokoon.price, 389000)
console.log('K-Club pricing and availability ok')
