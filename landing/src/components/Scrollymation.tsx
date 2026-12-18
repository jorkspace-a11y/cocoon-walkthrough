import { useEffect, useRef, useState, type ReactNode } from 'react'
import { calm } from '../useScrollRect'
import Navbar from './Navbar'
import Hero from './Hero'
import { SectionType } from './GridWarp'
import type { StayProps } from '../booking'
import { OPENING, frameAt, panAt, panTrack, positionOf, roomId, timeline } from '../film'
import { property } from '../property'
import { stops } from '../sample'

const { film, inside } = property
const FRAME_COUNT = film.count
const { keys, holds, length: FILM_VH } = timeline(FRAME_COUNT, stops)
// The doors: words appear on the way in and are gone once the camera is through.
const DOOR = inside && { start: positionOf(keys, inside.frame - 22), end: positionOf(keys, inside.frame + 12) }
const PAN = panTrack(stops, holds, DOOR)
const [doorLeft, ...doorRight] = inside?.title.split(' ') ?? []
const READY_STRIDE = 16 // preloader waits for every 16th frame only (~35 frames); the rest stream in behind it
const EASE = 0.2 // share of the gap to the scroll target closed per animation frame; 1 = no smoothing

// Phones get a lighter copy of the film (1280 px WebP, about a third lighter). index.html preloads the matching first frame.
const small = typeof matchMedia === 'function' && matchMedia('(max-width: 820px)').matches
const framePath = (i: number) => small
  ? `${film.dir}/m/frame-${String(i).padStart(4, '0')}.webp`
  : `${film.dir}/frame-${String(i).padStart(4, '0')}.jpg`

// 0 to 1 as x goes from a to b, easing at both ends.
function ramp(x: number, a: number, b: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

// The pinned film. Children scroll up over its last frame, so the page never leaves the picture.
export default function Scrollymation({ children, ...stay }: StayProps & { children: ReactNode }) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const introRef = useRef<HTMLDivElement>(null)
  const spacerRef = useRef<HTMLDivElement>(null)

  const [progressPct, setProgressPct] = useState(0)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    const spacer = spacerRef.current
    if (!section || !canvas || !spacer) return
    const ctx = canvas.getContext('2d')!

    const images: HTMLImageElement[] = new Array(FRAME_COUNT)
    const loaded = new Uint8Array(FRAME_COUNT)
    let ratio = 0 // frame aspect ratio, known once the first frame lands
    let dest = { dy: 0, dw: 0, dh: 0 }
    let drawn = -1
    let drawnX = 0
    let current = 0 // eased frame position (float)
    let snap = true // first draw jumps straight to the scroll position instead of easing from frame 0
    let isReady = false
    let raf = 0

    const all = (part: string) => [...section.querySelectorAll<HTMLElement>(`[data-part=${part}]`)]
    const [bar] = all('bar')
    const [hint] = all('hint')
    const [rail] = all('rail')
    const [door] = all('door')
    const [wash] = all('wash')
    const cards = all('stop')
    const chapters = all('chapter')
    const fills = all('fill')
    const show = (el: HTMLElement | null | undefined, opacity: number) => {
      if (!el) return
      el.style.opacity = String(opacity)
      el.style.visibility = opacity ? 'visible' : 'hidden' // out of reach of clicks and the tab key too
    }

    // Closest frame that has arrived, so a gap in the stream shows a neighbour instead of nothing.
    const nearestLoaded = (i: number) => {
      for (let d = 0; d < FRAME_COUNT; d++) {
        if (i - d >= 0 && loaded[i - d]) return i - d
        if (i + d < FRAME_COUNT && loaded[i + d]) return i + d
      }
      return -1
    }

    // Cover-fit, like object-fit: cover. The rect always fills the canvas, so no clearRect is needed.
    const computeRect = () => {
      const w = canvas.clientWidth
      const h = canvas.clientHeight
      const ir = ratio || 16 / 9
      if (w / h > ir) dest = { dw: w, dh: w / ir, dy: (h - w / ir) / 2 }
      else dest = { dh: h, dw: h * ir, dy: 0 }
    }

    const draw = (index: number) => {
      const width = canvas.clientWidth
      const x = Math.min(0, Math.max(width - dest.dw, width / 2 - dest.dw * panAt(PAN, positionOf(keys, current))))
      if (index < 0 || (index === drawn && Math.abs(x - drawnX) < 0.5)) return
      drawn = index
      drawnX = x
      ctx.drawImage(images[index], x, dest.dy, dest.dw, dest.dh)
    }

    // pos: vh into the film. over: how far the page below has come up over it, 0 to 1.
    const syncText = (pos: number, over: number) => {
      const smooth = !calm()
      const intro = ramp(pos, 4, OPENING)
      show(introRef.current, 1 - intro)
      introRef.current?.style.setProperty('--sink', String(intro))
      show(hint, 1 - ramp(pos, 0, 15))
      show(rail, ramp(pos, OPENING * 0.6, OPENING) * (1 - ramp(over, 0, 0.35)))
      show(bar, 1 - ramp(over, 0.1, 0.5))
      show(wash, ramp(over, 0, 1))

      cards.forEach((card, i) => {
        const { start, end } = holds[i]
        const enter = ramp(pos, start - 12, start + 14)
        const leave = ramp(pos, end - 16, end + 4)
        show(card, enter * (1 - leave))
        if (smooth) card.style.setProperty('--rise', `${(1 - enter - leave) * 105}%`)
      })

      // Each chapter's line fills from the end of the stop before it to the end of its own.
      const now = holds.findIndex((h) => pos < h.end)
      fills.forEach((fill, i) => {
        const from = i ? holds[i - 1].end : OPENING
        fill.style.transform = `scaleX(${Math.min(1, Math.max(0, (pos - from) / (holds[i].end - from)))})`
      })
      chapters.forEach((c, i) => c.setAttribute('aria-current', String(i === (now < 0 ? holds.length - 1 : now))))

      if (door && DOOR) {
        const t = (pos - DOOR.start) / (DOOR.end - DOOR.start)
        show(door, ramp(t, 0, 0.3) * (1 - ramp(t, 0.82, 1)))
        if (smooth) door.style.setProperty('--open', String(ramp(t, 0.35, 1)))
      }
    }

    // One loop does everything: read scroll, move text, ease the film toward the target frame.
    // It reschedules itself only while the film is still catching up, then goes idle.
    const tick = () => {
      raf = 0
      const scrolled = -section.getBoundingClientRect().top
      const distance = spacer.offsetHeight
      const pos = Math.min(1, Math.max(0, scrolled / distance)) * FILM_VH
      syncText(pos, Math.max(0, (scrolled - distance) / canvas.clientHeight))
      if (!isReady) return

      const target = frameAt(keys, pos)
      current = !calm() && !snap ? current + (target - current) * EASE : target
      snap = false
      if (Math.abs(target - current) < 0.05) current = target
      stream(Math.round(current))
      draw(nearestLoaded(Math.round(current)))
      if (current !== target) schedule()
    }

    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(tick)
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25)
      canvas.width = Math.round(canvas.clientWidth * dpr)
      canvas.height = Math.round(canvas.clientHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0) // resizing a canvas resets its context state
      ctx.imageSmoothingQuality = 'medium'
      computeRect()
      drawn = -1
      schedule()
    }

    // ---- Stream frames: a coarse pass first (gates the preloader), then the gaps ----
    // ponytail: frames stay as <img> without forced decode, so the browser can drop decoded
    // bitmaps under memory pressure. Ceiling: a dropped frame re-decodes on draw (a few ms).
    // If that janks on slow phones, decode() a window of frames around the target instead.
    const coarse: number[] = []
    for (let i = 0; i < FRAME_COUNT; i += READY_STRIDE) coarse.push(i)
    if (coarse[coarse.length - 1] !== FRAME_COUNT - 1) coarse.push(FRAME_COUNT - 1)
    const coarseSet = new Set(coarse)


    let coarseSettled = 0
    const settle = (i: number) => {
      if (!coarseSet.has(i)) return
      coarseSettled++
      setProgressPct(Math.round((coarseSettled / coarse.length) * 100))
      if (coarseSettled === coarse.length) {
        isReady = true
        setReady(true)
        schedule()
      }
    }

    // Keep a coarse film for rapid seeking. Fill only the frames around the playhead.
    function stream(center:number){
      for(let i=0;i<FRAME_COUNT;i++){
        if(coarseSet.has(i))continue
        if(Math.abs(i-center)<=12){
          if(!images[i])request(i)
        }else if(images[i]){
          images[i].onload=images[i].onerror=null
          images[i].removeAttribute('src')
          delete images[i]
          loaded[i]=0
        }
      }
    }
    function request(i:number){
      const img = new Image()
      img.decoding = 'async'
      img.fetchPriority = coarseSet.has(i) ? 'auto' : 'low'
      img.onload = () => {
        loaded[i] = 1
        if (!ratio) {
          ratio = img.naturalWidth / img.naturalHeight
          computeRect()
        }
        settle(i)
        // A late frame may be closer to where the viewer is parked than the stand-in on screen.
        if (isReady && nearestLoaded(Math.round(current)) !== drawn) schedule()
      }
      img.onerror = () => settle(i) // a missing frame never hangs the preloader
      img.src = framePath(i + 1)
      images[i] = img
    }

    // The first frame is already on screen; the rest wait for the page load, so the app and fonts download first.
    request(coarse[0])
    const fetchFilm = () => coarse.forEach((i) => images[i] || request(i))
    if (document.readyState === 'complete') fetchFilm()
    else window.addEventListener('load', fetchFilm, { once: true })
    resize()
    window.addEventListener('cocoon-motion', schedule)
    window.addEventListener('resize', resize)
    window.addEventListener('scroll', schedule, { passive: true })

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('load', fetchFilm)
      window.removeEventListener('cocoon-motion', schedule)
      window.removeEventListener('resize', resize)
      window.removeEventListener('scroll', schedule)
      // Stop pending downloads (StrictMode remounts in dev would otherwise fetch every frame twice).
      for (const img of images) {
        if(!img)continue
        img.onload = img.onerror = null
        img.src = ''
      }
    }
  }, [])

  const goTo = (i: number) => {
    const { start, end } = holds[i]
    const top = sectionRef.current!.getBoundingClientRect().top + window.scrollY
    window.scrollTo({ top: top + ((start + end) / 2 / FILM_VH) * spacerRef.current!.offsetHeight })
  }

  return (
    <div ref={sectionRef} id="villa" className="relative w-full">
      <section aria-label={`${property.villa}, the film`} className="sticky top-0 h-svh w-full overflow-hidden bg-[#0a0a0a]">
        <div data-part="bar" className="absolute inset-x-0 top-0 z-40">
          <Navbar />
        </div>

        {/* While the film loads, its first frame is already on screen (preloaded from index.html), with a thin line filling at the foot */}
        <div
          className="absolute inset-0 z-30 bg-[#0a0a0a] bg-cover bg-center transition-opacity duration-700"
          style={{ backgroundImage: `url(${framePath(1)})`, opacity: ready ? 0 : 1, pointerEvents: ready ? 'none' : 'auto' }}
          aria-hidden={ready}
        >
          <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/50 to-transparent" />
          <div
            className="absolute inset-x-0 bottom-0 h-[2px] bg-white/20"
            role="progressbar"
            aria-label="Loading the film"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={progressPct}
          >
            <div className="h-full origin-left bg-white transition-transform duration-150" style={{ transform: `scaleX(${progressPct / 100})` }} />
          </div>
        </div>

        {/* Scroll-scrubbed frame sequence */}
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full block transition-opacity duration-700"
          style={{ opacity: ready ? 1 : 0 }}
          aria-hidden="true"
        />

        {/* Just enough shade for the white type */}
        <div className="absolute inset-x-0 top-0 h-36 pointer-events-none bg-gradient-to-b from-black/50 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-44 pointer-events-none bg-gradient-to-t from-black/60 to-transparent" />

        <Hero ref={introRef} ready={ready} {...stay} />

        <div data-part="hint" className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 pointer-events-none text-white/85" aria-hidden="true">
          <span className="text-[14px]">Scroll</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path d="M3.5 6l4.5 4.5L12.5 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* The doors: both words start together and part as the camera goes between them */}
        {inside && (
          <div data-part="door" className="absolute inset-0 z-10 grid place-items-center bg-black/25 opacity-0 pointer-events-none">
            <h2
              className="flex gap-[0.22em] whitespace-nowrap text-white text-[clamp(4.4rem,17vw,17rem)] leading-[0.8] [scale:calc(1+var(--open,0)*0.5)]"
              style={{ fontFamily: 'var(--font-condensed)' }}
            >
              <span className="translate-x-[calc(var(--open,0)*-34vw)]"><SectionType>{doorLeft}</SectionType></span>{' '}
              <span className="translate-x-[calc(var(--open,0)*34vw)]"><SectionType>{doorRight.join(' ')}</SectionType></span>
            </h2>
          </div>
        )}

        {/* Rooms, each name on the side its picture leaves free */}
        {stops.map((stop) => (
          <div
            key={stop.name}
            data-part="stop"
            className={`absolute inset-0 z-10 flex flex-col justify-end px-6 md:px-10 pb-24 md:pb-28 opacity-0 pointer-events-none from-black/70 via-black/10 via-45% to-transparent ${stop.side === 'right' ? 'items-end text-right bg-gradient-to-tl' : 'items-start bg-gradient-to-tr'}`}
            style={{ fontFamily: 'var(--font-display)' }}
          >
            <h2 className="overflow-clip -mb-[0.16em] pb-[0.16em] whitespace-nowrap text-white leading-[0.92] tracking-[-0.02em] text-[clamp(4rem,14vw,15rem)]">
              <span className="block translate-y-(--rise)"><SectionType>{stop.name}</SectionType></span>
            </h2>
            {stop.fact && (
              <p className="mt-3 md:mt-5 overflow-clip text-white italic leading-[1.15] text-[clamp(1.5rem,2.6vw,2.75rem)]">
                <span className="block translate-y-(--rise)">{stop.fact}</span>
              </p>
            )}
          </div>
        ))}

        {/* The film's timeline. Pick a room and the camera goes there. Phones show the lines only, the name is already on the picture. */}
        {stops.length > 0 && (
          <nav data-part="rail" aria-label="Rooms in the film" className="absolute inset-x-0 bottom-0 z-20 flex gap-2 px-6 md:px-10 pb-5 opacity-0">
            {stops.map((stop, i) => (
              <button
                key={stop.name}
                type="button"
                data-part="chapter"
                aria-label={stop.name}
                onClick={() => goTo(i)}
                className="group flex-1 min-w-0 min-h-12 flex flex-col justify-end gap-2.5 text-left text-[14px] text-white/80 hover:text-white aria-[current=true]:text-white transition-colors duration-200"
              >
                <span className="max-md:hidden whitespace-nowrap">{stop.name}</span>
                <span className="block h-[2px] w-full overflow-hidden bg-white/35 group-hover:bg-white/60 transition-colors duration-200">
                  <span data-part="fill" className="block h-full w-full origin-left bg-white" />
                </span>
              </button>
            ))}
          </nav>
        )}

        {/* Dims the last frame as the booking form comes up over it */}
        <div data-part="wash" className="absolute inset-0 z-30 bg-black/45 opacity-0 pointer-events-none" />
      </section>

      <div ref={spacerRef} style={{ height: `${FILM_VH}vh` }} />
      {/* One anchor per room at the middle of its stop: #room-pool and so on land the camera there */}
      {stops.map((stop, i) => (
        <span key={stop.name} id={roomId(stop.name)} className="absolute left-0" style={{ top: `${(holds[i].start + holds[i].end) / 2}vh` }} />
      ))}
      <div className="after-film">{children}</div>
    </div>
  )
}
