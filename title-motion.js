// Shared by the landing page and the standalone Elegant Cocoon walkthrough.
// Expand adjacent clipping edges by half a pixel to avoid hairlines.
const pct = n => `calc(${n}% - 0.5px)`
export function cellInset(i, rows, cols) {
  const r = Math.floor(i / cols), c = i % cols
  return `inset(${pct((r / rows) * 100)} ${pct(100 - ((c + 1) / cols) * 100)} ${pct(100 - ((r + 1) / rows) * 100)} ${pct((c / cols) * 100)})`
}

// The hero tracks the pointer across the screen. Local headings request
// temporary slices on first movement and release them as the spring settles.
export function trackType(el, rows, cols, setSlicing) {
  const local = Boolean(setSlicing)
  let cells = []
  const off = Array.from({ length: rows * cols }, () => ({ x: 0, y: 0 }))
  let last = null
  let touchId = null
  let dragging = false
  let raf = 0

  const start = (e) => {
    if (e.pointerType !== 'touch' || !e.isPrimary) return
    if (local && e.isTrusted) el.setPointerCapture(e.pointerId)
    touchId = e.pointerId
    dragging = false
    last = { x: e.clientX, y: e.clientY }
  }
  const end = (e) => {
    if (e.pointerId !== touchId) return
    touchId = null
    last = null
  }
  // Preserve the original 60 Hz spring even on slower frames or 120 Hz screens.
  let lastFrame = 0
  const tick = (time) => {
    if (!cells.length) {
      cells = [...el.querySelectorAll('[data-cell]')]
      if (!cells.length) {
        raf = requestAnimationFrame(tick)
        return
      }
    }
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
    if (!moving) {
      el.removeAttribute('data-moving')
      if (local) {
        cells = []
        setSlicing(false)
      }
    }
    raf = moving ? requestAnimationFrame(tick) : 0
  }
  const move = (e) => {
    if (document.documentElement.hasAttribute('data-reduced-motion')) return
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
    off.forEach((_, i) => {
      const cx = r.left + ((i % cols) + 0.5) * cw, cy = r.top + (Math.floor(i / cols) + 0.5) * ch
      const w = Math.exp(-((cx - e.clientX) ** 2 + (cy - e.clientY) ** 2) / reach)
      off[i].x = Math.max(-cw * 1.5, Math.min(cw * 1.5, off[i].x + vx * w * 0.9))
      off[i].y = Math.max(-ch, Math.min(ch, off[i].y + vy * w * 0.5))
    })
    if (!raf) {
      lastFrame = 0
      if (local) setSlicing(true)
      el.setAttribute('data-moving', '')
      raf = requestAnimationFrame(tick)
    }
  }
  el.addEventListener('pointerdown', start, { passive: true })
  const leave = () => { if (touchId === null) last = null }
  if (local) {
    el.addEventListener('pointermove', move, { passive: true })
    el.addEventListener('pointerleave', leave)
  } else addEventListener('pointermove', move, { passive: true })
  addEventListener('pointerup', end)
  addEventListener('pointercancel', end)
  return () => {
    el.removeEventListener('pointerdown', start)
    el.removeEventListener('pointermove', move)
    el.removeEventListener('pointerleave', leave)
    removeEventListener('pointermove', move)
    removeEventListener('pointerup', end)
    removeEventListener('pointercancel', end)
    cancelAnimationFrame(raf)
    el.removeAttribute('data-moving')
  }
}
