import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { animate, useInView } from 'motion/react'
import { eur } from '../Prices'
import { dayWords, priceAt, priceOnDay, schedule } from '../../quote'
import { useReducedMotion } from '../../useScrollRect'

type Prices = { launch: number; delivery: number; price: number | null }

// One villa's asking price on K-Club's schedule: a straight rise from launch to delivery.
// It draws itself in once: a dot climbs from launch to today while its price counts up, then the dashed
// rest of the schedule appears. Pointing at the line previews a day, a click or a drag along it picks that day,
// and the figures beside it follow. Without today's price only launch and delivery can be picked.
export default function PricePath({ prices, today, day, pick, status }: {
  prices: Prices | null; today: number | null; day: number; pick: (d: number) => void; status: string
}) {
  const end = Math.round(schedule.length)
  const box = useRef<HTMLDivElement>(null)
  const tag = useRef<HTMLSpanElement>(null)
  const seen = useInView(box, { once: true, amount: 0.7 })
  const calm = useReducedMotion()
  const [grow, setGrow] = useState(calm ? 1 : 0)
  const [peek, setPeek] = useState<number | null>(null)
  const [size, setSize] = useState({ w: 0, h: 0 })
  const [tagWidth, setTagWidth] = useState(130)
  const press = useRef<{ id: number; x: number; y: number; live: boolean } | null>(null)

  useEffect(() => {
    const el = box.current
    if (!el) return
    const watch = new ResizeObserver(([entry]) => setSize({ w: entry.contentRect.width, h: entry.contentRect.height }))
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  // The climb plays once, the first time the line is well in view, unless someone has already picked a day.
  const run = useRef<ReturnType<typeof animate> | null>(null)
  const started = useRef(false)
  useEffect(() => {
    if (!seen || started.current) return
    started.current = true
    if (calm) { setGrow(1); return }
    run.current = animate(0, 1, { duration: 1.9, delay: 0.2, ease: [0.45, 0, 0.2, 1], onUpdate: setGrow })
  }, [seen, calm])
  useEffect(() => () => run.current?.stop(), [])
  useLayoutEffect(() => {
    const w = tag.current?.offsetWidth
    if (w && Math.abs(w - tagWidth) > 2) setTagWidth(w)
  })

  if (!prices) return <p className="rd-small">{status}</p>
  const stops = today === null ? [0, end] : [0, today, end]
  const ready = grow > 0.999
  const t = (d: number) => d / end
  const along = today === null ? 0 : t(today)
  const shown = peek ?? day
  const at = (d: number) => prices.price !== null && today !== null ? priceAt({ ...prices, price: prices.price }, d, today) : priceOnDay(prices, d)
  const words = dayWords(shown, today, end)
  const onStop = stops.includes(shown)

  // Clicks within a few pixels of launch, today or delivery land on it. Without today's price, only the two ends exist.
  const dayAt = (clientX: number) => {
    const r = box.current!.getBoundingClientRect()
    const x = Math.min(r.width, Math.max(0, clientX - r.left))
    const near = stops.reduce((a, b) => Math.abs(t(b) * r.width - x) < Math.abs(t(a) * r.width - x) ? b : a)
    if (today === null || Math.abs(t(near) * r.width - x) < 16) return near
    return Math.round(x / r.width * end)
  }
  const choose = (d: number) => {
    if (!ready) { started.current = true; run.current?.stop(); setGrow(1) }
    pick(Math.min(end, Math.max(0, d)))
  }
  const step = (by: number) => {
    if (today === null) return choose(by > 0 ? end : 0)
    // Arrow steps stop at today on the way past it.
    const next = day + by
    choose(day < today && next > today || day > today && next < today ? today : next)
  }

  // The day's label sits above and left of its dot, clear of the rising line, or against the left edge near launch.
  const { w, h } = size
  const cx = t(shown) * w, cy = (1 - t(shown)) * h
  const left = Math.max(0, cx - 14 - tagWidth)
  const bottom = Math.min(cy - 14, h * (1 - (left + tagWidth) / w) - 14)
  const crowded = !onStop && t(shown) > 0.74

  return <div ref={box} className="rd-path" data-ready={ready || undefined} tabIndex={0} role="slider"
    aria-label="Purchase price on K-Club's schedule"
    aria-valuemin={0} aria-valuemax={end} aria-valuenow={day}
    aria-valuetext={dayWords(day, today, end) + ', ' + eur(at(day))}
    onKeyDown={event => {
      const jump = event.shiftKey ? 30 : 7
      const keys: Record<string, () => void> = {
        ArrowRight: () => step(jump), ArrowUp: () => step(jump), ArrowLeft: () => step(-jump), ArrowDown: () => step(-jump),
        PageUp: () => step(30), PageDown: () => step(-30), Home: () => choose(0), End: () => choose(end),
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
        setPeek(null)
        choose(dayAt(event.clientX))
        return
      }
      press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, live: false }
    }}
    onPointerMove={(event: PointerEvent<HTMLDivElement>) => {
      const p = press.current
      if (event.pointerType === 'mouse') {
        if (p?.id === event.pointerId) { setPeek(null); choose(dayAt(event.clientX)) }
        else if (ready) setPeek(dayAt(event.clientX))
        return
      }
      if (!p || p.id !== event.pointerId) return
      const dx = event.clientX - p.x, dy = event.clientY - p.y
      // A finger moving up or down scrolls the page. Sideways, it moves along the line.
      if (!p.live && Math.hypot(dx, dy) > 6) {
        if (Math.abs(dy) > Math.abs(dx)) { press.current = null; return }
        p.live = true
        event.currentTarget.setPointerCapture(event.pointerId)
      }
      if (p.live) choose(dayAt(event.clientX))
    }}
    onPointerUp={event => {
      const p = press.current
      if (event.pointerType === 'mouse') { press.current = null; setPeek(dayAt(event.clientX)); return }
      press.current = null
      if (p && !p.live) choose(dayAt(event.clientX))
    }}
    onPointerCancel={() => { press.current = null }}
    onPointerLeave={event => { if (event.pointerType === 'mouse') setPeek(null) }}>
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" y1="100" x2="100" y2="0" className="rd-path-ahead" vectorEffect="non-scaling-stroke" />
      {today !== null && <line x1="0" y1="100" x2={along * grow * 100} y2={100 - along * grow * 100} className="rd-path-done" vectorEffect="non-scaling-stroke" />}
    </svg>
    <span className="rd-path-point" data-point="launch" data-on={day === 0 || undefined} style={{ left: 0, top: '100%' }} aria-hidden="true">
      <i /><span className="rd-path-label"><span>Launch</span><b>{eur(prices.launch)}</b></span>
    </span>
    {today !== null && prices.price !== null &&
      <span className="rd-path-point" data-point="price" data-on={day === today || undefined} aria-hidden="true"
        style={{ left: along * grow * 100 + '%', top: (1 - along * grow) * 100 + '%' }}>
        <i /><span className="rd-path-label"><span>{status === 'ok' ? 'Today' : 'Last verified'}</span><b>{eur(ready ? prices.price : priceOnDay(prices, today * grow))}</b></span>
      </span>}
    <span className="rd-path-point" data-point="delivery" data-on={day === end || undefined} data-hide={crowded || undefined}
      style={{ left: '100%', top: 0 }} aria-hidden="true">
      <i /><span className="rd-path-label"><span>Delivery</span><b>{eur(prices.delivery)}</b></span>
    </span>
    {ready && !onStop && <>
      <span className="rd-path-cursor" data-peek={peek !== null && peek !== day || undefined} style={{ left: cx, top: cy }} aria-hidden="true" />
      <span ref={tag} className="rd-path-tag" style={{ left, top: bottom }} aria-hidden="true">
        <span>{words}</span><b>{eur(at(shown))}</b>
      </span>
    </>}
    {ready && onStop && peek !== null && peek !== day &&
      <span className="rd-path-cursor" data-peek style={{ left: cx, top: cy }} aria-hidden="true" />}
  </div>
}
