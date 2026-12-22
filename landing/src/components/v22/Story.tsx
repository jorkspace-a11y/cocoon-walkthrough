// K-Club Ubud today, the master plan and the wellness. Techniques from 21st.dev, rebuilt in the site's own type:
// - Shared Element Gallery (@jahed, id 11979): one photo flies between its thumbnail, the stage and full screen
//   (motion layoutId), with Escape, arrows and drag down to close.
// - Expanded Map (@dev.shejanmahamud, id 21986) and Location Map (@gamma_ui, id 10422): a plan that zooms to a place
//   and back to the whole view.
import { useCallback, useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react'
import { AnimatePresence, LayoutGroup, animate, motion, useMotionValue, useMotionValueEvent, useTransform } from 'motion/react'
import NumberFlow from '@number-flow/react'
import { useReducedMotion } from '../../useScrollRect'
import { Lens, useFinePointer, useSeen } from '../redesign/interactive'
import { floors, places, story, type Photo } from './content'

const EASE = [0.2, 0.75, 0.22, 1] as const
const spring = { type: 'spring', stiffness: 320, damping: 34, mass: 1 } as const

function Img({ photo, className, sizes, eager }: { photo: Photo; className?: string; sizes?: string; eager?: boolean }) {
  return <img src={photo.src} srcSet={photo.srcSet} sizes={sizes} width={photo.w} height={photo.h} alt={photo.alt}
    className={className} loading={eager ? 'eager' : 'lazy'} decoding="async" draggable={false} />
}

// Lock the page behind a full-screen view without moving it.
function useLock(on: boolean) {
  useEffect(() => {
    if (!on) return
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    return () => { root.style.overflow = before }
  }, [on])
}

export function Story22() {
  const [active, setActive] = useState(0)
  const [open, setOpen] = useState(false)
  const calm = useReducedMotion()
  useLock(open)
  const shot = story[active]
  const step = useCallback((by: number) => setActive(a => (a + by + story.length) % story.length), [])
  useEffect(() => {
    if (!open) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
      if (e.key === 'ArrowRight') step(1)
      if (e.key === 'ArrowLeft') step(-1)
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [open, step])
  const t = calm ? { duration: 0 } : spring
  return <section id="story" className="v22 st">
    <LayoutGroup id="story">
      <div className="st-grid">
        <h2 className="st-h">K-Club<br />Ubud</h2>
        <div className="st-text">
          <p>The founders of K-Club Ubud wanted guests to walk barefoot through the resort. They built the villas among the trees.</p>
          <p>Footpaths lead to the yoga shala, Akar Restaurant and Mekar Jungle Spa.</p>
          <a className="v22-link" href="#plot-map">Walk the grounds</a>
        </div>
        <button type="button" className="st-stage" data-cursor="Open" aria-label={`Open the photo of ${shot.label} full screen`} onClick={() => setOpen(true)}>
          {!open && <motion.img key={shot.id} layoutId={`story-${shot.id}`} src={shot.src} width={shot.w} height={shot.h} alt={shot.alt}
            decoding="async" loading="lazy" draggable={false} transition={t} />}
        </button>
        <div className="st-thumbs" role="group" aria-label="Places at K-Club Ubud">
          {story.map((s, i) => i !== active && <button key={s.id} type="button" onClick={() => setActive(i)} aria-label={`Show ${s.label}`}>
            <span className="st-thumb">
              <motion.img layoutId={`story-${s.id}`} src={s.src} alt="" width={s.w} height={s.h} loading="lazy" decoding="async" draggable={false} transition={t} />
            </span>
            <span className="st-thumb-name" aria-hidden="true">{s.label}</span>
          </button>)}
        </div>
      </div>
      <AnimatePresence>
        {open && <motion.div className="st-full" role="dialog" aria-modal="true" aria-label={shot.label}
          initial={{ backgroundColor: 'rgba(8,8,8,0)' }} animate={{ backgroundColor: 'rgba(8,8,8,0.96)' }} exit={{ backgroundColor: 'rgba(8,8,8,0)' }}
          transition={{ duration: calm ? 0 : 0.3 }} onClick={() => setOpen(false)}>
          <motion.img key={shot.id} layoutId={`story-${shot.id}`} src={shot.src} width={shot.w} height={shot.h} alt={shot.alt} draggable={false}
            drag={calm ? false : 'y'} dragConstraints={{ top: 0, bottom: 0 }} dragElastic={0.7} transition={t}
            onDragEnd={(_, info) => { if (Math.abs(info.offset.y) > 90 || Math.abs(info.velocity.y) > 400) setOpen(false) }}
            onClick={e => e.stopPropagation()} />
          <div className="st-full-bar" onClick={e => e.stopPropagation()}>
            <span>{shot.label}</span>
            <button type="button" onClick={() => step(-1)} aria-label="Previous photo">Previous</button>
            <button type="button" onClick={() => step(1)} aria-label="Next photo">Next</button>
            <button type="button" onClick={() => setOpen(false)} autoFocus>Close</button>
          </div>
        </motion.div>}
      </AnimatePresence>
    </LayoutGroup>
  </section>
}

// ---------------------------------------------------------------------------------------------------------------
// The master plan: drag, pinch, ctrl or cmd + wheel, double click, the keyboard or the buttons zoom and move it.
// A plain wheel or a one-finger swipe on the whole plan scrolls the page, so the plan never holds the visitor.
const MAX = 2.4
export function Grounds22() {
  const frame = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState<number | null>(null)
  const [zoomed, setZoomed] = useState(false)
  const calm = useReducedMotion()
  const fine = useFinePointer()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const k = useMotionValue(1)
  const inverse = useTransform(k, v => 1 / v)
  useMotionValueEvent(k, 'change', v => setZoomed(v > 1.02))
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ d: number; k: number } | null>(null)

  const size = () => { const r = frame.current!.getBoundingClientRect(); return { w: r.width, h: r.height, r } }
  const clampTo = (nx: number, ny: number, nk: number) => {
    const { w, h } = size()
    return [Math.min(0, Math.max(w - w * nk, nx)), Math.min(0, Math.max(h - h * nk, ny)), nk] as const
  }
  const go = (nx: number, ny: number, nk: number, smooth = true) => {
    const [cx, cy, ck] = clampTo(nx, ny, Math.min(MAX, Math.max(1, nk)))
    const opts = calm || !smooth ? { duration: 0 } : { duration: 0.75, ease: EASE }
    animate(x, cx, opts); animate(y, cy, opts); animate(k, ck, opts)
  }
  // Zoom by a factor around a point of the frame (px from its top left).
  const zoomAt = (f: number, px: number, py: number, smooth = true) => {
    const nk = Math.min(MAX, Math.max(1, k.get() * f))
    const ratio = nk / k.get()
    go(px - (px - x.get()) * ratio, py - (py - y.get()) * ratio, nk, smooth)
  }
  const whole = () => { setActive(null); go(0, 0, 1) }
  const focus = (i: number) => {
    setActive(i)
    const { w, h } = size()
    const nk = Math.max(2, k.get())
    go(w / 2 - (places[i].x / 100) * w * nk, h / 2 - (places[i].y / 100) * h * nk, nk)
  }

  // ctrl or cmd + wheel (and trackpad pinch, which Chrome and Safari send the same way) zooms at the pointer.
  useEffect(() => {
    const el = frame.current!
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      const r = el.getBoundingClientRect()
      zoomAt(Math.exp(-e.deltaY * 0.01), e.clientX - r.left, e.clientY - r.top, false)
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  })

  const down = (e: ReactPointerEvent) => {
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), k: k.get() }
    }
    if (k.get() > 1.02 || pointers.current.size === 2) e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: ReactPointerEvent) => {
    const last = pointers.current.get(e.pointerId)
    if (!last) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2 && pinch.current) {
      const [a, b] = [...pointers.current.values()]
      const { r } = size()
      const nk = pinch.current.k * Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.d
      zoomAt(nk / k.get(), (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, false)
      return
    }
    if (k.get() <= 1.02) return
    const [cx, cy] = clampTo(x.get() + e.clientX - last.x, y.get() + e.clientY - last.y, k.get())
    x.set(cx); y.set(cy)
  }
  const up = (e: ReactPointerEvent) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
  }
  const key = (e: React.KeyboardEvent) => {
    const { w, h } = size()
    const pan = { ArrowLeft: [80, 0], ArrowRight: [-80, 0], ArrowUp: [0, 80], ArrowDown: [0, -80] }[e.key]
    if (pan) { e.preventDefault(); go(x.get() + pan[0], y.get() + pan[1], k.get()) }
    else if (e.key === '+' || e.key === '=') { e.preventDefault(); zoomAt(1.5, w / 2, h / 2) }
    else if (e.key === '-') { e.preventDefault(); zoomAt(1 / 1.5, w / 2, h / 2) }
    else if (e.key === '0' || e.key === 'Escape') whole()
  }
  // Keep the view inside the frame when the window changes size.
  // The observer reports once on start; only real size changes after that re-clamp, so a zoom in flight is never cut short.
  useEffect(() => {
    let first = true
    const ro = new ResizeObserver(() => { if (first) first = false; else go(x.get(), y.get(), k.get(), false) })
    ro.observe(frame.current!)
    return () => ro.disconnect()
  }, [])

  const place = active === null ? null : places[active]
  return <section id="plot-map" className="v22 gr" aria-labelledby="gr-h">
    <div className="gr-head">
      <h2 id="gr-h" className="gr-h">The grounds</h2>
      <p className="gr-key" aria-hidden="true"><i className="gr-dot" /> Open now <i className="gr-dot" data-planned /> Planned</p>
    </div>
    <div className="gr-wrap">
    <div className="gr-frame" ref={frame} tabIndex={0} data-zoomed={zoomed || undefined} data-cursor={fine ? (zoomed ? 'Drag' : 'Zoom') : undefined}
      aria-label="Master plan of K-Club Ubud. Plus and minus zoom, the arrow keys move, zero shows the whole resort."
      onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
      onDoubleClick={e => { const r = e.currentTarget.getBoundingClientRect(); zoomAt(1.8, e.clientX - r.left, e.clientY - r.top) }}
      onKeyDown={key}>
      <motion.div className="gr-layer" style={{ x, y, scale: k }}>
        <img src="./assets/project/map.webp" width={1371} height={1028} alt="Aerial plan of K-Club Ubud between rice fields and forest" loading="lazy" decoding="async" draggable={false} />
        {places.map((p, i) => <motion.button key={p.name} type="button" className="gr-pin" style={{ left: p.x + '%', top: p.y + '%', scale: inverse }}
          aria-label={p.name} aria-pressed={active === i} data-planned={p.planned || undefined} data-side={p.x > 70 ? 'left' : 'right'}
          onPointerDown={e => e.stopPropagation()} onDoubleClick={e => e.stopPropagation()} onClick={() => focus(i)}>
          <i className="gr-dot" data-planned={p.planned || undefined} />
          <span>{p.name}</span>
        </motion.button>)}
      </motion.div>
    </div>
      <div className="gr-tools" onPointerDown={e => e.stopPropagation()} onDoubleClick={e => e.stopPropagation()}>
        <button type="button" aria-label="Zoom in" onClick={() => { const { w, h } = size(); zoomAt(1.5, w / 2, h / 2) }}>+</button>
        <button type="button" aria-label="Zoom out" onClick={() => { const { w, h } = size(); zoomAt(1 / 1.5, w / 2, h / 2) }}>−</button>
        <button type="button" className="gr-whole" onClick={whole} disabled={!zoomed && active === null}>Whole resort</button>
      </div>
      <AnimatePresence mode="wait">
        {place && <motion.div key={place.name} className="gr-info" data-side={place.x > 55 ? 'left' : 'right'} aria-live="polite"
          initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8, transition: { duration: calm ? 0 : 0.15 } }} transition={{ duration: calm ? 0 : 0.35, ease: EASE }}
          onPointerDown={e => e.stopPropagation()}>
          {place.photo && <Img photo={place.photo} sizes="(max-width: 820px) 100vw, 26vw" />}
          <div className="gr-info-text">
            <h3>{place.name}</h3>
            <p><b>{place.planned ? 'Planned.' : 'Open now.'}</b> {place.text}</p>
            {place.name === 'The wellness' && <a className="v22-link" href="#wellness">Floor by floor</a>}
            {place.name === 'Cocoon villas' && <a className="v22-link" href="#units">The two villas</a>}
          </div>
        </motion.div>}
      </AnimatePresence>
    </div>
    <div className="gr-index" role="group" aria-label="Places on the plan">
      {places.map((p, i) => <button key={p.name} type="button" aria-pressed={active === i} data-planned={p.planned || undefined} onClick={() => focus(i)}>
        {p.name}{p.planned && <em> planned</em>}
      </button>)}
    </div>
  </section>
}

// ---------------------------------------------------------------------------------------------------------------
// The wellness: what K-Club plans, why it matters to an owner, and the building floor by floor. The floors are
// drawn as a section through the building: pick one and its rooms show, a second room through the lens.
export function Wellness22() {
  const [level, setLevel] = useState(0)
  const calm = useReducedMotion()
  const fine = useFinePointer()
  const [facts, seen] = useSeen<HTMLDListElement>()
  const f = floors[level]
  const photo = (code: string) => `./photos/wellness-${code}.webp`
  return <section id="wellness" className="v22 wl" aria-labelledby="wl-h">
    <div className="wl-open">
      <img src="./photos/wellness.webp" width={1800} height={1013} loading="lazy" decoding="async" draggable={false}
        alt="The wellness as K-Club plans it: four floors of terraces above a pool deck in the jungle" />
      <div className="wl-open-text">
        <h2 id="wl-h" className="wl-h">The wellness</h2>
        <p>K-Club plans the wellness inside the resort, on the same grounds as the Cocoon plots: four floors of pools, dining, recovery and treatment rooms.</p>
        <p>K-Club’s rental projection for the villas assumes guests who come for it.</p>
      </div>
    </div>
    <dl className="wl-facts" ref={facts}>
      <div><dd><NumberFlow value={seen ? 19 : 0} /></dd><dt>Cocoon villas planned</dt></div>
      <div><dd><NumberFlow value={seen ? 3.4 : 0} format={{ minimumFractionDigits: 1, maximumFractionDigits: 1 }} /></dd><dt>hectares of resort</dt></div>
      <div><dd><NumberFlow value={seen ? 4 : 0} /></dd><dt>floors of wellness</dt></div>
    </dl>
    <div className="wl-floors">
      <div className="wl-section" role="group" aria-label="Floors of the wellness, top floor first">
        {[...floors.keys()].reverse().map(i => <button key={i} type="button" aria-pressed={level === i}
          onPointerEnter={e => e.pointerType === 'mouse' && setLevel(i)} onFocus={() => setLevel(i)} onClick={() => setLevel(i)}>
          <span className="wl-level">Level {i + 1}</span>
          <span className="wl-name">{floors[i].name}</span>
          <span className="wl-more" aria-hidden={level !== i}><span>{floors[i].text}</span></span>
        </button>)}
      </div>
      <figure className="wl-photo" data-cursor={fine ? 'Look' : undefined}>
        <Lens src={photo(f.b)} alt="" active under={
          <AnimatePresence initial={false}>
            <motion.img key={f.a} src={photo(f.a)} alt={`Level ${level + 1} of the wellness: ${f.name.toLowerCase()}`} loading="lazy" draggable={false}
              initial={{ clipPath: 'inset(0 0 100% 0)' }} animate={{ clipPath: 'inset(0 0 0% 0)' }} exit={{ opacity: 1 }}
              transition={{ duration: calm ? 0 : 0.7, ease: EASE }} />
          </AnimatePresence>} />
      </figure>
    </div>
  </section>
}
