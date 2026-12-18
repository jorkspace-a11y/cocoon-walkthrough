import { useState } from 'react'
import type { StayProps } from '../booking'
import { estimate, example, pricePoints, projection, type Basis } from '../investment'
import { property } from '../property'
import { eur, type usePrices } from './Prices'
import { SectionType } from './GridWarp'
import './Investment.css'

const topics = ['Payment', 'Annual return', 'Resale'] as const
const units = property.sale?.units ?? []
const points: Basis[] = ['launch', 'price', 'delivery']
const images = [
  { file: 'kokoon-terrace', alt: 'The terrace at Kokoon' },
  { file: 'elegant-bedroom', alt: 'The upstairs bedroom at Elegant Cocoon' },
]

function Amount({ label, value, change, invalid }: {
  label: string; value: string; change: (v: string) => void; invalid: boolean
}) {
  const [editing, edit] = useState(false)
  return <label className="scheme-amount">
    <span>{label}</span>
    <span>€<input aria-label={label + ' in euros'} inputMode="numeric" type="text"
      autoComplete="off" aria-invalid={invalid}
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
      onKeyDown={event => { if (event.key === 'Enter') event.currentTarget.blur() }} />
    </span>
  </label>
}

function Calculation({ price }: { price: number }) {
  const [tab, choose] = useState<typeof topics[number]>('Payment')
  const [deposit, setDeposit] = useState(String(example.deposit))
  const [resale, setResale] = useState(String(example.resale))
  const { balance, annual, difference } = estimate(price, deposit ? Number(deposit) : NaN, resale ? Number(resale) : NaN)
  return <>
    <div className="scheme-topics" role="group" aria-label="Investment figures">
      {topics.map(topic => <button key={topic} aria-pressed={topic === tab} onClick={() => choose(topic)}>{topic}</button>)}
    </div>
    <div key={tab} className="scheme-values">
      {tab === 'Payment' && <>
        <Amount label="Down payment" value={deposit} change={setDeposit} invalid={balance === null} />
        <input className="scheme-slider" type="range" aria-label="Adjust down payment" min={0} max={price}
          value={Math.min(price, Number(deposit))} aria-valuetext={eur(Math.min(price, Number(deposit)))}
          onChange={event => setDeposit(event.target.value)} />
        {balance === null ? <p role="alert">Enter an amount from €0 to {eur(price)}.</p> :
          <output>Balance to pay<strong>{eur(balance)}</strong></output>}
        <p>K-Club’s example starts with {eur(example.deposit)} down. Private financing is available for both villas. Ask for the rate and repayment schedule.</p>
      </>}
      {tab === 'Annual return' && <>
        <div className="scheme-rate">K-Club’s projection <span>{projection.join('% to ')}%</span></div>
        <output>Estimated annual return<strong className="scheme-range">{eur(annual[0])} <i>to</i> {eur(annual[1])}</strong></output>
        <p>K-Club bases its projection on premium nightly rates. These figures apply that percentage to the full purchase price. Returns are not guaranteed.</p>
      </>}
      {tab === 'Resale' && <>
        <Amount label="Resale price" value={resale} change={setResale} invalid={difference === null} />
        {difference === null ? <p role="alert">Enter a resale price in euros.</p> :
          <output>Difference before costs<strong>{difference > 0 ? '+' : ''}{eur(difference)}</strong></output>}
        <p>K-Club’s example uses a {eur(example.resale)} resale price. The difference excludes fees, taxes and financing costs. Resale value can fall.</p>
      </>}
    </div>
  </>
}

export default function Investment({ prices, stay, setStay }: StayProps & { prices: ReturnType<typeof usePrices> }) {
  const [index, select] = useState(0)
  const [basis, setBasis] = useState<Basis>('price')
  const unit = units[index]
  if (!unit) return null
  const quote = prices.data?.units[unit.name]
  const amounts = pricePoints(quote, unit)
  const selected = amounts[basis] === null ? 'launch' : basis
  const price = amounts[selected]
  const current = prices.state === 'ok' ? 'Today' : quote ? 'Last verified' : 'Today'
  const labels = { launch: 'Launch', price: current, delivery: 'Delivery' }
  const image = images[index]

  return <section id="investment-schema" aria-labelledby="scheme-heading">
    <header>
      <h2 id="scheme-heading" aria-label="Investment scheme"><SectionType>Investment <em>scheme</em></SectionType></h2>
      <div role="group" aria-label="Investment villa" className="scheme-villas">
        {units.map((villa, i) => <button key={villa.name} aria-pressed={i === index} onClick={() => select(i)}>{villa.name}</button>)}
      </div>
    </header>
    <div className="scheme-spread">
      <div className="scheme-villa">
        <figure>
          <img key={image.file} src={'./photos/inside-' + image.file + '.webp'}
            srcSet={index === 1 ? './photos/inside-elegant-bedroom.webp 1440w, ./photos/full/inside-elegant-bedroom.webp 3840w' : undefined}
            sizes="(max-width: 820px) 100vw, 48vw" loading="lazy" alt={image.alt} />
        </figure>
        <div role="group" aria-label="Purchase price" className="scheme-points">
          {points.map(point => {
            const value = amounts[point]
            return <button key={point} disabled={value === null} aria-pressed={selected === point}
              onClick={() => setBasis(point)}>
              {labels[point]}
              <span>{value !== null ? eur(value) : prices.state === 'checking' ? 'Checking' : 'Unavailable'}</span>
            </button>
          })}
        </div>
        {prices.data && prices.state !== 'ok' && <p>Last checked {new Date(prices.data.at).toLocaleDateString('en-GB', { timeZone: 'Asia/Makassar', dateStyle: 'medium' })}</p>}
      </div>
      <div className="scheme-ledger">
        {price !== null ? <Calculation price={price} /> : <p>Ask K-Club for an updated price.</p>}
        <a className="estate-link" href="#reserve" onClick={() => setStay({ ...stay, unit: unit.name })}>
          Request {unit.name} documents ↓
        </a>
      </div>
    </div>
  </section>
}
