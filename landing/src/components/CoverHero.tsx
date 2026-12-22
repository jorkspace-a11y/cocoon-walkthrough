import { useEffect, useRef, type ReactNode, type CSSProperties } from 'react'
import { calm } from '../useScrollRect'
import { property } from '../property'
import Navbar from './Navbar'
import MotionToggle from './MotionToggle'
import './cover-hero.css'

// The opening: one sharp still of the villa, full screen from the first second. Half a screen of
// ordinary scrolling moves the camera in on the villa, then the page comes up over it.
// Nothing holds the scroll: the page underneath scrolls normally the whole time.
const PUSH = 50 // svh of scrolling that moves in on the villa before the page comes up

const fine = typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches

export default function CoverHero({ children }: { children: ReactNode }) {
  const cover = property.cover!
  const wrapRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current!
    const stage = stageRef.current!
    let raf = 0
    // Pointer offset from the middle of the screen, -1 to 1, eased so the picture drifts instead of jumping.
    let tx = 0, ty = 0, mx = 0, my = 0

    const frame = () => {
      raf = 0
      const h = stage.clientHeight
      const scrolled = Math.max(0, -wrap.getBoundingClientRect().top)
      const push = Math.min(1, scrolled / ((h * PUSH) / 100))
      const over = Math.min(1, Math.max(0, (scrolled - (h * PUSH) / 100) / h))
      stage.style.setProperty('--p', push.toFixed(4))
      stage.style.setProperty('--over', over.toFixed(3))
      stage.toggleAttribute('data-covered', over > 0.4)

      const still = calm()
      mx += ((still ? 0 : tx) - mx) * 0.08
      my += ((still ? 0 : ty) - my) * 0.08
      stage.style.setProperty('--mx', mx.toFixed(4))
      stage.style.setProperty('--my', my.toFixed(4))
      if (Math.abs((still ? 0 : tx) - mx) > 0.002 || Math.abs((still ? 0 : ty) - my) > 0.002) schedule()
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const onPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return
      tx = (e.clientX / innerWidth) * 2 - 1
      ty = (e.clientY / innerHeight) * 2 - 1
      schedule()
    }

    frame()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('cocoon-motion', schedule)
    if (fine) stage.addEventListener('pointermove', onPointer)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('cocoon-motion', schedule)
      stage.removeEventListener('pointermove', onPointer)
    }
  }, [])

  return (
    <div ref={wrapRef} id="villa" className="relative w-full">
      <section
        ref={stageRef}
        aria-label={property.villa}
        className="cover-hero sticky top-0 h-svh w-full overflow-hidden bg-[#0a0a0a]"
        style={{ '--tall': cover.tallRatio } as CSSProperties}
      >
        <h1 className="sr-only">{property.title ?? property.villa}</h1>

        <picture className="ch-pic">
          <source media="(max-width: 820px)" srcSet={cover.tall} sizes="100vw" />
          <img className="ch-img" src={cover.wideFirst} srcSet={cover.wide} sizes="100vw" alt={cover.alt} fetchPriority="high" draggable={false} />
        </picture>
        <div className="ch-shade pointer-events-none absolute inset-0" aria-hidden="true" />

        <div className="ch-words pointer-events-none absolute text-white" aria-hidden="true" style={{ fontFamily: 'var(--font-condensed)' }}>
          <p className="ch-name leading-[0.8]">{property.villa}</p>
          <p className="ch-place leading-[0.85]">{cover.place}</p>
        </div>

        <div className="ch-bar absolute inset-x-0 top-0 z-40">
          <Navbar />
        </div>
        <MotionToggle className="motion-option absolute left-4 bottom-6 z-40 min-h-11 text-[13px] text-white" />

        {/* Dims the picture as the page comes up over it */}
        <div className="pointer-events-none absolute inset-0 z-30 bg-black opacity-[calc(var(--over,0)*0.45)]" />
      </section>

      <div style={{ height: `${PUSH}svh` }} />
      <div className="after-film">{children}</div>
    </div>
  )
}
