import { useEffect, useRef, type ReactNode } from 'react'
import { useReducedMotion } from '../useScrollRect'

// The title read through a coarse grid that the pointer drags. Each cell moves as a solid block, so letters shear into
// stepped slices along the pointer's path and knit back together behind it. Touch drags use the same motion as a mouse.
export default function GridWarp({ children, rows = 5, cols = 12 }: { children: ReactNode; rows?: number; cols?: number }) {
  const box = useRef<HTMLSpanElement>(null)
  const on = !useReducedMotion()

  useEffect(() => {
    const el = box.current
    if (!on || !el) return
    const cells = [...el.querySelectorAll<HTMLElement>('[data-cell]')]
    const off = cells.map(() => ({ x: 0, y: 0 }))
    let last: { x: number; y: number } | null = null
    let touchId: number | null = null
    let dragging = false
    let raf = 0

    const start = (e: PointerEvent) => {
      if (e.pointerType !== 'touch' || !e.isPrimary) return
      touchId = e.pointerId
      dragging = false
      last = { x: e.clientX, y: e.clientY }
    }
    const end = (e: PointerEvent) => {
      if (e.pointerId !== touchId) return
      touchId = null
      last = null
    }
    // Preserve the original 60 Hz spring even on slower frames or 120 Hz screens.
    let lastFrame = 0
    const tick = (time: number) => {
      const decay = lastFrame ? Math.pow(0.9, (time - lastFrame) * 60 / 1000) : 0.9
      lastFrame = time
      let moving = false
      cells.forEach((c, i) => {
        const o = off[i]
        o.x *= decay
        o.y *= decay
        if (Math.abs(o.x) + Math.abs(o.y) > 0.3) moving = true
        else o.x = o.y = 0
        c.style.transform = `translate(${Math.round(o.x)}px,${Math.round(o.y)}px)`
      })
      if (!moving) el.removeAttribute('data-moving')
      raf = moving ? requestAnimationFrame(tick) : 0
    }
    const move = (e: PointerEvent) => {
      if (e.pointerType === 'touch' ? e.pointerId !== touchId : touchId !== null) return
      const prev = last
      if (!prev) {
        last = { x: e.clientX, y: e.clientY }
        return
      }
      const vx = e.clientX - prev.x, vy = e.clientY - prev.y
      if (touchId !== null && !dragging) {
        // A small vertical wobble can precede a sideways drag. The browser
        // sends pointercancel once it actually takes over vertical scrolling.
        if (Math.abs(vx) < 5 || Math.abs(vy) >= Math.abs(vx)) return
        dragging = true
      }
      last = { x: e.clientX, y: e.clientY }
      const r = el.getBoundingClientRect()
      if (e.clientY < r.top - r.height || e.clientY > r.bottom + r.height) return
      const cw = r.width / cols, ch = r.height / rows, reach = 2 * (1.3 * Math.max(cw, ch)) ** 2
      cells.forEach((_, i) => {
        const cx = r.left + ((i % cols) + 0.5) * cw, cy = r.top + (Math.floor(i / cols) + 0.5) * ch
        const w = Math.exp(-((cx - e.clientX) ** 2 + (cy - e.clientY) ** 2) / reach)
        off[i].x = Math.max(-cw * 1.5, Math.min(cw * 1.5, off[i].x + vx * w * 0.9))
        off[i].y = Math.max(-ch, Math.min(ch, off[i].y + vy * w * 0.5))
      })
      if (!raf) {
        lastFrame = 0
        el.setAttribute('data-moving', '')
        raf = requestAnimationFrame(tick)
      }
    }
    el.addEventListener('pointerdown', start, { passive: true })
    addEventListener('pointermove', move, { passive: true })
    addEventListener('pointerup', end)
    addEventListener('pointercancel', end)
    return () => {
      el.removeEventListener('pointerdown', start)
      removeEventListener('pointermove', move)
      removeEventListener('pointerup', end)
      removeEventListener('pointercancel', end)
      cancelAnimationFrame(raf)
    }
  }, [on, rows, cols])

  if (!on) return <>{children}</>
  const pct = (n: number) => `calc(${n}% - 0.5px)`
  return (
    <span ref={box} className="title-warp relative block select-none" style={{ touchAction: 'pan-y pinch-zoom' }}>
      <span className="invisible block">{children}</span>
      {Array.from({ length: rows * cols }, (_, i) => {
        const r = Math.floor(i / cols), c = i % cols
        return (
          <span
            key={i}
            data-cell
            className="pointer-events-none absolute inset-0 block will-change-transform"
            style={{ clipPath: `inset(${pct((r / rows) * 100)} ${pct(100 - ((c + 1) / cols) * 100)} ${pct(100 - ((r + 1) / rows) * 100)} ${pct((c / cols) * 100)})` }}
          >
            {children}
          </span>
        )
      })}
    </span>
  )
}
