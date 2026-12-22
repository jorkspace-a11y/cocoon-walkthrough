import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { animate } from 'motion/react'
import { eur } from './Prices'
import { dayWords, priceAt, schedule, type Quote } from '../quote'
import { useReducedMotion } from '../useScrollRect'

type Line = { name: string; q: Quote }
const thousands = (x: number) => '€' + Math.round(x / 1000) + 'k'

// Both villas' asking prices on K-Club's schedule, launch to delivery. The part already passed is solid,
// the part still to come is dashed. Point at the chart, drag a finger across it or use the arrow keys
// to read both prices and the gap between them on any day. With the mouse gone it slides back to today.
export default function PriceChart({ lines, at, shown }: { lines: Line[]; at: number; shown: number | null }) {
  const box = useRef<HTMLDivElement>(null)
  const calm = useReducedMotion()
  const end = Math.round(schedule.length)
  const today = schedule.today(at)
  const [w, setW] = useState(0)
  const [d, setD] = useState(today)
  const now = useRef(today)
  now.current = d
  const back = useRef<ReturnType<typeof animate> | null>(null)
  const press = useRef<{ id: number; x: number; y: number; live: boolean } | null>(null)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const watch = new ResizeObserver(([entry]) => setW(Math.round(entry.contentRect.width)))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  useEffect(() => setD(today), [today])

  const go = (next: number) => { back.current?.stop(); setD(Math.min(end, Math.max(0, Math.round(next)))) }
  const home = () => {
    back.current?.stop()
    if (calm) { setD(today); return }
    back.current = animate(now.current, today, { duration: 0.6, ease: [0.2, 0.75, 0.22, 1], onUpdate: v => setD(Math.round(v)) })
  }
  const dayAt = (clientX: number) => {
    const r = box.current!.getBoundingClientRect()
    return Math.min(1, Math.max(0, (clientX - r.left) / r.width)) * end
  }

  const H = Math.round(Math.min(310, Math.max(230, w * 0.6)))
  const top = 26, bottom = 30
  const lo = Math.min(...lines.map(l => l.q.launch)), hi = Math.max(...lines.map(l => l.q.delivery))
  const unit = hi - lo > 150000 ? 50000 : 10000
  const y0 = Math.floor(lo / unit) * unit, y1 = Math.ceil(hi / unit) * unit
  const step = (y1 - y0) / unit > 6 ? unit * 2 : unit
  const X = (day: number) => (day / end) * w
  const Y = (v: number) => top + (1 - (v - y0) / (y1 - y0)) * (H - top - bottom)
  const grid: number[] = []
  for (let v = y0; v <= y1; v += step) grid.push(v)
  const prices = lines.map(l => priceAt(l.q, d, today))
  const label = dayWords(d, today, end)
  const gap = prices.length === 2 ? prices[1] - prices[0] : 0
  const cx = X(d)
  const flip = cx > w - 120

  return <div className="pc">
    <p className="pc-when" aria-hidden="true">{label}</p>
    <div className="pc-read">
      {lines.map((l, i) => <div key={l.name} className="pc-villa" data-dim={shown !== null && shown !== i || undefined}>
        <span className="pc-name">{l.name}</span>
        <strong>{eur(prices[i])}</strong>
        {d < end && l.q.step > 0 && <span>+{eur(l.q.step)} a day</span>}
      </div>)}
    </div>
    <div ref={box} className="pc-plot" tabIndex={0} role="slider"
      aria-label="Asking prices on K-Club's schedule, from launch to delivery"
      aria-valuemin={0} aria-valuemax={end} aria-valuenow={d}
      aria-valuetext={label + ': ' + lines.map((l, i) => l.name + ' ' + eur(prices[i])).join(', ')}
      onKeyDown={event => {
        const jump = event.shiftKey ? 30 : 7
        const to = { ArrowLeft: d - jump, ArrowDown: d - jump, ArrowRight: d + jump, ArrowUp: d + jump, Home: 0, End: end, PageDown: d - 30, PageUp: d + 30 }[event.key]
        if (to === undefined) return
        event.preventDefault()
        go(to)
      }}
      onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
        if (event.pointerType === 'mouse') { go(dayAt(event.clientX)); return }
        const p = press.current
        if (!p || p.id !== event.pointerId) return
        const dx = event.clientX - p.x, dy = event.clientY - p.y
        // A finger moving up or down scrolls the page. Sideways, it moves the line.
        if (!p.live && Math.hypot(dx, dy) > 6) {
          if (Math.abs(dy) > Math.abs(dx)) { press.current = null; return }
          p.live = true
          event.currentTarget.setPointerCapture(event.pointerId)
        }
        if (p.live) go(dayAt(event.clientX))
      }}
      onPointerDown={event => {
        if (event.pointerType === 'mouse') return
        press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, live: false }
      }}
      onPointerUp={event => {
        const p = press.current
        press.current = null
        if (p && !p.live && event.pointerType !== 'mouse') go(dayAt(event.clientX))
      }}
      onPointerCancel={() => { press.current = null }}
      onPointerLeave={event => { if (event.pointerType === 'mouse') home() }}>
      {w > 0 && <svg width={w} height={H} viewBox={`0 0 ${w} ${H}`} aria-hidden="true">
        {grid.map(v => <g key={v} className="pc-grid">
          <line x1={0} x2={w} y1={Y(v)} y2={Y(v)} />
          <text x={0} y={Y(v) - 6}>{thousands(v)}</text>
        </g>)}
        <line className="pc-today" x1={X(today)} x2={X(today)} y1={top - 6} y2={H - bottom} />
        {lines.map((l, i) => <g key={l.name} className="pc-line" data-on={shown === null || shown === i || undefined}>
          <line x1={X(0)} y1={Y(l.q.launch)} x2={X(today)} y2={Y(priceAt(l.q, today, today))} />
          <line className="pc-ahead" x1={X(today)} y1={Y(priceAt(l.q, today, today))} x2={X(end)} y2={Y(l.q.delivery)} />
          <text x={w} y={Y(l.q.delivery) - 10} textAnchor="end">{l.name}</text>
        </g>)}
        <line className="pc-cursor" x1={cx} x2={cx} y1={top - 6} y2={H - bottom} />
        {gap > 0 && <g className="pc-gap" transform={`translate(${flip ? cx - 10 : cx + 10} 0)`}>
          <line x1={0} x2={0} y1={Y(prices[1]) + 4} y2={Y(prices[0]) - 4} />
          <text x={flip ? -6 : 6} y={(Y(prices[0]) + Y(prices[1])) / 2 + 4} textAnchor={flip ? 'end' : 'start'}>+{eur(gap)}</text>
        </g>}
        {lines.map((l, i) => <circle key={l.name} className="pc-dot" data-on={shown === null || shown === i || undefined} cx={cx} cy={Y(prices[i])} r={shown === i ? 5 : 4} />)}
        <g className="pc-axis">
          <text x={0} y={H - 8}>Launch</text>
          {Math.abs(X(today) - X(0)) > 70 && Math.abs(X(end) - X(today)) > 80 && <text x={X(today)} y={H - 8} textAnchor="middle">Today</text>}
          <text x={w} y={H - 8} textAnchor="end">Delivery</text>
        </g>
      </svg>}
    </div>
  </div>
}
