// Pointer-driven pieces, adapted from 21st.dev and restyled with the site's own fonts and colours:
// - CursorLabel: https://21st.dev/@anasaran05/components/label-cursor
// - Compare: https://21st.dev/@diceui/components/compare-slider with the switch of https://21st.dev/@ibrandify/components/before-after-comparison
// - Tilt: https://21st.dev/@ibelick/components/tilt
// - Lens: https://21st.dev/@jatin-yadav05/components/image-reveal
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { animate, motion, useInView, useMotionTemplate, useMotionValue, useSpring, useTransform, type MotionValue } from 'motion/react'
import { useGlide } from './modules'
// The site's own motion switch (Reduce motion button), not the system setting alone: the button shows when the system asks for less motion.
import { useReducedMotion } from '../../useScrollRect'

export function useFinePointer() {
  const [fine, setFine] = useState(() => typeof matchMedia !== 'undefined' && matchMedia('(hover: hover) and (pointer: fine)').matches)
  useEffect(() => {
    const query = matchMedia('(hover: hover) and (pointer: fine)')
    const change = () => setFine(query.matches)
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])
  return fine
}

// A dot that follows the mouse and grows into a word over anything marked data-cursor="Word".
// Mouse only, and off when the visitor asks for less motion.
export function CursorLabel() {
  const fine = useFinePointer()
  const calm = useReducedMotion()
  const on = fine && !calm
  const [label, setLabel] = useState<string | null>(null)
  const [shown, setShown] = useState(false)
  const rx = useMotionValue(-100)
  const ry = useMotionValue(-100)
  const x = useSpring(rx, { stiffness: 520, damping: 40, mass: 0.5 })
  const y = useSpring(ry, { stiffness: 520, damping: 40, mass: 0.5 })
  const text = useRef('')

  useEffect(() => {
    if (!on) return
    document.documentElement.classList.add('has-cursor-label')
    const read = (under: Element | null) => {
      const next = under?.closest?.<HTMLElement>('[data-cursor]')?.dataset.cursor || null
      if (next) text.current = next
      setLabel(next)
    }
    const move = (event: globalThis.PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      rx.set(event.clientX)
      ry.set(event.clientY)
      read(event.target as Element | null)
      setShown(true)
    }
    // The page can slide under a still mouse, so look again at what is under it after a scroll.
    const scrolled = () => read(document.elementFromPoint(rx.get(), ry.get()))
    const leave = () => setShown(false)
    addEventListener('pointermove', move, { passive: true })
    addEventListener('scroll', scrolled, { passive: true })
    document.addEventListener('pointerleave', leave)
    return () => {
      document.documentElement.classList.remove('has-cursor-label')
      removeEventListener('pointermove', move)
      removeEventListener('scroll', scrolled)
      document.removeEventListener('pointerleave', leave)
    }
  }, [on, rx, ry])

  if (!on) return null
  return <motion.div aria-hidden="true" className="cursor-label" style={{ x, y }}
    animate={{ opacity: shown && label ? 1 : 0, scale: label ? 1 : 0.2 }}
    transition={{ type: 'spring', stiffness: 420, damping: 30 }}>
    <span>{label ?? text.current}</span>
  </motion.div>
}

// Two villas in one frame, split by a handle that stays where it is put.
// Adapted from https://21st.dev/@diceui/components/compare-slider (drag handle, arrow keys, Home and End)
// and the three-way switch of https://21st.dev/@ibrandify/components/before-after-comparison.
// The split never follows the mouse on its own: it moves only when dragged, tapped, or set by the switch or the keys.
// With tilt, the frame leans towards the mouse like the 3D model card, and lies flat while the handle is dragged.
type Side = { src: string; srcSet?: string; alt: string; label: string }
export function Compare({ left, right, className, children, note, cursor = 'Drag', sizes, tilt, split: shared }: {
  left: Side
  right: Side
  className?: string
  children?: ReactNode
  note?: ReactNode
  cursor?: string
  sizes?: string
  tilt?: number
  split?: MotionValue<number>
}) {
  const frame = useRef<HTMLDivElement>(null)
  const slider = useRef<HTMLDivElement>(null)
  const calm = useReducedMotion()
  const own = useMotionValue(50)
  const split = shared ?? own
  const leftClip = useMotionTemplate`inset(0 ${useTransform(split, v => 100 - v)}% 0 0)`
  const line = useTransform(split, v => v + '%')
  const leftName = useTransform(split, [0, 40], [0.25, 1])
  const rightName = useTransform(split, [60, 100], [1, 0.25])
  const [preset, setPreset] = useState<'left' | 'both' | 'right' | null>('both')
  const [dragging, setDragging] = useState(false)
  const run = useRef<ReturnType<typeof animate> | null>(null)
  const touched = useRef(false)
  const press = useRef<{ id: number; x: number; y: number; moved: boolean; live: boolean; handle: boolean; from: number } | null>(null)
  const glide = useGlide<HTMLDivElement>()
  const seen = useInView(frame, { once: true, amount: 0.6 })

  const say = (v: number) => {
    const el = slider.current
    if (!el) return
    const share = Math.round(v)
    el.setAttribute('aria-valuenow', String(share))
    el.setAttribute('aria-valuetext', share >= 99 ? left.label + ' only' : share <= 1 ? right.label + ' only'
      : left.label + ' ' + share + '%, ' + right.label + ' ' + (100 - share) + '%')
  }
  useEffect(() => split.on('change', say), [split])
  const settle = (v: number) => setPreset(v >= 99 ? 'left' : v <= 1 ? 'right' : Math.abs(v - 50) < 1 ? 'both' : null)
  const stop = () => { run.current?.stop(); run.current = null; touched.current = true }
  const glideTo = (to: number) => {
    stop()
    settle(to)
    if (calm) { split.set(to); return }
    run.current = animate(split, to, { type: 'spring', stiffness: 220, damping: 30 })
  }
  const at = (clientX: number) => {
    const box = frame.current!.getBoundingClientRect()
    return Math.min(100, Math.max(0, ((clientX - box.left) / box.width) * 100))
  }

  // Shown once when the frame first comes into view: the handle leans left and right, so it reads as something to move.
  useEffect(() => {
    if (!seen || calm || touched.current) return
    run.current = animate(split, [50, 40, 58, 50], { duration: 1.8, ease: 'easeInOut', delay: 0.3 })
  }, [seen, calm, split])

  const photo = <div ref={frame} className="rd-compare" data-cursor={cursor} data-dragging={dragging || undefined}
      onPointerDown={event => {
        if (event.button !== 0) return
        const onHandle = (event.target as Element).closest('.rd-compare-handle') !== null
        // A mouse drags from anywhere. A finger drags from the handle at once, elsewhere only once it moves sideways,
        // so the page still scrolls when the finger goes up or down over the photo.
        const live = event.pointerType === 'mouse' || onHandle
        press.current = { id: event.pointerId, x: event.clientX, y: event.clientY, moved: false, live, handle: onHandle, from: split.get() }
        if (live) {
          event.currentTarget.setPointerCapture(event.pointerId)
          if (onHandle) { stop(); setDragging(true) }
        }
      }}
      onPointerMove={event => {
        const p = press.current
        if (!p || p.id !== event.pointerId) return
        const dx = event.clientX - p.x
        const dy = event.clientY - p.y
        if (!p.moved && Math.hypot(dx, dy) > 6) {
          if (!p.live && Math.abs(dy) > Math.abs(dx)) { press.current = null; return }
          p.moved = true
          if (!p.live) { p.live = true; event.currentTarget.setPointerCapture(event.pointerId) }
          stop()
          setDragging(true)
        }
        // From the handle it moves by the distance dragged, so it never jumps under the finger.
        if (p.moved) split.set(p.handle ? Math.min(100, Math.max(0, p.from + dx / frame.current!.clientWidth * 100)) : at(event.clientX))
      }}
      onPointerUp={event => {
        const p = press.current
        press.current = null
        setDragging(false)
        if (!p || p.id !== event.pointerId) return
        if (p.moved) settle(split.get())
        else if (!p.handle) glideTo(at(event.clientX))
      }}
      onPointerCancel={() => { press.current = null; setDragging(false) }}>
      <img src={right.src} srcSet={right.srcSet} sizes={sizes} alt={right.alt} draggable={false} loading="lazy" />
      <motion.img src={left.src} srcSet={left.srcSet} sizes={sizes} alt={left.alt} draggable={false} loading="lazy" style={{ clipPath: leftClip }} />
      <motion.span className="rd-compare-name" data-at="left" style={{ opacity: leftName }}>{left.label}</motion.span>
      <motion.span className="rd-compare-name" data-at="right" style={{ opacity: rightName }}>{right.label}</motion.span>
      <motion.div ref={slider} className="rd-compare-handle" style={{ left: line }}
        role="slider" tabIndex={0} aria-label={'Share of the photo showing ' + left.label + ' and ' + right.label}
        aria-valuemin={0} aria-valuemax={100} aria-valuenow={50} aria-valuetext={left.label + ' 50%, ' + right.label + ' 50%'}
        onKeyDown={event => {
          const step = event.shiftKey ? 20 : 5
          const now = split.get()
          const to = { ArrowLeft: now - step, ArrowDown: now - step, ArrowRight: now + step, ArrowUp: now + step, Home: 0, End: 100, PageDown: now - 20, PageUp: now + 20 }[event.key]
          if (to === undefined) return
          event.preventDefault()
          const v = Math.min(100, Math.max(0, to))
          // Arrow keys move the line at once, in even steps. Home, End and Page keys glide.
          if (event.key.startsWith('Arrow')) { stop(); split.set(v); settle(v) } else glideTo(v)
        }}>
        <span className="rd-compare-grip" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M8.5 6.5 4 11l4.5 4.5M13.5 6.5 18 11l-4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </span>
      </motion.div>
      {children}
    </div>
  return <div className={'rd-compare-wrap ' + (className ?? '')}>
    {tilt ? <Tilt className="rd-compare-tilt" strength={tilt} still={dragging}>{photo}</Tilt> : photo}
    <div className="rd-compare-switch" role="group" aria-label="Show" ref={glide}>
      <button type="button" aria-pressed={preset === 'left'} onClick={() => glideTo(100)}>{left.label}</button>
      <button type="button" aria-pressed={preset === 'both'} onClick={() => glideTo(50)}>Side by side</button>
      <button type="button" aria-pressed={preset === 'right'} onClick={() => glideTo(0)}>{right.label}</button>
      {note && <span className="rd-compare-note">{note}</span>}
    </div>
  </div>
}

// Turns gently towards the mouse, as if the picture were a card held in the hand.
export function Tilt({ children, className, strength = 7, style, still = false }: { children: ReactNode; className?: string; strength?: number; style?: CSSProperties; still?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const fine = useFinePointer()
  const calm = useReducedMotion()
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 160, damping: 18, mass: 0.4 })
  const sy = useSpring(y, { stiffness: 160, damping: 18, mass: 0.4 })
  const rotateX = useTransform(sy, [-0.5, 0.5], [strength, -strength])
  const rotateY = useTransform(sx, [-0.5, 0.5], [-strength, strength])
  const transform = useMotionTemplate`perspective(1200px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`
  const shineX = useTransform(sx, v => (v + 0.5) * 100 + '%')
  const shineY = useTransform(sy, v => (v + 0.5) * 100 + '%')
  const shine = useMotionTemplate`radial-gradient(circle at ${shineX} ${shineY}, #ffffff26, transparent 55%)`
  const live = fine && !calm
  useEffect(() => { if (still) { x.set(0); y.set(0) } }, [still, x, y])
  return <motion.div ref={ref} className={className} style={{ ...style, transform: live ? transform : undefined, transformStyle: 'preserve-3d' }}
    onPointerMove={event => {
      if (!live || still || !ref.current) return
      const box = ref.current.getBoundingClientRect()
      x.set((event.clientX - box.left) / box.width - 0.5)
      y.set((event.clientY - box.top) / box.height - 0.5)
    }}
    onPointerLeave={() => { x.set(0); y.set(0) }}>
    {children}
    {live && <motion.span aria-hidden="true" className="rd-tilt-shine" style={{ background: shine }} />}
  </motion.div>
}

// A photo that drifts a little against the mouse, so the page feels like it has depth.
export function Drift({ src, alt, className, amount = 18, loading = 'lazy' }: { src: string; alt: string; className?: string; amount?: number; loading?: 'lazy' | 'eager' }) {
  const ref = useRef<HTMLImageElement>(null)
  const fine = useFinePointer()
  const calm = useReducedMotion()
  const x = useSpring(0, { stiffness: 60, damping: 20 })
  const y = useSpring(0, { stiffness: 60, damping: 20 })
  useEffect(() => {
    const img = ref.current
    const area = img?.closest('section') ?? img?.parentElement
    if (!img || !area || !fine || calm) return
    const move = (event: globalThis.PointerEvent) => {
      const box = area.getBoundingClientRect()
      x.set(((event.clientX - box.left) / box.width - 0.5) * -amount)
      y.set(((event.clientY - box.top) / box.height - 0.5) * -amount)
    }
    const leave = () => { x.set(0); y.set(0) }
    area.addEventListener('pointermove', move)
    area.addEventListener('pointerleave', leave)
    return () => { area.removeEventListener('pointermove', move); area.removeEventListener('pointerleave', leave) }
  }, [fine, calm, amount, x, y])
  return <motion.img ref={ref} src={src} alt={alt} loading={loading} draggable={false} className={className}
    style={{ x, y, scale: fine && !calm ? 1.06 : 1 }} />
}

// A circle under the mouse shows a second photo of the same place through the first one.
export function Lens({ src, alt, under, active }: { src: string; alt: string; under: ReactNode; active: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const fine = useFinePointer()
  const calm = useReducedMotion()
  const px = useSpring(0, { stiffness: 300, damping: 30 })
  const py = useSpring(0, { stiffness: 300, damping: 30 })
  const r = useSpring(0, { stiffness: 200, damping: 26 })
  const mask = useMotionTemplate`radial-gradient(circle ${r}px at ${px}px ${py}px, #000 97%, transparent 100%)`
  const ring = useMotionTemplate`translate(${px}px, ${py}px)`
  const size = useTransform(r, v => v * 2 + 'px')
  const live = fine && !calm && active
  useEffect(() => { if (!live) r.set(0) }, [live, r])
  return <div ref={ref} className="rd-lens"
    onPointerMove={event => {
      if (!live || !ref.current) return
      const box = ref.current.getBoundingClientRect()
      const fresh = r.get() < 1
      if (fresh) { px.jump(event.clientX - box.left); py.jump(event.clientY - box.top) }
      px.set(event.clientX - box.left)
      py.set(event.clientY - box.top)
      r.set(Math.min(220, box.width * 0.2))
    }}
    onPointerLeave={() => r.set(0)}>
    {under}
    {live && <>
      <motion.img src={src} alt={alt} loading="lazy" draggable={false} className="rd-lens-top" style={{ maskImage: mask, WebkitMaskImage: mask }} />
      <motion.span aria-hidden="true" className="rd-lens-ring" style={{ transform: ring, width: size, height: size }} />
    </>}
  </div>
}

// True once the element has come into view, so numbers can count up when they are seen.
export function useSeen<T extends Element>() {
  const ref = useRef<T>(null)
  const seen = useInView(ref, { once: true, amount: 0.4 })
  return [ref, seen] as const
}
