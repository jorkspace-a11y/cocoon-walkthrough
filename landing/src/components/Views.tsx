import { useEffect, useRef, useState } from 'react'
import { property } from '../property'
import { sphere } from '../sphere'
import Focus from './Focus'
import { useGlide } from './redesign/modules'
import { useFinePointer } from './redesign/interactive'

const SERIF = { fontFamily: 'var(--font-display)' }
const views = property.views ?? []
const shots = property.ring?.shots ?? []
const tours = property.tours ?? []

// A tour made on viewin360 (Kuula). It loads when the section comes close. A cover over it has to be clicked
// first, so a wheel or a finger passing over the frame still scrolls the page instead of turning the view.
// The cover comes back once the frame leaves the screen.
function Tour360({ villa, src }: { villa: string; src: string }) {
  const box = useRef<HTMLDivElement>(null)
  const [near, setNear] = useState(false)
  const [live, setLive] = useState(false)
  useEffect(() => {
    const el = box.current
    if (!el) return
    const load = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '900px 0px' })
    const away = new IntersectionObserver(([e]) => !e.isIntersecting && setLive(false))
    load.observe(el)
    away.observe(el)
    return () => { load.disconnect(); away.disconnect() }
  }, [])
  return (
    <div ref={box} className="tour-frame" data-live={live || undefined}>
      {near && <iframe key={src} src={src} title={`360 tour of the ${villa}, room by room`} allow="xr-spatial-tracking; gyroscope; accelerometer; fullscreen" allowFullScreen />}
      {!live && (
        <button type="button" className="tour-start" data-cursor="Start" onClick={() => setLive(true)}>
          <span className="tour-start-ring" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M8 5.5v11l9-5.5-9-5.5Z" fill="currentColor" /></svg>
          </span>
          <span className="tour-start-label">Start the {villa} tour</span>
          <span className="tour-start-hint">Drag to look around. The arrows and the dots move from room to room.</span>
        </button>
      )}
    </div>
  )
}

const TAB = 'min-h-11 border-t pt-2 text-left text-[14px] transition-colors duration-200'

// 360 degree photos of each villa. Nothing loads until the section is close, then one photo per room picked.
// Embedded in the tour chapter it drops its own title and adds the villa's renders below the viewer:
// a render of a room that also has a 360 photo opens that room in the viewer.
export default function Views({ embedded = false }: { embedded?: boolean }) {
  const [villa, setVilla] = useState(0)
  const glide = useGlide<HTMLDivElement>()
  const [room, setRoom] = useState(0)
  const [near, setNear] = useState(false)
  const [status, setStatus] = useState('')
  const [moved, setMoved] = useState(false)
  const section = useRef<HTMLElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const viewer = useRef<ReturnType<typeof sphere>>(null)
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)

  useEffect(() => {
    if (!section.current) return
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '800px 0px' })
    watch.observe(section.current)
    return () => watch.disconnect()
  }, [])

  useEffect(() => {
    if (!near || !canvas.current) return
    viewer.current ??= sphere(canvas.current)
    if (!viewer.current) return setStatus('This browser cannot show 360 degree photos.')
    let current = true
    setStatus('Loading')
    viewer.current.load(views[villa].rooms[room].src).then(
      () => current && setStatus(''),
      () => current && setStatus('This view did not load. Pick another room.'),
    )
    return () => {
      current = false
    }
  }, [near, villa, room])

  useEffect(() => {
    const repaint = () => viewer.current?.paint()
    addEventListener('resize', repaint)
    return () => removeEventListener('resize', repaint)
  }, [])

  if (!views.length) return null
  const turn = (x: number, y: number, z = 0) => {
    viewer.current?.turn(x, y, z)
    setMoved(true)
  }
  const rooms = views[villa].rooms
  const renders = shots.filter((s) => s.name.startsWith(views[villa].villa + ','))
  const kuula = embedded ? tours.find((t) => t.villa === views[villa].villa) : undefined
  const fine = useFinePointer()
  const open = (i: number) => {
    setRoom(i)
    const top = canvas.current?.getBoundingClientRect().top ?? 0
    if (top < 0 || top > innerHeight * 0.5) canvas.current?.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.reducedMotion === 'reduce' ? 'instant' : 'smooth' })
    canvas.current?.focus({ preventScroll: true })
  }
  const Tag = embedded ? 'div' : 'section'

  return (
    <Tag id="views" ref={section as never} className={`relative z-20 px-6 md:px-10 ${embedded ? 'pt-10' : 'pt-28'} pb-12`}>
      {!embedded && <Focus line="360°" italic="tour" />}

      {views.length > 1 && (
        <div className={`${embedded ? 'mt-0' : 'mt-12'} flex gap-8`} role="group" aria-label="Villa" ref={glide}>
          {views.map((v, i) => (
            <button
              key={v.villa}
              type="button"
              aria-pressed={i === villa}
              onClick={() => {
                setVilla(i)
                setRoom(0)
              }}
              className={`min-h-11 text-[clamp(1.75rem,3vw,2.5rem)] leading-none transition-colors duration-200 ${i === villa ? 'text-white' : 'text-white/75 hover:text-white/80'}`}
              style={SERIF}
            >
              {v.villa}
            </button>
          ))}
        </div>
      )}

      {kuula ? (
        <>
          <Tour360 villa={kuula.villa} src={kuula.src} />
          <a className="tour-open" href={kuula.src.replace('&fs=0', '&fs=1')} target="_blank" rel="noreferrer">Open the {kuula.villa} tour full screen ↗</a>
        </>
      ) : (<>
      <div data-cursor="Drag" className="relative mt-6 overflow-hidden rounded-md bg-white/5">
        <canvas
          ref={canvas}
          tabIndex={0}
          aria-label={`360 degree view of the ${rooms[room].name.toLowerCase()}, ${views[villa].villa}. Drag or use the arrow keys to look around.`}
          className="block w-full aspect-[4/5] md:aspect-[2/1] cursor-grab active:cursor-grabbing touch-pan-y outline-none focus-visible:ring-2 focus-visible:ring-white"
          onPointerDown={(e) => {
            if (!e.isPrimary || e.button !== 0) return
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
          }}
          onPointerMove={(e) => {
            if (drag.current?.id !== e.pointerId) return
            const k = 2.2 / e.currentTarget.clientHeight
            turn((drag.current.x - e.clientX) * k, (e.clientY - drag.current.y) * k)
            drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
          }}
          onLostPointerCapture={e => { if (drag.current?.id === e.pointerId) drag.current = null }}
          onKeyDown={(e) => {
            const x = { ArrowRight: 1, ArrowLeft: -1 }[e.key] ?? 0
            const y = { ArrowUp: 1, ArrowDown: -1 }[e.key] ?? 0
            if (!x && !y) return
            e.preventDefault()
            turn(x * 0.12, y * 0.12)
          }}
        />
        <p role="status" className="pointer-events-none absolute left-4 bottom-4 text-[13px] text-white [text-shadow:0_1px_8px_rgba(0,0,0,0.7)]">
          {status || (!moved && 'Drag to look around')}
        </p>
        <div className="absolute right-3 bottom-3 flex gap-2">
          {[['Zoom out', 0.28, 'M4 8h8'], ['Zoom in', -0.28, 'M4 8h8M8 4v8']].map(([label, z, d]) => (
            <button
              key={label as string}
              type="button"
              aria-label={label as string}
              onClick={() => turn(0, 0, z as number)}
              className="grid place-items-center size-11 rounded-md bg-[#0a0a0a]/70 text-white hover:bg-white hover:text-[#0a0a0a] transition-colors duration-200"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d={d as string} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-3 md:grid-cols-6 gap-x-3 gap-y-2" role="group" aria-label="Room">
        {rooms.map((r, i) => (
          <button
            key={r.name}
            type="button"
            aria-pressed={i === room}
            onClick={() => setRoom(i)}
            className={`${TAB} ${i === room ? 'border-white text-white' : 'border-white/25 text-white/60 hover:text-white'}`}
          >
            {r.name}
          </button>
        ))}
      </div>
      </>)}

      {embedded && renders.length > 0 && (
        <div className="tour-renders" role="list" aria-label={`${views[villa].villa} renders`}>
          {renders.map((s) => {
            const label = s.name.split(', ')[1]
            const match = kuula ? -1 : rooms.findIndex((r) => r.name.toLowerCase() === label)
            const body = (
              <>
                <img src={s.photo} alt={s.alt} loading="lazy" decoding="async" />
                <span className="tour-render-cap">
                  {label}
                  {match >= 0 && <em>360°</em>}
                </span>
              </>
            )
            return (
              <div role="listitem" key={s.name} className="tour-render">
                {match >= 0 ? (
                  <button type="button" data-cursor="Open 360°" aria-label={`Open the ${label} in 360°`} aria-pressed={match === room} onClick={() => open(match)}>
                    {body}
                  </button>
                ) : (
                  <figure>{body}</figure>
                )}
              </div>
            )
          })}
        </div>
      )}
      {embedded && <p className="tour-note">{kuula ? `${views[villa].villa} renders. ${fine ? 'Point at a photo to see it wider.' : 'Swipe for more.'}` : 'Renders. Rooms marked 360° open in the viewer above.'}</p>}
    </Tag>
  )
}
