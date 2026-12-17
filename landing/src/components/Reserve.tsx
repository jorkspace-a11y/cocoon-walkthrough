import { useState, type FormEvent } from 'react'
import { enquiryUrl, nextDay, today, whatsappUrl, type EnquiryRequest, type StayProps, type StayRequest } from '../booking'
import { property } from '../property'
import { facts } from '../sample'
import Focus from './Focus'
import Fluted from './Fluted'

const { villa, closing, booking, sale } = property
const TIMELINES = ['Now', 'In 3 to 6 months', 'In 6 to 12 months']

// No box: each field is a line on the picture, and what the guest types is set in the serif.
const FIELD = 'block text-[13px] text-white/75'
const INPUT =
  'mt-1 block w-full min-h-11 bg-transparent border-b border-white/35 pb-1 text-[22px] leading-tight text-white invalid:text-white/55 [color-scheme:dark] outline-none transition-colors duration-200 hover:border-white/60 focus:border-white'

const SERIF = { fontFamily: 'var(--font-display)' }
const OPTIONS = 'appearance-none cursor-pointer [&>option]:bg-[#0a0a0a] [&>option]:text-white'

type Status = { kind: 'idle' | 'sending' | 'sent' | 'error' } | { kind: 'whatsapp'; url: string }

type Heading = { line: string; italic: string; glass?: string }

// heading and offer let another page (financing.html) reuse the form with its own title and a line naming the offer.
export default function Reserve({ stay, setStay, heading = closing, offer }: StayProps & { heading?: Heading; offer?: string }) {
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)

    if (!booking.endpoint) {
      const fields = Object.fromEntries(data)
      const url = sale ? enquiryUrl(booking.whatsapp, villa, fields as EnquiryRequest, offer) : whatsappUrl(booking.whatsapp, villa, fields as StayRequest)
      window.open(url, '_blank', 'noopener')
      setStatus({ kind: 'whatsapp', url })
      return
    }

    data.set('villa', villa)
    if (offer) data.set('offer', offer)
    for (const [key, value] of new URLSearchParams(location.search)) if (key.startsWith('utm_')) data.set(key, value)
    setStatus({ kind: 'sending' })
    try {
      const res = await fetch(booking.endpoint, { method: 'POST', body: data, headers: { Accept: 'application/json' } })
      if (!res.ok) throw new Error(String(res.status))
      form.reset()
      setStay({ checkIn: '', checkOut: '', guests: '2' })
      setStatus({ kind: 'sent' })
    } catch {
      setStatus({ kind: 'error' }) // what they typed stays in the form
    }
  }

  return (
    <section id="reserve" className="relative z-20 isolate min-h-svh flex items-center px-6 md:px-10 pt-28 pb-16">
      {heading.glass && <Fluted src={heading.glass} />}
      <div className="w-full grid items-end gap-12 lg:gap-16 lg:grid-cols-[1fr_minmax(0,32rem)]">
        <div className="@container" style={{ fontFamily: 'var(--font-display)' }}>
          <Focus line={heading.line} italic={heading.italic} className="text-[clamp(3rem,17.5cqw,9.5rem)] leading-[0.88] tracking-[-0.02em] text-white" />
          {facts.length > 0 && (
            <dl className="mt-10 md:mt-16 flex flex-wrap gap-x-12 gap-y-6 text-white">
              {facts.map((f) => (
                <div key={f.label} className="flex flex-col-reverse">
                  <dt className="mt-1.5 text-[14px] text-white/85" style={{ fontFamily: 'var(--font-sans)' }}>{f.label}</dt>
                  <dd className="text-[clamp(2rem,3.2vw,3.25rem)] leading-none">{f.value}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>

        <form onSubmit={submit} className="grid grid-cols-2 gap-x-6 gap-y-7" aria-label={sale ? `Request the details for ${villa}` : `Reserve your stay at ${villa}`}>
          {sale ? (
            <>
              <label className={FIELD}>
                Name
                <input className={INPUT} style={SERIF} type="text" name="name" required autoComplete="name" />
              </label>
              <label className={FIELD}>
                WhatsApp number
                <input className={INPUT} style={SERIF} type="tel" name="phone" required autoComplete="tel" />
              </label>
              <label className={`${FIELD} col-span-2`}>
                Email
                <input className={INPUT} style={SERIF} type="email" name="email" required autoComplete="email" />
              </label>
              <label className={FIELD}>
                Villa
                <select className={`${INPUT} ${OPTIONS}`} style={SERIF} name="unit" value={stay.unit ?? sale.units[0]?.name} onChange={(e) => setStay({ ...stay, unit: e.target.value })}>
                  {[...sale.units.map((u) => u.name), 'Not sure yet'].map((name) => <option key={name}>{name}</option>)}
                </select>
              </label>
              <label className={FIELD}>
                Investment timeline
                <select className={`${INPUT} ${OPTIONS}`} style={SERIF} name="timeline">
                  {TIMELINES.map((t) => <option key={t}>{t}</option>)}
                </select>
              </label>
              <label className={FIELD + ' col-span-2'}>
                Document currency
                <input className={INPUT} style={SERIF} name="currency" placeholder="e.g. EUR, USD or IDR" maxLength={24} />
              </label>
            </>
          ) : (
            <>
          <label className={FIELD}>
            Check in
            <input className={INPUT} style={SERIF} type="date" name="checkIn" required min={today} value={stay.checkIn} onChange={(e) => setStay({ ...stay, checkIn: e.target.value })} />
          </label>
          <label className={FIELD}>
            Check out
            <input className={INPUT} style={SERIF} type="date" name="checkOut" required min={nextDay(stay.checkIn || today)} value={stay.checkOut} onChange={(e) => setStay({ ...stay, checkOut: e.target.value })} />
          </label>
          <label className={FIELD}>
            Name
            <input className={INPUT} style={SERIF} type="text" name="name" required autoComplete="name" />
          </label>
          <label className={FIELD}>
            Guests
            <input className={INPUT} style={SERIF} type="number" name="guests" required min={1} value={stay.guests} onChange={(e) => setStay({ ...stay, guests: e.target.value })} inputMode="numeric" />
          </label>
          <label className={`${FIELD} col-span-2`}>
            Email
            <input className={INPUT} style={SERIF} type="email" name="email" required autoComplete="email" />
          </label>
            </>
          )}
          <label className={`${FIELD} col-span-2`}>
            {sale ? 'Questions (optional)' : 'Anything we should know (optional)'}
            <input className={INPUT} style={SERIF} type="text" name="message" />
          </label>
          <div className="col-span-2 mt-3">
            <button
              type="submit"
              disabled={status.kind === 'sending'}
              className="w-full min-h-14 rounded-md bg-[#ededed] hover:bg-white active:bg-white/80 disabled:opacity-60 text-[15px] font-medium text-[#0a0a0a] transition-colors duration-200"
            >
              {status.kind === 'sending' ? 'Sending' : sale ? (booking.endpoint ? 'Request the details' : 'Request on WhatsApp') : booking.endpoint ? 'Reserve your stay' : 'Reserve on WhatsApp'}
            </button>
            <p role="status" className="mt-4 min-h-6 text-[14px] leading-6 text-white/85">
              {status.kind === 'whatsapp' && (
                <>
                  Your request is written out in WhatsApp. Press send there to finish.{' '}
                  <a href={status.url} target="_blank" rel="noopener noreferrer" className="text-white underline underline-offset-4">
                    Open WhatsApp again
                  </a>
                </>
              )}
              {status.kind === 'sent' && (sale ? 'Request sent. The details will reach you by email and WhatsApp.' : 'Request sent. We will reply by email to confirm your dates.')}
              {status.kind === 'error' && "That didn't go through. Your details are still here, so please try again."}
            </p>
          </div>
        </form>
      </div>
    </section>
  )
}
