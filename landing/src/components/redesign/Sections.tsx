import { useEffect, useState } from 'react'
import type { StayProps } from '../../booking'
import { estimate, example, pricePoints, projection, type Basis } from '../../investment'
import { property } from '../../property'
import { groupId } from '../../useScrollRect'
import { eur, type usePrices } from '../Prices'
import { AnimateDigits, HoverExpand, ScrollRevealImage } from './ui'
import './redesign.css'

const scenes = [
  ['K-Club Ubud', 'resort', 'The resort among rice fields and forest in Ubud'],
  ['The villas', 'villas', 'The original villas at K-Club'],
  ['Akar Restaurant', 'akar', 'Akar Restaurant overlooking the forest'],
  ['Mekar Jungle Spa', 'mekar', 'Mekar Jungle Spa among the trees'],
] as const

export function StoryRedesign() {
  const [active, select] = useState(0)
  const [name, image, alt] = scenes[active]
  return <section id="story" className="rd rd-mag">
    <ScrollRevealImage src={'./assets/project/' + image + '.webp'} alt={alt} height="100svh" fromWidth="88%" fromScale={1.12}>
      <div className="mag-over">
        <div role="group" aria-label="Places at K-Club" className="mag-places">
          {scenes.map(([label], i) =>
            <button key={label} type="button" aria-pressed={i === active} onClick={() => select(i)}>{label}</button>)}
        </div>
        <div className="mag-bottom">
          <h2 className="mag-h">The K-Club<br />story</h2>
          <div className="mag-text">
            <p>The founders of K-Club Ubud wanted guests to walk barefoot through the resort.</p>
            <p>They built the villas among the trees. Footpaths lead to Akar Restaurant and Mekar Jungle Spa.</p>
            <a className="mag-link" href="#plot-map">Walk the grounds</a>
          </div>
        </div>
        <p className="mag-credit" aria-live="polite">{name}. Photograph</p>
      </div>
    </ScrollRevealImage>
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

export function MasterPlanRedesign() {
  const [active, select] = useState(0)
  const [name, , , photo, description, planned] = places[active]
  const step = (by: number) => select((active + by + places.length) % places.length)
  return <section id="plot-map" className="rd rd-mag">
    <div className="mag-map">
      <img width="1371" height="1028" src="./assets/project/map.webp" alt="Aerial plan of the resort" loading="lazy" />
      <div className="mag-map-shade" aria-hidden="true" />
      <h2 className="mag-h">Resort<br />master plan</h2>
      <div className="mag-pins" role="group" aria-label="Resort landmarks">
        {places.map(([label, x, y], i) =>
          <button key={label} type="button" style={{ left: x + '%', top: y + '%' }} aria-label={label}
            aria-pressed={i === active} onClick={() => select(i)}><span>{i + 1}</span></button>)}
      </div>
      <div className="mag-place" aria-live="polite">
        <img key={photo} src={'./assets/project/' + photo + '.webp'} alt={name} />
        <div key={name} className="mag-place-text">
          <span className="mag-credit">{active + 1} of {places.length}{planned ? '. Planned, render' : '. Photograph'}</span>
          <h3>{name}</h3>
          <p>{description}</p>
        </div>
        <div className="mag-arrows">
          <button type="button" aria-label="Previous landmark" onClick={() => step(-1)}>Prev</button>
          <button type="button" aria-label="Next landmark" onClick={() => step(1)}>Next</button>
        </div>
      </div>
    </div>
  </section>
}

export function ExpansionRedesign() {
  return <section id="expansion" className="rd rd-mag">
    <div className="mag-banner mag-banner-short">
      <img src="./assets/project/kokoon.webp" loading="lazy" alt="Kokoon villas at night on the edge of the forest" />
      <div className="mag-over">
        <h2 className="mag-h">The<br />expansion</h2>
        <div className="mag-bottom">
          <dl className="mag-facts">
            <div><dt>Cocoon villas</dt><dd>19</dd></div>
            <div><dt>Hectares of resort</dt><dd>3.4</dd></div>
            <div><dt>Floors of wellness</dt><dd>4</dd></div>
          </dl>
          <div className="mag-text">
            <p>On the edge of the rice fields, K-Club plans to add 19 one-bedroom villas and the wellness to its 3.4-hectare resort.</p>
            <a className="mag-link" href="#units">Compare the two villas</a>
          </div>
        </div>
        <p className="mag-credit">Kokoon. Render</p>
      </div>
    </div>
  </section>
}

const floors = [
  ['Pool deck & thermal circuit', '1b', 'Saunas, steam rooms and cold plunge pools beside the lounge on the ground floor.'],
  ['Dining & nutrition', '2a', 'A dining room and juice bar, with private consultation rooms.'],
  ['Performance & recovery', '3b', 'Massage rooms, a cryotherapy cabin and a hyperbaric chamber.'],
  ['Diagnostics & aesthetics', '4a', 'Thermal mapping, light therapy, dry flotation and facial treatments.'],
] as const

function useNarrow() {
  const [narrow, setNarrow] = useState(() => matchMedia('(max-width: 820px)').matches)
  useEffect(() => {
    const query = matchMedia('(max-width: 820px)')
    const change = () => setNarrow(query.matches)
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])
  return narrow
}

export function WellnessRedesign() {
  const [active, select] = useState(0)
  const narrow = useNarrow()
  const [title, , copy] = floors[active]
  const items = floors.map(([label, image], i) => {
    const src = './photos/wellness-' + image + '.webp'
    return { id: image, title: 'Level ' + (i + 1), image: src, alt: property.stack?.shots.find(shot => shot.photo === src)?.alt ?? label }
  })
  return <section id="wellness" className="rd rd-mag">
    <div className="mag-head">
      <h2 className="mag-h">The wellness</h2>
      <p>Four floors of pools, dining, recovery and treatment rooms, planned beside the Cocoon villas.</p>
    </div>
    <div className="mag-stage">
      <HoverExpand items={items} active={active} select={select} vertical={narrow} />
      <div className="mag-floor" aria-live="polite" key={active}>
        <h3>{title}</h3>
        <p>{copy}</p>
        <a className="mag-link" href={'#' + groupId('Level ' + (active + 1))}>More of level {active + 1}</a>
      </div>
      <p className="mag-credit">Level {active + 1} of 4. Render</p>
    </div>
  </section>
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

export function OwnershipRedesign() {
  return <section id="ownership" className="rd rd-mag">
    <div className="mag-banner">
      <img src="./photos/full/inside-elegant-exterior.webp" loading="lazy" alt="Elegant Cocoon among the palms" />
      <div className="mag-over">
        <div className="mag-bottom">
          <h2 className="mag-h">Villa<br />ownership</h2>
          <p className="mag-text">How owner stays, rental income and financing are planned to work. Confirm every term in writing with K-Club.</p>
        </div>
        <p className="mag-credit">Elegant Cocoon. Render</p>
      </div>
    </div>
    <div className="mag-terms">
      {terms.map(term => <div key={term.id}>
        <h3>{term.label}</h3>
        <p className="mag-lead">{term.summary}</p>
        <p>{term.detail}</p>
      </div>)}
    </div>
    <div className="mag-actions">
      <a className="mag-button" href="#reserve">Request the ownership documents</a>
      <a className="mag-link" href="#investment-schema">See the investment scheme</a>
    </div>
  </section>
}

const units = property.sale?.units ?? []
const pictures = [
  { file: 'kokoon-terrace', caption: 'Kokoon terrace, render', alt: 'The terrace at Kokoon' },
  { file: 'elegant-bedroom', caption: 'Elegant Cocoon bedroom, render', alt: 'The upstairs bedroom at Elegant Cocoon' },
]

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

export function InvestmentRedesign({ prices, stay, setStay }: StayProps & { prices: ReturnType<typeof usePrices> }) {
  const [index, select] = useState(0)
  const [basis, setBasis] = useState<Basis>('price')
  const [deposit, setDeposit] = useState(String(example.deposit))
  const [resale, setResale] = useState(String(example.resale))
  const unit = units[index]
  if (!unit) return null
  const quote = prices.data?.units[unit.name]
  const amounts = pricePoints(quote, unit)
  const selected = amounts[basis] === null ? 'launch' : basis
  const price = amounts[selected]
  const today = prices.state === 'ok' ? 'Today' : quote ? 'Last verified' : 'Today'
  const labels: Record<Basis, string> = { launch: 'Launch', price: today, delivery: 'Delivery' }
  const picture = pictures[index]
  const { launch, delivery } = amounts
  const along = launch !== null && delivery !== null && amounts.price !== null && delivery > launch
    ? Math.min(1, Math.max(0, (amounts.price - launch) / (delivery - launch))) : 0.5
  const result = price !== null ? estimate(price, deposit ? Number(deposit) : NaN, resale ? Number(resale) : NaN) : null

  return <section id="investment-schema" className="rd rd-mag" aria-labelledby="rd-scheme">
    <div className="rd-wrap">
      <header className="rd-inv-head">
        <h2 id="rd-scheme" className="mag-h">Investment scheme</h2>
        <div role="radiogroup" aria-label="Villa" className="rd-switch">
          {units.map((villa, i) => <button key={villa.name} type="button" role="radio" aria-checked={i === index}
            onClick={() => select(i)}>{villa.name}</button>)}
        </div>
      </header>
      <div className="rd-inv">
        <div className="rd-inv-left">
          <figure>
            <img key={picture.file} src={'./photos/inside-' + picture.file + '.webp'} loading="lazy" alt={picture.alt}
              sizes="(max-width: 820px) 100vw, 46vw"
              srcSet={index === 1 ? './photos/inside-elegant-bedroom.webp 1440w, ./photos/full/inside-elegant-bedroom.webp 3840w' : undefined} />
            <figcaption className="rd-caption">{picture.caption}</figcaption>
          </figure>
          <div className="rd-line" role="group" aria-label="Purchase price">
            <div className="rd-line-track"><span style={{ width: along * 100 + '%' }} /></div>
            {(['launch', 'price', 'delivery'] as Basis[]).map(point => {
              const value = amounts[point]
              const left = point === 'launch' ? 0 : point === 'delivery' ? 100 : along * 100
              return <button key={point} type="button" disabled={value === null} aria-pressed={selected === point}
                data-point={point} style={{ left: left + '%' }} onClick={() => setBasis(point)}>
                <i aria-hidden="true" />
                <span>{labels[point]}</span>
                <b>{value !== null ? eur(value) : prices.state === 'checking' ? 'Checking' : 'Unavailable'}</b>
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
  </section>
}
