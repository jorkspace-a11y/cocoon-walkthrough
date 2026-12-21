import { type CSSProperties, useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useTransform, type MotionValue } from 'motion/react'
import { type usePrices, eur, terms } from './Prices'
import type { StayProps } from '../booking'
import { property, type Unit } from '../property'
import type { Quote } from '../quote'
import { Compare } from './redesign/interactive'
import { AnimateDigits } from './redesign/ui'
import { Reveal } from './redesign/modules'

const SERIF = { fontFamily: 'var(--font-display)' }
type Open = { unit: Unit; kind: 'plan' | 'film' } | null
// Short marks under the time line, like the ranges on a price chart. The full words show above it.
const marks = ['Now', '1D', '7D', '1M', '6M', '1Y']

// Sale pages only: the two villas in one photo, and beside it their prices on K-Club's schedule, what is left and their size.
// Picking one fills the enquiry form.
export default function Units({ stay, setStay, prices }: StayProps & { prices: ReturnType<typeof usePrices> }) {
  const [term, choose] = useState(0)
  const { sale } = property
  const [open, setOpen] = useState<Open>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  // Kokoon is the left of the photo. Its column fades as the handle moves left, and Elegant Cocoon's as it moves right.
  const split = useMotionValue(50)
  const shade = [useTransform(split, [8, 50], [0.3, 1]), useTransform(split, [50, 92], [1, 0.3])]
  useEffect(() => {
    if (open) dialog.current?.showModal()
  }, [open])
  if (!sale?.units.length) return null
  const [a, b] = sale.units
  const { data, state } = prices
  const stops = [state === 'ok' ? 'Today' : 'Last price', ...terms]
  return (
    <section id="units" className="rd rd-mag">
      <div className="mag-head">
        <h2 className="mag-h">{sale.heading}{' '}<br />{sale.italic}</h2>
        <Reveal text="Both villas have a lounge, kitchen, dining space and bathroom, with a Jacuzzi and ice bath on the deck. In Kokoon, the bedroom opens onto the terrace. In Elegant Cocoon, the stairs lead to a private bedroom above the lounge." />
      </div>
      <div className="vs">
        {a?.photo && b?.photo &&
          <Compare className="vs-compare" cursor="Drag" tilt={5} split={split} sizes="(max-width: 820px) 100vw, 62vw"
            left={{ src: a.photo, srcSet: a.srcSet, alt: a.alt ?? a.name, label: a.name }}
            right={{ src: b.photo, srcSet: b.srcSet, alt: b.alt ?? b.name, label: b.name }} />}
        <div className="vs-panel">
          {data && <div className="vs-time">
            <p className="vs-when" aria-hidden="true">{stops[term]}</p>
            <input type="range" min={0} max={stops.length - 1} step={1} value={term}
              aria-label="Asking price" aria-valuetext={stops[term]}
              style={{ '--at': term / (stops.length - 1) } as CSSProperties}
              onChange={event => choose(Number(event.target.value))} />
            <div className="vs-marks">
              {marks.map((mark, i) => <button key={mark} type="button" tabIndex={-1} aria-label={stops[i]} aria-pressed={i === term}
                style={{ '--i': i } as CSSProperties} onClick={() => choose(i)}>{mark}</button>)}
            </div>
          </div>}
          {sale.units.map((u, i) =>
            <Villa key={u.name} unit={u} quote={data?.units[u.name]} term={term} opacity={shade[i]}
              ask={() => setStay({ ...stay, unit: u.name })} show={kind => setOpen({ unit: u, kind })} />)}
          <p role="status" className="vs-source">
            {state === 'checking' ? 'Checking K-Club… ' : state === 'offline' ? 'Live prices unavailable. ' : ''}
            <a href="https://cocoon.kclububud.com/#collection" target="_blank" rel="noreferrer">K-Club ↗</a>
            {data && (state === 'ok' ? ' · Updated ' : ' · Last verified ') + new Date(data.at).toLocaleString('en-GB', { timeZone: 'Asia/Makassar', dateStyle: 'medium', timeStyle: 'short' }) + ' Bali time'}
          </p>
        </div>
      </div>
      <dialog
        ref={dialog}
        onClose={() => setOpen(null)}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        aria-label={open ? `${open.unit.name} ${open.kind === 'plan' ? 'floor plan' : 'film'}` : undefined}
        className="m-auto w-[min(94vw,1100px)] max-h-[92vh] bg-transparent p-0 backdrop:bg-black/85"
      >
        {open && (
          <div className="flex flex-col">
            <div className="flex items-center justify-between pb-3">
              <p className="text-[clamp(1.5rem,3vw,2.25rem)] leading-none text-white" style={SERIF}>{open.unit.name}</p>
              <button type="button" onClick={() => dialog.current?.close()} className="inline-flex items-center min-h-11 px-4 rounded-md bg-[#ededed] text-[14px] text-[#0a0a0a]">
                Close
              </button>
            </div>
            {open.kind === 'plan' ? (
              <img src={open.unit.plan} alt={`Floor plan of the ${open.unit.name}`} className="max-h-[80vh] w-full object-contain rounded-md bg-white" />
            ) : (
              <video src={open.unit.film} controls autoPlay playsInline className="max-h-[80vh] w-full rounded-md bg-black" />
            )}
          </div>
        )}
      </dialog>
    </section>
  )
}

// One villa: its price on the chosen day, where that price sits between launch and delivery, the units left and its size.
function Villa({ unit, quote, term, opacity, ask, show }: {
  unit: Unit; quote?: Quote; term: number; opacity: MotionValue<number>
  ask: () => void; show: (kind: 'plan' | 'film') => void
}) {
  const price = quote && (term ? quote.future[term - 1] : quote.price)
  const at = quote && price !== undefined ? Math.min(1, Math.max(0, (price - quote.launch) / Math.max(1, quote.delivery - quote.launch))) : 0
  const total = quote?.total ?? unit.total
  const sold = quote?.sold ?? unit.sold
  const left = total - sold
  return <motion.article className="vs-villa" style={{ opacity }}>
    <h3 className="vs-name">{unit.name}</h3>
    {quote && price !== undefined && <>
      <p className="vs-price"><AnimateDigits value={eur(price)} />{quote.step > 0 && <span className="vs-step">+{eur(quote.step)} a day</span>}</p>
      <div className="vs-track" aria-hidden="true">
        <span className="vs-line" style={{ '--at': at } as CSSProperties}><i /></span>
        <span><small>Launch</small>{eur(quote.launch)}</span>
        <span><small>Delivery</small>{eur(quote.delivery)}</span>
      </div>
    </>}
    <div className="vs-stock">
      <span className="vs-units" aria-hidden="true">{Array.from({ length: total }, (_, i) => <i key={i} data-sold={i < sold || undefined} />)}</span>
      <span>{left ? `${left} of ${total} available` : 'Sold out'}</span>
    </div>
    {unit.facts && <dl className="vs-facts">{unit.facts.map(([n, word]) => <div key={word}><dt>{word}</dt><dd>{n}</dd></div>)}</dl>}
    <div className="vs-actions">
      {left > 0 && <a className="vs-ask" href="#reserve" onClick={ask}>Ask about {unit.name}</a>}
      {unit.plan && <button type="button" onClick={() => show('plan')}>Floor plan</button>}
      {unit.film && <button type="button" onClick={() => show('film')}>Film</button>}
    </div>
  </motion.article>
}
