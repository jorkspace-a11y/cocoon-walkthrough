// Investment scheme: a price timeline and a calculator that move together.
// Built from four 21st.dev references, restyled for the site:
// - Pointer Tooltip Chart: https://21st.dev/@paceui/components/tanstack-charts-pointer-tooltip (tooltip anchored to the point under the pointer)
// - Slider: https://21st.dev/@kuratlielia/components/slider (1:1 drag, rubber band past the ends, spring settle, full keyboard)
// - Number Flow: https://21st.dev/@barvian/components/number-flow (rolling digits with currency formatting)
// - Underline Tabs: https://21st.dev/@cnippet-dev/components/v-tabs-2 (one line that slides under the chosen tab)
import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, startTransition, useDeferredValue } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion as useSystemReduced } from 'motion/react'
import NumberFlow, { NumberFlowGroup } from '@number-flow/react'
import type { StayProps } from '../../booking'
import { annualAt, estimate, example, pricePoints, projection } from '../../investment'
import { priceAt, priceOnDay, schedule } from '../../quote'
import { property } from '../../property'
import type { usePrices } from '../Prices'
import { useGlide } from './modules'
import { useReducedMotion as useSiteReduced } from '../../useScrollRect'
import './simulator.css'

const units = property.sale?.units ?? []
const end = Math.round(schedule.length)
const DAY = 86_400_000
const SIX_MONTHS = 180
const RESALE = { min: 250_000, max: 750_000 }
const money = { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 } as const
const eur = (n: number) => new Intl.NumberFormat('en-IE', money).format(n)
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))
// Past days get their date. Days ahead are counted from today, so no future date, delivery included, is ever printed.
const dateOf = (d: number) => new Date(schedule.start + d * DAY).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

type Line = { name: string; launch: number; delivery: number; price: number | null }
type Scenario = { day: number | null; deposit: string; resale: string; rate: number }
type Stop = { key: string; label: string; day: number }
// Still when the visitor asks for less motion, on the site's switch or in the system settings.
const useReducedMotion = () => { const site = useSiteReduced(); const system = useSystemReduced(); return site || !!system }
const fresh = (): Scenario => ({ day: null, deposit: String(example.deposit), resale: String(example.resale), rate: projection[0] })
const pristine = (s: Scenario) => s.day === null && s.deposit === String(example.deposit) && s.resale === String(example.resale) && s.rate === projection[0]

// The asking price on a whole day: K-Club's own figure today, its daily schedule on every other day.
function priceOf(line: Line, d: number, today: number | null) {
  return today !== null && line.price !== null ? priceAt({ ...line, price: line.price }, d, today) : priceOnDay(line, d)
}
// The same line drawn continuously, through K-Club's figure for today.
function valueAt(line: Line, d: number, today: number | null) {
  if (today === null || line.price === null || today <= 0 || today >= end) return line.launch + (line.delivery - line.launch) * d / end
  return d <= today ? line.launch + (line.price - line.launch) * d / today
    : line.price + (line.delivery - line.price) * (d - today) / (end - today)
}
function phaseOf(d: number, today: number | null) {
  if (d === 0) return 'Launch'
  if (d === end) return 'Delivery'
  if (today === null) return 'Schedule'
  return d < today ? 'Historical' : d === today ? 'Today' : 'Projected'
}
// How a day reads: a date in the past, words from today onwards.
function whenOf(d: number, today: number | null, verified: boolean) {
  if (d === today) return verified ? 'Today' : 'Last verified, ' + dateOf(d)
  if (d === 0) return 'Launch, ' + dateOf(0)
  if (d === end) return 'At delivery'
  if (today !== null && d < today) return dateOf(d)
  if (today === null) return ''
  // Days ahead are counted exactly, so a day near the six-month mark is never mistaken for it.
  const n = d - today
  return n === SIX_MONTHS ? 'In 6 months' : `In ${n} day${n > 1 ? 's' : ''}`
}
function stopsFor(today: number | null, verified: boolean): Stop[] {
  const list: Stop[] = [{ key: 'launch', label: 'Launch', day: 0 }]
  if (today !== null && today > 0 && today < end) {
    list.push({ key: 'today', label: verified ? 'Today' : 'Last verified', day: today })
    if (today + SIX_MONTHS < end) list.push({ key: 'six', label: 'In 6 months', day: today + SIX_MONTHS })
  }
  list.push({ key: 'delivery', label: 'Delivery', day: end })
  return list
}

// Tweens a few numbers to new targets, for the graph's scale when the villa changes.
function useTween(target: number[], calm: boolean) {
  const [value, set] = useState(target)
  const current = useRef(target)
  const key = target.join()
  useEffect(() => {
    const goal = key.split(',').map(Number)
    if (calm) { current.current = goal; set(goal); return }
    const from = current.current
    const run = animate(0, 1, {
      duration: 0.7, ease: [0.22, 1, 0.36, 1],
      onUpdate: p => { const next = goal.map((g, i) => (from[i] ?? g) + (g - (from[i] ?? g)) * p); current.current = next; set(next) },
    })
    return () => run.stop()
  }, [key, calm])
  return value
}

// Rolling figure. Quick while a finger or the mouse drags, so the digits stay readable, slower after a click or a key.
function Figure({ value, live, sign, className }: { value: number; live: boolean; sign?: boolean; className?: string }) {
  const calm = useReducedMotion()
  const timing = live ? { duration: 200, easing: 'ease-out' } : { duration: 750, easing: 'cubic-bezier(.2,.75,.22,1)' }
  return <NumberFlow className={className} value={value} locales="en-IE" animated={!calm}
    format={{ ...money, signDisplay: sign ? 'exceptZero' : 'auto' }}
    transformTiming={timing} spinTiming={timing} opacityTiming={{ duration: live ? 120 : 350, easing: 'ease-out' }} />
}

// Euro amount typed by hand. Digits only, shown with separators once the field is left. Arrow keys step by €1,000.
function Money({ id, label, value, change, invalid, error }: {
  id: string; label: string; value: string; change: (v: string) => void; invalid: boolean; error?: string
}) {
  const [editing, edit] = useState(false)
  return <span className="sim-money" data-invalid={invalid || undefined}>
    <span aria-hidden="true">€</span>
    <input id={id} aria-label={label + ' in euros'} inputMode="numeric" type="text" autoComplete="off" enterKeyHint="done"
      aria-invalid={invalid} aria-describedby={invalid && error ? error : undefined}
      value={editing || !value ? value : Number(value).toLocaleString('en-IE')}
      onFocus={event => event.currentTarget.select()}
      onBlur={() => edit(false)}
      onChange={event => {
        const text = event.target.value.replace(/[€\s,]/g, '')
        if (/^\d{0,8}$/.test(text)) { edit(true); change(text) }
      }}
      onKeyDown={event => {
        if (event.key === 'Enter') event.currentTarget.blur()
        if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
        event.preventDefault()
        const by = (event.shiftKey ? 10_000 : 1_000) * (event.key === 'ArrowUp' ? 1 : -1)
        change(String(clamp((Number(value) || 0) + by, 0, 99_999_999)))
      }} />
  </span>
}

// Custom slider: the thumb follows the pointer 1:1, stretches a little past either end and springs back,
// a press anywhere on the rail jumps there, and the keys work as on a native range input.
function Track({ label, value, min, max, step, change, text, live }: {
  label: string; value: number; min: number; max: number; step: number; text: string
  change: (v: number) => void; live: (on: boolean) => void
}) {
  const rail = useRef<HTMLDivElement>(null)
  const calm = useReducedMotion()
  const [held, hold] = useState(false)
  const stretch = useMotionValue(0)
  const decimals = (String(step).split('.')[1] ?? '').length
  const snap = (v: number) => Number(clamp(Math.round((v - min) / step) * step + min, min, max).toFixed(decimals))
  const pct = clamp((value - min) / (max - min), 0, 1) * 100
  const at = (clientX: number) => {
    const r = rail.current!.getBoundingClientRect()
    const raw = min + (clientX - r.left) / (r.width || 1) * (max - min)
    const past = clientX < r.left ? clientX - r.left : clientX > r.right ? clientX - r.right : 0
    // Past an end the thumb gives less and less, never more than 10 px.
    stretch.set(calm ? 0 : Math.sign(past) * (1 - 1 / (Math.abs(past) * 0.055 + 1)) * 10)
    return snap(raw)
  }
  const release = () => {
    hold(false); live(false)
    animate(stretch, 0, { type: 'spring', stiffness: 520, damping: 28 })
  }
  const key = (event: KeyboardEvent) => {
    const big = step * 10
    const moves: Record<string, number> = { ArrowRight: step, ArrowUp: step, ArrowLeft: -step, ArrowDown: -step, PageUp: big, PageDown: -big }
    let next: number
    if (event.key === 'Home') next = min
    else if (event.key === 'End') next = max
    else if (event.key in moves) next = value + (event.shiftKey && event.key.startsWith('Arrow') ? Math.sign(moves[event.key]) * big : moves[event.key])
    else return
    event.preventDefault()
    change(snap(next))
  }
  return <div className="sim-track" data-held={held || undefined}
    onPointerDown={event => {
      if (event.button !== 0 || !event.isPrimary) return
      event.currentTarget.setPointerCapture(event.pointerId)
      hold(true); live(true)
      change(at(event.clientX))
      event.currentTarget.querySelector<HTMLElement>('[role=slider]')?.focus({ preventScroll: true })
    }}
    onPointerMove={event => { if (held) change(at(event.clientX)) }}
    onPointerUp={release} onPointerCancel={release} onLostPointerCapture={() => { if (held) release() }}>
    <div className="sim-rail" ref={rail}>
      <motion.span className="sim-fill" style={{ width: pct + '%' }} />
      <motion.span className="sim-thumb" role="slider" tabIndex={0} aria-label={label}
        aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={text}
        style={{ left: pct + '%', x: stretch }} onKeyDown={key} />
    </div>
  </div>
}

// The price line from launch to delivery. Before today it is K-Club's past asking price, after today its published daily rise.
// Pointing previews a day, a press or a drag picks it, and the figures beside it follow.
function Timeline({ lines, shown, today, verified, day, choose, stops, live }: {
  lines: Line[]; shown: boolean[]; today: number | null; verified: boolean; day: number
  choose: (d: number) => void; stops: Stop[]; live: (on: boolean) => void
}) {
  const box = useRef<HTMLDivElement>(null)
  const tip = useRef<HTMLDivElement>(null)
  const clip = useId().replace(/:/g, '')
  const calm = useReducedMotion()
  const seen = useInView(box, { once: true, amount: 0.4 })
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [reveal, setReveal] = useState(0)
  const [peek, setPeek] = useState<number | null>(null)
  const [cursor, setCursor] = useState(day)
  const [tipSize, setTipSize] = useState({ w: 150, h: 70 })
  const at = useRef(day)
  const dragging = useRef(false)
  const press = useRef<{ id: number; x: number; y: number; live: boolean } | null>(null)
  const drawn = reveal > 0.999

  useEffect(() => {
    const el = box.current
    if (!el) return
    const watch = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  // The line draws itself once, left to right, the first time it is well in view.
  useEffect(() => {
    if (!seen) return
    if (calm) { setReveal(1); return }
    const run = animate(0, 1, { duration: 1.5, delay: 0.15, ease: [0.55, 0, 0.2, 1], onUpdate: setReveal })
    return () => run.stop()
  }, [seen, calm])
  // A picked day glides the crosshair along the line. A drag moves it 1:1.
  useEffect(() => {
    if (dragging.current || calm || !drawn) { at.current = day; setCursor(day); return }
    const run = animate(at.current, day, { duration: 0.7, ease: [0.22, 1, 0.36, 1], onUpdate: v => { at.current = v; setCursor(v) } })
    return () => run.stop()
  }, [day, calm, drawn])
  useLayoutEffect(() => {
    const el = tip.current
    if (el && (Math.abs(el.offsetWidth - tipSize.w) > 1 || Math.abs(el.offsetHeight - tipSize.h) > 1)) setTipSize({ w: el.offsetWidth, h: el.offsetHeight })
  })

  const { w, h } = size
  const narrow = w < 560
  const pad = { top: 40, right: narrow ? 46 : 58, bottom: 30, left: 0 }
  const visible = lines.filter((_, i) => shown[i])
  const lo = Math.min(...visible.map(l => l.launch)), hi = Math.max(...visible.map(l => l.delivery))
  const span = Math.max(1, hi - lo)
  const [y0, y1] = useTween([lo - span * 0.14, hi + span * 0.1], calm)
  const x = (d: number) => pad.left + d / end * (w - pad.left - pad.right)
  const y = (p: number) => pad.top + (1 - (p - y0) / (y1 - y0 || 1)) * (h - pad.top - pad.bottom)
  const base = h - pad.bottom
  const gridStep = span > 50_000 ? 20_000 : 10_000
  const grid: number[] = []
  for (let v = Math.ceil(y0 / gridStep) * gridStep; v <= y1; v += gridStep) grid.push(v)
  const months: number[] = []
  for (let m = 0; ; m++) {
    const d = Math.round((Date.UTC(2026, 5 + m, 1) - schedule.start) / DAY)
    if (d > end) break
    months.push(d)
  }

  const show = peek ?? cursor
  const whole = Math.round(show)
  const primary = shown.indexOf(true)
  const lead = lines[primary]
  const px = x(show), py = lead ? y(valueAt(lead, show, today)) : 0
  const flip = px > w * 0.58
  const tipLeft = clamp(flip ? px - 18 - tipSize.w : px + 18, 0, Math.max(0, w - tipSize.w))
  // Above the point, below the Historical and Projected words, and never past the axis.
  const tipTop = clamp(py - tipSize.h - 16, pad.top - 8, Math.max(pad.top - 8, base - tipSize.h))
  const phase = phaseOf(whole, today)

  const dayAt = (clientX: number) => {
    const r = box.current!.getBoundingClientRect()
    const p = clientX - r.left
    const near = stops.reduce((a, b) => Math.abs(x(b.day) - p) < Math.abs(x(a.day) - p) ? b : a)
    if (today === null || Math.abs(x(near.day) - p) < 12) return near.day
    return clamp(Math.round((p - pad.left) / (w - pad.left - pad.right) * end), 0, end)
  }
  const pick = (d: number) => { if (!drawn) setReveal(1); choose(d) }
  const step = (by: number) => {
    if (today === null) return pick(by > 0 ? end : 0)
    const next = clamp(day + by, 0, end)
    // Arrow steps stop at today on the way past it.
    pick(day < today && next > today || day > today && next < today ? today : next)
  }
  const drag = (on: boolean) => { dragging.current = on; live(on) }

  return <div className="sim-chart" ref={box} tabIndex={0} role="slider" data-drawn={drawn || undefined}
    aria-label="Purchase day on K-Club's price schedule" aria-valuemin={0} aria-valuemax={end} aria-valuenow={day}
    aria-valuetext={lead ? whenOf(day, today, verified) + ', ' + phaseOf(day, today).toLowerCase() + ' price ' + eur(priceOf(lead, day, today)) : undefined}
    onKeyDown={event => {
      const jump = event.shiftKey ? 30 : 7
      const keys: Record<string, () => void> = {
        ArrowRight: () => step(jump), ArrowUp: () => step(jump), ArrowLeft: () => step(-jump), ArrowDown: () => step(-jump),
        PageUp: () => step(30), PageDown: () => step(-30), Home: () => pick(0), End: () => pick(end),
      }
      if (!keys[event.key]) return
      event.preventDefault()
      setPeek(null)
      keys[event.key]()
    }}
    onPointerDown={event => {
      if (event.pointerType === 'mouse') {
        if (event.button !== 0) return
        event.currentTarget.setPointerCapture(event.pointerId)
        press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, live: true }
        drag(true); setPeek(null); pick(dayAt(event.clientX))
        return
      }
      press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, live: false }
    }}
    onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
      const p = press.current
      if (event.pointerType === 'mouse') {
        if (p?.id === event.pointerId) pick(dayAt(event.clientX))
        else if (drawn) setPeek(dayAt(event.clientX))
        return
      }
      if (!p || p.id !== event.pointerId) return
      const dx = event.clientX - p.x, dy = event.clientY - p.y
      // A finger moving up or down scrolls the page. Sideways it moves along the line.
      if (!p.live && Math.hypot(dx, dy) > 6) {
        if (Math.abs(dy) > Math.abs(dx)) { press.current = null; return }
        p.live = true
        event.currentTarget.setPointerCapture(event.pointerId)
        drag(true)
      }
      if (p.live) pick(dayAt(event.clientX))
    }}
    onPointerUp={event => {
      const p = press.current
      press.current = null
      drag(false)
      if (event.pointerType === 'mouse') { setPeek(dayAt(event.clientX)); return }
      if (p && !p.live) pick(dayAt(event.clientX))
    }}
    onPointerCancel={() => { press.current = null; drag(false) }}
    onPointerLeave={event => { if (event.pointerType === 'mouse') setPeek(null) }}>
    {w > 0 && <svg width={w} height={h} aria-hidden="true">
      <defs><clipPath id={clip}><rect x={-20} y={-20} width={reveal * (w + 20) + 20} height={h + 40} /></clipPath></defs>
      <g className="sim-grid">
        {grid.map(v => <g key={v} transform={`translate(0 ${y(v)})`}>
          <line x1={0} x2={w - pad.right + 8} />
          <text x={w} y={4} textAnchor="end">€{v / 1000}k</text>
        </g>)}
      </g>
      <g className="sim-months">
        {months.map(d => <line key={d} x1={x(d)} x2={x(d)} y1={base} y2={base + (d === 0 || d === end ? 10 : 5)} />)}
        <line x1={0} x2={x(end)} y1={base} y2={base} />
      </g>
      <g clipPath={`url(#${clip})`}>
        {today !== null && today > 0 && <g className="sim-phase">
          <line className="sim-now" x1={x(today)} x2={x(today)} y1={pad.top - 26} y2={base} />
          {x(today) > (narrow ? 84 : 120) && <text x={x(today) / 2} y={pad.top - 14} textAnchor="middle">Historical</text>}
          {x(end) - x(today) > (narrow ? 84 : 120) && <text x={(x(today) + x(end)) / 2} y={pad.top - 14} textAnchor="middle">Projected</text>}
        </g>}
        {lines.map((line, i) => {
          const t = today !== null && line.price !== null && today > 0 ? today : 0
          const pt = [x(t), y(valueAt(line, t, today))]
          return <g key={line.name} className="sim-line" data-on={shown[i] || undefined} data-second={i > 0 || undefined}>
            {t > 0 && <path className="sim-past-area" d={`M${x(0)} ${base} L${x(0)} ${y(line.launch)} L${pt[0]} ${pt[1]} L${pt[0]} ${base} Z`} />}
            {t > 0 && <path className="sim-past" d={`M${x(0)} ${y(line.launch)} L${pt[0]} ${pt[1]}`} />}
            <path className="sim-ahead" d={`M${pt[0]} ${pt[1]} L${x(end)} ${y(line.delivery)}`} />
            {stops.map(s => <circle key={s.key} className="sim-stop" data-on={s.day === day || undefined} cx={x(s.day)} cy={y(valueAt(line, s.day, today))} r={4} />)}
            {visible.length > 1 && !narrow && <text className="sim-name" x={x(end)} y={y(line.delivery) - 16} textAnchor="end">{line.name}</text>}
          </g>
        })}
      </g>
      {drawn && <g className="sim-cross" data-peek={peek !== null && peek !== day || undefined}>
        {peek !== null && peek !== day && <line className="sim-chosen" x1={x(day)} x2={x(day)} y1={pad.top - 8} y2={base} />}
        <line x1={px} x2={px} y1={pad.top - 8} y2={base} />
        {lead && <line className="sim-level" x1={0} x2={px} y1={py} y2={py} />}
        {lines.map((line, i) => shown[i] && <circle key={line.name} className="sim-dot" cx={px} cy={y(valueAt(line, show, today))} r={6.5} />)}
      </g>}
    </svg>}
    {drawn && lead && <div ref={tip} className="sim-tip" style={{ left: tipLeft, top: tipTop }} aria-hidden="true">
      <span className="sim-tip-when">{whenOf(whole, today, verified)}</span>
      <span className="sim-tip-phase" data-phase={phase}>{phase === 'Today' || phase === 'Launch' || phase === 'Delivery' ? 'Asking price' : phase + ' price'}</span>
      {lines.map((line, i) => shown[i] && <span key={line.name} className="sim-tip-row" data-second={i > 0 || undefined}>
        {visible.length > 1 && <i>{line.name}</i>}
        <b>{eur(priceOf(line, whole, today))}</b>
      </span>)}
    </div>}
  </div>
}

export default function InvestmentSimulator({ prices, stay, setStay }: StayProps & { prices: ReturnType<typeof usePrices> }) {
  // The villa picked anywhere on the page opens here too; picking one here carries on to the form.
  const picked = units.findIndex(u => u.name === stay.unit)
  const [tab, pickTab] = useState(Math.max(0, picked))
  useEffect(() => { if (picked >= 0) pickTab(t => (t === units.length ? t : picked)) }, [picked])
  const setTab = (i: number) => { pickTab(i); if (i < units.length && units[i].name !== stay.unit) startTransition(() => setStay({ ...stay, unit: units[i].name })) }
  const [plans, setPlans] = useState<Scenario[]>(() => units.map(fresh))
  const [shared, setShared] = useState<number | null>(null)
  const [live, setLive] = useState(false)
  const tabs = useGlide<HTMLDivElement>()
  const stopRow = useGlide<HTMLDivElement>()
  // The tab underline moves at once; the figures below follow in a low-priority render so the tap paints first.
  const view = useDeferredValue(tab)
  const compare = view === units.length
  const verified = prices.state === 'ok'
  const today = prices.data ? schedule.today(prices.data.at) : null
  const lines: Line[] = units.map(unit => {
    const { launch, delivery, price } = pricePoints(prices.data?.units[unit.name], unit)
    return { name: unit.name, launch: launch ?? 0, delivery: delivery ?? 0, price: today === null ? null : price }
  })
  if (!units.length || lines.some(l => !l.launch || l.delivery <= l.launch)) return null
  const stops = stopsFor(today, verified)
  const allowed = (d: number) => today !== null ? clamp(d, 0, end) : d < end / 2 ? 0 : end
  const dayOf = (s: Scenario) => s.day ?? today ?? 0
  const active = compare ? null : view
  const day = compare ? shared ?? today ?? 0 : dayOf(plans[view])
  const shown = lines.map((_, i) => compare || i === view)
  const edit = (i: number, change: Partial<Scenario>) => setPlans(all => all.map((s, j) => j === i ? { ...s, ...change } : s))
  const choose = (d: number) => compare ? setShared(allowed(d)) : edit(view, { day: allowed(d) })
  const results = lines.map((line, i) => {
    const s = plans[i]
    const d = compare ? day : dayOf(s)
    const price = priceOf(line, d, today)
    const deposit = s.deposit === '' ? NaN : Number(s.deposit)
    const resale = s.resale === '' ? NaN : Number(s.resale)
    return { line, s, d, price, ...estimate(price, deposit, resale), chosen: annualAt(price, s.rate) }
  })
  const reset = () => {
    if (compare) { setShared(null); setPlans(units.map(fresh)) }
    else setPlans(all => all.map((s, j) => j === view ? fresh() : s))
  }
  const untouched = compare ? shared === null && plans.every(pristine) : pristine(plans[view])
  const checked = prices.data ? new Date(prices.data.at).toLocaleDateString('en-GB', { timeZone: 'Asia/Makassar', dateStyle: 'medium' }) : null

  return <div id="investment-schema" className="rd rd-mag sim">
    <span id="prices" className="sim-anchor" aria-hidden="true" />
    <div className="rd-wrap">
      <header className="sim-head">
        <h3 className="mag-h mag-h-sub">Investment scheme</h3>
        <div role="radiogroup" aria-label="Villa" className="sim-tabs" ref={tabs}>
          {units.map((villa, i) => <button key={villa.name} type="button" role="radio" aria-checked={tab === i} onClick={() => setTab(i)}>{villa.name}</button>)}
          <button type="button" role="radio" aria-checked={tab === units.length} onClick={() => setTab(units.length)}>Compare</button>
        </div>
      </header>

      <div className="sim-body" data-compare={compare || undefined}>
        <div className="sim-graph">
          <Timeline lines={lines} shown={shown} today={today} verified={verified} day={day} choose={choose} stops={stops} live={setLive} />
          <div className="sim-stops" role="group" aria-label="Milestones" ref={stopRow}>
            {stops.map(s => <button key={s.key} type="button" aria-pressed={day === s.day} onClick={() => choose(s.day)}>
              <span>{s.label}</span>
              {active !== null ? <b><Figure value={priceOf(lines[active], s.day, today)} live={false} /></b> :
                <span className="sim-stop-both">{lines.map((line, i) => <b key={line.name} data-second={i > 0 || undefined}><Figure value={priceOf(line, s.day, today)} live={false} /></b>)}</span>}
            </button>)}
          </div>
          {prices.state === 'checking' && !prices.data && <p className="sim-status" role="status">Checking K-Club prices</p>}
          {prices.state === 'offline' && !prices.data && <p className="sim-status" role="status">K-Club prices unavailable. Launch and delivery prices shown.</p>}
        </div>

        <NumberFlowGroup>
          {active !== null ? <Ledger r={results[active]} today={today} verified={verified} live={live} setLive={setLive}
            change={change => edit(active, change)} /> :
            <div className="sim-compare">
              <div className="sim-cmp-head">
                <span className="sim-label">{whenOf(day, today, verified)}</span>
                {units.map((villa, i) => <button key={villa.name} type="button" onClick={() => setTab(i)} aria-label={'Edit the ' + villa.name + ' scenario'}>{villa.name}</button>)}
              </div>
              {([
                ['Purchase price', (r: Result) => <Figure value={r.price} live={live} />],
                ['Down payment', (r: Result) => r.s.deposit === '' ? <span className="sim-none">None</span> : <Figure value={Number(r.s.deposit)} live={live} />],
                ['Balance to pay', (r: Result) => r.balance === null ? <span className="sim-none">Check</span> : <Figure value={r.balance} live={live} />],
                ['Projected return', (r: Result) => <span className="sim-pct"><NumberFlow value={r.s.rate} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} suffix="%" /></span>],
                ['Return per year', (r: Result) => <Figure value={r.chosen} live={live} />],
                ['Resale price', (r: Result) => r.s.resale === '' ? <span className="sim-none">None</span> : <Figure value={Number(r.s.resale)} live={live} />],
                ['Difference before costs', (r: Result) => r.difference === null ? <span className="sim-none">None</span> :
                  <span data-negative={r.difference < 0 || undefined}><Figure value={r.difference} live={live} sign /></span>],
              ] as const).map(([label, cell]) => <div key={label} className="sim-cmp-row">
                <span className="sim-label">{label}</span>
                {results.map(r => <span key={r.line.name} className="sim-cmp-cell">{cell(r)}</span>)}
              </div>)}
            </div>}
        </NumberFlowGroup>
      </div>

      <div className="sim-costs">
        <h4>Not in these figures</h4>
        <ul>
          {['Notary and legal fees', 'Purchase taxes', 'Furniture and fit-out', 'K-Club’s management fee and the owner’s share of rental income', 'Maintenance once the villa is running'].map(c => <li key={c}>{c}</li>)}
        </ul>
        <p>Ask K-Club which of these the price covers, and get the answer in writing with the documents.</p>
      </div>

      <footer className="sim-foot">
        <div className="rd-actions">
          <a className="rd-button" href="#reserve" onClick={() => { if (active !== null) setStay({ ...stay, unit: units[active].name }) }}>
            {active !== null ? 'Request the ' + units[active].name + ' documents' : 'Request the documents'}
          </a>
          <button type="button" className="sim-reset" onClick={reset} disabled={untouched}>Reset scenario</button>
        </div>
        <p className="sim-fine">Source: cocoon.kclububud.com{checked ? ', checked ' + checked : ''}. Prices before today are K-Club’s past asking prices. Later prices follow its published daily rise up to the delivery price. K-Club’s example uses {eur(example.deposit)} down and a {eur(example.resale)} resale price. The return applies K-Club’s projection of {projection.join('% to ')}% a year to the full purchase price and is not guaranteed. The difference excludes fees, taxes and financing costs. Resale value can fall.</p>
      </footer>
    </div>
  </div>
}

type Result = {
  line: Line; s: Scenario; d: number; price: number; balance: number | null; annual: number[]; difference: number | null; chosen: number
}

function Ledger({ r, today, verified, live, setLive, change }: {
  r: Result; today: number | null; verified: boolean; live: boolean; setLive: (on: boolean) => void; change: (c: Partial<Scenario>) => void
}) {
  const { price, s } = r
  const deposit = s.deposit === '' ? NaN : Number(s.deposit)
  const resale = s.resale === '' ? NaN : Number(s.resale)
  const phase = phaseOf(r.d, today)
  return <div className="sim-ledger">
    <div className="sim-buy">
      <span className="sim-label">Purchase price</span>
      <span className="sim-when" data-phase={phase}>{phase === 'Historical' ? 'Historical, ' + dateOf(r.d) : phase === 'Projected' ? 'Projected, ' + whenOf(r.d, today, verified).toLowerCase() : whenOf(r.d, today, verified)}</span>
      <Figure className="sim-big" value={price} live={live} />
    </div>

    <div className="sim-row">
      <div className="sim-in">
        <label className="sim-label" htmlFor="sim-deposit">Down payment</label>
        <Money id="sim-deposit" label="Down payment" value={s.deposit} change={v => change({ deposit: v })} invalid={r.balance === null} error="sim-deposit-error" />
      </div>
      <div className="sim-out">
        <span className="sim-label">Balance to pay</span>
        {r.balance === null ? <span className="sim-alert" id="sim-deposit-error" role="alert">Enter €0 to {eur(price)}</span> : <Figure value={r.balance} live={live} />}
      </div>
      <Track label="Down payment" value={Number.isFinite(deposit) ? Math.min(deposit, price) : 0} min={0} max={price} step={1000}
        text={eur(Number.isFinite(deposit) ? deposit : 0)} change={v => change({ deposit: String(v) })} live={setLive} />
    </div>

    <div className="sim-row">
      <div className="sim-in">
        <span className="sim-label">Projected return</span>
        <span className="sim-pct"><NumberFlow value={s.rate} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} suffix="%" /></span>
      </div>
      <div className="sim-out">
        <span className="sim-label">Return per year</span>
        <Figure value={r.chosen} live={live} />
      </div>
      <Track label="Projected return" value={s.rate} min={projection[0]} max={projection[1]} step={0.1}
        text={s.rate.toFixed(1) + '%, ' + eur(r.chosen) + ' a year'} change={v => change({ rate: v })} live={setLive} />
      <div className="sim-ends">
        {projection.map((rate, i) => <button key={rate} type="button" aria-pressed={s.rate === rate} onClick={() => change({ rate })}>
          <span>{rate}%</span><Figure value={r.annual[i]} live={live} />
        </button>)}
      </div>
    </div>

    <div className="sim-row">
      <div className="sim-in">
        <label className="sim-label" htmlFor="sim-resale">Resale price</label>
        <Money id="sim-resale" label="Resale price" value={s.resale} change={v => change({ resale: v })} invalid={r.difference === null} error="sim-resale-error" />
      </div>
      <div className="sim-out" data-negative={r.difference !== null && r.difference < 0 || undefined}>
        <span className="sim-label">Difference before costs</span>
        {r.difference === null ? <span className="sim-alert" id="sim-resale-error" role="alert">Enter a resale price</span> : <Figure value={r.difference} live={live} sign />}
      </div>
      <Track label="Resale price" value={Number.isFinite(resale) ? clamp(resale, RESALE.min, RESALE.max) : RESALE.min} min={RESALE.min} max={RESALE.max} step={1000}
        text={eur(Number.isFinite(resale) ? resale : 0)} change={v => change({ resale: String(v) })} live={setLive} />
    </div>
  </div>
}
