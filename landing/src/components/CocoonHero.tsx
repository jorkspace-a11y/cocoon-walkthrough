import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { calm, useReducedMotion } from '../useScrollRect'
import { property } from '../property'
import { INSET, POSTER_ID, WIDE, versioned } from '../hero-poster'
import ScrollExpandMedia from './ui/scroll-expansion-hero'
import Navbar from './Navbar'
import MotionToggle from './MotionToggle'
import './film-hero.css'
import './cocoon-hero.css'

// The opening: the client's top-down film as one native video, looping, muted. The words arrive (Introducing,
// THE COCOON, the signature), then the menu. Scrolling only opens the frame and sinks the words: the film keeps its
// own clock, nothing here ever seeks it, restarts it or changes its speed.
// Settings (films, posters, words, corner, timing) are in property.heroFilm.
const film = property.heroFilm!
const words = film.words
const SMALL = '(max-width: 820px)'
const SEEN = 'cocoon-hero-seen'
const TITLE = 0.4 // share of a screen's height of scrolling that sinks the words
const OPEN = 0.3 // and that opens the frame
const media = (q: string) => typeof matchMedia === 'function' && matchMedia(q).matches

// One film for this visit, chosen once: the band on screens wider than tall, the whole frame on upright ones,
// the lighter copy with Data Saver or a connection too slow for the 720p film (it needs about 3.5 Mbit/s on phones).
// Never changed later, so the video is never reloaded. Browsers that do not report the connection get the 720p film.
function pickFilm() {
  const wide = media(WIDE)
  const net = typeof navigator === 'undefined' ? undefined : (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string; downlink?: number } }).connection
  const slow = !!net && ((typeof net.downlink === 'number' && net.downlink > 0 && net.downlink < 4) || /(^|-)[23]g$/.test(net.effectiveType ?? ''))
  const lean = !!net && (!!net.saveData || slow)
  const v = wide ? film.desktop : film.mobile
  const src = lean && film.lite ? (wide ? film.lite.desktop : film.lite.mobile) : v.src
  return { src: versioned(film, src), poster: versioned(film, v.poster) }
}

export default function CocoonHero({ children }: { children: ReactNode }) {
  const stageRef = useRef<HTMLElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const posterRef = useRef<HTMLImageElement | null>(null)
  const onPoster = useCallback((img: HTMLImageElement | null) => { posterRef.current = img }, [])
  const [choice] = useState(pickFilm)
  const [small, setSmall] = useState(() => media(SMALL))
  // Same rule as the rest of the site: the Reduce motion button decides (it is in the controls when it applies).
  const quiet = useReducedMotion()
  const [src, setSrc] = useState('')
  const [label, setLabel] = useState<'Play' | 'Pause'>(() => (calm() ? 'Play' : 'Pause'))
  const { scrollY } = useScroll()

  const place = small ? film.place.mobile : film.place.desktop

  useLayoutEffect(() => { stageRef.current!.dataset.corner = place.corner }, [place.corner])

  useEffect(() => {
    const m = matchMedia(SMALL)
    const on = () => setSmall(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])

  // ---- Playback: the visitor's choice first, then Reduce motion, then whether the film can be seen at all ----
  const chosen = useRef<boolean | null>(null) // true: pressed Play, false: pressed Pause, null: no choice yet
  const blocked = useRef(false) // the browser refused to start it without a tap
  const offscreen = useRef(false)
  const startRef = useRef<() => void>(() => {})
  const sync = useCallback(() => {
    const v = videoRef.current
    if (!v) return
    const wanted = chosen.current ?? !calm()
    setLabel(wanted && !blocked.current ? 'Pause' : 'Play')
    if (!wanted || blocked.current) { if (!v.paused) v.pause(); return }
    if (offscreen.current || document.hidden) { if (!v.paused) v.pause(); return }
    if (!v.currentSrc && !v.getAttribute('src')) { startRef.current(); return }
    if (!v.paused) return
    v.play().catch((e: unknown) => {
      // Autoplay refused (Low Power Mode, a browser setting): the poster stays and Play starts it.
      if (e instanceof DOMException && e.name === 'NotAllowedError') { blocked.current = true; setLabel('Play') }
    })
  }, [])

  // The film starts loading once the page has loaded, so the poster, the app and the fonts come first.
  // A tap on Play, or any scroll or key before that, starts it at once.
  useEffect(() => {
    let begun = false
    const begin = () => {
      if (begun) return
      begun = true
      off()
      setSrc(choice.src)
    }
    startRef.current = begin
    const input = ['wheel', 'touchstart', 'keydown', 'scroll'] as const
    const off = () => {
      window.removeEventListener('load', soon)
      input.forEach((e) => window.removeEventListener(e, soon))
    }
    // Not for a visit that opens further down the page (a link to #story): it starts when the hero comes into view.
    const away = () => { const r = stageRef.current?.getBoundingClientRect(); return !r || r.bottom <= 0 || r.top >= window.innerHeight }
    const soon = () => { if ((chosen.current ?? !calm()) && !away()) begin() }
    if (document.readyState === 'complete') soon()
    else window.addEventListener('load', soon, { once: true })
    input.forEach((e) => window.addEventListener(e, soon, { passive: true, once: true }))
    return off
  }, [choice.src])

  useEffect(() => { if (src) sync() }, [src, sync])

  useEffect(() => {
    const v = videoRef.current!
    const stage = stageRef.current!
    v.muted = true
    v.defaultMuted = true
    v.setAttribute('muted', '')
    const frame = v.parentElement!
    // Shown once it has drawn a picture of its own: until then the poster (the same frame) stays.
    const shown = () => frame.toggleAttribute('data-shown', true)
    const playing = () => {
      const rvfc = (v as HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number }).requestVideoFrameCallback
      if (rvfc) rvfc.call(v, shown)
      else shown()
    }
    const failed = () => { blocked.current = true; setLabel('Play') }
    v.addEventListener('playing', playing)
    v.addEventListener('error', failed)
    // Not drawn while off screen or in a background tab; picked up again only if it was playing.
    const io = new IntersectionObserver(([e]) => { offscreen.current = !e.isIntersecting; sync() })
    io.observe(stage)
    const vis = () => sync()
    document.addEventListener('visibilitychange', vis)
    window.addEventListener('cocoon-motion', vis)
    window.addEventListener('pageshow', vis)
    return () => {
      v.removeEventListener('playing', playing)
      v.removeEventListener('error', failed)
      io.disconnect()
      document.removeEventListener('visibilitychange', vis)
      window.removeEventListener('cocoon-motion', vis)
      window.removeEventListener('pageshow', vis)
    }
  }, [sync])

  // The poster stops 1px short of the right edge for the first paint (see hero-poster.ts). Once the visitor
  // scrolls, taps or types, the browser has stopped timing the page, and the poster takes the full width.
  useEffect(() => {
    const input = ['wheel', 'touchstart', 'keydown', 'pointerdown', 'scroll'] as const
    const widen = () => {
      if (posterRef.current) posterRef.current.style.width = '100%'
      input.forEach((e) => window.removeEventListener(e, widen))
    }
    input.forEach((e) => window.addEventListener(e, widen, { passive: true }))
    return () => input.forEach((e) => window.removeEventListener(e, widen))
  }, [])

  const toggle = () => {
    if (label === 'Pause') chosen.current = false
    else { chosen.current = true; blocked.current = false }
    sync()
  }

  // Opening sequence: each step sets an attribute on the stage, the CSS does the movement.
  useEffect(() => {
    const stage = stageRef.current!
    const img = posterRef.current
    const steps = ['intro', 'title', 'signature', 'nav'] as const
    const timers: number[] = []
    let begun = false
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
      if (begun || done) return
      begun = true
      let k = 1
      try { if (sessionStorage.getItem(SEEN)) k = 0.45 } catch { /* private mode */ }
      steps.forEach((s) => timers.push(window.setTimeout(() => stage.toggleAttribute(`data-${s}`, true), film.timing[s] * 1000 * k * 0.7)))
      timers.push(window.setTimeout(finish, (film.timing.nav * 0.7 + 1.4) * 1000 * k))
    }
    const input = ['wheel', 'touchmove', 'keydown', 'pointerdown'] as const
    const off = () => {
      input.forEach((e) => window.removeEventListener(e, finish))
      window.removeEventListener('cocoon-motion', calmed)
    }
    // Reduce motion switched on during the opening: the words go straight to their place.
    const calmed = () => { if (calm()) finish() }
    if (calm() || window.scrollY > 40) {
      stage.toggleAttribute('data-instant', true)
      finish()
      return
    }
    input.forEach((e) => window.addEventListener(e, finish, { passive: true }))
    window.addEventListener('cocoon-motion', calmed)
    // The words wait for the poster, or 1.6 s at most on a slow connection.
    if (!img || (img.complete && img.naturalWidth)) start()
    else img.addEventListener('load', start, { once: true })
    timers.push(window.setTimeout(start, 1600))
    return () => {
      timers.forEach(clearTimeout)
      off()
      img?.removeEventListener('load', start)
    }
  }, [])

  // COCOON is built from three clipped slats per letter. Once every slat has landed, the solid letter takes their place.
  useEffect(() => {
    const stage = stageRef.current!
    let frame = 0
    let waiting = false
    const whole = () => { if (stage.hasAttribute('data-title')) stage.toggleAttribute('data-whole', true) }
    const check = () => {
      if (waiting || stage.hasAttribute('data-whole') || !stage.hasAttribute('data-title')) return
      waiting = true
      frame = requestAnimationFrame(() => {
        frame = requestAnimationFrame(() => {
          const bands = [...stage.querySelectorAll<HTMLElement>('.cv-band')]
          if (!bands.length || typeof bands[0].getAnimations !== 'function') { window.setTimeout(whole, 2600); return }
          Promise.allSettled(bands.flatMap((b) => b.getAnimations()).map((a) => a.finished)).then(() => {
            if (bands.some((b) => b.getAnimations().some((a) => a.playState === 'running'))) { waiting = false; check(); return }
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

  // The words sink over the first 40% of a screen of scrolling, as in the approved opening. A CSS variable, no render.
  const sink = (y: number) => stageRef.current?.style.setProperty('--p', Math.min(1, Math.max(0, y / (window.innerHeight * TITLE))).toFixed(4))
  useMotionValueEvent(scrollY, 'change', sink)
  useEffect(() => { sink(window.scrollY) }, [])

  const letters = [...words.name]
  const title = (
    <>
      <h1 className="sr-only">{property.title ?? property.villa}</h1>
      <div className="cv-words" aria-hidden="true">
        <p className="cv-intro"><span className="cv-intro-in">{words.intro}</span></p>
        <p className="cv-the"><span className="cv-the-in">{words.the}</span></p>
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
          <span className="cv-sig-in"><em>{words.by}</em> {words.brand}</span>
        </p>
      </div>
    </>
  )
  const overlay = (
    <>
      <div className="cv-bar absolute inset-x-0 top-0 z-40">
        <Navbar />
      </div>
      <div className="cv-controls">
        <button type="button" onClick={toggle} aria-label={label === 'Pause' ? 'Pause the film' : 'Play the film'}>{label}</button>
        <MotionToggle className="motion-option" />
      </div>
    </>
  )

  return (
    <div id="villa" className="relative w-full">
      <ScrollExpandMedia
        mediaType="video"
        mediaSrc={src}
        posterSrc={choice.poster}
        posterId={POSTER_ID}
        title={title}
        overlay={overlay}
        inset={INSET}
        openOver={OPEN}
        still={quiet}
        videoRef={videoRef}
        onPoster={onPoster}
        sectionRef={stageRef}
        label={`${words.the} ${words.name} ${words.by} ${words.brand}`}
        className="cv-hero sx-cocoon"
        style={{ '--x': `${place.x}vw`, '--y': `${place.y}svh` } as CSSProperties}
      >
        <div className="after-film">{children}</div>
      </ScrollExpandMedia>
    </div>
  )
}
