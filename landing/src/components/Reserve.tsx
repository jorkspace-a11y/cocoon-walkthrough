import { useEffect, useRef, useState, type FormEvent } from 'react'
import type { CountryCode } from 'libphonenumber-js/min'
import type { StayProps } from '../booking'
import { countries, currencies, leadEndpoint, phoneDetails, timelines } from '../enquiry'
import { property } from '../property'
import { whatsappHref } from '../contact'
import { track } from '../track'
import { eur, type usePrices } from './Prices'
import Focus from './Focus'
import Choice from './Choice'

const { closing, sale } = property
const villas = [...(sale?.units.map(unit => unit.name) ?? []), 'Both']
const SERIF = { fontFamily: 'var(--font-display)' }
const INPUT = 'mt-1 block w-full min-h-11 bg-transparent border-b border-white/35 pb-1 leading-tight text-white [color-scheme:dark] outline-none transition-colors hover:border-white/60 focus:border-white'
type Heading = { line: string; italic: string; glass?: string }
type Key = 'firstName' | 'lastName' | 'email' | 'phone'
const KEYS: Key[] = ['firstName', 'lastName', 'email', 'phone']
const NEEDED = KEYS.length + 1

// What is wrong with one field, in the words shown under it. Empty when the field is fine.
function problem(key: Key, raw: string, country: CountryCode) {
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
type Props = StayProps & { heading?: Heading; prices?: ReturnType<typeof usePrices> }

export default function Reserve({ stay, setStay, prices, heading = closing }: Props) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error' | 'timeline'>('idle')
  const pending = useRef(false)
  const confirmation = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    if (status === 'sent') confirmation.current?.focus()
  }, [status])
  const [country, setCountry] = useState<CountryCode>('ID')
  const phone = useRef<HTMLInputElement>(null)
  const form = useRef<HTMLFormElement>(null)
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})
  const [filled, setFilled] = useState(0)
  const [sent, setSent] = useState<{ villa: string; number: string } | null>(null)
  const valueOf = (key: string) => String(new FormData(form.current ?? undefined).get(key) || '')
  const recount = (code = country) => setFilled(KEYS.filter(k => !problem(k, valueOf(k), code)).length + (timelines.includes(valueOf('timeline')) ? 1 : 0))
  const check = (key: Key, code = country) => setErrors(e => ({ ...e, [key]: problem(key, valueOf(key), code) }))
  const recheck = (key: Key, code = country) => { if (errors[key]) check(key, code); recount(code) }
  const describe = (key: Key) => ({ 'aria-invalid': errors[key] ? true : undefined, 'aria-describedby': errors[key] ? 'lead-' + key + '-error' : undefined })
  const note = (key: Key) => errors[key] ? <span className="lead-error" id={'lead-' + key + '-error'}>{errors[key]}</span> : null
  const endpoint = leadEndpoint(new URL(location.href))

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    const sheet = event.currentTarget
    const fields = new FormData(sheet)
    const field = (key: string) => String(fields.get(key) || '').trim()
    const found = Object.fromEntries(KEYS.map(k => [k, problem(k, field(k), country)])) as Record<Key, string>
    setErrors(found)
    const first = KEYS.find(k => found[k])
    if (first) {
      sheet.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus()
      return
    }
    const contact = phoneDetails(field('phone'), country)
    if (!contact) return
    if (!timelines.includes(field('timeline'))) {
      setStatus('timeline')
      sheet.querySelector<HTMLButtonElement>('[aria-controls="timeline-options"]')?.focus()
      return
    }
    const units = prices?.state === 'ok' ? prices.data?.units : null
    const quote = (name: string) => units?.[name]?.price ? eur(units[name].price) : ''
    const body = {
      firstName: field('firstName'), lastName: field('lastName'), email: field('email'),
      phone: contact, type: field('unit'), timeline: field('timeline'), documentCurrency: field('currency'),
      kokoonPrice: quote('Kokoon'), elegantPrice: quote('Elegant Cocoon'),
    }
    pending.current = true
    setStatus('sending')
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 20000)
    try {
      const result = await fetch(endpoint, {
        method: 'POST', credentials: 'omit', redirect: 'error', referrerPolicy: 'strict-origin',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body), signal: controller.signal,
      })
      if (!result.ok || (await result.json()).ok !== true) throw new Error()
      setSent({ villa: body.type, number: contact.number })
      setStay({ ...stay, checkIn: '', checkOut: '', guests: '2' })
      setCountry('ID')
      setErrors({})
      setFilled(0)
      setStatus('sent')
      track('generate_lead', { villa: body.type, timeline: body.timeline })
    } catch {
      setStatus('error')
    } finally {
      window.clearTimeout(timer)
      pending.current = false
    }
  }

  return (
    <section id="reserve" className="relative z-20 isolate min-h-svh flex items-center px-6 md:px-10 pt-28 pb-16">
      <div className="w-full grid items-end gap-12 lg:gap-16 lg:grid-cols-[1fr_minmax(0,32rem)]">
        <div className="@container" style={SERIF}>
          <Focus line={heading.line} italic={heading.italic} className="focus-h-fit" />
        </div>
        {status === 'sent' ? (
          <div className="lead-done">
            <p role="status" ref={confirmation} tabIndex={-1} style={SERIF} className="lead-done-h">Enquiry sent to K-Club Ubud.</p>
            <p>K-Club sends the {sent?.villa === 'Both' ? 'Kokoon and Elegant Cocoon' : sent?.villa} documents by WhatsApp to {sent?.number}.</p>
            <div className="lead-done-actions">
              <a className="lead-wa" href={whatsappHref} data-place="sent" target="_blank" rel="noreferrer">WhatsApp Kibarer Property</a>
              <button type="button" className="lead-again" onClick={() => { setStatus('idle'); setSent(null) }}>Send another enquiry</button>
            </div>
          </div>
        ) : (
          <form ref={form} action={endpoint} method="post" onSubmit={submit} noValidate className="lead-form grid grid-cols-2 gap-x-6 gap-y-7" aria-label="Request investment details" aria-busy={status === 'sending'}>
            <label>First name
              <input className={INPUT} style={SERIF} name="firstName" required autoComplete="given-name" maxLength={100} {...describe('firstName')}
                onBlur={() => check('firstName')} onInput={() => recheck('firstName')} />
              {note('firstName')}
            </label>
            <label>Last name
              <input className={INPUT} style={SERIF} name="lastName" required autoComplete="family-name" maxLength={100} {...describe('lastName')}
                onBlur={() => check('lastName')} onInput={() => recheck('lastName')} />
              {note('lastName')}
            </label>
            <label className="col-span-2">Email
              <input className={INPUT} style={SERIF} type="email" name="email" required autoComplete="email" maxLength={254} inputMode="email" {...describe('email')}
                onBlur={() => check('email')} onInput={() => recheck('email')} />
              {note('email')}
            </label>
            <div className="col-span-2">
              <label htmlFor="lead-phone">WhatsApp number</label>
              <div className="flex gap-4">
                <div className={INPUT + ' dial-code'} style={SERIF}>
                  <span aria-hidden="true">{country} {countries.find(c => c.code === country)?.dial}</span>
                  <svg width="14" height="10" viewBox="0 0 16 10" aria-hidden="true"><path d="M1 1l7 7 7-7" stroke="currentColor" fill="none"/></svg>
                  <select name="country" aria-label="Country calling code" value={country}
                    onChange={event => { const code = event.target.value as CountryCode; setCountry(code); recheck('phone', code) }}>
                    {countries.map(c => <option key={c.code} value={c.code}>{c.name} ({c.dial})</option>)}
                  </select>
                </div>
                <input className={INPUT} style={SERIF} ref={phone} id="lead-phone" type="tel" name="phone" required autoComplete="tel" maxLength={36} inputMode="tel" {...describe('phone')}
                  onBlur={() => check('phone')}
                  onInput={event => {
                    const input = event.currentTarget
                    let code = country
                    if (/^\s*(\+|00)/.test(input.value)) {
                      const parsed = phoneDetails(input.value, country)
                      if (parsed) { code = parsed.code; setCountry(code) }
                    }
                    recheck('phone', code)
                  }} />
              </div>
              {note('phone')}
            </div>
            <Choice label="Villa" name="unit" items={villas} value={stay.unit || 'Both'} onChange={unit => setStay({ ...stay, unit })} />
            <Choice label="Document currency" name="currency" items={currencies} />
            <div className="col-span-2">
              <Choice label="Investment timeline" name="timeline" items={timelines} placeholder="Choose a timeframe" onChange={() => { if (status === 'timeline') setStatus('idle'); window.setTimeout(() => recount(), 0) }} />
            </div>
            <div className="col-span-2">
              <div className="lead-progress" aria-hidden="true">
                <span>{filled} of {NEEDED} filled</span>
                <i>{Array.from({ length: NEEDED }, (_, i) => <b key={i} data-on={i < filled || undefined} />)}</i>
              </div>
              <p className="mb-5 text-[14px] leading-5 text-white/80">By submitting, you agree to share your details with K-Club Ubud so they can send the documents by WhatsApp.</p>
              <button type="submit" disabled={status === 'sending'}
                className="w-full min-h-14 rounded-md bg-[#ededed] hover:bg-white active:bg-white/80 disabled:opacity-60 text-[15px] font-medium text-[#0a0a0a] transition-colors">
                {status === 'sending' ? 'Sending' : 'Request investment details'}
              </button>
              <p className="mt-4 text-[14px] leading-5 text-white/80">
                Rather talk first? <a href={whatsappHref} data-place="form" target="_blank" rel="noreferrer" className="text-white underline underline-offset-4">WhatsApp Kibarer Property</a>
              </p>
              <p role="status" className="mt-4 min-h-6 text-[14px] leading-6 text-white/90">
                {status === 'timeline' && 'Choose your investment timeline.'}
                {status === 'error' && <>We couldn’t confirm your enquiry. Try again or use <a href="https://cocoon.kclububud.com/#form" className="underline underline-offset-4" target="_blank" rel="noreferrer">K-Club’s form</a>.</>}
              </p>
            </div>
          </form>
        )}
      </div>
    </section>
  )
}
