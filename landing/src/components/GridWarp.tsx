import { useEffect, useRef, useState, type ReactNode } from 'react'

// The title read through a coarse grid that the pointer drags. Each cell moves as a solid block, so letters shear into
// stepped slices along the pointer's path and knit back together behind it. Mouse only, and off for reduced motion.
export default function GridWarp({ children, rows = 5, cols = 12 }: { children: ReactNode; rows?: number; cols?: number }) {
  const box = useRef<HTMLSpanElement>(null)
  const [on] = useState(() => matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches)

  useEffect(() => {
    const el = box.current
    if (!on || !el) return
    const cells = [...el.querySelectorAll<HTMLElement>('[data-cell]')]
    const off = cells.map(() => ({ x: 0, y: 0 }))
    let last: { x: number; y: number } | null = null
    let raf = 0
    const tick = () => {
      let moving = false
      cells.forEach((c, i) => {
        const o = off[i]
        o.x *= 0.9
        o.y *= 0.9
        if (Math.abs(o.x) + Math.abs(o.y) > 0.3) moving = true
        else o.x = o.y = 0
        c.style.transform = `translate(${Math.round(o.x)}px,${Math.round(o.y)}px)`
      })
      raf = moving ? requestAnimationFrame(tick) : 0
    }
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      const prev = last
      last = { x: e.clientX, y: e.clientY }
      if (!prev || e.clientY < r.top - r.height || e.clientY > r.bottom + r.height) return
      const vx = e.clientX - prev.x, vy = e.clientY - prev.y
      const cw = r.width / cols, ch = r.height / rows, reach = 2 * (1.3 * Math.max(cw, ch)) ** 2
      cells.forEach((_, i) => {
        const cx = r.left + ((i % cols) + 0.5) * cw, cy = r.top + (Math.floor(i / cols) + 0.5) * ch
        const w = Math.exp(-((cx - e.clientX) ** 2 + (cy - e.clientY) ** 2) / reach)
        off[i].x = Math.max(-cw * 1.5, Math.min(cw * 1.5, off[i].x + vx * w * 0.9))
        off[i].y = Math.max(-ch, Math.min(ch, off[i].y + vy * w * 0.5))
      })
      if (!raf) raf = requestAnimationFrame(tick)
    }
    addEventListener('pointermove', move, { passive: true })
    return () => {
      removeEventListener('pointermove', move)
      cancelAnimationFrame(raf)
    }
  }, [on, rows, cols])

  if (!on) return <>{children}</>
  const pct = (n: number) => `calc(${n}% - 0.5px)`
  return (
    <span ref={box} className="relative block">
      <span className="invisible block">{children}</span>
      {Array.from({ length: rows * cols }, (_, i) => {
        const r = Math.floor(i / cols), c = i % cols
        return (
          <span
            key={i}
            data-cell
            className="absolute inset-0 block will-change-transform"
            style={{ clipPath: `inset(${pct((r / rows) * 100)} ${pct(100 - ((c + 1) / cols) * 100)} ${pct(100 - ((r + 1) / rows) * 100)} ${pct((c / cols) * 100)})` }}
          >
            {children}
          </span>
        )
      })}
    </span>
  )
}
