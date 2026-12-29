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
  useEffect(() => {
    const v = video.current
    if (!v || !src) return
    const seen = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !paused) v.play().catch(() => { stuck.current = true; setChosen(false) }); else v.pause()
    })
    seen.observe(v)
    return () => seen.disconnect()
  }, [src, paused])

  useScrollRect(ref, r => {
    const s = quiet ? 0 : Math.min(1, Math.max(0, -r.top / Math.max(1, r.height)))
    ref.current?.style.setProperty('--s', s.toFixed(3))
    ref.current?.classList.toggle('v-scrolled', s > 0.002)
  })

  const toggle = () => {
    const v = video.current
    if (!paused) { setChosen(false); v?.pause(); return }
    setChosen(true)
    if (v && src) v.play().catch(() => setChosen(false))
  }

  return (
    <section id="top" ref={ref} className={`v-hero${stage === 'open' ? ' is-open' : stage === 'load' ? ' is-load' : ''}`} aria-labelledby="v-hero-title">
      <h1 id="v-hero-title" className="sr-only">Cocoon villas for sale at K-Club Ubud, Bali</h1>
      <div className="v-hero-film">
        <video ref={video} src={src || undefined} poster="./films/loop/poster-720.webp?v=26" muted loop playsInline preload={quiet ? 'none' : 'auto'}
          aria-label="The Cocoon villas filmed from straight above, then a walk into a villa" />
      </div>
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
        <button type="button" onClick={toggle} aria-pressed={!paused}>{paused ? 'Play' : 'Pause'}</button>
        <MotionToggle className="v-hero-motion" />
      </div>
    </section>
  )
}
