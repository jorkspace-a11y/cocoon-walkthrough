import {type usePrices,Prices,eur,terms} from './Prices'
import { useEffect, useRef, useState } from 'react'
import type { StayProps } from '../booking'
import { property, type Unit } from '../property'
import { Compare, useFinePointer } from './redesign/interactive'
import { AnimateDigits } from './redesign/ui'
import { Reveal } from './redesign/modules'

const SERIF = { fontFamily: 'var(--font-display)' }
const MORE = 'min-h-11 text-[14px] text-white underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors duration-200'
type Open = { unit: Unit; kind: 'plan' | 'film' } | null

// Sale pages only: each villa type with its size, what is left and its prices. Picking one fills the enquiry form.
export default function Units({ stay, setStay, prices }: StayProps & { prices: ReturnType<typeof usePrices> }) {
  const [term,choose]=useState(0)
  const { sale } = property
  const [open, setOpen] = useState<Open>(null)
  const fine = useFinePointer()
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open) dialog.current?.showModal()
  }, [open])
  if (!sale?.units.length) return null
  return (
    <section id="units" className="rd rd-mag">
      <div className="mag-head">
        <h2 className="mag-h">{sale.heading}{' '}<br />{sale.italic}</h2>
        <Reveal text="Both villas have a lounge, kitchen, dining space and bathroom, with a Jacuzzi and ice bath on the deck. In Kokoon, the bedroom opens onto the terrace. In Elegant Cocoon, the stairs lead to a private bedroom above the lounge." />
      </div>
      {sale.units.length === 2 && sale.units[0].photo && sale.units[1].photo &&
        <Compare cursor={fine ? 'Move' : 'Slide'}
          left={{ src: sale.units[0].photo, alt: sale.units[0].alt ?? sale.units[0].name, label: sale.units[0].name }}
          right={{ src: sale.units[1].photo, alt: sale.units[1].alt ?? sale.units[1].name, label: sale.units[1].name }}>
          <span className="rd-compare-hint">{fine ? 'Move the mouse across the photo' : 'Slide your finger across the photo'}. Renders.</span>
        </Compare>}
      <div className="units-body">
      <Prices {...prices} term={term} choose={choose} />
      <div className="unit-grid grid gap-x-10 gap-y-16 md:grid-cols-2">
        {sale.units.map((u) => {
          const q = prices.data?.units[u.name]
          return (
            <article key={u.name} className="border-t border-white/25 pt-6">
              <h3 className="unit-name">{u.name}</h3>
              {q&&<div className="villa-price" aria-live="polite">
                <strong><AnimateDigits value={eur(term?q.future[term-1]:q.price)} /></strong>
                <span>{term?terms[term-1]:prices.state==='ok'?'Today':'Last verified'}</span>
                <span>{q.left ? q.left+' of '+q.total+' available':'Sold out'}</span>
              </div>}
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 text-white">
                <Item label="Size" value={u.size} />
                <Item label="Layout" value={u.layout} />
                {q && <>
                  <Item label="Daily price increase" value={'+'+eur(q.step)} />
                  <Item label="Delivery price" value={eur(q.delivery)} />
                  <Item label="Launch price" value={eur(q.launch)} />
                  <Item label="Sold" value={String(q.sold)} />
                </>}
              </dl>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                {(!q || q.left > 0) && (
                  <a
                    href="#reserve"
                    onClick={() => setStay({ ...stay, unit: u.name })}
                    className="inline-flex items-center min-h-11 px-5 rounded-md border border-white/40 hover:border-white text-[14px] text-white transition-colors duration-200"
                  >
                    {q ? 'Ask about ' : 'Check availability for '}{u.name}
                  </a>
                )}
                {u.film && <><a className={MORE} href="./elegant.html">Walkthrough</a><a className={MORE} href="./model/">3D model</a></>}
                {u.plan && <button type="button" className={MORE} onClick={() => setOpen({ unit: u, kind: 'plan' })}>Floor plan</button>}
                {u.film && <button type="button" className={MORE} onClick={() => setOpen({ unit: u, kind: 'film' })}>Watch the film</button>}
              </div>
            </article>
          )
        })}
      </div>

      <p className="mt-8 text-sm text-white/75">Elegant Cocoon is listed at 165 m². Its floor plan totals 161 m². Confirm the final area with K-Club.</p>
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

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="mt-1 text-[13px] text-white/70">{label}</dt>
      <dd className="text-[22px] leading-tight" style={SERIF}>{value}</dd>
    </div>
  )
}