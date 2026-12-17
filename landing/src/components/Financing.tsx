import { useState } from 'react'
import type { Stay } from '../booking'
import { property } from '../property'
import Focus from './Focus'
import Reserve from './Reserve'

// The €250,000 financing offer on its own page. Numbers come from property.financing, villas and counts from property.sale.
const { brand, villa, sale, financing } = property
const plan = financing!
const units = sale?.units ?? []
const left = units.reduce((n, u) => n + u.total - u.sold, 0)
const total = units.reduce((n, u) => n + u.total, 0)

const eur = (n: number) => `€${Math.round(n).toLocaleString('en-GB')}`
const range = ([a, b]: number[]) => `${eur(a)} to ${eur(b)}`
const net = plan.price.map((p) => p - plan.discount)
const balance = net.map((p) => p - plan.upfront)
const monthly = balance.map((b) => b / (plan.years * 12))
const top = plan.price[1]

const SERIF = { fontFamily: 'var(--font-display)' }
const PAD = 'px-6 md:px-10'
const H2 = 'text-[clamp(2.75rem,7vw,6rem)] leading-[0.9] tracking-[-0.02em] text-white'
const BUTTON = 'inline-flex items-center justify-center min-h-12 px-6 rounded-md bg-[#ededed] hover:bg-white active:bg-white/80 text-[15px] font-medium text-[#0a0a0a] transition-colors duration-200'
const OUTLINE = 'inline-flex items-center justify-center min-h-12 px-6 rounded-md border border-white/40 hover:border-white text-[15px] text-white transition-colors duration-200'

const STEPS = [
  { when: 'Today', what: `Pay ${eur(plan.upfront)} and take ${eur(plan.discount)} off the price of your Cocoon.` },
  { when: 'Handover', what: 'Your villa opens to resort guests, run in full by the K-Club Ubud team.' },
  { when: 'Each month', what: 'An agreed share of its rental income goes straight to your balance.' },
  { when: `Year ${plan.years}`, what: 'The target: balance paid off, and the villa keeps earning for you.' },
]

const FAQ = [
  { q: 'Do I pay the full price up front?', a: `No. You pay ${eur(plan.upfront)} to start. The balance, ${range(balance)}, is meant to be paid from the villa's rental income.` },
  { q: `Is the ${plan.years}-year payoff guaranteed?`, a: `No. ${plan.years} years is a target. It depends on how the villa rents and on the terms of the financing agreement.` },
  { q: 'What if the rent comes in lower than planned?', a: 'Your agreement sets out what happens: any top-up you would owe, or a longer payoff. Ask for it with your proposal and read it before you sign.' },
  { q: `Who gets the ${eur(plan.discount)} discount?`, a: 'Buyers who take the financing plan. Your proposal confirms it for the villa you choose.' },
  { q: 'Can I stay in my villa?', a: 'Yes. Owners get a stay programme each year. Your proposal gives the nights and dates.' },
  { q: 'What do I own, and when?', a: 'Title, when it passes to you and any limits on resale are written in the purchase documents. Your proposal includes them.' },
]

const RESORT = [
  { photo: '/photos/estate-map.webp', alt: 'Aerial view of K-Club Ubud between rice fields and jungle' },
  { photo: '/photos/wellness.webp', alt: 'Gray Wellness, four storeys of terraces and pools in the jungle' },
  { photo: '/photos/wellness-2a.webp', alt: 'Bar and dining tables open to the jungle' },
  { photo: '/photos/wellness-4b.webp', alt: 'Covered terrace with a pool and jungle view' },
]

function Fact({ value, label }: { value: string; label: string }) {
  return (
    <div className="flex flex-col-reverse">
      <dt className="mt-1.5 text-[14px] text-white/80">{label}</dt>
      <dd className="text-[clamp(1.75rem,2.6vw,2.5rem)] leading-none text-white" style={SERIF}>{value}</dd>
    </div>
  )
}

export default function Financing() {
  const [stay, setStay] = useState<Stay>({ checkIn: '', checkOut: '', guests: '2' })

  return (
    <main className="relative bg-[#0a0a0a] text-white">
      <header className={`absolute inset-x-0 top-0 z-30 flex items-center justify-between gap-6 py-5 ${PAD}`}>
        <a href="/" className="inline-flex items-center min-h-11 text-[21px] leading-none" style={SERIF}>{brand}</a>
        <nav className="flex items-center gap-6 text-[14px]">
          <a href="#plan" className="hidden md:inline-flex items-center min-h-11 text-white/80 hover:text-white transition-colors duration-200">How it works</a>
          <a href="#numbers" className="hidden md:inline-flex items-center min-h-11 text-white/80 hover:text-white transition-colors duration-200">The numbers</a>
          <a href="/" className="hidden md:inline-flex items-center min-h-11 text-white/80 hover:text-white transition-colors duration-200">Walk through a {villa}</a>
          <a href="#reserve" className="inline-flex items-center min-h-10 px-4 rounded-md bg-[#ededed] hover:bg-white text-[14px] font-medium text-[#0a0a0a] transition-colors duration-200">Get your proposal</a>
        </nav>
      </header>

      {/* The villa fills the first screen; the offer sits at its foot */}
      <section className="relative isolate min-h-svh flex items-end">
        <img src="/photos/elegant-cocoon.jpg" alt="An Elegant Cocoon among the palms at dusk" className="absolute inset-0 -z-10 size-full object-cover object-[50%_40%]" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/55 to-[#0a0a0a]/20" />
        <div className={`w-full pb-12 md:pb-16 pt-40 ${PAD}`}>
          <h1 className="animate-fade-down text-[clamp(3.25rem,10vw,10rem)] leading-[0.86] tracking-[-0.02em]" style={SERIF}>
            {eur(plan.upfront)} now.
            <br />
            <em>The villa pays the rest.</em>
          </h1>
          <div className="mt-10 md:mt-14 grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
            <dl className="flex flex-wrap gap-x-12 gap-y-6">
              <Fact value={`${eur(plan.discount)} off`} label="The list price" />
              <Fact value={`${plan.years} years`} label="Target to pay off the balance" />
              {total > 0 && <Fact value={`${left} of ${total}`} label="Villas still for sale" />}
            </dl>
            <div className="flex flex-wrap gap-3">
              <a href="#reserve" className={BUTTON}>Get your proposal</a>
              <a href="#plan" className={OUTLINE}>How it works</a>
            </div>
          </div>
        </div>
      </section>

      <section id="plan" className={`pt-28 md:pt-40 ${PAD}`}>
        <Focus line="How the" italic="plan works." className={H2} />
        <ol className="mt-14 grid gap-y-10 md:grid-cols-4 md:gap-x-8">
          {STEPS.map((s) => (
            <li key={s.when} className="border-t border-white/25 pt-5">
              <p className="text-[clamp(2rem,3vw,2.75rem)] leading-none" style={SERIF}>{s.when}</p>
              <p className="mt-4 max-w-[30ch] text-[16px] leading-7 text-white/85">{s.what}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="numbers" className={`pt-28 md:pt-40 ${PAD}`}>
        <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,36rem)] lg:items-end">
          <Focus line="The numbers," italic="made simple." className={H2} />
          <dl className="text-[16px]">
            {[
              ['List price', range(plan.price)],
              ['Your discount', `minus ${eur(plan.discount)}`],
              ['Your price', range(net)],
              ['You pay now', eur(plan.upfront)],
              ['Rental income pays', range(balance)],
            ].map(([label, value], i) => (
              <div key={label} className={`flex items-baseline justify-between gap-6 border-t border-white/15 py-4 ${i === 4 ? 'border-white/40' : ''}`}>
                <dt className="text-white/80">{label}</dt>
                <dd className="text-right text-[clamp(1.4rem,2vw,1.9rem)] leading-none" style={SERIF}>{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* The top of the range, drawn to scale */}
        <figure className="mt-16">
          <div className="flex h-16 md:h-20 w-full gap-1" aria-hidden="true">
            <div className="h-full rounded-l-md border border-dashed border-white/40" style={{ width: `${(plan.discount / top) * 100}%` }} />
            <div className="h-full bg-[#ededed]" style={{ width: `${(plan.upfront / top) * 100}%` }} />
            <div className="h-full rounded-r-md bg-white/25" style={{ width: `${(balance[1] / top) * 100}%` }} />
          </div>
          <figcaption className="mt-4 grid gap-4 text-[14px] leading-6 text-white/80 md:grid-cols-[10%_1fr_27%]">
            <span>{eur(plan.discount)} off</span>
            <span><span className="text-white">{eur(plan.upfront)}</span> from you, today</span>
            <span><span className="text-white">{range(balance)}</span> from the villa's rent</span>
          </figcaption>
        </figure>

        <p className="mt-16 max-w-[22ch] text-[clamp(2rem,4vw,3.5rem)] leading-[1.02]" style={SERIF}>
          About {range(monthly)} <em>a month,</em> paid by your guests.
        </p>
        <p className="mt-6 max-w-[62ch] text-[14px] leading-6 text-white/65">
          The balance spread over {plan.years * 12} months. Figures are examples. The financing agreement sets the rental share, fees, and what happens if income is lower than planned.
        </p>
      </section>

      {units.length > 0 && (
        <section id="villas" className={`pt-28 md:pt-40 ${PAD}`}>
          <Focus line="Pick your" italic="Cocoon." className={H2} />
          <div className="mt-14 grid gap-x-10 gap-y-16 md:grid-cols-2">
            {units.map((u) => {
              const free = u.total - u.sold
              return (
                <article key={u.name} className="border-t border-white/25 pt-6">
                  {u.photo && <img src={u.photo} alt={u.alt ?? u.name} loading="lazy" className="w-full aspect-[16/10] object-cover" />}
                  <h3 className="mt-6 text-[clamp(2.25rem,4vw,3.5rem)] leading-none" style={SERIF}>{u.name}</h3>
                  <dl className="mt-6 grid grid-cols-3 gap-6">
                    <Fact value={u.size.replace('About ', '')} label="Size" />
                    <Fact value={u.layout.includes('two') ? 'Two levels' : 'One level'} label="One bedroom" />
                    <Fact value={free > 0 ? `${free} left` : 'Sold out'} label={`Of ${u.total} villas`} />
                  </dl>
                  {free > 0 && (
                    <a href="#reserve" onClick={() => setStay({ ...stay, unit: u.name })} className={`mt-8 ${OUTLINE}`}>
                      Get the plan for a {u.name}
                    </a>
                  )}
                </article>
              )
            })}
          </div>
          <p className="mt-10 text-[14px] text-white/65">Jacuzzi and ice bath in every villa. Availability from cocoon.kclububud.com, 17 December 2026.</p>
        </section>
      )}

      <section id="resort" className={`pt-28 md:pt-40 ${PAD}`}>
        <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,36rem)] lg:items-end">
          <Focus line="Inside a" italic="running resort." className={H2} />
          <dl className="grid grid-cols-2 gap-x-10 gap-y-8">
            <Fact value="3.4 hectares" label="Of resort grounds" />
            <Fact value="Full" label="Management by K-Club Ubud" />
            <Fact value="Restaurant" label="And spa on the estate" />
            <Fact value="Every year" label="An owner stay in your villa" />
          </dl>
        </div>
        <div className="mt-14 grid grid-cols-2 gap-2 md:grid-cols-4">
          {RESORT.map((r) => (
            <img key={r.photo} src={r.photo} alt={r.alt} loading="lazy" className="w-full aspect-[4/5] object-cover" />
          ))}
        </div>
        <a href="/" className="mt-8 inline-flex items-center min-h-11 text-[14px] underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors duration-200">
          Walk through a Kokoon, room by room
        </a>
      </section>

      <section id="questions" className={`pt-28 md:pt-40 ${PAD}`}>
        <div className="grid gap-12 lg:grid-cols-[1fr_minmax(0,44rem)]">
          <Focus line="Straight" italic="answers." className={H2} />
          <div>
            {FAQ.map((f) => (
              <details key={f.q} className="group border-t border-white/15 last:border-b">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-6 py-4 text-[clamp(1.35rem,2vw,1.75rem)] leading-tight [&::-webkit-details-marker]:hidden" style={SERIF}>
                  {f.q}
                  <span aria-hidden="true" className="text-[28px] leading-none text-white/60 transition-transform duration-200 group-open:rotate-45">+</span>
                </summary>
                <p className="max-w-[60ch] pb-6 text-[16px] leading-7 text-white/85">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <Reserve
        stay={stay}
        setStay={setStay}
        heading={{ line: 'Get your', italic: 'proposal.', glass: property.closing.glass }}
        offer={`Financing plan: ${eur(plan.upfront)} now, ${eur(plan.discount)} off, balance from rental income.`}
      />

      <footer className={`border-t border-white/15 py-6 ${PAD} flex flex-col gap-3 md:flex-row md:items-center md:justify-between`}>
        <a href="/" className="inline-flex items-center min-h-11 text-[21px] leading-none" style={SERIF}>{brand}</a>
        <p className="max-w-[80ch] text-[13px] leading-5 text-white/60">
          An example of the plan, not an offer of credit. Prices, discount, rental share, payoff time and title are set in the signed agreement. Rental income is not guaranteed.
        </p>
      </footer>
    </main>
  )
}
