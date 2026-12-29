import { getCountries, getCountryCallingCode, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/min'

export const timelines = ['Immediate', '3-6 Months', '6-12 Months']
export const currencies = ['EUR', 'USD', 'AED', 'IDR']
const campaignKeys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'utm_id', 'fbclid', 'gclid', 'ttclid']

const names = new Intl.DisplayNames(['en'], { type: 'region' })
export const countries = getCountries().map(code => ({
  code, dial: '+' + getCountryCallingCode(code), name: names.of(code) || code,
})).sort((a, b) => a.name.localeCompare(b.name))

export function phoneDetails(input: string, country: CountryCode) {
  const raw = input.trim().replace(/^00/, '+')
  if (!/^\+?[\d\s().-]+$/.test(raw)) return
  const parsed = parsePhoneNumberFromString(raw, { defaultCountry: country, extract: false })
  if (!parsed?.isPossible() || !/^\+[1-9]\d{6,14}$/.test(parsed.number)) return
  const code = parsed.country || (getCountryCallingCode(country) === parsed.countryCallingCode ? country : undefined)
  if (code) return { code, number: parsed.number }
}

export function leadEndpoint(page: URL) {
  // A preview build (PREVIEW=1) must never send a real enquiry to K-Club.
  if (import.meta.env?.VITE_PREVIEW) return 'https://preview.invalid/api/investment-details'
  // GitHub Pages is static. Cloudflare hosts the form handler for both copies.
  const base = page.hostname === 'jorkspace-a11y.github.io' ? 'https://k-club-cocoon.pages.dev' : page.origin
  const url = new URL('/api/investment-details', base)
  for (const key of campaignKeys) {
    const value = page.searchParams.get(key)?.trim()
    if (value && value.length <= 512 && !/[\u0000-\u001f\u007f<>]/.test(value)) url.searchParams.set(key, value)
  }
  return url.href
}

export type Key = 'firstName' | 'lastName' | 'email' | 'phone'
// What is wrong with one field, in the words shown under it. Empty when the field is fine.
export function problem(key: Key, raw: string, country: CountryCode) {
  const value = raw.trim()
  if (key === 'firstName' || key === 'lastName') {
    if (!value) return key === 'firstName' ? 'Enter your first name.' : 'Enter your last name.'
    return /[<>]/.test(value) ? 'Remove the < and > signs.' : ''
  }
  if (key === 'email') {
    if (!value) return 'Enter your email.'
    return /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(value) ? '' : 'Check the email address, for example name@mail.com.'
  }
  if (!value) return 'Enter your WhatsApp number.'
  return phoneDetails(value, country) ? '' : 'Check the number and the country code.'
}
