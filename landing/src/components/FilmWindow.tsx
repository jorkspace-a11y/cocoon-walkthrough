import { useEffect, useRef, type ReactNode } from 'react'
import './film-window.css'
import { calm } from '../useScrollRect'
import { property } from '../property'
import Navbar from './Navbar'
import MotionToggle from './MotionToggle'

// The opening: the film plays in a window between the two words, and one screen of
// ordinary scrolling opens the window to the whole screen. No scroll-jacking, no frame
// sequence: the page underneath scrolls normally the whole time.
const OPEN = 100 // svh of scrolling that opens the window
const HOLD = 25 // svh the film stays full screen before the page comes up over it

const small = typeof matchMedia === 'function' && matchMedia('(max-width: 820px)').matches
const fine = typeof matchMedia === 'function' && matchMedia('(pointer: fine)').matches
const smooth = (t: number) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t))

export default function FilmWindow({ children }: { children: ReactNode }) {
  const reel = property.reel!
  const wrapRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const wrap = wrapRef.current!
    const stage = stageRef.current!
    const video = videoRef.current!
    let raf = 0
    let covered = false
    // Pointer offset from the middle of the screen, -1 to 1, eased so the picture drifts instead of jumping.
    let tx = 0, ty = 0, mx = 0, my = 0

    const playIfShown = () => {
      if (covered || calm() || document.hidden) video.pause()
      else video.play().catch(() => { /* autoplay refused: the poster stays */ })
    }

    const frame = () => {
      raf = 0
      const h = stage.clientHeight
      const scrolled = -wrap.getBoundingClientRect().top
      const open = smooth(scrolled / ((h * OPEN) / 100))
      const over = Math.min(1, Math.max(0, (scrolled - (h * (OPEN + HOLD)) / 100) / h))
      stage.style.setProperty('--e', open.toFixed(4))
      stage.style.setProperty('--over', over.toFixed(3))
      stage.toggleAttribute('data-covered', over > 0.4)

      const still = calm()
      mx += ((still ? 0 : tx) - mx) * 0.08
      my += ((still ? 0 : ty) - my) * 0.08
      stage.style.setProperty('--mx', mx.toFixed(4))
      stage.style.setProperty('--my', my.toFixed(4))

      const isCovered = over >= 1
      if (isCovered !== covered) {
        covered = isCovered
        playIfShown()
      }
      if (Math.abs(tx - mx) > 0.002 || Math.abs(ty - my) > 0.002) schedule()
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
    const onMotion = () => {
      playIfShown()
      schedule()
    }

    frame()
    playIfShown()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('cocoon-motion', onMotion)
    document.addEventListener('visibilitychange', playIfShown)
    if (fine) stage.addEventListener('pointermove', onPointer)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('cocoon-motion', onMotion)
      document.removeEventListener('visibilitychange', playIfShown)
      stage.removeEventListener('pointermove', onPointer)
    }
  }, [])

  return (
    <div ref={wrapRef} id="villa" className="relative w-full">
      <section ref={stageRef} aria-label={`${property.villa}, the film`} className="film-window sticky top-0 h-svh w-full overflow-hidden bg-[#0a0a0a]">
        <h1 className="sr-only">{property.title ?? property.villa}</h1>

        {/* The window: a full-screen film clipped to a frame that opens as you scroll */}
        <div className="fw-frame absolute inset-0" aria-hidden="true">
          <video
            ref={videoRef}
            className="fw-film absolute inset-0 h-full w-full object-cover"
            src={small ? reel.srcSmall : reel.src}
            poster={small ? reel.posterSmall : reel.poster}
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
          />
          <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/45 to-transparent opacity-(--e)" />
        </div>

        <div className="fw-words pointer-events-none absolute inset-0 text-center text-white" aria-hidden="true" style={{ fontFamily: 'var(--font-condensed)' }}>
          <p className="fw-top absolute inset-x-0 leading-[0.8]">{property.villa}</p>
          <p className="fw-bottom absolute inset-x-0 leading-[0.85]">{reel.place}</p>
        </div>

        <div className="fw-bar absolute inset-x-0 top-0 z-40">
          <Navbar />
        </div>
        <MotionToggle className="motion-option absolute left-4 bottom-6 z-40 min-h-11 text-[13px] text-white" />

        {/* Dims the film as the page comes up over it */}
        <div className="pointer-events-none absolute inset-0 z-30 bg-black opacity-[calc(var(--over,0)*0.45)]" />
      </section>

      <div style={{ height: `${OPEN + HOLD}svh` }} />
      <div className="after-film">{children}</div>
    </div>
  )
}
