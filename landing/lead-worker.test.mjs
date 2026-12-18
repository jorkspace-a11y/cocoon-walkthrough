import assert from 'node:assert/strict'

// All network access is replaced before loading the worker.
const calls = []
let upstream
globalThis.fetch = async (url, options) => {
  calls.push({ url, options })
  return upstream(options)
}
const { default: worker } = await import('./lead-worker.mjs')
const production = 'https://k-club-cocoon.pages.dev'
const preview = 'https://1234abcd.k-club-cocoon.pages.dev'
const route = '/api/investment-details'
const payload = {
  firstName: 'Ana', lastName: 'Silva', email: 'ana@example.test',
  phone: { code: 'ID', number: '+628000000000' }, type: 'Both',
  timeline: 'Immediate', documentCurrency: 'EUR',
  kokoonPrice: '€367,779', elegantPrice: '€392,474',
}

function send(body = payload, { site = production, origin = production, method = 'POST', query = '', headers = {} } = {}) {
  const request = new Request(site + route + query, {
    method,
    headers: { ...(origin && { Origin: origin }), 'Content-Type': 'application/json; charset=utf-8', ...headers },
    body: method === 'POST' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
  })
  return worker.fetch(request)
}

async function check(request, status, forwards = 0) {
  const response = await request
  assert.equal(response.status, status)
  assert.equal(response.headers.get('Cache-Control'), 'no-store')
  if (status !== 204) assert.deepEqual(await response.json(), { ok: status === 200 })
  assert.equal(calls.length, forwards)
  calls.length = 0
  return response
}

const gh = 'https://jorkspace-a11y.github.io'
for (const origin of [production, 'https://check.k-club-cocoon.pages.dev', gh, preview]) {
  const preflight = await check(send(payload, {
    origin, site: origin === preview ? preview : production, method: 'OPTIONS',
    headers: { 'Access-Control-Request-Method': 'POST', 'Access-Control-Request-Headers': 'content-type' },
  }), 204)
  assert.equal(preflight.headers.get('Access-Control-Allow-Origin'), origin)
  assert.equal(preflight.headers.get('Access-Control-Allow-Methods'), 'POST')
  assert.equal(preflight.headers.get('Access-Control-Allow-Headers'), 'Content-Type')
}
for (const origin of ['', 'null', production + '.example.org', preview, 'https://other.github.io']) {
  const result = await check(send(payload, { origin }), 403)
  assert.equal(result.headers.get('Access-Control-Allow-Origin'), null)
}
await check(send(payload, { method: 'OPTIONS', headers: { 'Access-Control-Request-Method': 'DELETE' } }), 403)
await check(send(payload, { method: 'GET' }), 405)
await check(send(payload, { headers: { 'Content-Type': 'text/plain' } }), 415)
await check(send('x'.repeat(4097)), 413)
await check(send('{'), 400)
await check(send(null), 400)
for (const key of Object.keys(payload)) await check(send({ ...payload, [key]: undefined }), 400)
for (const invalid of [
  { firstName: '  ' }, { lastName: 'x\nx' }, { email: 'wrong' }, { email: 'x@x.test\nheader' },
  { phone: { ...payload.phone, code: 'id' } }, { phone: { ...payload.phone, extra: 1 } },
  { phone: { ...payload.phone, number: '62800000000' } }, { phone: { code: 'ID', number: '+123456' } },
  { type: 'Other' }, { timeline: 'Maybe' }, { documentCurrency: 'GBP' },
  { kokoonPrice: '1234' }, { elegantPrice: 100 }, { sendTo: 'example.org' }, { utm_source: 'bad' },
]) await check(send({ ...payload, ...invalid }), 400)
await check(send(payload, { query: '?utm_source=a&utm_source=b' }), 400)
await check(send(payload, { query: '?gclid=' + 'z'.repeat(513) }), 400)

const tracking = '?utm_source=ad&utm_medium=cpc&utm_campaign=K+Club&utm_content=x&utm_term=villa&utm_id=12&fbclid=f&gclid=g&ttclid=t'
upstream = () => Response.json({ success: true, id: 'never exposed' })
const accepted = await send(payload, {
  origin: gh, query: tracking + '&redirect=example.org&utm_extra=unknown',
  headers: { Cookie: 'dummy=1', Authorization: 'dummy' },
})
assert.equal(calls.length, 1)
assert.equal(calls[0].url, 'https://cocoon.kclububud.com' + route + tracking)
const { options } = calls[0]
assert.deepEqual(JSON.parse(options.body), payload)
assert.equal(options.method, 'POST')
assert.equal(options.redirect, 'error')
assert.deepEqual(options.headers, { 'Content-Type': 'application/json', Accept: 'application/json' })
assert.equal(accepted.headers.get('Access-Control-Allow-Origin'), gh)
await check(accepted, 200, 1)

for (const result of [new Response(null), new Response('OK'), Response.json(true), Response.json('success')]) {
  upstream = () => result
  await check(send(), 200, 1)
}
upstream = () => new Response(null, { status: 204 })
await check(send({ ...payload, kokoonPrice: '', elegantPrice: '', type: 'Kokoon', timeline: '3-6 Months', documentCurrency: 'IDR' }), 200, 1)
upstream = () => Response.json({ id: 1 }, { status: 201 })
await check(send({ ...payload, type: 'Elegant Cocoon', timeline: '6-12 Months', documentCurrency: 'AED' }), 200, 1)
for (const result of [
  Response.json(false), new Response('failed'), new Response('OK', { headers: { 'Content-Type': 'text/html' } }),
  Response.json({ success: false }), Response.json({ ok: false }), Response.json({ error: 'Rejected' }),
  Response.json({ errors: ['Rejected'] }), Response.json({ status: 'failed' }), Response.json({ statusCode: 400 }),
  Response.json(null), Response.json({ ok: true }, { status: 500 }), new Response('<html>OK</html>'),
  new Response('invalid', { headers: { 'Content-Type': 'application/json' } }),
  Response.json({ message: 'x'.repeat(33000) }),
]) {
  upstream = () => result
  await check(send(), 502, 1)
}
upstream = () => new Response(null, { status: 429 })
await check(send(), 429, 1)
upstream = () => { throw new Error('Never echo upstream failures') }
await check(send(), 502, 1)

const timer = globalThis.setTimeout
try {
  globalThis.setTimeout = fn => timer(fn, 0)
  upstream = ({ signal }) => new Promise((_, reject) => signal.addEventListener('abort', () => reject(signal.reason)))
  await check(send(), 504, 1)
} finally {
  globalThis.setTimeout = timer
}
const asset = await worker.fetch(new Request(production + '/model/'), { ASSETS: { fetch: () => new Response('static') } })
assert.equal(await asset.text(), 'static')
assert.equal(calls.length, 0)
console.log('Investment enquiry worker passed with mocked requests')
