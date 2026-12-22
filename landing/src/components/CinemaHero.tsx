import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { calm, useReducedMotion } from '../useScrollRect'
import { property } from '../property'
import { chapterAt, focusAt, frameAt, framePaths, journey } from '../cinema'
import { SLIM_QUERY, STILL_ID, stillLeft as placeStill, stillMarkup } from '../cinema-still'
import Navbar from './Navbar'
import MotionToggle from './MotionToggle'
import './film-hero.css'
import './cinema-hero.css'

// The opening: the resort from straight above in 4K, the words arrive (Introducing, THE COCOON, the
// signature), then scrolling flies the camera down to the villa, through its rooms and out to the pool.
// Native scrolling drives everything; the film only eases toward where the page is.
// Settings (still, frames, cuts, chapters) are in property.cinema; words, corner and timing in property.heroFilm.
const cinema = property.cinema!
const words = property.heroFilm!.words
const SMALL = '(max-width: 820px)'
const SLIM = SLIM_QUERY
const OS_CALM = '(prefers-reduced-motion: reduce)'
const SEEN = 'cocoon-hero-seen'
const EASE = 0.16 // share of the gap to the scroll target closed per animation frame
const TITLE = 40 // svh of scrolling that sinks the words
const AHEAD = 36 // frames kept ready ahead of the camera
const BEHIND = 10
const KEEP = 70 // frames further than this are let go (memory), except the coarse set
const COARSE = 12 // every 12th frame stays, so a fast jump always has something close to show
const PARALLEL = 6
const PLAY_SECONDS = 75 // the whole journey when it plays by itself

const J = journey(cinema)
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
  const [slim, setSlim] = useState(() => media(SLIM))
  const [osCalm, setOsCalm] = useState(() => media(OS_CALM))
  const quiet = useReducedMotion() || osCalm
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
    const qs = [[SMALL, setSmall], [SLIM, setSlim], [OS_CALM, setOsCalm]] as const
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
    if (calm() || media(OS_CALM) || scrollY > 40) {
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

  // The film: scroll position -> frame, frames streamed around the camera, drawn with a dissolve between neighbours.
  useEffect(() => {
    const wrap = wrapRef.current!
    const stage = stageRef.current!
    const canvas = canvasRef.current!
    const img = stillRef.current!
    const spacer = spacerRef.current!
    const ctx = canvas.getContext('2d', { alpha: false })!
    const paths = framePaths(cinema, small)
    const N = paths.length
    const images: (HTMLImageElement | undefined)[] = new Array(N)
    const loaded = new Uint8Array(N)
    const inflight = new Set<number>()
    const parts = (name: string) => [...stage.querySelectorAll<HTMLElement>(`[data-part=${name}]`)]
    const fills = parts('fill')
    const chapterButtons = parts('chapter')
    const rail = parts('rail')[0]
    const nowName = parts('now')[0]
    const calmNow = () => calm() || media(OS_CALM)

    let current = 0
    let snap = true
    let raf = 0
    let dest = { dw: 0, dh: 0, dy: 0 }
    let stillLeft = 0
    let drawnKey = ''
    let lastCenter = -999
    let pumpAllowed = false
    let wasStarted = false
    let wasEnd = false

    const coarse = (i: number) => i % COARSE === 0 || i === N - 1
    const nearest = (i: number) => {
      for (let d = 0; d < N; d++) {
        if (i - d >= 0 && loaded[i - d]) return i - d
        if (i + d < N && loaded[i + d]) return i + d
      }
      return -1
    }
    const request = (i: number) => {
      if (images[i] || inflight.has(i)) return
      const im = new Image()
      im.decoding = 'async'
      inflight.add(i)
      im.onload = () => {
        inflight.delete(i)
        loaded[i] = 1
        pump()
        schedule()
      }
      im.onerror = () => { inflight.delete(i); pump() }
      im.src = paths[i]
      images[i] = im
    }
    // Ahead of the camera first, then just behind it, then the coarse set further out.
    const order = (c: number) => {
      const list: number[] = []
      for (let d = 0; d <= AHEAD; d++) {
        if (c + d < N) list.push(c + d)
        if (d <= BEHIND && d && c - d >= 0) list.push(c - d)
      }
      for (let d = COARSE; d < N; d += COARSE) {
        const a = Math.round(c / COARSE) * COARSE
        if (a + d < N) list.push(a + d)
        if (a - d >= 0) list.push(a - d)
      }
      return list.filter((i) => !images[i])
    }
    let queue: number[] = []
    const pump = () => {
      if (!pumpAllowed) return
      while (inflight.size < PARALLEL && queue.length) request(queue.shift()!)
    }
    const recenter = (c: number) => {
      if (Math.abs(c - lastCenter) < 3) return
      lastCenter = c
      for (let i = 0; i < N; i++) {
        const im = images[i]
        if (im && loaded[i] && !coarse(i) && Math.abs(i - c) > KEEP) {
          im.onload = im.onerror = null
          im.removeAttribute('src')
          images[i] = undefined
          loaded[i] = 0
        }
      }
      queue = order(c)
      pump()
    }

    const fit = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const r = 16 / 9
      dest = w / h > r ? { dw: w, dh: w / r, dy: (h - w / r) / 2 } : { dw: h * r, dh: h, dy: 0 }
      // The full still sits exactly where the first frame will be drawn, so the hand-over shows no jump.
      // Placed in pixels, not percent: the still is 1px narrower than the canvas, so a percent would land half a pixel off.
      stillLeft = placeStill(w, h, J.chapters[0].focus, media(SLIM))
      img.style.objectPosition = `${stillLeft.toFixed(2)}px 50%`
    }
    // Until a frame arrives the canvas holds the still itself, so the 1px the still leaves free shows the same picture.
    const drawStill = () => {
      if (!img.complete || !img.naturalWidth) return
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const s = Math.max(w / img.naturalWidth, h / img.naturalHeight)
      const dw = img.naturalWidth * s
      const dh = img.naturalHeight * s
      const x = stillLeft
      const key = `still|${img.currentSrc}|${Math.round(x)}|${Math.round(dw)}`
      if (key === drawnKey) return
      drawnKey = key
      ctx.globalAlpha = 1
      ctx.drawImage(img, x, (h - dh) / 2, dw, dh)
    }
    const draw = (f: number, focus: number) => {
      const i = Math.floor(f)
      const t = f - i
      const a = loaded[i] ? i : nearest(i)
      if (a < 0) { drawStill(); return false }
      const w = canvas.clientWidth
      const x = Math.min(0, Math.max(w - dest.dw, w / 2 - dest.dw * focus))
      const b = t > 0.002 && i + 1 < N && loaded[i + 1] && a === i ? i + 1 : -1
      const alpha = b < 0 ? 0 : J.cut[i] ? t * t * (3 - 2 * t) : t
      const key = `${a}|${b}|${alpha.toFixed(3)}|${Math.round(x)}`
      if (key === drawnKey) return true
      drawnKey = key
      ctx.globalAlpha = 1
      ctx.drawImage(images[a]!, x, dest.dy, dest.dw, dest.dh)
      if (b >= 0 && alpha > 0.004) {
        ctx.globalAlpha = alpha
        ctx.drawImage(images[b]!, x, dest.dy, dest.dw, dest.dh)
        ctx.globalAlpha = 1
      }
      return true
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

      const quiet = calmNow()
      let target = frameAt(J, pos)
      // Reduced motion: no flying. Each chapter shows one still frame, and the picture changes as a cut.
      const chapter = J.chapters[chapterAt(J, pos)]
      if (quiet) target = chapter.frame
      current = quiet || snap ? target : current + (target - current) * EASE
      snap = false
      if (Math.abs(target - current) < 0.002) current = target
      recenter(Math.round(current))
      // Reduced motion also keeps the framing still: the chapter's own pan, no drift between chapters.
      const shown = draw(current, quiet ? chapter.focus : focusAt(J, pos))
      // The 4K still covers the film until the camera sets off and the frames around it have arrived.
      const lift = shown ? ramp(current, 0.15, 1.6) : 0
      img.style.opacity = String(1 - lift)

      // The signature has gone at 0.39 of TITLE: the controls move up after it, and the chapters show after them.
      stage.style.setProperty('--lift', ramp(pos, TITLE * 0.4, TITLE * 0.65).toFixed(3))
      rail.style.opacity = String(ramp(pos, TITLE * 0.7, TITLE) * (1 - ramp(over, 0, 0.35)))
      rail.style.visibility = pos > TITLE * 0.7 && over < 0.35 ? 'visible' : 'hidden'
      const now = chapterAt(J, pos)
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
      if (current !== target) schedule()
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
      drawnKey = ''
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
      if (playRaf || calmNow()) return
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

    // The first frames wait for the page to finish loading, so the still, the app and the fonts come first.
    const begin = () => { pumpAllowed = true; lastCenter = -999; recenter(Math.round(current)) }
    if (document.readyState === 'complete') begin()
    else window.addEventListener('load', begin, { once: true })
    const stillIn = () => { drawnKey = ''; schedule() }
    img.addEventListener('load', stillIn)
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('cocoon-motion', schedule)
    return () => {
      stop()
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('load', begin)
      img.removeEventListener('load', stillIn)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('cocoon-motion', schedule)
      for (const im of images) if (im) { im.onload = im.onerror = null; im.src = '' }
    }
  }, [small, slim])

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
