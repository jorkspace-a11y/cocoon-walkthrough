// Components adapted from 21st.dev, restyled with the site's own fonts and colours:
// - ScrollRevealImage: https://21st.dev/@unlumen/components/scroll-reveal-image
// - HoverExpand: https://21st.dev/@educalvolpz/components/hover-expand
// - AnimateDigits: https://21st.dev/@unlumen/components/animate-digits
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, useScroll, useSpring, useTransform } from 'motion/react'
import { useReducedMotion } from '../../useScrollRect'
import { Lens } from './interactive'

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

// The picture widens to the full page as it scrolls into view, and the photo inside settles from a slight zoom.
export function ScrollRevealImage({ src, alt, height = '78vh', fromWidth = '62%', toWidth = '100%', fromScale = 1.22, className, children }: {
  src: string; alt: string; height?: string; fromWidth?: string; toWidth?: string; fromScale?: number; className?: string; children?: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const calm = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'start 0.18'] })
  // The box keeps its full width and the photo opens with a clip, so the text over it never rewraps while scrolling
  // (a width animation moved the story text and cost a layout on every frame).
  const side = (100 - parseFloat(fromWidth) / parseFloat(toWidth) * 100) / 2
  const open = useSpring(scrollYProgress, { stiffness: 120, damping: 40 })
  const clip = useTransform(open, v => `inset(0 ${(side * (1 - Math.min(1, v))).toFixed(2)}%)`)
  const scale = useTransform(open, [0, 1], [fromScale, 1])
  const [shown, setShown] = useState(src)
  return <motion.div ref={ref} className={cx('rd-reveal', className)}
    style={{ width: toWidth, height, position: 'relative', overflow: 'hidden', margin: '0 auto' }}>
    <motion.div style={{ position: 'absolute', inset: 0, clipPath: calm ? 'none' : clip }}>
      <motion.div style={{ position: 'absolute', inset: 0, scale: calm ? 1 : scale }}>
        <AnimatePresence initial={false}>
          <motion.img key={shown} src={shown} alt={alt} draggable={false} loading="lazy" decoding="async"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            transition={{ duration: calm ? 0 : 0.7, ease: [0.2, 0.75, 0.22, 1] }}
            style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        </AnimatePresence>
        {/* Preload the next photo so the crossfade never shows a blank frame */}
        {src !== shown && <img src={src} alt="" hidden onLoad={() => setShown(src)} />}
      </motion.div>
    </motion.div>
    {children}
  </motion.div>
}

export type ExpandItem = { id: string; title: string; image: string; alt: string; lens?: { src: string; alt: string } }

// Panels share the row. The chosen one opens wide, the others keep a narrow strip with their name.
export function HoverExpand({ items, active, select, vertical = false }: {
  items: ExpandItem[]; active: number; select: (index: number) => void; vertical?: boolean
}) {
  const calm = useReducedMotion()
  const panels = useRef<(HTMLButtonElement | null)[]>([])
  const [hover, setHover] = useState(false)
  useEffect(() => {
    const query = matchMedia('(hover: hover) and (pointer: fine)')
    setHover(query.matches)
    const change = (event: MediaQueryListEvent) => setHover(event.matches)
    query.addEventListener('change', change)
    return () => query.removeEventListener('change', change)
  }, [])
  const key = (event: KeyboardEvent, index: number) => {
    const step = event.key === (vertical ? 'ArrowDown' : 'ArrowRight') ? 1 : event.key === (vertical ? 'ArrowUp' : 'ArrowLeft') ? -1 : 0
    if (!step) return
    event.preventDefault()
    const next = Math.min(items.length - 1, Math.max(0, index + step))
    select(next)
    panels.current[next]?.focus()
  }
  return <div role="group" className={cx('rd-expand', vertical && 'rd-expand-vertical')}>
    {items.map((item, i) => {
      const open = i === active
      return <motion.button key={item.id} type="button" aria-pressed={open} aria-label={item.title}
        ref={el => { panels.current[i] = el }}
        initial={false} animate={{ flexGrow: open ? 5 : 1 }}
        transition={calm ? { duration: 0 } : { type: 'spring', bounce: 0.08, duration: 0.55 }}
        style={{ flexBasis: 0 }}
        onMouseEnter={() => hover && select(i)}
        onClick={() => select(i)}
        onFocus={() => select(i)}
        onKeyDown={event => key(event, i)}>
        {item.lens ? <Lens src={item.lens.src} alt={item.lens.alt} active={open}
          under={<img src={item.image} alt={item.alt} draggable={false} loading="lazy" />} />
          : <img src={item.image} alt={item.alt} draggable={false} loading="lazy" />}
        <span className="rd-expand-label">{item.title}</span>
      </motion.button>
    })}
  </div>
}

// Only the digits that change slide into place.
function Digit({ char }: { char: string }) {
  const calm = useReducedMotion()
  const previous = useRef(char)
  const [exits, setExits] = useState<{ id: number; char: string; up: boolean }[]>([])
  const y = useSpring(0, { stiffness: 260, damping: 26 })
  const opacity = useSpring(1, { stiffness: 260, damping: 26 })
  useEffect(() => {
    const before = previous.current
    previous.current = char
    if (calm || before === char || !/\d/.test(before) || !/\d/.test(char)) return
    const up = Number(char) > Number(before)
    setExits(list => [...list.slice(-2), { id: Math.random(), char: before, up }])
    y.jump(up ? 18 : -18)
    opacity.jump(0)
    y.set(0)
    opacity.set(1)
  }, [char, calm, y, opacity])
  if (!/\d/.test(char)) return <span>{char}</span>
  return <span className="rd-digit">
    <AnimatePresence>
      {exits.map(exit => <motion.span key={exit.id} aria-hidden="true"
        initial={{ opacity: 1, y: 0 }} animate={{ opacity: 0, y: exit.up ? -18 : 18 }}
        transition={{ type: 'spring', stiffness: 260, damping: 30 }}
        onAnimationComplete={() => setExits(list => list.filter(item => item.id !== exit.id))}>{exit.char}</motion.span>)}
    </AnimatePresence>
    <motion.span style={{ y, opacity }}>{char}</motion.span>
  </span>
}

export function AnimateDigits({ value, className }: { value: string; className?: string }) {
  // Align from the right so a new leading digit does not shift the others.
  const chars = value.split('')
  // The rolling digits are hidden from screen readers, which read the plain value instead.
  return <span className={cx('rd-digits', className)}>
    <span className="sr-only">{value}</span>
    <span aria-hidden="true">{chars.map((char, i) => <Digit key={chars.length - i} char={char} />)}</span>
  </span>
}
