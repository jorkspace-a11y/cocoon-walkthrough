import { useEffect, useRef, useState } from 'react'
import type { StayProps } from '../booking'
import { property, type Unit } from '../property'
import Focus from './Focus'

const SERIF = { fontFamily: 'var(--font-display)' }
const MORE = 'min-h-11 text-[14px] text-white underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors duration-200'
type Open = { unit: Unit; kind: 'plan' | 'film' } | null

// Sale pages only: each villa type with its size, what is left and its prices. Picking one fills the enquiry form.
export default function Units({ stay, setStay }: StayProps) {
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
      <div className="mt-14 grid gap-x-10 gap-y-16 md:grid-cols-2">
        {sale.units.map((u) => {
          const left = u.total - u.sold
          return (
            <article key={u.name} className="border-t border-white/25 pt-6">
              {u.photo && <Holo><img src={u.photo} alt={u.alt ?? u.name} loading="lazy" className="w-full aspect-[16/10] object-cover" /></Holo>}
              <h3 className="text-[clamp(2.25rem,4vw,3.5rem)] leading-none text-white" style={SERIF}>{u.name}</h3>
              <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5 text-white">
                <Item label="Size" value={u.size} />
                <Item label="Layout" value={u.layout} />
                <Item label="Available" value={left > 0 ? `${left} of ${u.total}` : 'Sold out'} />
                {u.launch && <Item label="Launch price" value={u.launch} />}
                <Item label="Listed daily price step" value={u.film ? '+€117' : '+€94'} />
                {u.delivery && <Item label="Price at delivery" value={u.delivery} />}
              </dl>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
                {left > 0 && (
                  <a
                    href="#reserve"
                    onClick={() => setStay({ ...stay, unit: u.name })}
                    className="inline-flex items-center min-h-11 px-5 rounded-md border border-white/40 hover:border-white text-[14px] text-white transition-colors duration-200"
                  >
                    Ask about {u.name}
                  </a>
                )}
                {u.film && <><a className={MORE} href="./elegant.html">Walkthrough</a><a className={MORE} href="./elegant.html#model">3D model</a></>}
                {u.plan && <button type="button" className={MORE} onClick={() => setOpen({ unit: u, kind: 'plan' })}>Floor plan</button>}
                {u.film && <button type="button" className={MORE} onClick={() => setOpen({ unit: u, kind: 'film' })}>Watch the film</button>}
              </div>
            </article>
          )
        })}
      </div>
      {sale.note && <p className="mt-12 max-w-[60ch] text-[14px] leading-6 text-white/75">{sale.note}</p>}
      <p className="mt-3 max-w-[72ch] text-sm leading-6 text-white/75">The steps apply to K-Club’s asking prices. Resale prices can differ. The Elegant Cocoon plan totals 161 m², while the listing gives approximately 165 m². Confirm the final area with K-Club.</p>
      <a className="inline-block mt-5 underline underline-offset-4" href="https://cocoon.kclububud.com/#collection" target="_blank" rel="noopener noreferrer">Check current prices and availability ↗</a>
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

// The photo leans toward the pointer with a glare that follows it. Mouse only; still for reduced motion (index.css).
function Holo({ children }: { children: React.ReactNode }) {
  const place = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', String((e.clientX - r.left) / r.width))
    e.currentTarget.style.setProperty('--y', String((e.clientY - r.top) / r.height))
  }
  return (
    <div onPointerMove={place} className="holo mb-6 rounded-md">
      {children}
      <span aria-hidden="true" className="holo-glare" />
    </div>
  )
}
