import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { calm } from '../useScrollRect'
import { property } from '../property'
import Navbar from './Navbar'
import MotionToggle from './MotionToggle'
import './film-hero.css'

// The opening: full-screen footage, then the words arrive in order (Introducing, THE COCOON, the
// signature) and the menu last. Every setting that depends on the footage (files, corner, timing) is
// in property.heroFilm, so the final film drops in without touching this file.
// Scrolling is never held: half a screen of ordinary scrolling sinks the letters and eases the
// camera in, then the page comes up over the film.
const PUSH = 55 // svh of scrolling before the page starts to cover the film
const SMALL = '(max-width: 820px)'
const SEEN = 'cocoon-hero-seen'

const media = (q: string) => typeof matchMedia === 'function' && matchMedia(q).matches

export default function FilmHero({ children }: { children: ReactNode }) {
  const film = property.heroFilm!
  const wrapRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const [small, setSmall] = useState(() => media(SMALL))
  const [paused, setPaused] = useState(false)
  const [sound, setSound] = useState<null | boolean>(null) // null: the file has no sound track
  const userPaused = useRef(false)

  const cut = small ? film.mobile : film.desktop
  const place = small ? film.place.mobile : film.place.desktop
  const v = `?v=${film.version}`

  // Phone and desktop files: follow the screen if it changes (rotating a tablet, resizing a window).
  useEffect(() => {
    const q = matchMedia(SMALL)
    const on = () => setSmall(q.matches)
    q.addEventListener('change', on)
    return () => q.removeEventListener('change', on)
  }, [])

  // Opening sequence: each step sets an attribute on the stage, the CSS does the movement.
  useEffect(() => {
    const stage = stageRef.current!
    const video = videoRef.current!
    const steps = ['intro', 'title', 'signature', 'nav'] as const
    const timers: number[] = []
    let started = false
    let done = false

    const finish = () => {
      if (done) return
      done = true
      timers.forEach(clearTimeout)
      stage.toggleAttribute('data-quick', true)
      steps.forEach((s) => stage.toggleAttribute(`data-${s}`, true))
      try { sessionStorage.setItem(SEEN, '1') } catch { /* private mode */ }
      off()
    }
    const start = () => {
      if (started || done) return
      started = true
      // A second visit in the same session gets the same sequence, at a little over twice the pace.
      let k = 1
      try { if (sessionStorage.getItem(SEEN)) k = 0.45 } catch { /* private mode */ }
      steps.forEach((s) => timers.push(window.setTimeout(() => stage.toggleAttribute(`data-${s}`, true), film.timing[s] * 1000 * k)))
      timers.push(window.setTimeout(finish, (film.timing.nav + 1.4) * 1000 * k))
    }
    // Anyone who scrolls, types or taps gets everything at once instead of waiting for it.
    const input = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const
    const off = () => {
      input.forEach((e) => window.removeEventListener(e, finish))
      stage.removeEventListener('focusin', finish)
      video.removeEventListener('playing', start)
    }

    if (calm() || scrollY > 40) {
      stage.toggleAttribute('data-instant', true)
      finish()
      return
    }
    input.forEach((e) => window.addEventListener(e, finish, { passive: true }))
    stage.addEventListener('focusin', finish)
    // The words wait for the footage to be moving, or 1.6 s at most on a slow connection.
    video.addEventListener('playing', start)
    timers.push(window.setTimeout(start, 1600))
    return () => {
      timers.forEach(clearTimeout)
      off()
    }
  }, [film.timing])

  // COCOON is built from three clipped slats per letter. Once every slat has landed, the solid letter takes their place,
  // so no clip edge is left to show as a hairline at any zoom level or pixel ratio.
  useEffect(() => {
    const stage = stageRef.current!
    let frame = 0
    let waiting = false
    const whole = () => { if (stage.hasAttribute('data-title')) stage.toggleAttribute('data-whole', true) }
    const check = () => {
      if (waiting || stage.hasAttribute('data-whole') || !stage.hasAttribute('data-title')) return
      waiting = true
      // Two frames so the slats' transitions exist before they are collected.
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          const bands = [...stage.querySelectorAll<HTMLElement>('.cv-band')]
          if (!bands.length || typeof bands[0].getAnimations !== 'function') { window.setTimeout(whole, 2600); return }
          const running = bands.flatMap((band) => band.getAnimations())
          Promise.allSettled(running.map((a) => a.finished)).then(() => {
            // A transition that was replaced mid-way leaves a new one running: wait for that one too.
            if (bands.some((band) => band.getAnimations().some((a) => a.playState === 'running'))) { waiting = false; check(); return }
            whole()
          })
        })
      })
    }
    const watch = new MutationObserver(check)
    watch.observe(stage, { attributes: true, attributeFilter: ['data-title', 'data-quick', 'data-instant'] })
    check()
    return () => { watch.disconnect(); cancelAnimationFrame(frame) }
  }, [])

  // Scroll position, playback while visible, sound track detection.
  useEffect(() => {
    const wrap = wrapRef.current!
    const stage = stageRef.current!
    const video = videoRef.current!
    let raf = 0
    let covered = false

    const shouldPlay = () => !covered && !document.hidden && !calm() && !userPaused.current
    const sync = () => {
      if (shouldPlay()) video.play().then(() => setPaused(false)).catch(() => setPaused(true))
      else {
        video.pause()
        setPaused(true)
      }
    }
    const frame = () => {
      raf = 0
      const h = stage.clientHeight
      const scrolled = Math.max(0, -wrap.getBoundingClientRect().top)
      const p = Math.min(1, scrolled / ((h * PUSH) / 100))
      const over = Math.min(1, Math.max(0, (scrolled - (h * PUSH) / 100) / h))
      stage.style.setProperty('--p', p.toFixed(4))
      stage.style.setProperty('--over', over.toFixed(3))
      stage.toggleAttribute('data-covered', over > 0.4)
      if ((over >= 1) !== covered) {
        covered = over >= 1
        sync()
      }
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const onMotion = () => {
      if (calm()) stage.toggleAttribute('data-instant', true)
      sync()
    }
    // Browsers report a sound track differently; check once the first frames are decoded.
    const detect = () => {
      const m = video as HTMLVideoElement & { mozHasAudio?: boolean; webkitAudioDecodedByteCount?: number; audioTracks?: { length: number } }
      const has = !!m.mozHasAudio || (m.webkitAudioDecodedByteCount ?? 0) > 0 || (m.audioTracks?.length ?? 0) > 0
      if (has) setSound((s) => s ?? false)
    }

    frame()
    sync()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    window.addEventListener('cocoon-motion', onMotion)
    document.addEventListener('visibilitychange', sync)
    video.addEventListener('loadeddata', detect)
    const late = window.setTimeout(detect, 2500)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(late)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.removeEventListener('cocoon-motion', onMotion)
      document.removeEventListener('visibilitychange', sync)
      video.removeEventListener('loadeddata', detect)
    }
  }, [small])

  const togglePlay = () => {
    const video = videoRef.current!
    if (video.paused) {
      userPaused.current = false
      video.play().then(() => setPaused(false)).catch(() => setPaused(true))
    } else {
      userPaused.current = true
      video.pause()
      setPaused(true)
    }
  }
  const toggleSound = () => {
    const video = videoRef.current!
    video.muted = !video.muted
    setSound(!video.muted)
  }

  // Phones: press and hold the film to stop it on a frame, let go to carry on.
  const hold = useRef(0)
  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType !== 'touch') return
    const video = videoRef.current!
    hold.current = window.setTimeout(() => {
      if (!video.paused) {
        video.pause()
        hold.current = -1
      }
    }, 260)
  }
  const onPointerEnd = () => {
    const video = videoRef.current!
    if (hold.current === -1 && !userPaused.current) video.play().catch(() => setPaused(true))
    clearTimeout(hold.current)
    hold.current = 0
  }

  const letters = [...film.words.name]

  return (
    <div ref={wrapRef} id="villa" className="relative w-full">
      <section
        ref={stageRef}
        aria-label={`${film.words.the} ${film.words.name} ${film.words.by} ${film.words.brand}`}
        className="cv-hero sticky top-0 h-svh w-full overflow-hidden bg-[#0a0a0a]"
        data-corner={place.corner}
        style={{ '--x': `${place.x}vw`, '--y': `${place.y}svh` } as CSSProperties}
      >
        <h1 className="sr-only">{property.title ?? property.villa}</h1>

        <div className="cv-film" onPointerDown={onPointerDown} onPointerUp={onPointerEnd} onPointerCancel={onPointerEnd} onPointerLeave={onPointerEnd}>
          <video
            ref={videoRef}
            key={cut.src}
            src={cut.src + v}
            poster={cut.poster + v}
            muted
            loop
            playsInline
            autoPlay={!calm()}
            preload="auto"
            disablePictureInPicture
            aria-hidden="true"
          />
        </div>
        <div className="cv-shade" aria-hidden="true" />

        <div className="cv-words" aria-hidden="true">
          <p className="cv-intro"><span className="cv-intro-in">{film.words.intro}</span></p>
          <p className="cv-the"><span className="cv-the-in">{film.words.the}</span></p>
          <p className="cv-name">
            {letters.map((ch, i) => (
              <span key={i} className="cv-l" style={{ '--i': i, '--n': letters.length } as CSSProperties}>
                <span className="cv-l-in">
                  <span className="cv-l-base">{ch}</span>
                  {[0, 1, 2].map((b) => (
                    <span key={b} className={`cv-band cv-band-${b}`}>{ch}</span>
                  ))}
                </span>
              </span>
            ))}
          </p>
          <p className="cv-sig">
            <span className="cv-sig-in"><em>{film.words.by}</em> {film.words.brand}</span>
          </p>
        </div>

        <div className="cv-bar absolute inset-x-0 top-0 z-40">
          <Navbar />
        </div>

        <div className="cv-controls">
          <button type="button" onClick={togglePlay} aria-label={paused ? 'Play the film' : 'Pause the film'}>
            {paused ? 'Play' : 'Pause'}
          </button>
          {sound !== null && (
            <button type="button" onClick={toggleSound} aria-label={sound ? 'Turn the sound off' : 'Turn the sound on'}>
              {sound ? 'Sound off' : 'Sound on'}
            </button>
          )}
          <MotionToggle className="motion-option" />
        </div>

        {/* Dims the film as the page comes up over it */}
        <div className="pointer-events-none absolute inset-0 z-30 bg-black opacity-[calc(var(--over,0)*0.4)]" />
      </section>

      <div style={{ height: `${PUSH}svh` }} />
      <div className="after-film">{children}</div>
    </div>
  )
}
