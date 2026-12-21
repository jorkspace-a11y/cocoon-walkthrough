// Pointer-driven pieces, adapted from 21st.dev and restyled with the site's own fonts and colours:
// - CursorLabel: https://21st.dev/@anasaran05/components/label-cursor
// - Compare: https://21st.dev/@ibelick/components/image-comparison (hover mode)
// - Tilt: https://21st.dev/@ibelick/components/tilt
// - Lens: https://21st.dev/@jatin-yadav05/components/image-reveal
import { useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from 'react'
import { motion, useInView, useMotionTemplate, useMotionValue, useSpring, useTransform } from 'motion/react'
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

// Two pictures in one frame. The split follows the mouse with no click; on touch it follows the finger.
export function Compare({ left, right, className, children, cursor = 'Move' }: {
  left: { src: string; alt: string; label: string }
  right: { src: string; alt: string; label: string }
  className?: string
  children?: ReactNode
  cursor?: string
}) {
  const target = useMotionValue(50)
  const split = useSpring(target, { stiffness: 260, damping: 32 })
  const leftClip = useMotionTemplate`inset(0 ${useTransform(split, v => 100 - v)}% 0 0)`
  const line = useTransform(split, v => v + '%')
  const [side, setSide] = useState<'left' | 'right' | null>(null)
  const place = (event: PointerEvent<HTMLDivElement>) => {
    const box = event.currentTarget.getBoundingClientRect()
    const at = Math.min(96, Math.max(4, ((event.clientX - box.left) / box.width) * 100))
    target.set(at)
    setSide(at < 50 ? 'right' : 'left')
  }
  return <div className={'rd-compare ' + (className ?? '')} data-cursor={cursor} data-side={side ?? undefined}
    onPointerMove={place} onPointerDown={place}
    onPointerLeave={() => { target.set(50); setSide(null) }}
    role="group" aria-label={left.label + ' and ' + right.label}>
    <img src={right.src} alt={right.alt} draggable={false} loading="lazy" />
    <motion.img src={left.src} alt={left.alt} draggable={false} loading="lazy" style={{ clipPath: leftClip }} />
    <motion.span className="rd-compare-line" style={{ left: line }} aria-hidden="true" />
    <span className="rd-compare-name" data-at="left">{left.label}</span>
    <span className="rd-compare-name" data-at="right">{right.label}</span>
    {children}
  </div>
}

// Turns gently towards the mouse, as if the picture were a card held in the hand.
export function Tilt({ children, className, strength = 7, style }: { children: ReactNode; className?: string; strength?: number; style?: CSSProperties }) {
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
  return <motion.div ref={ref} className={className} style={{ ...style, transform: live ? transform : undefined, transformStyle: 'preserve-3d' }}
    onPointerMove={event => {
      if (!live || !ref.current) return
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
