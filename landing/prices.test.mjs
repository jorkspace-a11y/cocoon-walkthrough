// Run with node prices.test.mjs
import assert from 'node:assert/strict'
import { readListing } from './src/quote.ts'
import { estimate, example, pricePoints } from './src/investment.ts'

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

const launch = estimate(kokoon.launch, example.deposit, example.resale)
assert.deepEqual(launch, { balance: 199000, annual: [52350, 55840], difference: 150000 })
assert.equal(estimate(elegant.delivery, 419000, 390000).difference, -29000)
assert.equal(estimate(elegant.delivery, 419000, 390000).balance, 0)
assert.equal(estimate(kokoon.price, 0, 0).balance, kokoon.price)
assert.equal(estimate(kokoon.price, kokoon.price + 1, 499000).balance, null)
assert.equal(estimate(kokoon.price, NaN, 499000).balance, null)
assert.equal(estimate(kokoon.price, 0, NaN).difference, null)
assert.throws(() => estimate(0, 150000, 499000))
assert.deepEqual(pricePoints(undefined, { launch: '€369,000', delivery: '€419,000' }),
  { launch: 369000, price: null, delivery: 419000 })
assert.equal(pricePoints(elegant, {}).price, elegant.price)
console.log('investment estimates ok')
