import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { calm, useReducedMotion } from '../useScrollRect'
import { property } from '../property'
import { chapterAt, frameAt, framePaths, journey, type FrameSet } from '../cinema'
import { SLIM_QUERY, STILL_ID, stillPlace, stillMarkup } from '../cinema-still'
import Navbar from './Navbar'
import MotionToggle from './MotionToggle'
import './film-hero.css'
import './cinema-hero.css'

// The opening: the resort from straight above, the words arrive (Introducing, THE COCOON, the
// signature), then scrolling flies the camera down to the villa, through its rooms and out to the pool.
// Native scrolling drives everything: the frame follows the scroll position directly.
// Settings (still, frames, cuts, chapters) are in property.cinema; words, corner and timing in property.heroFilm.
const cinema = property.cinema!
const words = property.heroFilm!.words
const SMALL = '(max-width: 820px)'
const SLIM = SLIM_QUERY
const SEEN = 'cocoon-hero-seen'
const TITLE = 40 // svh of scrolling that sinks the words
const AHEAD = 10 // frames decoded ahead of the camera, in the direction it moves
const BACK = 4 // and behind it, so turning back is instant
const FETCH_AHEAD = 36 // compressed frames fetched ahead
const FETCH_BACK = 16
const KEEP = 90 // compressed frames further than this are let go, except the coarse set
const NEAR = 24 // what stays while the page covers the film
const COARSE = 12 // every 12th frame stays, so a jump always lands near something
const FETCHES = 6
const DECODES = 3
const PLAY_SECONDS = 75 // the whole journey when it plays by itself

const J = journey(cinema)
const ASPECT = cinema.aspect ?? 16 / 9
const media = (q: string) => typeof matchMedia === 'function' && matchMedia(q).matches
const ramp = (x: number, a: number, b: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export default function CinemaHero({ children }: { children: ReactNode }) {
  const film = property.heroFilm!
  const wrapRef = useRef<HTMLDivElement>(null)
  const stageRef = useRef<HTMLElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const mediaRef = useRef<HTMLDivElement>(null)
  const stillRef = useRef<HTMLImageElement | null>(null)
  const spacerRef = useRef<HTMLDivElement>(null)
  const [small, setSmall] = useState(() => media(SMALL))
  // Same rule as the rest of the site: the Reduce motion button decides (it is always in the controls).
  const quiet = useReducedMotion()
  const [playing, setPlaying] = useState(false)
  const [started, setStarted] = useState(false) // past the opening: offer to start again
  const [atEnd, setAtEnd] = useState(false)
  const [full, setFull] = useState(false)
  const [canFull] = useState(() => typeof document !== 'undefined' && !!document.fullscreenEnabled)
  const playRef = useRef<() => void>(() => {})
  const stopRef = useRef<() => void>(() => {})

  const place = small ? film.place.mobile : film.place.desktop

  // The aerial is already on screen, painted from the page itself (see cinema-still.ts): move that element into the hero.
  useLayoutEffect(() => {
    let pic = document.getElementById(STILL_ID)
    if (!pic) {
      const t = document.createElement('template')
      t.innerHTML = stillMarkup(cinema)
      pic = t.content.firstElementChild as HTMLElement
    }
    mediaRef.current!.appendChild(pic)
    stillRef.current = pic.querySelector('img')
  }, [])

  useEffect(() => {
    const qs = [[SMALL, setSmall]] as const
    const offs = qs.map(([q, set]) => {
      const m = matchMedia(q)
      const on = () => set(m.matches)
      m.addEventListener('change', on)
      return () => m.removeEventListener('change', on)
    })
    return () => offs.forEach((off) => off())
  }, [])

  // Opening sequence: each step sets an attribute on the stage, the CSS does the movement.
  useEffect(() => {
    const stage = stageRef.current!
    const img = stillRef.current!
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
    if (calm() || scrollY > 40) {
      stage.toggleAttribute('data-instant', true)
      finish()
      return
    }
    input.forEach((e) => window.addEventListener(e, finish, { passive: true }))
    window.addEventListener('cocoon-motion', calmed)
    // The words wait for the picture, or 1.6 s at most on a slow connection.
    if (img.complete && img.naturalWidth) start()
    else img.addEventListener('load', start, { once: true })
    timers.push(window.setTimeout(start, 1600))
    return () => {
      timers.forEach(clearTimeout)
      off()
      img.removeEventListener('load', start)
    }
  }, [film.timing])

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

  // The film. Scroll position -> one whole frame, drawn the moment the scroll moves (no easing, no blending).
  // Frames are fetched around the camera and decoded off the main thread (createImageBitmap) a few frames ahead in
  // the direction of travel, so drawing never waits on a decode. Decoded frames are capped, and released when the
  // film is covered by the page.
  useEffect(() => {
    const wrap = wrapRef.current!
    const stage = stageRef.current!
    const canvas = canvasRef.current!
    const img = stillRef.current!
    const spacer = spacerRef.current!
    const ctx = canvas.getContext('2d', { alpha: false })!
    const N = J.count
    const parts = (name: string) => [...stage.querySelectorAll<HTMLElement>(`[data-part=${name}]`)]
    const fills = parts('fill')
    const chapterButtons = parts('chapter')
    const rail = parts('rail')[0]
    const nowName = parts('now')[0]
    const probe = /[?&]probe\b/.test(location.search)
    // Data saver or a very slow connection: fetch only the frames just ahead.
    const net = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection
    const lean = !!net && (!!net.saveData || /(^|-)2g$/.test(net.effectiveType ?? ''))

    let set: FrameSet | '' = ''
    let paths: string[] = []
    let blobs: (Blob | undefined)[] = new Array(N)
    let bitmaps: (ImageBitmap | undefined)[] = new Array(N)
    const fetching = new Set<number>()
    const decoding = new Set<number>()
    let generation = 0 // bumped when the frame set changes, so late arrivals from the old set are dropped
    let decodeSize: { resizeWidth: number; resizeHeight: number } | null = null

    let target = 0
    let dir = 1
    let shown = -1
    let shownKey = ''
    let raf = 0
    let ready = false // frames start after the page has loaded
    let covered = false
    let dest = { dw: 0, dh: 0, aspect: ASPECT }
    let still = [0, 0]
    let wasStarted = false
    let wasEnd = false

    const coarse = (i: number) => i % COARSE === 0 || i === N - 1
    const span = () => (dir > 0 ? [target - BACK, target + AHEAD] : [target - AHEAD, target + BACK])
    const inWindow = (i: number) => { const [a, b] = span(); return i >= a && i <= b }

    const fetchFrame = (i: number) => {
      const g = generation
      fetching.add(i)
      fetch(paths[i], { priority: Math.abs(i - target) < 3 ? 'high' : 'auto' } as RequestInit)
        .then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
        .then((b) => { if (g === generation) blobs[i] = b })
        .catch(() => {})
        .finally(() => { if (g === generation) { fetching.delete(i); pump() } })
    }
    const decodeFrame = (i: number) => {
      const g = generation
      decoding.add(i)
      const blob = blobs[i]!
      ;(decodeSize ? createImageBitmap(blob, { ...decodeSize, resizeQuality: 'high' }) : createImageBitmap(blob))
        .then((bm) => {
          if (g !== generation || covered || !inWindow(i) || bitmaps[i]) { bm.close(); return }
          bitmaps[i] = bm
          if (Math.abs(i - target) <= 12) schedule()
        })
        .catch(() => { blobs[i] = undefined })
        .finally(() => { if (g === generation) { decoding.delete(i); pump() } })
    }
    // What to fetch, nearest first along the direction of travel; then every 12th frame, so a jump lands near something.
    const fetchOrder = () => {
      const list: number[] = []
      const ahead = dir > 0 ? 1 : -1
      const reach = lean ? 12 : FETCH_AHEAD
      for (let d = 0; d <= reach; d++) {
        const a = target + ahead * d
        if (a >= 0 && a < N) list.push(a)
        const b = target - ahead * d
        if (d && d <= FETCH_BACK && b >= 0 && b < N) list.push(b)
      }
      // Before the first move, only what is just ahead: a visitor who never scrolls the film downloads little.
      if (target > 0 && !lean)
      for (let d = COARSE; d < N; d += COARSE) {
        const c = Math.round(target / COARSE) * COARSE
        if (c + d < N) list.push(c + d)
        if (c - d >= 0) list.push(c - d)
      }
      return list
    }
    const pump = () => {
      if (!ready || covered) return
      const [a, b] = span()
      // Decode the window, the frame under the camera first, then outward along the direction of travel.
      for (let d = 0; decoding.size < DECODES && d <= AHEAD; d++) {
        for (const i of [target + (dir > 0 ? d : -d), target - (dir > 0 ? d : -d)]) {
          if (i < a || i > b || i < 0 || i >= N || decoding.size >= DECODES) continue
          if (!bitmaps[i] && !decoding.has(i) && blobs[i]) decodeFrame(i)
        }
      }
      if (fetching.size >= FETCHES) return
      for (const i of fetchOrder()) {
        if (fetching.size >= FETCHES) break
        if (!blobs[i] && !fetching.has(i)) fetchFrame(i)
      }
    }
    // Let go of what the camera has left behind: decoded frames outside the window, compressed ones far away.
    const release = (all = false) => {
      for (let i = 0; i < N; i++) {
        if (bitmaps[i] && (all || !inWindow(i))) { bitmaps[i]!.close(); bitmaps[i] = undefined }
        if (blobs[i] && !coarse(i) && Math.abs(i - target) > (all ? NEAR : KEEP)) blobs[i] = undefined
      }
    }
    const changeSet = (next: FrameSet) => {
      if (next === set) return
      generation++
      release(true)
      blobs = new Array(N)
      bitmaps = new Array(N)
      fetching.clear()
      decoding.clear()
      set = next
      paths = framePaths(cinema, next)
      shownKey = ''
    }

    const fit = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const slimScreen = media(SLIM)
      // A film with one frame size reads it everywhere. Otherwise phones in portrait read the upright slices,
      // other screens the 1600 or 2560 frames, whichever covers the canvas.
      const wideW = w / h > 16 / 9 ? w : (h * 16) / 9
      const next: FrameSet = cinema.width ? 'hd' : slimScreen ? 's' : wideW * dpr <= 1700 ? 'm' : 'hd'
      changeSet(next)
      const aspect = cinema.width ? ASPECT : next === 's' ? 864 / 1440 : 16 / 9
      dest = w / h > aspect ? { dw: w, dh: w / aspect, aspect } : { dw: h * aspect, dh: h, aspect }
      // Large frames are decoded straight to the size they are drawn at: less memory, same sharpness.
      const natural = cinema.width ?? (next === 'hd' ? 2560 : next === 'm' ? 1600 : 864)
      const need = Math.round(dest.dw * dpr)
      decodeSize = need < natural * 0.85 ? { resizeWidth: need, resizeHeight: Math.round(need / aspect) } : null
      // The still sits exactly where the first frame is drawn, so the hand-over shows no jump.
      // Placed in pixels, not percent: the still is 1px narrower than the canvas, so a percent would land half a pixel off.
      still = stillPlace(w, h, ASPECT, J.chapters[0].focus, slimScreen && !cinema.width)
      img.style.objectPosition = `${still[0].toFixed(2)}px ${still[1].toFixed(2)}px`
    }
    // Until a frame arrives the canvas holds the still itself, so the 1px the still leaves free shows the same picture.
    const drawStill = () => {
      if (!img.complete || !img.naturalWidth) return
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight)
      const key = `still|${img.currentSrc}|${Math.round(still[0])}|${Math.round(still[1])}|${w}x${h}`
      if (key === shownKey) return
      shownKey = key
      ctx.drawImage(img, still[0], still[1], img.naturalWidth * s, img.naturalHeight * s)
    }
    // The frame under the camera, or while it decodes the nearest decoded frame of the same shot, never one from
    // across a cut. With neither, the picture already on screen stays.
    const pick = () => {
      if (bitmaps[target]) return target
      for (let d = 1; d <= 12; d++) {
        for (const i of [target - dir * d, target + dir * d]) {
          if (i >= 0 && i < N && bitmaps[i] && J.shot[i] === J.shot[target]) return i
        }
      }
      return -1
    }
    const draw = () => {
      const i = pick()
      if (i < 0) { if (shown < 0) drawStill(); return }
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      // Phone slices are already cut around the focus: they are only centred.
      const [x, y] = set === 's' && !cinema.width
        ? [(w - dest.dw) / 2, (h - dest.dh) / 2]
        : stillPlace(w, h, dest.aspect, J.focus[i], false)
      const key = `${set}|${i}|${Math.round(x)}|${Math.round(y)}|${Math.round(dest.dw)}`
      if (key === shownKey) return
      shownKey = key
      shown = i
      ctx.drawImage(bitmaps[i]!, x, y, dest.dw, dest.dh)
    }

    const tick = () => {
      raf = 0
      const h = stage.clientHeight
      const scrolled = Math.max(0, -wrap.getBoundingClientRect().top)
      const distance = spacer.offsetHeight
      const pos = (Math.min(scrolled, distance) / h) * 100 // svh into the journey
      const over = Math.min(1, Math.max(0, (scrolled - distance) / h))
      stage.style.setProperty('--p', Math.min(1, pos / TITLE).toFixed(4))
      stage.style.setProperty('--over', over.toFixed(3))
      stage.toggleAttribute('data-covered', over > 0.4)

      // Fully under the page: stop decoding and give the memory back.
      const isCovered = over >= 1
      if (isCovered !== covered) {
        covered = isCovered
        if (covered) release(true)
        else { shownKey = ''; pump() }
      }

      if (!ready && scrolled > 0 && document.readyState === 'complete') begin()
      const now = chapterAt(J, pos)
      // Reduced motion: no flying. Each chapter shows its own frame, and the picture changes as a cut.
      const t = calm() ? J.chapters[now].frame : frameAt(J, pos)
      if (t !== target) {
        dir = t > target ? 1 : -1
        target = t
        release()
        pump()
      }
      if (!covered) draw()
      // The 4K still is the first frame: it shows while the camera is there, and steps aside once the film is drawn.
      img.style.opacity = target === 0 || shown < 1 ? '1' : '0'
      if (probe) Object.assign(window, { __cine: { t: target, d: shown, set }, __drawn: shown })

      // The signature has gone at 0.39 of TITLE: the controls move up after it, and the chapters show after them.
      stage.style.setProperty('--lift', ramp(pos, TITLE * 0.4, TITLE * 0.65).toFixed(3))
      rail.style.opacity = String(ramp(pos, TITLE * 0.7, TITLE) * (1 - ramp(over, 0, 0.35)))
      rail.style.visibility = pos > TITLE * 0.7 && over < 0.35 ? 'visible' : 'hidden'
      chapterButtons.forEach((c, i) => c.setAttribute('aria-current', String(i === now)))
      if (nowName && nowName.textContent !== J.chapters[now].name) nowName.textContent = J.chapters[now].name
      fills.forEach((fill, i) => {
        const from = J.chapters[i].start
        const to = i + 1 < J.chapters.length ? J.chapters[i + 1].start : J.length
        fill.style.transform = `scaleX(${Math.min(1, Math.max(0, (pos - from) / (to - from || 1)))})`
      })
      const isStarted = pos > TITLE
      const isEnd = pos >= J.length - 2
      if (isStarted !== wasStarted) { wasStarted = isStarted; setStarted(isStarted) }
      if (isEnd !== wasEnd) { wasEnd = isEnd; setAtEnd(isEnd) }
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.imageSmoothingQuality = 'high'
      fit()
      shownKey = ''
      shown = Math.min(shown, 0)
      // Decoded sizes follow the canvas: decode the window again at the new size.
      for (let i = 0; i < N; i++) if (bitmaps[i]) { bitmaps[i]!.close(); bitmaps[i] = undefined }
      pump()
      schedule()
    }

    // ---- Play: the page scrolls itself at an even pace; any touch, wheel or key hands control back ----
    let playRaf = 0
    let last = 0
    let carry = 0
    const stop = () => {
      if (!playRaf) return
      cancelAnimationFrame(playRaf)
      playRaf = 0
      setPlaying(false)
      grab.forEach((e) => window.removeEventListener(e, userTook))
    }
    const userTook = (e: Event) => {
      if (e.type === 'keydown' && (e as KeyboardEvent).key === 'Tab') return
      if (e.target instanceof Element && e.target.closest('[data-part=controls]')) return
      stop()
    }
    const grab = ['wheel', 'touchstart', 'keydown', 'pointerdown'] as const
    const step = (t: number) => {
      const end = wrap.offsetTop + spacer.offsetHeight
      if (window.scrollY >= end - 1) { stop(); return }
      const dt = last ? Math.min(0.05, (t - last) / 1000) : 0
      last = t
      carry += (spacer.offsetHeight / PLAY_SECONDS) * dt
      const move = Math.floor(carry)
      if (move >= 1) { carry -= move; window.scrollBy({ top: move, behavior: 'instant' }) }
      playRaf = requestAnimationFrame(step)
    }
    const play = () => {
      if (playRaf || calm()) return
      const end = wrap.offsetTop + spacer.offsetHeight
      if (window.scrollY >= end - 1) window.scrollTo({ top: wrap.offsetTop, behavior: 'instant' })
      stage.toggleAttribute('data-quick', true)
      ;['intro', 'title', 'signature', 'nav'].forEach((s) => stage.toggleAttribute(`data-${s}`, true))
      last = 0
      carry = 0
      setPlaying(true)
      grab.forEach((e) => window.addEventListener(e, userTook, { passive: true }))
      playRaf = requestAnimationFrame(step)
    }
    playRef.current = play
    stopRef.current = stop

    // The first frames wait for the page to finish loading, so the still, the app and the fonts come first,
    // then a moment more unless the visitor scrolls: fetched any earlier, Google's speed test counts them
    // against the first paint (phone LCP 2.0 s or 6 s from one run to the next, 23 Dec).
    const begin = () => { if (ready) return; window.clearTimeout(later); ready = true; pump() }
    let later = 0
    const loaded = () => { later = window.setTimeout(begin, 1200) }
    const stillIn = () => { if (shown < 0) shownKey = ''; schedule() }
    img.addEventListener('load', stillIn)
    resize()
    if (document.readyState === 'complete') loaded()
    else window.addEventListener('load', loaded, { once: true })
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('cocoon-motion', schedule)
    return () => {
      stop()
      cancelAnimationFrame(raf)
      window.clearTimeout(later)
      ro.disconnect()
      generation++
      window.removeEventListener('load', loaded)
      img.removeEventListener('load', stillIn)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('cocoon-motion', schedule)
      for (const bm of bitmaps) bm?.close()
    }
  }, [])

  useEffect(() => {
    const on = () => setFull(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', on)
    return () => document.removeEventListener('fullscreenchange', on)
  }, [])

  const scrollToPos = (pos: number) => {
    const wrap = wrapRef.current!
    const h = stageRef.current!.clientHeight
    const top = wrap.getBoundingClientRect().top + window.scrollY + (pos / 100) * h
    window.scrollTo({ top, behavior: calm() ? 'instant' : 'smooth' })
  }
  const goTo = (i: number) => {
    stopRef.current()
    const c = J.chapters[i]
    scrollToPos(i ? (c.start + c.end) / 2 : 0)
  }
  const skip = () => {
    stopRef.current()
    const after = wrapRef.current!.querySelector<HTMLElement>('.after-film')
    after?.scrollIntoView({ behavior: calm() ? 'instant' : 'smooth' })
  }
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    else document.documentElement.requestFullscreen().catch(() => {})
  }

  const letters = [...words.name]

  return (
    <div ref={wrapRef} id="villa" className="relative w-full">
      <section
        ref={stageRef}
        aria-label={`${words.the} ${words.name} ${words.by} ${words.brand}`}
        className="cv-hero ch-hero sticky top-0 h-svh w-full overflow-hidden bg-[#0a0a0a]"
        data-corner={place.corner}
        style={{ '--x': `${place.x}vw`, '--y': `${place.y}svh` } as CSSProperties}
      >
        <h1 className="sr-only">{property.title ?? property.villa}</h1>

        <div ref={mediaRef} className="ch-media">
          <canvas ref={canvasRef} aria-hidden="true" />
        </div>
        <div className="cv-shade" aria-hidden="true" />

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

        <div className="cv-bar absolute inset-x-0 top-0 z-40">
          <Navbar />
        </div>

        {/* The journey's chapters: pick one and the camera goes there */}
        <nav data-part="rail" aria-label="The film, place by place" className="ch-rail">
          <span data-part="now" className="ch-now" aria-hidden="true">{J.chapters[0].name}</span>
          {J.chapters.map((c, i) => (
            <button key={c.name} type="button" data-part="chapter" aria-current={i === 0} onClick={() => goTo(i)}>
              <span className="ch-rail-name">{c.name}</span>
              <span className="ch-rail-line"><span data-part="fill" /></span>
            </button>
          ))}
        </nav>

        <div className="cv-controls ch-controls" data-part="controls">
          {!quiet && (
            <button type="button" onClick={() => (playing ? stopRef.current() : atEnd ? goTo(0) : playRef.current())} aria-label={playing ? 'Pause the film' : atEnd ? 'Watch the film again from the start' : 'Play the film'}>
              {playing ? 'Pause' : atEnd ? 'Replay' : 'Play'}
            </button>
          )}
          {started && (!atEnd || quiet) && (
            <button type="button" className="ch-restart" onClick={() => goTo(0)} aria-label="Back to the start of the film">From the start</button>
          )}
          <button type="button" onClick={skip}>Skip</button>
          {canFull && (
            <button type="button" onClick={toggleFull} aria-pressed={full}>{full ? 'Exit full screen' : 'Full screen'}</button>
          )}
          <MotionToggle className="motion-option" />
        </div>

        <div className="pointer-events-none absolute inset-0 z-30 bg-black opacity-[calc(var(--over,0)*0.4)]" />
      </section>

      <div ref={spacerRef} style={{ height: `${J.length}svh` }} />
      <div className="after-film">{children}</div>
    </div>
  )
}
