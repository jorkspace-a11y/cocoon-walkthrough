import { useEffect, useId, useRef, useState, type FormEvent } from 'react'
import type { CountryCode } from 'libphonenumber-js/min'
import { countries, currencies, leadEndpoint, phoneDetails, problem, timelines, type Key } from '../enquiry'
import { whatsappHref } from '../contact'
import { faq } from '../faq'
import { track } from '../track'
import { eur, type usePrices } from '../components/Prices'
import { pic } from './data'

// Questions and the enquiry in one section (V28: the client asked to group them, as on the K Club Cemagi site, and
// kept the photo of the couple on the deck behind). The form asks one thing at a time: the villa, then when and in
// which currency, then the contact details. Same fields and checks as before, sent to the same handler.
// A preview build never sends anything: it shows the confirmation without a request.
export const EMAIL = 'contact@kibarerproperty.com'
const UNITS = ['Kokoon', 'Elegant Cocoon', 'Both']
const KEYS: Key[] = ['firstName', 'lastName', 'email', 'phone']
const TIMES: Record<string, string> = { Immediate: 'Now', '3-6 Months': 'In 3 to 6 months', '6-12 Months': 'In 6 to 12 months' }
const Arrow = () => <svg width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M1 5h12M9 1l4 4-4 4" /></svg>

function Chips({ label, items, value, set, words }: { label: string; items: string[]; value: string; set: (v: string) => void; words?: Record<string, string> }) {
  return (
    <div className="v-chips" role="radiogroup" aria-label={label}>
      {items.map(x => (
        <button key={x} type="button" role="radio" aria-checked={x === value} onClick={() => set(x)}>{words?.[x] ?? x}</button>
      ))}
    </div>
  )
}

function Faq() {
  const [open, setOpen] = useState(0)
  const id = useId()
  return (
    <div className="v-acc">
      {faq.map(({ q, a }, n) => (
        <div key={q} className={n === open ? 'open' : ''}>
          <h3>
            <button type="button" aria-expanded={n === open} aria-controls={`${id}-${n}`} onClick={() => setOpen(n === open ? -1 : n)}>
              <span>{q}</span><i aria-hidden="true">{n === open ? '−' : '+'}</i>
            </button>
          </h3>
          <div id={`${id}-${n}`} role="region" hidden={n !== open}><p>{a}</p></div>
        </div>
      ))}
    </div>
  )
}

export default function Ask28({ prices, unit, setUnit }: { prices: ReturnType<typeof usePrices>; unit: string; setUnit: (u: string) => void }) {
  const [step, setStep] = useState(0)
  const [time, setTime] = useState('')
  const [cur, setCur] = useState('EUR')
  const [country, setCountry] = useState<CountryCode>('ID')
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [sent, setSent] = useState<{ villa: string; number: string } | null>(null)
  const [nudge, setNudge] = useState('')
  const pending = useRef(false)
  const card = useRef<HTMLDivElement>(null)
  const head = useRef<HTMLHeadingElement>(null)
  const moved = useRef(false)
  const endpoint = leadEndpoint(new URL(location.href))
  const preview = !!import.meta.env.VITE_PREVIEW

  // Each step brings the focus to its question, but not on the first render.
  useEffect(() => { if (moved.current) head.current?.focus(); moved.current = true }, [step, status])

  const titles = ['Which villa are you interested in?', 'When do you plan to buy?', 'Where should K-Club send the documents?']
  const value = (k: string) => String(new FormData(card.current?.querySelector('form') ?? undefined).get(k) || '').trim()
  const check = (k: Key, code = country) => setErrors(e => ({ ...e, [k]: problem(k, value(k), code) }))
  const recheck = (k: Key, code = country) => { if (errors[k]) check(k, code) }
  const describe = (k: Key) => ({ 'aria-invalid': errors[k] ? true : undefined, 'aria-describedby': errors[k] ? `v-${k}-error` : undefined })
  const note = (k: Key) => (errors[k] ? <span className="v-err" id={`v-${k}-error`}>{errors[k]}</span> : null)

  const next = () => {
    if (step === 0 && !UNITS.includes(unit)) { setNudge('Choose a villa.'); return }
    if (step === 1 && !timelines.includes(time)) { setNudge('Choose when you plan to buy.'); return }
    setNudge(''); setStep(s => s + 1)
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (pending.current) return
    const sheet = event.currentTarget
    const found = Object.fromEntries(KEYS.map(k => [k, problem(k, value(k), country)])) as Record<Key, string>
    setErrors(found)
    const first = KEYS.find(k => found[k])
    if (first) { sheet.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus(); return }
    const contact = phoneDetails(value('phone'), country)
    if (!contact) return
    const units = prices.state === 'ok' ? prices.data?.units : null
    const quote = (name: string) => (units?.[name]?.price ? eur(units[name].price) : '')
    const body = {
      firstName: value('firstName'), lastName: value('lastName'), email: value('email'),
      phone: contact, type: unit, timeline: time, documentCurrency: cur,
      kokoonPrice: quote('Kokoon'), elegantPrice: quote('Elegant Cocoon'),
    }
    pending.current = true
    setStatus('sending')
    const controller = new AbortController()
    const timer = window.setTimeout(() => controller.abort(), 20000)
    try {
      if (preview) await new Promise(r => setTimeout(r, 600))
      else {
        const result = await fetch(endpoint, {
          method: 'POST', credentials: 'omit', redirect: 'error', referrerPolicy: 'strict-origin',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(body), signal: controller.signal,
        })
        if (!result.ok || (await result.json()).ok !== true) throw new Error()
        track('generate_lead', { villa: body.type, timeline: body.timeline })
      }
      setSent({ villa: body.type, number: contact.number })
      setStatus('sent')
    } catch {
      setStatus('error')
    } finally {
      window.clearTimeout(timer)
      pending.current = false
    }
  }

  const restart = () => { setStatus('idle'); setSent(null); setStep(0); setTime(''); setErrors({}); setCountry('ID') }

  return (
    <section id="questions" className="v-ask" aria-labelledby="v-ask-h">
      <img className="v-ask-bg" src={pic('e-end')} alt="" loading="lazy" decoding="async" />
      <div className="v-ask-q">
        <h2 id="v-ask-h" className="v-ask-h">Questions</h2>
        <Faq />
      </div>
      <div className="v-ask-form" id="reserve">
        <div className="v-card" ref={card}>
          {status === 'sent' ? (
            <div className="v-done">
              <h3 ref={head} tabIndex={-1}>Enquiry sent to K-Club Ubud.</h3>
              <p>K-Club sends the {sent?.villa === 'Both' ? 'Kokoon and Elegant Cocoon' : sent?.villa} documents by WhatsApp to {sent?.number}.</p>
              {preview && <p className="v-preview">Preview copy: nothing was sent.</p>}
              <div className="v-done-go">
                <a className="v-btn v-btn-light" href={whatsappHref} data-place="sent" target="_blank" rel="noreferrer">WhatsApp Kibarer Property</a>
                <button type="button" className="v-link" onClick={restart}>Send another enquiry</button>
              </div>
            </div>
          ) : (
            <>
              <div className="v-card-hd">
                <h3 ref={head} tabIndex={-1}>{titles[step]}</h3>
                <span className="v-of">{step + 1} of 3</span>
              </div>
              <div className="v-prog" aria-hidden="true"><i style={{ width: `${((step + 1) / 3) * 100}%` }} /></div>
              {step === 0 && <Chips label="Villa" items={UNITS} value={unit} set={u => { setUnit(u); setNudge('') }} />}
              {step === 1 && (
                <>
                  <Chips label="When" items={timelines} value={time} set={t => { setTime(t); setNudge('') }} words={TIMES} />
                  <p className="v-sub">Documents in</p>
                  <Chips label="Document currency" items={currencies} value={cur} set={setCur} />
                </>
              )}
              {step === 2 ? (
                <form onSubmit={submit} noValidate aria-label="Request investment details" aria-busy={status === 'sending'} action={endpoint} method="post">
                  <div className="v-fields">
                    <label>First name
                      <input name="firstName" autoComplete="given-name" maxLength={100} required {...describe('firstName')} onBlur={() => check('firstName')} onInput={() => recheck('firstName')} />
                      {note('firstName')}
                    </label>
                    <label>Last name
                      <input name="lastName" autoComplete="family-name" maxLength={100} required {...describe('lastName')} onBlur={() => check('lastName')} onInput={() => recheck('lastName')} />
                      {note('lastName')}
                    </label>
                    <label className="w">Email
                      <input name="email" type="email" inputMode="email" autoComplete="email" maxLength={254} required {...describe('email')} onBlur={() => check('email')} onInput={() => recheck('email')} />
                      {note('email')}
                    </label>
                    <div className="w">
                      <label htmlFor="v-phone">WhatsApp number</label>
                      <div className="v-tel">
                        <span className="v-dial">
                          <span aria-hidden="true">{country} {countries.find(c => c.code === country)?.dial}</span>
                          <select name="country" aria-label="Country calling code" value={country}
                            onChange={e => { const c = e.target.value as CountryCode; setCountry(c); recheck('phone', c) }}>
                            {countries.map(c => <option key={c.code} value={c.code}>{c.name} ({c.dial})</option>)}
                          </select>
                        </span>
                        <input id="v-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" maxLength={36} required {...describe('phone')}
                          onBlur={() => check('phone')}
                          onInput={e => {
                            let c = country
                            if (/^\s*(\+|00)/.test(e.currentTarget.value)) { const d = phoneDetails(e.currentTarget.value, country); if (d) { c = d.code; setCountry(c) } }
                            recheck('phone', c)
                          }} />
                      </div>
                      {note('phone')}
                    </div>
                  </div>
                  <p className="v-consent">By sending, you agree to share your details with K-Club Ubud so they can send the documents by WhatsApp.</p>
                  <div className="v-next">
                    <button type="button" className="v-link" onClick={() => setStep(1)}>Back</button>
                    <button type="submit" className="v-go" disabled={status === 'sending'}>{status === 'sending' ? 'Sending' : 'Request investment details'} <Arrow /></button>
                  </div>
                  <p role="status" className="v-status">
                    {status === 'error' && <>We couldn’t confirm your enquiry. Try again or use <a href="https://cocoon.kclububud.com/#form" target="_blank" rel="noreferrer">K-Club’s form</a>.</>}
                  </p>
                </form>
              ) : (
                <>
                  <div className="v-next">
                    {step > 0 && <button type="button" className="v-link" onClick={() => setStep(s => s - 1)}>Back</button>}
                    <button type="button" className="v-go" onClick={next}>Continue <Arrow /></button>
                  </div>
                  <p role="status" className="v-status">{nudge}</p>
                </>
              )}
            </>
          )}
        </div>
        <h2 className="v-ask-now">Contact us now</h2>
        <div className="v-ways">
          <a href={whatsappHref} target="_blank" rel="noreferrer" data-place="contact">WhatsApp</a>
          <a href={`mailto:${EMAIL}`}>Email</a>
        </div>
      </div>
    </section>
  )
}

// WhatsApp and email at hand while the questions are on screen (email on wide screens only).
export function Dock() {
  const [on, setOn] = useState(false)
  useEffect(() => {
    const ask = document.getElementById('questions'), foot = document.getElementById('contact')
    if (!ask) return
    let inAsk = false, atFoot = false
    const io = new IntersectionObserver(es => {
      for (const e of es) { if (e.target === ask) inAsk = e.isIntersecting; else atFoot = e.isIntersecting }
      setOn(inAsk && !atFoot)
    }, { rootMargin: '-30% 0px -10% 0px' })
    io.observe(ask)
    if (foot) io.observe(foot)
    return () => io.disconnect()
  }, [])
  return (
    <div className={'v-dock' + (on ? ' on' : '')} aria-hidden={!on || undefined} inert={!on || undefined}>
      <a className="v-dock-em" href={`mailto:${EMAIL}`} aria-label="Email Kibarer Property">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0b0c0b" strokeWidth="1.6" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 7l9 6 9-6" /></svg>
      </a>
      <a className="v-dock-wa" href={whatsappHref} target="_blank" rel="noreferrer" data-place="dock" aria-label="WhatsApp Kibarer Property">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="#fff" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.3 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.7 1.2 1.6 2 1.1 1 2 1.3 2.3 1.4.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.2z" /></svg>
      </a>
    </div>
  )
}
