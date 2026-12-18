import {type usePrices,Prices,eur,terms} from './Prices'
import { useEffect, useRef, useState } from 'react'
import type { StayProps } from '../booking'
import { property, type Unit } from '../property'
import Focus from './Focus'
import { SectionType } from './GridWarp'

const SERIF = { fontFamily: 'var(--font-display)' }
const MORE = 'min-h-11 text-[14px] text-white underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors duration-200'
type Open = { unit: Unit; kind: 'plan' | 'film' } | null

// Sale pages only: each villa type with its size, what is left and its prices. Picking one fills the enquiry form.
export default function Units({ stay, setStay, prices }: StayProps & { prices: ReturnType<typeof usePrices> }) {
  const [term,choose]=useState(0)
  const { sale } = property
  const [open, setOpen] = useState<Open>(null)
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (open) dialog.current?.showModal()
  }, [open])
  if (!sale?.units.length) return null
  return (
    <section id="units" className="relative z-20 px-6 md:px-10 pt-28 pb-12">
      <Focus line={sale.heading} italic={sale.italic} className="text-[clamp(2.75rem,7vw,6rem)] leading-[0.9] tracking-[-0.02em] text-white" />
      <p className="mt-8 max-w-[62ch] leading-7 text-white/80">Both villas have a lounge, kitchen, dining space and bathroom, with a Jacuzzi and ice bath on the deck. In Kokoon, the bedroom opens onto the terrace. In Elegant Cocoon, the stairs lead to a private bedroom above the lounge.</p>
      <Prices {...prices} term={term} choose={choose} />
      <div className="unit-grid grid gap-x-10 gap-y-16 md:grid-cols-2">
        {sale.units.map((u) => {
          const q = prices.data?.units[u.name]
          return (
            <article key={u.name} className="border-t border-white/25 pt-6">
              {u.photo && <div className="mb-6"><img src={u.photo} alt={u.alt ?? u.name} loading="lazy" className="w-full aspect-[16/10] object-cover" /></div>}
              <h3 className="text-[clamp(2.25rem,4vw,3.5rem)] leading-none text-white" style={SERIF}><SectionType>{u.name}</SectionType></h3>
              {q&&<div className="villa-price" aria-live="polite">
                <strong>{eur(term?q.future[term-1]:q.price)}</strong>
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