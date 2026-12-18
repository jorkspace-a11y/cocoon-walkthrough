const path = '/api/investment-details'
const origins = new Set([
  'https://k-club-cocoon.pages.dev',
  'https://check.k-club-cocoon.pages.dev',
  'https://jorkspace-a11y.github.io',
])
const campaigns = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'fbclid', 'gclid', 'ttclid']
const keys = ['firstName', 'lastName', 'email', 'phone', 'type', 'timeline', 'documentCurrency', 'kokoonPrice', 'elegantPrice']
const record = value => value && typeof value === 'object' && !Array.isArray(value)
const exact = (value, fields) => record(value) && Object.keys(value).length === fields.length &&
  fields.every(field => Object.hasOwn(value, field))
const text = (value, max) => typeof value === 'string' && value.length <= max &&
  !!value.trim() && !/[\u0000-\u001f\u007f<>]/.test(value)
const price = value => value === '' || (text(value, 16) && /^€[1-9]\d{0,2}(,\d{3})*$/.test(value))

function valid(data) {
  return exact(data, keys) && text(data.firstName, 100) && text(data.lastName, 100) &&
    text(data.email, 254) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) &&
    exact(data.phone, ['code', 'number']) &&
    text(data.phone.code, 2) && /^[A-Z]{2}$/.test(data.phone.code) &&
    text(data.phone.number, 16) && /^\+[1-9]\d{6,14}$/.test(data.phone.number) &&
    ['Elegant Cocoon', 'Kokoon', 'Both'].includes(data.type) &&
    ['Immediate', '3-6 Months', '6-12 Months'].includes(data.timeline) &&
    ['USD', 'EUR', 'AED', 'IDR'].includes(data.documentCurrency) &&
    price(data.kokoonPrice) && price(data.elegantPrice)
}

// Enforce the byte limit even when a streamed body has no Content-Length.
async function readJson(message, limit) {
  const reader = message.body.getReader()
  const decoder = new TextDecoder('utf-8', { fatal: true })
  let raw = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) return JSON.parse(raw + decoder.decode())
    limit -= value.byteLength
    if (limit < 0) {
      await reader.cancel()
      throw new RangeError()
    }
    raw += decoder.decode(value, { stream: true })
  }
}

function accepted(result) {
  return record(result) && !result.error &&
    !(result.errors && (!Array.isArray(result.errors) || result.errors.length)) &&
    (result.ok === undefined || result.ok === true) &&
    (result.success === undefined || result.success === true) &&
    !(Number(result.statusCode) >= 400 || Number(result.status) >= 400) &&
    !/^(error|failed|failure|rejected|invalid)$/i.test(result.status)
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url)
    if (url.pathname !== path) return env.ASSETS.fetch(request)

    const headers = new Headers({ 'Cache-Control': 'no-store', Vary: 'Origin' })
    const reply = status => Response.json({ ok: status === 200 }, { status, headers })
    const origin = request.headers.get('Origin')
    const preview = origin === url.origin && /^https:\/\/[a-f0-9]{8}\.k-club-cocoon\.pages\.dev$/.test(origin)
    if (!origins.has(origin) && !preview) return reply(403)
    headers.set('Access-Control-Allow-Origin', origin)
    if (request.method === 'OPTIONS') {
      const method = request.headers.get('Access-Control-Request-Method')
      const requested = request.headers.get('Access-Control-Request-Headers')
      if ((method && method !== 'POST') || (requested && requested.toLowerCase() !== 'content-type')) return reply(403)
      headers.set('Access-Control-Allow-Methods', 'POST')
      headers.set('Access-Control-Allow-Headers', 'Content-Type')
      return new Response(null, { status: 204, headers })
    }
    if (request.method !== 'POST') return reply(405)
    if (!/^application\/json(?:\s*;|$)/i.test(request.headers.get('Content-Type'))) return reply(415)
    if (Number(request.headers.get('Content-Length')) > 4096) return reply(413)
    let data
    try {
      data = await readJson(request, 4096)
    } catch (error) {
      return reply(error instanceof RangeError ? 413 : 400)
    }
    if (!valid(data)) return reply(400)

    const target = new URL(path, 'https://cocoon.kclububud.com')
    for (const key of campaigns) {
      const values = url.searchParams.getAll(key)
      if (values.length > 1 || (values[0] && !text(values[0], 512))) return reply(400)
      if (values[0]) target.searchParams.set(key, values[0])
    }

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 12000)
    try {
      const response = await fetch(target.href, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(data),
        redirect: 'error',
        signal: controller.signal,
      })
      if (response.status === 204) return reply(200)
      if (!response.ok || !/^application\/(?:[\w.-]+\+)?json(?:\s*;|$)/i.test(response.headers.get('Content-Type'))) {
        return reply(response.status === 429 ? 429 : 502)
      }
      return reply(accepted(await readJson(response, 32768)) ? 200 : 502)
    } catch {
      return reply(controller.signal.aborted ? 504 : 502)
    } finally {
      clearTimeout(timer)
    }
  },
}
