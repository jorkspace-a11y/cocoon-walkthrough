import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useReducedMotion } from '../../useScrollRect'
import type { StayProps } from '../../booking'
import { estimate, example, pricePoints, projection, type Basis } from '../../investment'
import { property } from '../../property'
import { faq } from '../../faq'
import { eur, type usePrices } from '../Prices'
import { AnimateDigits, ScrollRevealImage } from './ui'
import { Reveal, useGlide } from './modules'
import { Drift, Lens, Tilt, useFinePointer, useSeen } from './interactive'
import Views from '../Views'
import './redesign.css'

// Real photographs with guests in them. The villa area, Akar and Mekar's own photos stay with their pins on the master plan below.
const scenes = [
  ['K-Club Ubud', 'resort', 'The resort among rice fields and forest in Ubud'],
  ['Morning yoga', 'yoga', 'Two guests on yoga mats in the bamboo shala, the jungle behind its round windows'],
  ['Mekar Jungle Spa', 'spa-guests', 'Two guests on massage beds under the bamboo roof of the jungle spa'],
] as const

export function StoryRedesign() {
  const [active, select] = useState(0)
  const glide = useGlide<HTMLDivElement>()
  const [name, image, alt] = scenes[active]
  return <section id="story" className="rd rd-mag">
    <ScrollRevealImage src={'./assets/project/' + image + '.webp'} alt={alt} height="100svh" fromWidth="88%" fromScale={1.12}>
      <div className="mag-over">
        <div role="group" aria-label="Places at K-Club" className="mag-places" ref={glide}>
          {scenes.map(([label], i) =>
            <button key={label} type="button" aria-pressed={i === active}
              onPointerEnter={event => event.pointerType === 'mouse' && select(i)} onFocus={() => select(i)} onClick={() => select(i)}>{label}</button>)}
        </div>
        <div className="mag-bottom">
          <h2 className="mag-h">The K-Club{' '}<br />story</h2>
          <div className="mag-text">
            <Reveal text="The founders of K-Club Ubud wanted guests to walk barefoot through the resort." />
            <Reveal text="They built the villas among the trees. Footpaths lead to the yoga shala, Akar Restaurant and Mekar Jungle Spa." />
            <a className="mag-link" href="#plot-map">Walk the grounds</a>
          </div>
        </div>
        <p className="mag-credit" aria-live="polite">{name}. Photograph</p>
      </div>
    </ScrollRevealImage>
    <MasterPlan />
    <WellnessBrief />
  </section>
}

const places = [
  ['Cocoon villas', 92, 20, 'cocoon', 'K-Club plans to build the villas along the edge of the forest.', true],
  ['The wellness', 70, 47, 'wellness', 'The plans show a pool deck below three floors of dining and treatment rooms.', true],
  ['Villa area', 56, 20, 'villas', 'The original villas sit between the rice fields and the forest.', false],
  ['Kraton', 81, 22, 'kraton', 'Kraton sits beside the proposed Cocoon plots.', false],
  ['Akar Restaurant', 65, 38, 'akar', 'The dining room overlooks the forest.', false],
  ['Mekar Jungle Spa', 73, 66, 'mekar', 'A footpath leads into the trees to the treatment rooms.', false],
  ['Kanva Luxury Lodge', 47, 75, 'kanva', 'Tented lodges stand among the trees.', false],
  ['Invisible Villa', 8, 90, 'invisible', 'Mirrored walls reflect the foliage around the villa.', false],
] as const

function MasterPlan() {
  const [active, select] = useState(0)
  // The card only shows while the mouse or keyboard is on the map or the list, so no pin stays hidden behind it.
  const [open, setOpen] = useState(false)
  const fine = useFinePointer()
  const calm = useReducedMotion()
  const [name, x, y, photo, description, planned] = places[active]
  const step = (by: number) => select((active + by + places.length) % places.length)
  // The card sits beside the pin, on whichever side has more room, and never leaves the map.
  const side = x < 56 ? 'right' : 'left'
  const shift = y < 34 ? '0%' : y > 66 ? '-100%' : '-50%'
  const card = <>
    <AnimatePresence initial={false} mode="popLayout">
      <motion.img key={photo} src={'./assets/project/' + photo + '.webp'} alt={name} loading="lazy" decoding="async"
        initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
        transition={{ duration: calm ? 0 : 0.45, ease: [0.2, 0.75, 0.22, 1] }} />
    </AnimatePresence>
    <div className="mp-card-text">
      <span className="mag-credit">{active + 1} of {places.length}{planned ? '. Planned, render' : '. Photograph'}</span>
      <h4>{name}</h4>
      <p>{description}</p>
    </div>
  </>
  return <div id="plot-map" className="rd rd-mag">
    <div className="mag-head">
      <h3 className="mag-h mag-h-sub">Resort{' '}<br />master plan</h3>
      <p>{fine ? 'Point at a number on the map.' : 'Tap a number on the map.'} The photo shows what stands there today, or what K-Club plans to build.</p>
    </div>
    <div className="mp-stage"
      onPointerEnter={event => event.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={event => event.pointerType === 'mouse' && setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={event => !event.currentTarget.contains(event.relatedTarget as Node | null) && setOpen(false)}>
      <div className="mp-map" data-cursor={fine ? 'Point' : undefined}>
        <img width="1371" height="1028" src="./assets/project/map.webp" alt="Aerial plan of the resort" loading="lazy" decoding="async" />
        {/* What each number stands for, read out by screen readers and by crawlers that skip the hover card */}
        <ul className="sr-only">
          {places.map(([label, , , , text, isPlanned]) => <li key={label}>{label}{isPlanned ? ' (planned)' : ''}: {text}</li>)}
        </ul>
        <div className="mag-pins" role="group" aria-label="Places on the map">
          {places.map(([label, px, py, , , isPlanned], i) =>
            <button key={label} type="button" style={{ left: px + '%', top: py + '%' }} aria-label={label}
              aria-pressed={i === active} data-planned={isPlanned || undefined}
              onPointerEnter={event => event.pointerType === 'mouse' && select(i)}
              onFocus={() => select(i)} onClick={() => select(i)}><span>{i + 1}</span></button>)}
        </div>
        {fine && <motion.div className="mp-card" data-side={side} aria-hidden="true"
          initial={false}
          animate={{ left: x + '%', top: y + '%', y: shift, x: side === 'right' ? '0%' : '-100%', opacity: open ? 1 : 0, scale: open ? 1 : 0.96 }}
          transition={calm ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 24, opacity: { duration: 0.25 } }}>
          {card}
        </motion.div>}
      </div>
      <div className="mp-side">
        <ol className="mp-list">
          {places.map(([label, , , , , isPlanned], i) =>
            <li key={label}><button type="button" aria-pressed={i === active}
              onPointerEnter={event => event.pointerType === 'mouse' && select(i)} onFocus={() => select(i)} onClick={() => select(i)}>
              <span>{String(i + 1).padStart(2, '0')}</span>{label}{isPlanned && <em>Planned</em>}
            </button></li>)}
        </ol>
        {!fine && <div className="mp-card mp-card-static" aria-live="polite">
          {card}
          <div className="mag-arrows">
            <button type="button" aria-label="Previous place" onClick={() => step(-1)}>Prev</button>
            <button type="button" aria-label="Next place" onClick={() => step(1)}>Next</button>
          </div>
        </div>}
      </div>
    </div>
  </div>
}

const floors = [
  ['Pool deck & thermal circuit', '1b', '1a', 'Saunas, steam rooms and cold plunge pools beside the lounge on the ground floor.'],
  ['Dining & nutrition', '2a', '2b', 'A dining room and juice bar, with private consultation rooms.'],
  ['Performance & recovery', '3b', '3a', 'Massage rooms, a cryotherapy cabin and a hyperbaric chamber.'],
  ['Diagnostics & aesthetics', '4a', '4b', 'Thermal mapping, light therapy, dry flotation and facial treatments.'],
] as const

const shot = (code: string) => {
  const src = './photos/wellness-' + code + '.webp'
  const found = property.stack?.shots.find(item => item.photo === src)
  return { src, alt: found?.alt ?? '', room: found?.name.split(', ')[1] ?? '' }
}

// The wellness, kept short inside the story: what is planned, three figures, and one photo per floor.
// Pointing at the photo shows the floor's second room through a circle (Lens).
export function WellnessBrief() {
  const [active, select] = useState(0)
  const glide = useGlide<HTMLDivElement>()
  const fine = useFinePointer()
  const calm = useReducedMotion()
  const [facts, seen] = useSeen<HTMLDListElement>()
  const [title, main, other, copy] = floors[active]
  const front = shot(main)
  const back = shot(other)
  return <div id="wellness" className="rd rd-mag">
    <div className="wb">
      <div className="wb-text">
        <h3 className="mag-h mag-h-sub">The wellness{' '}<br />next door</h3>
        <Reveal text="On the edge of the rice fields, K-Club plans to add 19 one-bedroom villas and the wellness to its 3.4-hectare resort: four floors of pools, dining, recovery and treatment rooms." />
        <dl className="mag-facts" ref={facts}>
          <div><dt>Cocoon villas</dt><dd><AnimateDigits value={seen ? '19' : '00'} /></dd></div>
          <div><dt>Hectares of resort</dt><dd><AnimateDigits value={seen ? '3.4' : '0.0'} /></dd></div>
          <div><dt>Floors of wellness</dt><dd><AnimateDigits value={seen ? '4' : '0'} /></dd></div>
        </dl>
      </div>
      <div className="wb-floors">
        <div role="group" aria-label="Floors of the wellness" className="wb-levels" ref={glide}>
          {floors.map(([label], i) => <button key={label} type="button" aria-pressed={i === active}
            onPointerEnter={event => event.pointerType === 'mouse' && select(i)} onFocus={() => select(i)} onClick={() => select(i)}>Level {i + 1}</button>)}
        </div>
        <figure className="wb-photo" data-cursor={fine ? 'Look' : undefined}>
          <Lens src={back.src} alt={back.alt} active under={
            <AnimatePresence initial={false}>
              <motion.img key={front.src} src={front.src} alt={front.alt} loading="lazy" draggable={false}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: calm ? 0 : 0.4 }} />
            </AnimatePresence>} />
        </figure>
        <p className="wb-floor" aria-live="polite"><b>{title}.</b> {copy}</p>
        <p className="mag-credit">Level {active + 1}, {front.room}. Render{fine ? '. Point at the photo to see the ' + back.room : ''}</p>
      </div>
    </div>
  </div>
}

const terms = [
  {
    id: 'stays', label: 'Owner stays', summary: 'Reserve your own weeks each year',
    detail: 'Under the proposed programme, owners reserve an agreed period each year for their own stays. K-Club would handle bookings, guest services and upkeep while the villa is in the rental programme.',
  },
  {
    id: 'rental', label: 'Rental income', summary: 'K-Club projects 15% to 16% a year',
    detail: 'K-Club projects a 15% to 16% annual return, assuming wellness guests pay premium nightly rates. Returns are not guaranteed. Ask for the occupancy model, fees, maintenance costs and the effect of owner stays on rental income.',
  },
  {
    id: 'financing', label: 'Financing', summary: 'Private financing for both villas',
    detail: 'K-Club lists private financing for both villas. Confirm the payment schedule, currency, eligibility and owner-use terms in writing.',
  },
]

export function OwnershipRedesign(props: StayProps & { prices: ReturnType<typeof usePrices> }) {
  return <section id="ownership" className="rd rd-mag">
    <div className="mag-banner">
      <Drift src="./assets/stills/view.webp" alt="The jungle seen from the Elegant Cocoon balcony" amount={24} />
      <div className="mag-over">
        <div className="mag-bottom">
          <h2 className="mag-h">Villa{' '}<br />ownership</h2>
          <div className="mag-text"><Reveal text="How owner stays, rental income and financing are planned to work. Confirm every term in writing with K-Club." /></div>
        </div>
        <p className="mag-credit">Elegant Cocoon balcony. Render</p>
      </div>
    </div>
    <div className="mag-terms">
      {terms.map((term, i) => <div key={term.id} className="mag-term" tabIndex={0}>
        <span className="mag-term-n">{String(i + 1).padStart(2, '0')}</span>
        <h3>{term.label}</h3>
        <p className="mag-lead">{term.summary}</p>
        <div className="mag-term-more"><p>{term.detail}</p></div>
      </div>)}
    </div>
    <div className="mag-actions">
      <a className="mag-button" href="#reserve">Request the ownership documents</a>
      <a className="mag-link" href="#investment-schema">See the investment scheme</a>
    </div>
    <InvestmentRedesign {...props} />
  </section>
}

const units = property.sale?.units ?? []
function Money({ label, value, change, invalid }: { label: string; value: string; change: (v: string) => void; invalid: boolean }) {
  const [editing, edit] = useState(false)
  return <span className="rd-money">€<input aria-label={label + ' in euros'} inputMode="numeric" type="text" autoComplete="off"
    aria-invalid={invalid}
    value={editing || !value ? value : Number(value).toLocaleString('en-IE')}
    onFocus={event => event.currentTarget.select()}
    onBlur={() => edit(false)}
    onChange={event => {
      const text = event.target.value.replace(/[€ ,]/g, '')
      if (/^\d{0,8}$/.test(text)) {
        edit(true)
        change(text)
      }
    }}
    onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }} /></span>
}

function InvestmentRedesign({ prices, stay, setStay }: StayProps & { prices: ReturnType<typeof usePrices> }) {
  const [index, select] = useState(0)
  const [basis, setBasis] = useState<Basis>('price')
  const [deposit, setDeposit] = useState(String(example.deposit))
  const [resale, setResale] = useState(String(example.resale))
  const fine = useFinePointer()
  const glide = useGlide<HTMLDivElement>()
  const unit = units[index]
  if (!unit) return null
  const quote = prices.data?.units[unit.name]
  const amounts = pricePoints(quote, unit)
  const selected = amounts[basis] === null ? 'launch' : basis
  const price = amounts[selected]
  const today = prices.state === 'ok' ? 'Today' : quote ? 'Last verified' : 'Today'
  const labels: Record<Basis, string> = { launch: 'Launch', price: today, delivery: 'Delivery' }
  const { launch, delivery } = amounts
  const along = launch !== null && delivery !== null && amounts.price !== null && delivery > launch
    ? Math.min(1, Math.max(0, (amounts.price - launch) / (delivery - launch))) : 0.5
  const result = price !== null ? estimate(price, deposit ? Number(deposit) : NaN, resale ? Number(resale) : NaN) : null

  return <div id="investment-schema" className="rd rd-mag">
    <div className="rd-wrap">
      <header className="rd-inv-head">
        <h3 className="mag-h mag-h-sub">Investment scheme</h3>
        <div role="radiogroup" aria-label="Villa" className="rd-switch" ref={glide}>
          {units.map((villa, i) => <button key={villa.name} type="button" role="radio" aria-checked={i === index}
            onClick={() => select(i)}>{villa.name}</button>)}
        </div>
      </header>
      <div className="rd-inv">
        <div className="rd-inv-left">
          <div className="rd-path" role="group" aria-label="Purchase price" data-cursor={fine ? 'Hover' : undefined}>
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <line x1="0" y1="100" x2="100" y2="0" className="rd-path-ahead" vectorEffect="non-scaling-stroke" />
              <line x1="0" y1="100" x2={along * 100} y2={100 - along * 100} className="rd-path-done" vectorEffect="non-scaling-stroke" />
            </svg>
            {(['launch', 'price', 'delivery'] as Basis[]).map(point => {
              const value = amounts[point]
              const t = point === 'launch' ? 0 : point === 'delivery' ? 1 : along
              return <button key={point} type="button" disabled={value === null} aria-pressed={selected === point}
                data-point={point} style={{ left: t * 100 + '%', top: (1 - t) * 100 + '%' }}
                onPointerEnter={event => event.pointerType === 'mouse' && value !== null && setBasis(point)}
                onFocus={() => value !== null && setBasis(point)}
                onClick={() => setBasis(point)}>
                <i aria-hidden="true" />
                <span className="rd-path-label"><span>{labels[point]}</span>
                  <b>{value !== null ? eur(value) : prices.state === 'checking' ? 'Checking' : 'Unavailable'}</b></span>
              </button>
            })}
          </div>
          <p className="rd-small">Prices rise each day between launch and delivery. Source: cocoon.kclububud.com{prices.data ? ', checked ' + new Date(prices.data.at).toLocaleDateString('en-GB', { timeZone: 'Asia/Makassar', dateStyle: 'medium' }) : ''}.</p>
        </div>

        {price === null || !result ? <p>Ask K-Club for an updated price.</p> : <div className="rd-ledger">
          <div className="rd-ledger-row rd-ledger-total">
            <span>Purchase price, {labels[selected].toLowerCase()}</span>
            <AnimateDigits value={eur(price)} />
          </div>
          <div className="rd-ledger-row">
            <label htmlFor="rd-deposit">Down payment</label>
            <Money label="Down payment" value={deposit} change={setDeposit} invalid={result.balance === null} />
            <input id="rd-deposit" className="rd-range" type="range" min={0} max={price} step={1000}
              value={Math.min(price, Number(deposit) || 0)} aria-valuetext={eur(Math.min(price, Number(deposit) || 0))}
              onChange={event => setDeposit(event.target.value)} />
          </div>
          <div className="rd-ledger-row">
            <span>Balance to pay</span>
            {result.balance === null ? <span role="alert">Enter €0 to {eur(price)}</span> : <AnimateDigits value={eur(result.balance)} />}
          </div>
          <div className="rd-ledger-row">
            <span>Annual return, K-Club projection of {projection.join('% to ')}%</span>
            <span className="rd-num">{eur(result.annual[0])} to {eur(result.annual[1])}</span>
          </div>
          <div className="rd-ledger-row">
            <label>Resale price</label>
            <Money label="Resale price" value={resale} change={setResale} invalid={result.difference === null} />
          </div>
          <div className="rd-ledger-row">
            <span>Difference before costs</span>
            {result.difference === null ? <span role="alert">Enter a resale price</span> :
              <AnimateDigits value={(result.difference > 0 ? '+' : '') + eur(result.difference)} />}
          </div>
          <p className="rd-small">K-Club’s example uses {eur(example.deposit)} down and a {eur(example.resale)} resale price. The return applies K-Club’s projection to the full purchase price and is not guaranteed. The difference excludes fees, taxes and financing costs. Resale value can fall.</p>
          <div className="rd-actions">
            <a className="rd-button" href="#reserve" onClick={() => setStay({ ...stay, unit: unit.name })}>Request the {unit.name} documents</a>
          </div>
        </div>}
      </div>
    </div>
  </div>
}

export function TourChapter() {
  return <section id="tour" className="rd rd-mag">
    <div className="mag-head">
      <h2 className="mag-h">Virtual{' '}<br />tour</h2>
      <Reveal text="Walk from room to room through each villa in 360°. The renders and the Elegant Cocoon 3D model follow below." />
    </div>
    <Views embedded />
    <ModelTour />
  </section>
}

function ModelTour() {
  const fine = useFinePointer()
  return <div id="model-tour-section" className="rd rd-mag">
    <a id="model-tour" href="./model/" data-cursor={fine ? 'Open 3D' : undefined}>
      <div className="mt-text">
        <h3 className="mag-h mag-h-sub">Walk through{' '}<br />Elegant Cocoon{' '}<br />in 3D</h3>
        <Reveal text="Drag to turn the villa, switch between the two floors and zoom into each room. It is a concept model and opens in the browser." />
        <span className="mag-link">Open the 3D model</span>
      </div>
      <Tilt className="mt-card" strength={8}>
        <img src="./assets/stills/exterior.webp" alt="Elegant Cocoon seen from the garden path" loading="lazy" draggable={false} />
        <span className="mag-credit">Elegant Cocoon, garden approach. Render</span>
      </Tilt>
    </a>
  </div>
}

export function FaqRedesign() {
  return <section id="faq" className="rd rd-mag">
    <div className="mag-head">
      <h2 className="mag-h">Questions</h2>
      <p>Short answers about the villas, the resort, the prices and the documents. Open a question to read its answer.</p>
    </div>
    <div className="faq-list">
      {faq.map(({ q, a }, i) => <details key={q} className="faq-row" name="faq" open={i === 0}>
        <summary>
          <span className="mag-term-n">{String(i + 1).padStart(2, '0')}</span>
          <h3>{q}</h3>
          <span className="faq-sign" aria-hidden="true" />
        </summary>
        <p>{a}</p>
      </details>)}
    </div>
  </section>
}
