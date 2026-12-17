import { useEffect, useRef, useState } from 'react'
import { property } from '../property'
import { calm, useScrollRect } from '../useScrollRect'
import Focus from './Focus'

const ring = property.ring

// Pictures round a ring you stand inside. Scrolling past turns it a little; dragging or the arrows turn it to any picture.
export default function Ring() {
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLElement | null)[]>([])
  const scroll = useRef(0)
  const turn = useRef({ now: 0, to: 0 })
  const drag = useRef<{ x: number; at: number } | null>(null)
  const raf = useRef(0)
  const [front, setFront] = useState(0)
  const shots = ring?.shots ?? []
  const step = 360 / Math.max(1, shots.length)

  const paint = () => {
    const el = stage.current
    if (!el) return
    const w = el.clientWidth
    const radius = Math.max(360, w * 0.75)
    const angle = turn.current.now + scroll.current
    let best = 0, bestAbs = 999
    cards.current.forEach((c, i) => {
      if (!c) return
      const rel = ((((i * step + angle) % 360) + 540) % 360) - 180
      const a = Math.abs(rel)
      if (a < bestAbs) [best, bestAbs] = [i, a]
      c.style.transform = `translate(-50%, -50%) translateZ(${radius * 0.62}px) rotateY(${rel}deg) translateZ(${-radius}px)`
      c.style.opacity = String(Math.max(0, Math.min(1, 1.6 - a / 55)))
      c.style.filter = a > 20 ? `brightness(${Math.max(0.35, 1 - a / 110)})` : ''
      c.style.visibility = a > 95 ? 'hidden' : 'visible'
    })
    setFront(best)
  }
  const animate = () => {
    const t = turn.current
    t.now += (t.to - t.now) * (calm() ? 1 : 0.12)
    paint()
    raf.current = Math.abs(t.to - t.now) > 0.05 ? requestAnimationFrame(animate) : 0
  }
  const go = (to: number) => {
    turn.current.to = to
    if (!raf.current) raf.current = requestAnimationFrame(animate)
  }
  const snap = () => go(Math.round((turn.current.to + scroll.current) / step) * step - scroll.current)

  useScrollRect(section, (r) => {
    scroll.current = calm() ? 0 : -((innerHeight - r.top) / (innerHeight + r.height) - 0.5) * step * 1.5
    paint()
  })
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  if (!ring || !shots.length) return null
  const by = (n: number) => go(Math.round((turn.current.to + scroll.current) / step) * step - scroll.current - n * step)

  return (
    <section id="inside" ref={section} className="relative z-20 pt-28 pb-16 bg-[#0a0a0a] overflow-hidden">
      <Focus line={ring.heading} italic={ring.italic} className="px-6 md:px-10 text-[clamp(2.75rem,7vw,6rem)] leading-[0.9] tracking-[-0.02em] text-white" />
      <div
        ref={stage}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${ring.heading} ${ring.italic}`}
        className="relative mt-6 h-[clamp(340px,62vh,640px)] [perspective:1000px] cursor-grab active:cursor-grabbing touch-pan-y select-none"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId)
          drag.current = { x: e.clientX, at: turn.current.to }
        }}
        onPointerMove={(e) => {
          if (!drag.current) return
          go(drag.current.at + ((e.clientX - drag.current.x) / e.currentTarget.clientWidth) * 120)
        }}
        onLostPointerCapture={() => {
          drag.current = null
          snap()
        }}
      >
        <div className="absolute inset-0 [transform-style:preserve-3d]">
          {shots.map((s, i) => (
            <figure
              key={s.photo}
              ref={(el) => {
                cards.current[i] = el
              }}
              aria-hidden={i !== front}
              className="absolute left-1/2 top-1/2 w-[min(80vw,760px)] aspect-[4/5] sm:aspect-[16/10] [backface-visibility:hidden]"
            >
              <img src={s.photo} alt={s.alt} draggable={false} loading="lazy" className="size-full object-cover rounded-md" />
            </figure>
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-center justify-between gap-6 px-6 md:px-10">
        <p aria-live="polite" className="text-[clamp(1.75rem,3vw,2.75rem)] leading-none text-white" style={{ fontFamily: 'var(--font-display)' }}>
          {shots[front].name}
        </p>
        <div className="flex gap-2">
          {[['Previous picture', -1, 'M10 3.5 5.5 8l4.5 4.5'], ['Next picture', 1, 'M6 3.5 10.5 8 6 12.5']].map(([label, n, d]) => (
            <button
              key={label}
              type="button"
              aria-label={label as string}
              onClick={() => by(n as number)}
              className="grid place-items-center size-12 rounded-md border border-white/40 text-white hover:bg-white hover:text-[#0a0a0a] transition-colors duration-200"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d={d as string} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
