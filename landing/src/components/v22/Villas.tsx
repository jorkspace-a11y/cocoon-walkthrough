// Which villa: Kokoon or Elegant Cocoon. The choice is shared with the tour, the investment scheme and the form,
// and kept for the next visit. Techniques from 21st.dev, in the site's own type:
// - Slideshow (@youcefbnm, id 25998): pictures change with a clip-path wipe, here driven by the room names.
// - Number Flow (@barvian): figures roll to the other villa's values when the villa changes.
import { startTransition, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { StayProps } from '../../booking'
import { property } from '../../property'
import { sphere } from '../../sphere'
import { useReducedMotion } from '../../useScrollRect'
import { useFinePointer } from '../redesign/interactive'
import type { usePrices } from '../Prices'
import { villas } from './content'

const EASE = [0.2, 0.75, 0.22, 1] as const
export const villaIndex = (unit?: string) => (unit === 'Elegant Cocoon' ? 1 : 0)

function Switch({ v, choose, size = 'big' }: { v: number; choose: (i: number) => void; size?: 'big' | 'small' }) {
  return <div className={size === 'big' ? 'vl-switch' : 'tr-switch'} role="radiogroup" aria-label="Villa">
    {villas.map((x, i) => <button key={x.name} type="button" role="radio" aria-checked={i === v} onClick={() => choose(i)}
      onKeyDown={e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
        e.preventDefault()
        const next = 1 - i
        choose(next)
        ;(e.currentTarget.parentElement?.children[next] as HTMLElement | undefined)?.focus()
      }} tabIndex={i === v ? 0 : -1}>{x.name}</button>)}
  </div>
}

// The section that was clicked answers at once; the other sections follow the shared choice in a
// low-priority render, so a tap never waits for the tour, the scheme and the form to redraw.
// A figure that rolls to its new value: the old one leaves upward as the new one rises into the same cell.
// Transforms only, nothing is measured, so a tap on a slow phone still answers within a frame or two.
const one = new Intl.NumberFormat('en', { maximumFractionDigits: 1 })
const euros = new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
function Roll({ value, calm }: { value: string; calm: boolean }) {
  return <span className="vl-roll">
    <AnimatePresence initial={false}>
      <motion.span key={value} initial={{ y: '105%' }} animate={{ y: '0%' }} exit={{ y: '-105%' }} transition={{ duration: calm ? 0 : 0.55, ease: EASE }}>{value}</motion.span>
    </AnimatePresence>
  </span>
}

function useVilla({ stay, setStay }: StayProps) {
  const [v, setV] = useState(villaIndex(stay.unit))
  useEffect(() => setV(villaIndex(stay.unit)), [stay.unit])
  const pick = (i: number) => { setV(i); startTransition(() => setStay({ ...stay, unit: villas[i].name })) }
  return [v, pick] as const
}

export function Villas22({ prices, stay, setStay }: StayProps & { prices: ReturnType<typeof usePrices> }) {
  const calm = useReducedMotion()
  const fine = useFinePointer()
  const [v, pick] = useVilla({ stay, setStay })
  const villa = villas[v]
  const unit = property.sale!.units[v]
  const [roomName, setRoomName] = useState('Outside')
  const [dir, setDir] = useState(1)
  const swipe = useRef<{ x: number; y: number } | null>(null)
  const rooms = villa.rooms
  const ri = Math.max(0, rooms.findIndex(r => r.name === roomName))
  const room = rooms[ri]
  const choose = (i: number) => { setDir(i > v ? 1 : -1); pick(i) }
  const show = (i: number) => { setDir(i >= ri ? 1 : -1); setRoomName(rooms[(i + rooms.length) % rooms.length].name) }
  const quote = prices.data?.units[villa.name]

  // Once the section is close, fetch the pictures a tap can bring next, so a switch never shows an empty stage.
  const root = useRef<HTMLElement>(null)
  const [warm, setWarm] = useState(false)
  useEffect(() => {
    const el = root.current
    if (!el) return
    const watch = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setWarm(true); watch.disconnect() } }, { rootMargin: '700px 0px' })
    watch.observe(el)
    return () => watch.disconnect()
  }, [])
  useEffect(() => {
    if (!warm) return
    const other = villas[1 - v].rooms
    for (const r of [rooms[(ri + 1) % rooms.length], rooms[(ri - 1 + rooms.length) % rooms.length], other.find(o => o.name === room.name) ?? other[0]]) {
      if (!r?.photo) continue
      const img = new Image()
      img.sizes = '100vw'
      if (r.photo.srcSet) img.srcset = r.photo.srcSet
      img.src = r.photo.src
    }
  }, [warm, v, ri])
  const total = quote?.total ?? unit.total
  const left = total - (quote?.sold ?? unit.sold)
  const checked = prices.data ? new Date(prices.data.at).toLocaleDateString('en-GB', { timeZone: 'Asia/Makassar', day: 'numeric', month: 'short' }) : null
  const from = dir > 0 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)'

  return <section ref={root} id="units" className="v22 vl" aria-label="The two villas">
    <h2 className="sr-only">Compare Kokoon and Elegant Cocoon</h2>
    <div className="vl-top">
      <Switch v={v} choose={choose} />
      <dl className="vl-facts">
        <div><dt>Total area</dt><dd><Roll calm={calm} value={one.format(villa.total) + ' m²'} /></dd></div>
        <div><dt>{villa.levels === 1 ? 'Level' : 'Levels'}</dt><dd><Roll calm={calm} value={String(villa.levels)} /></dd></div>
        {villa.areas.map(([label, value], i) => <div key={i}><dt>{label}</dt><dd><Roll calm={calm} value={one.format(value) + ' m²'} /></dd></div>)}
        <div><dt>Available</dt><dd>{left > 0 ? <><Roll calm={calm} value={String(left)} /> <small>of {total}</small></> : 'Sold out'}</dd></div>
        {quote?.price ? <div><dt>{prices.state === 'ok' ? 'Price today' : `Price on ${checked}`}</dt><dd><Roll calm={calm} value={euros.format(quote.price)} /></dd></div>
          : <div><dt>Launch price</dt><dd>{unit.launch}</dd></div>}
      </dl>
    </div>

    <div className="vl-stage" tabIndex={0} role="group" aria-roledescription="gallery" aria-label={`${villa.name}: ${room.name.toLowerCase()}`}
      data-cursor={fine && room.photo ? 'Drag' : undefined} data-plan={room.plan || undefined}
      onKeyDown={e => { if (e.key === 'ArrowRight') show(ri + 1); if (e.key === 'ArrowLeft') show(ri - 1) }}
      onPointerDown={e => { if (!room.film) swipe.current = { x: e.clientX, y: e.clientY } }}
      onPointerUp={e => {
        const s = swipe.current
        swipe.current = null
        if (!s) return
        const dx = e.clientX - s.x
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y)) show(ri + (dx < 0 ? 1 : -1))
      }}>
      <AnimatePresence initial={false}>
        <motion.div key={villa.name + room.name} className="vl-slide"
          initial={{ clipPath: from }} animate={{ clipPath: 'inset(0 0% 0 0%)' }} exit={{ opacity: 1, transition: { duration: calm ? 0 : 0.75 } }}
          transition={{ duration: calm ? 0 : 0.75, ease: EASE }}>
          {room.photo && <img src={room.photo.src} srcSet={room.photo.srcSet} sizes="100vw" width={room.photo.w} height={room.photo.h}
            alt={room.photo.alt} loading="lazy" decoding="async" draggable={false} />}
          {room.plan && <img className="vl-plan" src={villa.plan.src} width={villa.plan.w} height={villa.plan.h} alt={villa.plan.alt} loading="lazy" decoding="async" draggable={false} />}
          {room.film && <video src={room.film} controls playsInline preload="metadata" aria-label={`Film of the ${villa.name}`} />}
        </motion.div>
      </AnimatePresence>
      <div className="vl-rooms" role="group" aria-label={`Rooms of the ${villa.name}`} onPointerDown={e => e.stopPropagation()}>
        {rooms.map((r, i) => <button key={r.name} type="button" aria-pressed={i === ri} onClick={() => show(i)}>{r.name}</button>)}
      </div>
    </div>

    <div className="vl-actions">
      {left > 0 && <a className="v22-button" href="#reserve" onClick={() => setStay({ ...stay, unit: villa.name })}>Ask about the {villa.name}</a>}
      <a className="v22-link" href="#tour">Look around it in 360°</a>
    </div>
  </section>
}

// ---------------------------------------------------------------------------------------------------------------
// The tour: the villa chosen above, room by room in 360 degrees. Drag or the arrow keys look around; a plain wheel or a
// vertical swipe still scrolls the page. Full screen fills the screen with the room; Escape or the button leaves it.
export function Tour22({ stay, setStay }: StayProps) {
  const views = property.views ?? []
  const tours = property.tours ?? []
  const [v, pick] = useVilla({ stay, setStay })
  const view = views[v]
  const [roomName, setRoomName] = useState(view.rooms[0].name)
  const room = view.rooms.find(r => r.name === roomName) ?? view.rooms[0]
  const box = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const viewer = useRef<ReturnType<typeof sphere>>(null)
  const drag = useRef<{ id: number; x: number; y: number } | null>(null)
  const [near, setNear] = useState(false)
  const [status, setStatus] = useState('')
  const [flat, setFlat] = useState(false)
  const [moved, setMoved] = useState(false)
  const [full, setFull] = useState(false)
  const guided = tours.find(t => t.villa === view.villa)

  useEffect(() => {
    const watch = new IntersectionObserver(([e]) => e.isIntersecting && setNear(true), { rootMargin: '900px 0px' })
    watch.observe(box.current!)
    const fs = () => setFull(document.fullscreenElement === box.current)
    document.addEventListener('fullscreenchange', fs)
    const repaint = () => viewer.current?.paint()
    addEventListener('resize', repaint)
    return () => { watch.disconnect(); document.removeEventListener('fullscreenchange', fs); removeEventListener('resize', repaint) }
  }, [])
  useEffect(() => {
    if (!near || !canvas.current) return
    viewer.current ??= sphere(canvas.current)
    if (!viewer.current) { setFlat(true); return }
    let current = true
    setStatus('Loading the room')
    viewer.current.load(room.src).then(
      () => current && setStatus(''),
      () => current && setStatus('This room did not load. Pick another one.'),
    )
    return () => { current = false }
  }, [near, room.src])

  const turn = (x: number, y: number, z = 0) => { viewer.current?.turn(x, y, z); setMoved(true) }
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {})
    else box.current?.requestFullscreen?.().catch(() => {})
  }
  const choose = (i: number) => {
    pick(i)
    if (!views[i].rooms.some(r => r.name === roomName)) setRoomName(views[i].rooms[0].name)
  }

  return <section id="tour" className="v22 tr" aria-labelledby="tr-h">
    <h2 id="tr-h" className="sr-only">Virtual tour of the {view.villa}</h2>
    <div ref={box} className="tr-box" data-full={full || undefined}>
      {flat ? <div className="tr-flat" tabIndex={0} aria-label={`Panorama of the ${room.name.toLowerCase()}, scroll sideways to look around`}>
        <img src={room.src} alt={`360 degree photo of the ${room.name.toLowerCase()} of the ${view.villa}`} />
      </div> :
        <canvas ref={canvas} tabIndex={0} data-cursor="Drag"
          aria-label={`360 degree view of the ${room.name.toLowerCase()}, ${view.villa}. Drag or use the arrow keys to look around.`}
          onPointerDown={e => {
            if (!e.isPrimary || e.button !== 0) return
            e.currentTarget.setPointerCapture(e.pointerId)
            drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
          }}
          onPointerMove={e => {
            if (drag.current?.id !== e.pointerId) return
            const k = 2.2 / e.currentTarget.clientHeight
            turn((drag.current.x - e.clientX) * k, (e.clientY - drag.current.y) * k)
            drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
          }}
          onLostPointerCapture={e => { if (drag.current?.id === e.pointerId) drag.current = null }}
          onKeyDown={e => {
            const x = ({ ArrowRight: 1, ArrowLeft: -1 } as Record<string, number>)[e.key] ?? 0
            const y = ({ ArrowUp: 1, ArrowDown: -1 } as Record<string, number>)[e.key] ?? 0
            if (!x && !y) return
            e.preventDefault()
            turn(x * 0.12, y * 0.12)
          }} />}
      <div className="tr-top">
        <Switch v={v} choose={choose} size="small" />
        <div className="tr-tools">
          {!flat && <>
            <button type="button" aria-label="Zoom in" onClick={() => turn(0, 0, -0.28)}>+</button>
            <button type="button" aria-label="Zoom out" onClick={() => turn(0, 0, 0.28)}>−</button>
          </>}
          {typeof document !== 'undefined' && document.fullscreenEnabled &&
            <button type="button" onClick={toggleFull} aria-pressed={full}>{full ? 'Exit full screen' : 'Full screen'}</button>}
        </div>
      </div>
      <p className="tr-status" role="status">{status || (!moved && !flat ? 'Drag to look around' : '')}</p>
      <div className="tr-bottom">
        <div className="tr-rooms" role="group" aria-label={`Rooms of the ${view.villa}`}>
          {view.rooms.map(r => <button key={r.name} type="button" aria-pressed={r.name === room.name} onClick={() => { setRoomName(r.name); setMoved(false) }}>{r.name}</button>)}
        </div>
        <div className="tr-more">
          {guided && <a href={guided.src.replace('&fs=0', '&fs=1')} target="_blank" rel="noreferrer">K-Club’s guided tour ↗</a>}
          {v === 1 && <a href="./model/">Elegant Cocoon in 3D</a>}
        </div>
      </div>
    </div>
  </section>
}
