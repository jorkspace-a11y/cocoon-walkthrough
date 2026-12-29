import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { useReducedMotion } from '../useScrollRect'
import { pic, thumb, type Villa } from './data'
import Film from './Film'

// One villa on a full page (V28, validated by the client on 29 Dec 2026): the photos in a tall column, the facts and
// the floor plan beside them. A photo taken from a place in the villa lights that place on the plan, with the way the
// camera looks. A close-up photo shows what is in it instead, numbered as on the photo. V29: each villa has a film slide
// (it plays muted while chosen; the plan stays beside it with every camera point).
const pad = (n: number) => String(n).padStart(2, '0')

// A wedge for the camera's field of view, pointing right before rotation.
function Cone({ deg }: { deg: number }) {
  const r = 92, h = (33 * Math.PI) / 180
  const [x1, y1, x2, y2] = [r * Math.cos(-h), r * Math.sin(-h), r * Math.cos(h), r * Math.sin(h)].map(v => v.toFixed(1))
  return (
    <svg className="v-cone" viewBox="-100 -100 200 200" style={{ transform: `rotate(${deg}deg)` }} aria-hidden="true">
      <defs>
        <radialGradient id={`v-cone-${deg}`} cx="0" cy="0" r={r} gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#b5562c" stopOpacity=".55" />
          <stop offset="1" stopColor="#b5562c" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d={`M0 0L${x1} ${y1}A${r} ${r} 0 0 1 ${x2} ${y2}Z`} fill={`url(#v-cone-${deg})`} />
    </svg>
  )
}

const Arrow = () => (
  <svg width="14" height="10" viewBox="0 0 14 10" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true"><path d="M1 5h12M9 1l4 4-4 4" /></svg>
)

// Where the numbered points land on a photo shown with object-fit: cover, in pixels of its frame.
function useSpots(frame: RefObject<HTMLDivElement | null>, img: RefObject<HTMLImageElement | null>, items: [string, number, number][] | undefined, pos: string, src: string) {
  const [spots, set] = useState<({ x: number; y: number } | null)[]>([])
  useLayoutEffect(() => {
    const box = frame.current, el = img.current
    if (!box || !el || !items?.length) return
    const place = () => {
      const W = box.clientWidth, H = box.clientHeight, w = el.naturalWidth, h = el.naturalHeight
      if (!w || !h) return
      const [px, py] = pos.split(' ').map(v => parseFloat(v) / 100)
      const s = Math.max(W / w, H / h), iw = w * s, ih = h * s, ox = (W - iw) * px, oy = (H - ih) * py
      const low = H - (W < 560 ? 112 : 150)
      set(items.map(([, x, y]) => {
        const sx = ox + (iw * x) / 100, sy = oy + (ih * y) / 100
        return sx < 22 || sx > W - 22 || sy < (W < 560 ? 64 : 96) || sy > low ? null : { x: sx, y: sy }
      }))
    }
    place()
    el.addEventListener('load', place)
    const ro = new ResizeObserver(place)
    ro.observe(box)
    return () => { el.removeEventListener('load', place); ro.disconnect() }
  }, [frame, img, items, pos, src])
  return items?.length ? spots : []
}

export default function Villa28({ villa, onInvest, onAsk }: { villa: Villa; onInvest: (id: string) => void; onAsk: (name: string) => void }) {
  const [i, setI] = useState(0)
  const [hot, setHot] = useState(0)
  const [prev, setPrev] = useState<string | null>(null)
  const quiet = useReducedMotion()
  const frame = useRef<HTMLDivElement>(null)
  const img = useRef<HTMLImageElement>(null)
  const row = useRef<HTMLDivElement>(null)
  const shot = villa.shots[i]
  const pos = shot.pos ?? '50% 50%'
  const spots = useSpots(frame, img, shot.items, pos, shot.img)
  const cams = villa.shots.filter(s => s.cam)

  const go = (n: number) => {
    const next = (n + villa.shots.length) % villa.shots.length
    if (next === i) return
    setPrev(shot.img); setI(next); setHot(0)
  }
  // Keep the chosen thumbnail in view on narrow screens.
  useEffect(() => {
    const el = row.current?.children[i] as HTMLElement | undefined
    if (!el || !row.current) return
    const r = row.current
    if (el.offsetLeft < r.scrollLeft || el.offsetLeft + el.offsetWidth > r.scrollLeft + r.clientWidth) r.scrollTo({ left: el.offsetLeft - 12, behavior: quiet ? 'instant' : 'smooth' })
  }, [i, quiet])
  // The next photo is fetched while this one shows, once the villa is near the screen (the opening film loads first).
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect() } }, { rootMargin: '50% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])
  useEffect(() => { if (near) { const n = new Image(); n.src = pic(villa.shots[(i + 1) % villa.shots.length].img) } }, [i, villa, near])

  // Swipe on the photo column.
  const start = useRef<{ x: number; y: number } | null>(null)

  return (
    <section id={villa.id} className={`v-villa${villa.flip ? ' flip' : ''}`} aria-labelledby={`${villa.id}-h`}>
      <div className="v-tall" ref={frame}
        onPointerDown={e => { if (e.pointerType !== 'mouse') start.current = { x: e.clientX, y: e.clientY } }}
        onPointerUp={e => {
          const s = start.current; start.current = null
          if (!s) return
          const dx = e.clientX - s.x
          if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(e.clientY - s.y)) go(i + (dx < 0 ? 1 : -1))
        }}>
        {prev && !quiet && <img key={'p' + prev} src={pic(prev)} alt="" className="v-tall-prev" />}
        {shot.film
          ? <Film key={shot.img} name={shot.img} run={!quiet} loop label={shot.alt} className={quiet ? 'v-main' : 'v-main v-bg-in'} />
          : <img ref={img} key={shot.img} src={pic(shot.img)} alt={shot.alt} className={quiet ? 'v-main' : 'v-main v-bg-in'} style={{ objectPosition: pos }} loading="lazy" decoding="async" />}
        {shot.items?.map(([name], n) => spots[n] && (
          <button key={name} type="button" className={'v-hot' + (n === hot ? ' on' : '')} style={{ left: spots[n]!.x, top: spots[n]!.y }}
            aria-label={name} aria-pressed={n === hot} onClick={() => setHot(n)} onPointerEnter={e => e.pointerType === 'mouse' && setHot(n)}>{n + 1}</button>
        ))}
        <div className="v-arrows">
          <button type="button" aria-label="Previous photo" onClick={() => go(i - 1)}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M10 2 4 8l6 6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg></button>
          <button type="button" aria-label="Next photo" onClick={() => go(i + 1)}><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="m6 2 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.5" /></svg></button>
        </div>
        <div className="v-thumbs" ref={row}>
          {villa.shots.map((s, n) => (
            <button key={s.img} type="button" className={(n === i ? 'on' : '') + (s.film ? ' film' : '')} aria-label={`${s.label}: ${s.alt}`} aria-current={n === i || undefined}
              onClick={() => go(n)} style={{ backgroundImage: `url(${thumb(s.img)})` }} />
          ))}
        </div>
        <p className="v-count" aria-live="polite">{pad(i + 1)} / {pad(villa.shots.length)} · {shot.label}</p>
      </div>

      <div className="v-info">
        <p className="v-kick">{villa.kick}</p>
        <h2 id={`${villa.id}-h`} className="v-villa-h">{villa.name}</h2>
        <dl className="v-facts">
          {villa.facts.map(([n, l]) => <div key={l}><dt className="sr-only">{l}</dt><dd>{n}<small aria-hidden="true">{l}</small></dd></div>)}
        </dl>
        <div className="v-rooms" role="group" aria-label={`Rooms of the ${villa.name}`}>
          {villa.rooms.map(r => (
            <button key={r} type="button" aria-pressed={r === shot.room} onClick={() => go(villa.shots.findIndex(s => s.room === r))}>{r}</button>
          ))}
        </div>
        {shot.cam || shot.film ? (
          <div className="v-planbox">
            <div style={{ aspectRatio: villa.ar }}>
              <img src={pic(villa.plan)} alt={`Floor plan of the ${villa.name}`} />
              {cams.map(s => {
                const on = s === shot
                return (
                  <button key={s.img} type="button" className={'v-cam' + (on ? ' on' : '')} style={{ left: s.cam![0] + '%', top: s.cam![1] + '%' }}
                    aria-label={`${s.label}: show the photo taken here`} aria-pressed={on} onClick={() => go(villa.shots.indexOf(s))}>
                    {on && <Cone deg={s.cam![2]} />}
                    <span className="v-d" />
                    {on && <em>{s.label}</em>}
                  </button>
                )
              })}
            </div>
          </div>
        ) : (
          <div className="v-detail">
            <p className="v-dk">{shot.area}</p>
            <ol>
              {shot.items!.map(([name], n) => (
                <li key={name} className={n === hot ? 'on' : ''}>
                  <button type="button" onClick={() => setHot(n)} onPointerEnter={e => e.pointerType === 'mouse' && setHot(n)} aria-pressed={n === hot}><i>{n + 1}</i>{name}</button>
                </li>
              ))}
            </ol>
            {shot.see != null && (
              <button type="button" className="v-see" onClick={() => go(shot.see!)}>
                {shot.see === 0 ? 'Back to the villa' : `See the ${villa.shots[shot.see].room.toLowerCase()} on the plan`} <Arrow />
              </button>
            )}
          </div>
        )}
        <div className="v-vfoot">
          <a href="#reserve" className="v-btn v-btn-light" onClick={() => onAsk(villa.name)}>Request details</a>
          <a href="#investment" className="v-link" onClick={() => onInvest(villa.id)}>Investment scheme</a>
        </div>
      </div>
    </section>
  )
}
