import { useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import NumberFlow from '@number-flow/react'
import { useReducedMotion } from '../useScrollRect'
import type { usePrices } from '../components/Prices'
import { priceOnDay, schedule } from '../quote'
import { property } from '../property'
import { pic, scheme, villas } from './data'
import MeshBg from './MeshBg'

// The payment plan as a simulator (V28, the client's brief of 29 Dec 2026). The buyer pays a down payment of €250,000
// to €300,000. The balance is at 0% interest. From opening, the owner receives €1,000 a month and the rest of the net
// rental income pays off the balance. Once it is paid, the full net income goes to the owner.
// Net rental income a year = price × projected return. Source of the scheme: the sales team's financing brochure
// (17 Dec 2026). Prices: K-Club's live listing, or its published launch to delivery schedule when offline.
// V30 (client, 30 Dec 2026: "que ce soit bien comprenable", a small table, what it has earned after 1 month, 2 months,
// 1 year, with the curve): the plan reads in one line under the title (down payment, €1,000 a month, time to pay the
// balance, income after), and a table under the curve gives what was paid to the owner and what is left to pay at
// each mark. A mark moves the cursor of the curve, and the curve lights its mark.
type Prices = ReturnType<typeof usePrices>
const money = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const
const eur = (n: number) => new Intl.NumberFormat('en-IE', money).format(Math.round(n))
const digits = (s?: string) => Number((s ?? '').replace(/[^\d]/g, '')) || 0

function Fig({ value, pct, className }: { value: number; pct?: boolean; className?: string }) {
  const quiet = useReducedMotion()
  return <NumberFlow className={className} value={value} locales="en-IE" animated={!quiet}
    format={pct ? { minimumFractionDigits: 1, maximumFractionDigits: 1 } : money} suffix={pct ? '%' : undefined}
    transformTiming={{ duration: 420, easing: 'cubic-bezier(.2,.75,.22,1)' }} spinTiming={{ duration: 420, easing: 'cubic-bezier(.2,.75,.22,1)' }} />
}

export function plan(price: number, down: number, rate: number) {
  const balance = Math.max(0, price - down)
  const net = (price * rate) / 100
  const monthly = net / 12
  const toward = monthly - scheme.monthly
  const months = toward > 0 ? Math.ceil(balance / toward) : Infinity
  const paid = (m: number) => (m <= months ? scheme.monthly * m : scheme.monthly * months + monthly * (m - months))
  const left = (m: number) => Math.max(0, balance - toward * m)
  return { balance, net, monthly, toward, months, paid, left }
}

// Catmull-Rom through the monthly points, so the line bends where the payments change instead of breaking.
const smooth = (pts: [number, number][]) => {
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i], p1 = pts[i], p2 = pts[i + 1], p3 = pts[i + 2] || p2
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)} ${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`
  }
  return d
}
// 37 -> "3 years 1 month"
const parts = (m: number) => ({ y: Math.floor(m / 12), r: m % 12 })
const spans = (m: number) => { const { y, r } = parts(m); return [y ? `${y} year${y > 1 ? 's' : ''}` : '', r ? `${r} month${r > 1 ? 's' : ''}` : ''].filter(Boolean) }
const span = (m: number) => spans(m).join(' ')
const when = (m: number, short: boolean) => (m === 0 ? 'Opening' : short ? `Y${m / 12}` : `Year ${m / 12}`)

function Chart({ p, at, setAt }: { p: ReturnType<typeof plan>; at: number; setAt: (m: number) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [w, setW] = useState(780)
  useLayoutEffect(() => {
    const el = box.current
    if (!el) return
    const ro = new ResizeObserver(() => setW(el.clientWidth || 780))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])
  const narrow = w < 560
  const N = Math.max(scheme.months, Math.ceil((p.months + 6) / 12) * 12)
  const H = narrow ? 220 : w > 640 ? 380 : 320, gut = narrow ? 44 : 64, xw = w - gut, fs = narrow ? 10 : 12
  const top = Math.ceil(Math.max(p.paid(N), p.balance) / 50000) * 50000
  const X = (m: number) => (m / N) * xw, Y = (e: number) => H - (e / top) * H
  const ms = Array.from({ length: N + 1 }, (_, m) => m)
  const pathPaid = smooth(ms.map(m => [X(m), Y(p.paid(m))]))
  const pathLeft = smooth(ms.filter(m => m <= p.months).map(m => [X(m), Y(p.left(m))] as [number, number]).concat([[X(p.months), Y(0)]]))
  const m = Math.min(at, N), hx = X(m)
  const tipW = narrow ? 150 : 190, tipX = hx - tipW - 14 < 0 ? hx + 14 : hx - tipW - 14
  const px = X(p.months)
  const pick = (clientX: number) => {
    const r = box.current!.getBoundingClientRect()
    setAt(Math.max(0, Math.min(N, Math.round(((clientX - r.left) / xw) * N))))
  }
  const grid = []
  for (let e = 0; e <= top; e += 50000) grid.push(e)
  return (
    <div ref={box} className="v-chart">
      <svg viewBox={`0 0 ${w} ${H + 30}`} width={w} height={H + 30} role="img"
        aria-label={`Paid to you over ${N / 12} years. €1,000 a month until the balance is paid after ${span(p.months)}, then ${eur(p.monthly)} a month. ${m ? `After ${span(m)}` : 'At opening'}: ${eur(p.paid(m))} paid to you.`}
        onPointerMove={e => pick(e.clientX)} onPointerDown={e => pick(e.clientX)}>
        {grid.map(e => (
          <g key={e}>
            <line x1="0" x2={xw} y1={Y(e)} y2={Y(e)} stroke="rgb(244 241 232 / .12)" />
            <text x={xw + 10} y={Y(e) + 4} fill="rgb(244 241 232 / .55)" fontSize={fs}>{e ? `€${e / 1000}k` : '€0'}</text>
          </g>
        ))}
        {Array.from({ length: N / 12 + 1 }, (_, y) => (
          <g key={y}>
            <line x1={X(y * 12)} x2={X(y * 12)} y1={H} y2={H + 6} stroke="rgb(244 241 232 / .4)" />
            <text x={X(y * 12)} y={H + 22} textAnchor={y ? 'middle' : 'start'} fill="rgb(244 241 232 / .6)" fontSize={fs}>{when(y * 12, narrow)}</text>
          </g>
        ))}
        <path d={pathLeft} fill="none" stroke="rgb(244 241 232 / .6)" strokeWidth="2" strokeDasharray="6 6" />
        <path d={pathPaid} fill="none" stroke="#f4f1e8" strokeWidth="2.5" />
        <line x1={px} x2={px} y1={Y(p.paid(p.months))} y2={H} stroke="#c98a5a" strokeDasharray="2 4" />
        <circle cx={px} cy={H} r="5" fill="#c98a5a" />
        <circle cx={px} cy={Y(p.paid(p.months))} r="5" fill="#c98a5a" />
        <text x={px + 10} y={H - 12} fill="#d9a27a" fontSize={narrow ? 11 : 13} textAnchor={px + (narrow ? 96 : 110) > xw ? 'end' : 'start'} dx={px + (narrow ? 96 : 110) > xw ? -20 : 0}>Balance paid</text>
        <line x1={hx} x2={hx} y1="0" y2={H} stroke="rgb(244 241 232 / .45)" />
        <circle cx={hx} cy={Y(p.paid(m))} r="5" fill="#f4f1e8" />
        {m <= p.months && <circle cx={hx} cy={Y(p.left(m))} r="4" fill="none" stroke="#f4f1e8" strokeWidth="1.5" />}
        <g transform={`translate(${tipX},${narrow ? 4 : 8})`}>
          <rect width={tipW} height={narrow ? 78 : 92} fill="#0b0c0b" stroke="rgb(244 241 232 / .2)" />
          <text x="12" y={narrow ? 19 : 23} fill="#fff" fontSize={narrow ? 12 : 13}>{m ? span(m) : 'Opening'}</text>
          <text x="12" y={narrow ? 37 : 44} fill="rgb(244 241 232 / .7)" fontSize={narrow ? 11 : 12}>Paid to you</text>
          <text x={tipW - 12} y={narrow ? 37 : 44} textAnchor="end" fill="#fff" fontSize={narrow ? 15 : 18} className="v-num">{eur(p.paid(m))}</text>
          <text x="12" y={narrow ? 60 : 72} fill="rgb(244 241 232 / .7)" fontSize={narrow ? 11 : 12}>Left to pay</text>
          <text x={tipW - 12} y={narrow ? 60 : 72} textAnchor="end" fill="#fff" fontSize={narrow ? 15 : 18} className="v-num">{eur(p.left(m))}</text>
        </g>
        <rect x="0" y="0" width={xw} height={H} fill="transparent" />
      </svg>
    </div>
  )
}

export default function Scheme28({ prices, villa, setVilla, onAsk }: { prices: Prices; villa: string; setVilla: (id: string) => void; onAsk: (name: string) => void }) {
  const quiet = useReducedMotion()
  const [now] = useState(() => Date.now())
  const [down, setDown] = useState<number>(scheme.down[0])
  const [rate, setRate] = useState(scheme.defaultRate)
  const v = villas.find(x => x.id === villa) ?? villas[1]
  const unit = property.sale?.units.find(u => u.name === v.name)
  const live = prices.data?.units?.[v.name]
  const launch = live?.launch || digits(unit?.launch), delivery = live?.delivery || digits(unit?.delivery)
  const price = live?.price || priceOnDay({ launch, delivery }, schedule.today(now))
  const p = plan(price, down, rate)
  const [at, setAt] = useState(60)
  const marks = [...new Set<number>([...scheme.marks, ...(Number.isFinite(p.months) ? [p.months] : [])])].sort((a, b) => a - b)
  const { y: py, r: pr } = parts(Number.isFinite(p.months) ? p.months : 0)
  const fill = (x: number, a: number, b: number) => ({ '--p': `${((x - a) / (b - a)) * 100}%` }) as CSSProperties

  return (
    <section id="investment" className="v-inv" aria-labelledby="v-inv-h" style={{ backgroundImage: `url(${pic('grad')})` }}>
      <MeshBg />
      <div className="v-inv-in">
        <div className="v-inv-hd">
          <h2 id="v-inv-h" className="v-inv-h">Investment scheme</h2>
          <div className="v-tabs" role="group" aria-label="Villa">
            {villas.map(x => (
              <button key={x.id} type="button" aria-pressed={x.id === v.id} onClick={() => setVilla(x.id)}>{x.name}</button>
            ))}
          </div>
        </div>
        <dl className="v-plan">
          <div><dt>Down payment</dt><dd><Fig value={down} /></dd></div>
          <div><dt>Paid to you from opening</dt><dd><Fig value={scheme.monthly} /><small className="v-unit">a month</small></dd></div>
          <div><dt>Rental income pays the balance in</dt><dd aria-label={span(p.months)}>
            {py > 0 && <NumberFlow value={py} suffix={py > 1 ? ' years' : ' year'} animated={!quiet} />}{py > 0 && pr > 0 && ' '}
            {pr > 0 && <NumberFlow value={pr} suffix={pr > 1 ? ' months' : ' month'} animated={!quiet} />}
          </dd></div>
          <div><dt>Paid to you after that</dt><dd><Fig value={Math.round(p.monthly)} /><small className="v-unit">a month</small></dd></div>
        </dl>
        <div className="v-inv-grid">
          <div className="v-inv-chart">
            <div className="v-legend" aria-hidden="true"><span><i />Paid to you</span><span><i className="d" />Left to pay</span></div>
            <Chart p={p} at={at} setAt={setAt} />
            <div className="v-earn" role="table" aria-label="Paid to you and left to pay over time">
              <div role="row" className="v-earn-hd">
                <span role="columnheader">After</span><span role="columnheader">Paid to you</span><span role="columnheader">Left to pay</span>
              </div>
              {marks.map(m => (
                <div key={m} role="row" className={m === p.months ? 'is-paid' : undefined} data-on={m === at ? '' : undefined}>
                  <span role="rowheader"><button type="button" aria-label={span(m)} aria-pressed={m === at} onClick={() => setAt(m)} onMouseEnter={() => setAt(m)}>{spans(m).map(t => <span key={t}>{t}</span>)}</button></span>
                  <span role="cell">{eur(p.paid(m))}</span>
                  <span role="cell">{eur(p.left(m))}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="v-inv-side">
            <div className="v-row">
              <div><span className="v-lb">{prices.state === 'ok' ? 'Price today' : 'Asking price'}</span><small>Launch {eur(launch)} · Delivery {eur(delivery)}</small></div>
              <div className="v-huge"><Fig value={price} /></div>
            </div>
            <div className="v-row v-row-s">
              <div><label className="v-lb" htmlFor="v-down">Down payment</label><div className="v-big"><Fig value={down} /></div></div>
              <div className="r"><span className="v-lb">Balance at 0%</span><div className="v-big"><Fig value={p.balance} /></div></div>
            </div>
            <div className="v-sl">
              <input id="v-down" type="range" min={scheme.down[0]} max={scheme.down[1]} step={scheme.downStep} value={down}
                onChange={e => setDown(+e.target.value)} style={fill(down, scheme.down[0], scheme.down[1])} aria-valuetext={eur(down)} />
              <div className="v-ends" aria-hidden="true"><span>{eur(scheme.down[0])}</span><span>{eur(scheme.down[1])}</span></div>
            </div>
            <div className="v-row v-row-s">
              <div><label className="v-lb" htmlFor="v-rate">Projected return</label><div className="v-big"><Fig value={rate} pct /></div></div>
              <div className="r"><span className="v-lb">Net rental income a year</span><div className="v-big"><Fig value={Math.round(p.net)} /></div></div>
            </div>
            <div className="v-sl">
              <input id="v-rate" type="range" min={scheme.rate[0]} max={scheme.rate[1]} step={scheme.rateStep} value={rate}
                onChange={e => setRate(+e.target.value)} style={fill(rate, scheme.rate[0], scheme.rate[1])} aria-valuetext={`${rate.toFixed(1)}%`} />
              <div className="v-ends" aria-hidden="true"><span>{scheme.rate[0]}%</span><span>{scheme.rate[1]}%</span></div>
            </div>
            <div className="v-row">
              <div><span className="v-lb">Paid to you</span><div className="v-big"><Fig value={scheme.monthly} /><small className="v-unit">a month</small></div></div>
              <div className="r"><span className="v-lb">Toward the balance</span><div className="v-big"><Fig value={Math.round(p.toward)} /><small className="v-unit">a month</small></div></div>
            </div>
            <div className="v-inv-cta">
              <a href="#reserve" className="v-btn v-btn-light" onClick={() => onAsk(v.name)}>Request details</a>
              <p className="v-legal">Projections, not guarantees. The financing agreement sets the terms.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
