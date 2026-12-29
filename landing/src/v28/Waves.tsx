import { useEffect, useRef } from 'react'
import { useReducedMotion } from '../useScrollRect'
import { scrolling } from './scrolling'

// Thin lines on black that ripple away from the pointer, after "Wave Lines" on 21st.dev (@balick), drawn by hand on a
// 2D canvas in the site's cream. Runs only while on screen. With Reduce motion the lines stay still.
export default function Waves() {
  const ref = useRef<HTMLCanvasElement>(null)
  const quiet = useReducedMotion()
  useEffect(() => {
    const c = ref.current
    const host = c?.parentElement
    const g = c?.getContext('2d')
    if (!c || !host || !g) return
    let w = 0, h = 0, raf = 0, frame = 0, on = false
    let mx = -9999, my = -9999, tx = -9999, ty = -9999
    const size = () => {
      const r = c.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2)
      w = r.width; h = r.height; c.width = Math.round(w * d); c.height = Math.round(h * d); g.setTransform(d, 0, 0, d, 0, 0)
    }
    const draw = () => {
      g.clearRect(0, 0, w, h)
      const gap = h > 420 ? 16 : 11, n = Math.ceil(h / gap) + 4, t = frame * 0.006
      for (let i = -2; i < n; i++) {
        const y0 = i * gap
        g.beginPath()
        for (let x = 0; x <= w; x += 6) {
          const k = Math.exp(-(((x - mx) ** 2) / (2 * 150 ** 2) + ((y0 - my) ** 2) / (2 * 90 ** 2)))
          const y = y0 + Math.sin(x * 0.012 + i * 0.42 + t) * 3.2 + Math.sin(x * 0.004 - i * 0.2 - t * 0.6) * 6 - k * 30 * Math.sin((x - mx) * 0.028 + 1.2)
          if (x) g.lineTo(x, y); else g.moveTo(x, y)
        }
        const near = my < -999 ? 0 : Math.exp(-((y0 - my) ** 2) / (2 * 110 ** 2))
        g.strokeStyle = `rgba(244,241,232,${0.07 + near * 0.18})`
        g.lineWidth = 1
        g.stroke()
      }
    }
    const loop = (now: number) => {
      raf = 0
      if (!scrolling(now)) {
        mx += (tx - mx) * 0.12; my += (ty - my) * 0.12
        if (tx < -999) { mx = tx; my = ty }
        frame++
        draw()
      }
      if (on) raf = requestAnimationFrame(loop)
    }
    const move = (e: PointerEvent) => {
      const r = c.getBoundingClientRect()
      tx = e.clientX - r.left; ty = e.clientY - r.top
      if (mx < -999) { mx = tx; my = ty }
      if (quiet) { mx = tx; my = ty; draw() }
    }
    const leave = () => { tx = ty = -9999; if (quiet) { mx = my = -9999; draw() } }
    const seen = new IntersectionObserver(([e]) => {
      on = e.isIntersecting && !quiet
      if (on && !raf) raf = requestAnimationFrame(loop)
      if (!on) draw()
    })
    const resized = new ResizeObserver(() => { size(); draw() })
    size(); draw()
    seen.observe(c); resized.observe(c)
    host.addEventListener('pointermove', move)
    host.addEventListener('pointerleave', leave)
    return () => {
      on = false; cancelAnimationFrame(raf); seen.disconnect(); resized.disconnect()
      host.removeEventListener('pointermove', move); host.removeEventListener('pointerleave', leave)
    }
  }, [quiet])
  return <canvas ref={ref} className="v-waves" aria-hidden="true" />
}
