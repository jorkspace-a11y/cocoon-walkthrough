import { useEffect, useRef, useState, type RefObject } from 'react'
import { useReducedMotion } from '../useScrollRect'
import { pic, places, thumb } from './data'

// The K-Club story and the places of the resort in one section (V28: the old blocks 02 and 04 joined, as the client
// asked on 29 Dec 2026). Photos view: the photos of each place fill the screen one after the other, the list on the
// right follows. Resort plan view: the places are pins on the plan; a pin opens its photos, which also run by themselves.
// Reduce motion: nothing advances by itself and pictures change without fading.
const STEP = 4500
const withPhotos = places.map((p, i) => (p.photos.length ? i : -1)).filter(i => i >= 0)
const pad = (n: number) => String(n).padStart(2, '0')

function useVisible(ref: RefObject<HTMLElement | null>) {
  const [on, set] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => set(e.isIntersecting), { threshold: 0.35 })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
  return on
}

// Advances a counter every `ms` while `run` is true. Reset by changing `key`.
function useTicker(run: boolean, ms: number, tick: () => void, key: unknown) {
  const fn = useRef(tick)
  useEffect(() => { fn.current = tick })
  useEffect(() => {
    if (!run) return
    const id = window.setInterval(() => { if (!document.hidden) fn.current() }, ms)
    return () => window.clearInterval(id)
  }, [run, ms, key])
}

export default function Story28() {
  const ref = useRef<HTMLElement>(null)
  const visible = useVisible(ref)
  const quiet = useReducedMotion()
  const [view, setView] = useState<'photos' | 'plan'>('photos')
  const [active, setActive] = useState(0)
  const [k, setK] = useState(0)
  const [prev, setPrev] = useState<string | null>(null)
  const [hold, setHold] = useState(false)
  const [pin, setPin] = useState(7)
  const [pk, setPk] = useState(0)

  const place = places[active]
  const photo = place.photos[k] ?? places[0].photos[0]

  const show = (i: number, j = 0) => {
    if (!places[i].photos.length) return
    setPrev(photo[0])
    setActive(i); setK(j)
  }
  const next = () => {
    if (k + 1 < place.photos.length) show(active, k + 1)
    else show(withPhotos[(withPhotos.indexOf(active) + 1) % withPhotos.length])
  }
  useTicker(view === 'photos' && visible && !hold && !quiet, STEP, next, `${active}-${k}`)

  const pinned = places[pin]
  useTicker(view === 'plan' && visible && !quiet && pinned.photos.length > 1, 4000, () => setPk(x => (x + 1) % pinned.photos.length), `${pin}-${pk}`)

  // The menu's Resort link (#resort) opens the plan view.
  useEffect(() => {
    const go = () => { if (location.hash === '#resort') { setView('plan'); ref.current?.scrollIntoView({ behavior: 'instant' }) } }
    go()
    window.addEventListener('hashchange', go)
    return () => window.removeEventListener('hashchange', go)
  }, [])

  // The next picture is fetched while this one shows.
  useEffect(() => {
    const n = k + 1 < place.photos.length ? place.photos[k + 1] : places[withPhotos[(withPhotos.indexOf(active) + 1) % withPhotos.length]].photos[0]
    const img = new Image(); img.src = pic(n[0])
  }, [active, k, place])

  const choose = (i: number) => {
    if (view === 'plan') { if (places[i].pin) { setPin(i); setPk(0) } else { setView('photos'); show(i) } return }
    if (places[i].villas) { document.getElementById('kokoon')?.scrollIntoView({ behavior: quiet ? 'instant' : 'smooth' }); return }
    show(i)
  }

  const list = (
    <div className="v-idx" onPointerEnter={e => e.pointerType === 'mouse' && setHold(true)} onPointerLeave={() => setHold(false)}>
      <div className="v-views" role="group" aria-label="Show the places as">
        <button type="button" aria-pressed={view === 'photos'} onClick={() => setView('photos')}>Photos</button>
        <button type="button" aria-pressed={view === 'plan'} onClick={() => setView('plan')}>Resort plan</button>
      </div>
      <ol>
        {places.map((p, i) => {
          const on = view === 'plan' ? i === pin : i === active
          const off = view === 'plan' && !p.pin
          return (
            <li key={p.name} className={on ? 'on' : off ? 'off' : ''}>
              <button type="button" aria-current={on || undefined} onClick={() => choose(i)}>
                <small>{pad(i + 1)}</small>{p.name}
                {on && view === 'photos' && p.photos.length > 1 && <span className="v-n">{k + 1} / {p.photos.length}</span>}
              </button>
              {on && view === 'photos' && !quiet && <i key={`${active}-${k}`} className={hold ? 'v-run held' : 'v-run'} style={{ animationDuration: `${STEP}ms` }} />}
            </li>
          )
        })}
      </ol>
    </div>
  )

  return (
    <section id="story" ref={ref} className={`v-story v-story-${view}`} aria-labelledby="v-story-h">
      <span id="resort" className="v-anchor" />
      {view === 'photos' ? (
        <>
          <div className="v-story-bg">
            {prev && !quiet && <img key={'p' + prev} src={pic(prev)} alt="" className="v-bg-prev" />}
            <img key={photo[0]} src={pic(photo[0])} alt={photo[1]} className={quiet ? '' : 'v-bg-in'} />
          </div>
          <div className="v-story-shade" />
          <h2 id="v-story-h" className="v-story-h">The K-Club <br />story</h2>
          <div className="v-story-lede">
            <p>The founders of K-Club Ubud wanted guests to walk barefoot through the resort.</p>
            <p>They built the villas among the trees. Footpaths lead to the yoga shala, Akar Restaurant and Mekar Jungle Spa.</p>
          </div>
          {list}
          <div className="v-strip" onPointerEnter={e => e.pointerType === 'mouse' && setHold(true)} onPointerLeave={() => setHold(false)}>
            <div className="v-views v-phone" role="group" aria-label="Show the places as">
              <button type="button" aria-pressed="true">Photos</button>
              <button type="button" aria-pressed="false" onClick={() => setView('plan')}>Resort plan</button>
            </div>
            <div className="v-names v-phone">
              {places.map((p, i) => <button key={p.name} type="button" className={i === active ? 'on' : ''} aria-current={i === active || undefined} onClick={() => choose(i)}>{p.name}</button>)}
            </div>
            <p className="v-strip-name"><b>{place.name}</b><span>{pad(active + 1)} / {pad(places.length)}</span></p>
            <p className="v-strip-line">{place.line}</p>
            <div className="v-strip-row">
              {place.photos.map(([img, alt], j) => (
                <button key={img} type="button" className={j === k ? 'on' : ''} aria-label={alt} aria-current={j === k || undefined}
                  onClick={() => show(active, j)} style={{ backgroundImage: `url(${thumb(img)})` }} />
              ))}
            </div>
            <div className="v-dots" aria-hidden="true">{place.photos.map((_, j) => <i key={j} className={j === k ? 'on' : ''} />)}</div>
          </div>
        </>
      ) : (
        <>
          <h2 id="v-story-h" className="v-plan-h">Resort master plan</h2>
          <div className="v-mapbox">
            <div className="v-map">
              <img src={pic('map')} alt="Plan of K-Club Ubud with the places of the resort" />
              {places.map((p, i) => p.pin && (
                <button key={p.name} type="button" className={'v-pin' + (i === pin ? ' on' : '')} style={{ left: p.pin[0] + '%', top: p.pin[1] + '%' }}
                  aria-label={p.name} aria-pressed={i === pin} onClick={() => { setPin(i); setPk(0) }}>{pad(i + 1)}</button>
              ))}
            </div>
            <div className={'v-pop' + (pinned.pin && pinned.pin[0] > 55 ? ' left' : '')}
              style={pinned.pin ? { left: pinned.pin[0] + '%', top: Math.min(Math.max(pinned.pin[1], 22), 60) + '%' } : undefined}>
              {pinned.photos.length ? (
                <>
                  <div className="v-pop-big">
                    {pinned.photos.map(([img, alt], j) => <img key={img} src={pic(img)} alt={j === pk ? alt : ''} aria-hidden={j !== pk} className={j === pk ? 'on' : ''} loading="lazy" />)}
                  </div>
                  {pinned.photos.length > 1 && (
                    <>
                      <div className="v-pop-bars" aria-hidden="true">{pinned.photos.map((_, j) => <i key={`${j}-${pin}-${pk}`} className={j < pk ? 'done' : j === pk ? (quiet ? 'done' : 'now') : ''} />)}</div>
                      <div className="v-pop-row">
                        {pinned.photos.map(([img, alt], j) => (
                          <button key={img} type="button" className={j === pk ? 'on' : ''} aria-label={alt} onClick={() => setPk(j)} style={{ backgroundImage: `url(${thumb(img)})` }} />
                        ))}
                      </div>
                    </>
                  )}
                </>
              ) : null}
              <h3>{pinned.name}</h3>
              <p>{pinned.line}</p>
              {pinned.villas && <div className="v-pop-go"><a href="#kokoon">Kokoon</a><a href="#elegant">Elegant Cocoon</a></div>}
            </div>
          </div>
        </>
      )}
      {view === 'plan' && list}
    </section>
  )
}
