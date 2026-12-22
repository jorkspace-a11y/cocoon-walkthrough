import { useEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useMotionValueEvent, useTransform, type MotionValue } from 'motion/react'
import type { usePrices } from './Prices'
import type { StayProps } from '../booking'
import { property, type Unit } from '../property'
import type { Quote } from '../quote'
import { Compare } from './redesign/interactive'
import { Reveal, useGlide } from './redesign/modules'
import PriceChart from './PriceChart'

const SERIF = { fontFamily: 'var(--font-display)' }
type Open = { unit: Unit; kind: 'plan' | 'film' } | null

// Sale pages only: the two villas in one photo split by a handle, and beside it both villas' prices on K-Club's
// schedule as a chart, what is left and their size. The villa the handle uncovers stays lit in the chart and the
// columns, the other one fades. Picking one fills the enquiry form.
export default function Units({ stay, setStay, prices }: StayProps & { prices: ReturnType<typeof usePrices> }) {
  const { sale } = property
  const [open, setOpen] = useState<Open>(null)
  // Kokoon is the left of the photo. Its column fades as the handle moves left, and Elegant Cocoon's as it moves right.
  const split = useMotionValue(50)
  const shade = [useTransform(split, [8, 50], [0.3, 1]), useTransform(split, [50, 92], [1, 0.3])]
  const [side, setSide] = useState<0 | 1 | null>(null)
  useMotionValueEvent(split, 'change', v => setSide(v > 58 ? 0 : v < 42 ? 1 : null))
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open) dialog.current?.showModal()
  }, [open])
  // The same room of both villas in the photo: 0 is outside, then each room both villas have a photo of.
  // A tap marks the room at once; the photo changes once both new pictures are decoded, so the frame never goes blank.
  const [room, setRoom] = useState(0)
  const [want, setWant] = useState(0)
  const roomsGlide = useGlide<HTMLDivElement>()
  if (!sale?.units.length) return null
  const [a, b] = sale.units
  const shared = (a?.rooms ?? []).filter(r => b?.rooms?.some(o => o.name === r.name)).map(r => r.name)
  const views = ['Outside', ...shared]
  const pictureOf = (u: Unit, i: number) => {
    const r = i ? u.rooms?.find(o => o.name === views[i]) : undefined
    return r ? { src: r.src, srcSet: r.srcSet, alt: r.alt } : { src: u.photo!, srcSet: u.srcSet, alt: u.alt ?? u.name }
  }
  const SIZES = '(max-width: 820px) 100vw, 62vw'
  const fetchRoom = (i: number) => Promise.all([a, b].map(u => {
    const { src, srcSet } = pictureOf(u, i)
    const img = new Image()
    img.sizes = SIZES
    if (srcSet) img.srcset = srcSet
    img.src = src
    return img.decode().catch(() => undefined)
  }))
  const pick = (i: number) => {
    setWant(i)
    fetchRoom(i).then(() => setWant(now => { if (now === i) setRoom(i); return now }))
  }
  const { data, state } = prices
  const lines = sale.units.flatMap(u => data?.units[u.name] ? [{ name: u.name, q: data.units[u.name] }] : [])
  return (
    <section id="units" className="rd rd-mag">
      <div className="mag-head">
        <h2 className="mag-h">{sale.heading}{' '}<br />{sale.italic}</h2>
        <Reveal text="Both villas have a lounge, kitchen, dining space and bathroom, with a Jacuzzi and ice bath on the deck. In Kokoon, the bedroom opens onto the terrace. In Elegant Cocoon, the stairs lead to a private bedroom above the lounge." />
      </div>
      <div className="vs">
        {a?.photo && b?.photo &&
          <Compare className="vs-compare" tilt={5} split={split} sizes={SIZES}
            left={{ ...pictureOf(a, room), label: a.name }}
            right={{ ...pictureOf(b, room), label: b.name }}
            aside={views.length > 1 && <div className="mag-places vs-rooms" role="group" aria-label="Room" ref={roomsGlide}>
              {views.map((name, i) => <button key={name} type="button" aria-pressed={i === want}
                onPointerEnter={() => fetchRoom(i)} onFocus={() => fetchRoom(i)} onClick={() => pick(i)}>{name}</button>)}
            </div>} />}
        <div className="vs-panel">
          {data && lines.length === 2 && <PriceChart lines={lines} at={data.at} shown={side} />}
          {sale.units.map((u, i) =>
            <Villa key={u.name} unit={u} quote={data?.units[u.name]} opacity={shade[i]}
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

// One villa: the units left, its size and the ways to ask about it.
function Villa({ unit, quote, opacity, ask, show }: {
  unit: Unit; quote?: Quote; opacity: MotionValue<number>
  ask: () => void; show: (kind: 'plan' | 'film') => void
}) {
  const total = quote?.total ?? unit.total
  const sold = quote?.sold ?? unit.sold
  const left = total - sold
  return <motion.article className="vs-villa" style={{ opacity }}>
    <h3 className="vs-name">{unit.name}</h3>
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
