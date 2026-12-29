import { useEffect, useRef, useState } from 'react'
import { useReducedMotion, useScrollRect } from '../useScrollRect'
import MotionToggle from '../components/MotionToggle'

// The opening (V28, mockup H chosen by the client on 29 Dec 2026): the 4K top-down aerial cut down the middle like two
// sliding doors, the client's top-down film behind them, and COCOON split in two, each half riding on its door.
// The doors part on arrival and keep parting as the page scrolls. The film keeps its own clock: never seeked.
// Reduce motion: the doors are already apart, nothing moves with the scroll, the film waits for Play.
// V29 (client, 29 Dec 2026): the doors stay shut for one second, then part a little at a time while the film loads,
// the share already loaded in Bebas between the two halves; at 100% they open in one move and the film shows.
// On phones they open all the way. The film starts loading at once (no more waiting for load + 1.2 s).
const HOLD = 1000
const FILL = 900    // fastest count from 0 to 100%, in ms
const CAP = 6000    // the doors open after this long whatever the network
const AERIAL = 'films/aerial/top-'
const POSTER = './films/loop/poster-720.webp?v=26'
const aerialSet = (ext: string) => [1280, 1920, 2560, 3840].map(w => `./${AERIAL}${w}.${ext} ${w}w`).join(', ')
const aerialPhone = (ext: string) => [810, 1215].map(w => `./${AERIAL}m-${w}.${ext} ${w}w`).join(', ')

function Door({ side }: { side: 'l' | 'r' }) {
  return (
    <div className={`v-door v-door-${side}`} aria-hidden="true">
      <picture>
        <source media="(max-aspect-ratio: 1/1)" type="image/avif" srcSet={aerialPhone('avif')} sizes="100vw" />
        <source media="(max-aspect-ratio: 1/1)" type="image/webp" srcSet={aerialPhone('webp')} sizes="100vw" />
        <source type="image/avif" srcSet={aerialSet('avif')} sizes="100vw" />
        <img src={`./${AERIAL}1920.webp`} srcSet={aerialSet('webp')} sizes="100vw" alt="" fetchPriority="high" decoding="async" />
      </picture>
    </div>
  )
}

// Muted is set as a property and as an attribute: phones only start a film by themselves when it is muted.
// told(true) once it plays, told(false, why) when the phone refuses or the start fails. A start cut short while the
// film loads is not a refusal: it tries again once the film can play.
function startFilm(v: HTMLVideoElement, told: (ok: boolean, why: string) => void) {
  v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.setAttribute('playsinline', '')
  v.play().then(() => told(true, 'playing'), (e: DOMException) => {
    told(false, `${e?.name ?? 'Error'}: ${e?.message ?? ''}`.slice(0, 120))
    if (e?.name !== 'NotAllowedError') v.addEventListener('canplay', () => { if (v.paused) startFilm(v, told) }, { once: true })
  })
}

// V29 phone fix 2 (client, 29 Dec 2026, 8:34 PM: still no film on his phone). Safari and every iPhone browser (all
// WebKit) also play an mp4 given to <img>, like an animated picture, even where they refuse to start a <video> by
// itself: Low Power Mode, "Auto-Play Video Previews" off, some in-app browsers. It also needs no partial (range)
// downloads. Probed once with a 1.5 KB film; Chrome and Firefox say no and keep the tap fallback.
let pictureFilm: Promise<boolean> | null = null
const canPictureFilm = () => pictureFilm ??= new Promise<boolean>(ok => {
  const i = new Image()
  i.onload = () => ok(i.naturalWidth > 0)
  i.onerror = () => ok(false)
  window.setTimeout(() => ok(false), 5000)
  i.src = './films/loop/probe.mp4'
})
const DEBUG = typeof location !== 'undefined' && /[?&]debug\b/.test(location.search)

export default function Hero28() {
  const ref = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const quiet = useReducedMotion()
  const pct = useRef<HTMLParagraphElement>(null)
  const stuck = useRef(false)
  const [phase, setPhase] = useState<'shut' | 'load' | 'open'>('shut')
  const stage = quiet ? 'open' : phase
  const [src, setSrc] = useState('')
  // The visitor's own Play or Pause wins; until then Reduce motion decides.
  const [chosen, setChosen] = useState<boolean | null>(null)
  const [blocked, setBlocked] = useState(false)
  const [picture, setPicture] = useState(false)
  const lastPlay = useRef('not called')
  const paused = chosen === null ? quiet : !chosen

  // Once the fonts are in (so the two halves of the name never jump), the film starts loading and the doors stay shut
  // for HOLD. Then they part with the share of the film ready to play, counted in the gap, and open at 100%.
  // Data Saver and slow connections get the lighter copy.
  useEffect(() => {
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    const lean = !!net && (!!net.saveData || /(^|-)[23]g$/.test(net.effectiveType ?? ''))
    let live = true, raf = 0, timer = 0
    const count = () => {
      const t0 = performance.now()
      let shown = 0, last = t0
      const step = (now: number) => {
        const v = video.current, el = now - t0
        let ready = stuck.current || el > CAP ? 1 : 0
        if (v && !ready) {
          if (v.readyState >= 3) ready = 1
          else for (let i = 0; i < v.buffered.length; i++) {
            if (v.buffered.start(i) <= v.currentTime + 0.1) ready = Math.max(ready, (v.buffered.end(i) - v.currentTime) / 2)
          }
        }
        const target = Math.min(1, Math.max(ready, Math.min(0.85, el / 3500)))
        shown = Math.min(target, shown + (now - last) / FILL)
        last = now
        ref.current?.style.setProperty('--p', shown.toFixed(3))
        if (pct.current) pct.current.textContent = `${Math.round(shown * 100)}%`
        if (shown >= 1) { setPhase('open'); return }
        raf = requestAnimationFrame(step)
      }
      setPhase('load')
      raf = requestAnimationFrame(step)
    }
    // The doors' aerial is decoded first, so the shut second shows the picture (at most 2.5 s of waiting).
    const door = ref.current?.querySelector<HTMLImageElement>('.v-door img')
    const pictured = Promise.race([door?.decode().catch(() => {}), new Promise(r => setTimeout(r, 2500))])
    Promise.all([document.fonts.ready, pictured]).then(() => requestAnimationFrame(() => {
      if (!live) return
      setSrc(lean ? './films/loop/film-480.mp4?v=26' : './films/loop/film-720.mp4?v=26')
      timer = window.setTimeout(count, HOLD)
    }))
    return () => { live = false; window.clearTimeout(timer); cancelAnimationFrame(raf) }
  }, [])

  // Play only while the hero is on screen and the visitor has not paused it.
  // V29 phone fix: when the phone refuses to start it, the film no longer stays stopped: the first tap anywhere on the
  // page starts it, and Play shows meanwhile.
  const told = (ok: boolean, why: string) => {
    lastPlay.current = why
    if (!ok) stuck.current = true
    setBlocked(!ok)
    if (!ok && why.startsWith('NotAllowed')) canPictureFilm().then(yes => { if (yes) setPicture(true) })
  }
  useEffect(() => {
    const v = video.current
    if (!v || !src) return
    let inView = false
    const seen = new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView && !paused) startFilm(v, told); else v.pause() })
    // Phones stop the film when the visitor switches apps; it starts again on return.
    const back = () => { if (!document.hidden && inView && !paused && v.paused) startFilm(v, told) }
    seen.observe(v)
    document.addEventListener('visibilitychange', back)
    return () => { seen.disconnect(); document.removeEventListener('visibilitychange', back) }
  }, [src, paused])
  useEffect(() => {
    const v = video.current
    if (!blocked || paused || picture || !v) return
    const kinds = ['pointerup', 'touchend', 'click', 'keydown'] as const
    const again = () => { if (v.getBoundingClientRect().bottom > 0) startFilm(v, told) }
    kinds.forEach(k => window.addEventListener(k, again, { capture: true, passive: true }))
    return () => kinds.forEach(k => window.removeEventListener(k, again, { capture: true }))
  }, [blocked, paused, picture])

  // Doors open, film meant to play, yet still at its first frame after 3.5 s: whatever the cause, WebKit gets the
  // picture copy, other browsers keep Play and the tap fallback.
  useEffect(() => {
    const v = video.current
    if (stage !== 'open' || !src || paused || picture || !v) return
    const t = window.setTimeout(() => {
      if (v.currentTime > 0.3 && !v.paused) return
      lastPlay.current += ` | stalled at ${v.currentTime.toFixed(2)} s, readyState ${v.readyState}`
      canPictureFilm().then(yes => { if (yes) setPicture(true); else setBlocked(true) })
    }, 3500)
    return () => window.clearTimeout(t)
  }, [stage, src, paused, picture])
  useEffect(() => { if (picture) video.current?.pause() }, [picture])
  // Whatever started it (the autoplay attribute, a tap, a retry), a film that plays clears the refusal.
  useEffect(() => {
    const v = video.current
    if (!v) return
    const on = () => { lastPlay.current = 'playing'; setBlocked(false) }
    v.addEventListener('playing', on)
    return () => v.removeEventListener('playing', on)
  }, [])

  // On-screen readout for testing on a phone (?debug in the address): what the film element is doing.
  const dbg = useRef<HTMLPreElement>(null)
  useEffect(() => {
    if (!DEBUG) return
    const id = window.setInterval(() => {
      const v = video.current, el = dbg.current
      if (!v || !el) return
      const end = v.buffered.length ? v.buffered.end(v.buffered.length - 1).toFixed(1) : '0'
      const net = (navigator as Navigator & { connection?: { effectiveType?: string; saveData?: boolean } }).connection
      canPictureFilm().then(yes => {
        el.textContent = [
          navigator.userAgent,
          `mode ${picture ? 'picture' : 'video'}  stage ${stage}  blocked ${blocked}  chosen ${chosen}  calm ${quiet}`,
          `src ${(v.currentSrc || 'none').split('/').pop()}`,
          `readyState ${v.readyState}  network ${v.networkState}  error ${v.error ? v.error.code + ' ' + v.error.message : 'none'}`,
          `time ${v.currentTime.toFixed(2)}  paused ${v.paused}  muted ${v.muted}/${v.hasAttribute('muted')}  buffered to ${end} s`,
          `play(): ${lastPlay.current}`,
          `film as picture supported: ${yes}  net ${net?.effectiveType ?? '?'} saveData ${net?.saveData ?? '?'}  page ${document.visibilityState}`,
        ].join('\n')
      })
    }, 500)
    return () => window.clearInterval(id)
  }, [picture, stage, blocked, chosen, quiet])

  // Written only when it changes: once the hero is gone the scroll costs nothing here.
  const lastS = useRef('')
  useScrollRect(ref, r => {
    const s = (quiet ? 0 : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)))).toFixed(3)
    if (s === lastS.current) return
    lastS.current = s
    ref.current?.style.setProperty('--s', s)
    ref.current?.classList.toggle('v-scrolled', +s > 0.002)
  })

  const still = paused || (blocked && !picture)
  const toggle = () => {
    const v = video.current
    if (!still) { setChosen(false); v?.pause(); return }
    setChosen(true)
    if (v && src && !picture) startFilm(v, told)
  }

  return (
    <section id="top" ref={ref} className={`v-hero${stage === 'open' ? ' is-open' : stage === 'load' ? ' is-load' : ''}`} aria-labelledby="v-hero-title">
      <h1 id="v-hero-title" className="sr-only">Cocoon villas for sale at K-Club Ubud, Bali</h1>
      <div className="v-hero-film">
        <video ref={video} src={src || undefined} poster={POSTER} muted loop playsInline autoPlay={!paused} preload={quiet ? 'none' : 'auto'}
          aria-label="The Cocoon villas filmed from straight above, then a walk into a villa" />
        {picture && <img src={paused ? POSTER : src} alt="" aria-hidden="true" decoding="async" />}
      </div>
      {DEBUG && <pre ref={dbg} className="v-debug" />}
      <Door side="l" />
      <Door side="r" />
      <div className="v-half v-half-l" aria-hidden="true">
        <p className="v-intro">Introducing</p>
        <p className="v-the">THE</p>
        <span className="v-name">COC</span>
      </div>
      <p ref={pct} className="v-load" aria-hidden="true">0%</p>
      <div className="v-half v-half-r" aria-hidden="true">
        <span className="v-name">OON</span>
        <p className="v-sig"><em>by</em> KClub Ubud</p>
      </div>
      <a href="#story" className="v-explore">Explore more
        <svg viewBox="0 0 12 14" width="12" height="14" aria-hidden="true"><path d="M6 1v12M1 8l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
      </a>
      <div className="v-hero-ctl">
        <button type="button" onClick={toggle} aria-pressed={!still}>{still ? 'Play' : 'Pause'}</button>
        <MotionToggle className="v-hero-motion" />
      </div>
    </section>
  )
}
