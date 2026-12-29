import { useEffect, useRef, useState, type RefObject } from 'react'
import { useReducedMotion } from '../useScrollRect'
import { pic, places, thumb, type Media } from './data'
import Film from './Film'

// The K-Club story and the places of the resort in one section (V28: the old blocks 02 and 04 joined, as the client
// asked on 29 Dec 2026). Photos view: the photos of each place fill the screen one after the other, the list on the
// right follows. Resort plan view: the places are pins on the plan; a pin opens its photos, which also run by themselves.
// V29 (29 Dec 2026): films among the photos (a film shows for its own length, at least STEP), the title "Be part of
// K-Club Ubud" over the resort's dated figures, and the Cocoon villas entry shows its films instead of scrolling away.
// Reduce motion: nothing advances by itself and pictures change without fading.
const STEP = 4500
const span = (m: Media) => (m[2] ? Math.max(STEP, m[2] * 1000 + 400) : STEP)
// The resort's figures. Sources: K-Club October Update (2024) and the wellness deck v4 (Mekar, January to May 2026).
const figures: [string, string][] = [
  ['IDR 129.5B', 'revenue in 2024'],
  ['67%', 'of rooms occupied in 2024'],
  ['41', 'pool villas, Kanva suites and Invisible Villas'],
  ['80–91%', 'of therapist hours booked at Mekar Jungle Spa, January to May 2026'],
]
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
    if (!places[i].photos.length || places[i].photos[j][0] === photo[0]) return
    setPrev(photo[0])
    setActive(i); setK(j)
  }
  const next = () => {
    if (k + 1 < place.photos.length) show(active, k + 1)
    else show(withPhotos[(withPhotos.indexOf(active) + 1) % withPhotos.length])
  }
  useTicker(view === 'photos' && visible && !hold && !quiet, span(photo), next, `${active}-${k}`)

  const pinned = places[pin]
  useTicker(view === 'plan' && visible && !quiet && pinned.photos.length > 1, Math.max(4000, span(pinned.photos[pk] ?? pinned.photos[0])), () => setPk(x => (x + 1) % pinned.photos.length), `${pin}-${pk}`)

  // The menu's Resort link (#resort) opens the plan view.
  useEffect(() => {
    const go = () => { if (location.hash === '#resort') { setView('plan'); ref.current?.scrollIntoView({ behavior: 'instant' }) } }
    go()
    window.addEventListener('hashchange', go)
    return () => window.removeEventListener('hashchange', go)
  }, [])

  // The next picture is fetched while this one shows (only once the section is on screen, so the opening film loads first).
  useEffect(() => {
    if (!visible) return
    const n = k + 1 < place.photos.length ? place.photos[k + 1] : places[withPhotos[(withPhotos.indexOf(active) + 1) % withPhotos.length]].photos[0]
    const img = new Image(); img.src = pic(n[0])
  }, [active, k, place, visible])

  const choose = (i: number) => {
    if (view === 'plan') { if (places[i].pin) { setPin(i); setPk(0) } else { setView('photos'); show(i) } return }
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
              {on && view === 'photos' && !quiet && <i key={`${active}-${k}`} className={hold ? 'v-run held' : 'v-run'} style={{ animationDuration: `${span(photo)}ms` }} />}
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
            {/* Same key for a picture when it turns from current to previous, so a film keeps its last frame under the fade. */}
            {[...(prev && !quiet && prev !== photo[0] ? [prev] : []), photo[0]].map(name => {
              const now = name === photo[0]
              const m = now ? photo : (places.flatMap(p => p.photos).find(x => x[0] === name) ?? [name, ''])
              const cls = now ? (quiet ? '' : 'v-bg-in') : 'v-bg-prev'
              return m[2]
                ? <Film key={name} name={name} run={now && visible && !quiet} label={now ? m[1] : undefined} hidden={!now} className={cls} />
                : <img key={name} src={pic(name)} alt={now ? m[1] : ''} className={cls} loading="lazy" decoding="async" />
            })}
          </div>
          <div className="v-story-shade" />
          <h2 id="v-story-h" className="v-story-h">Be part of <br />K-Club Ubud</h2>
          <div className="v-story-lede">
            <p>The Cocoon villas will join a resort that is already open.</p>
            <dl className="v-figs">
              {figures.map(([n, l]) => <div key={l}><dt className="sr-only">{l}</dt><dd>{n}<small aria-hidden="true">{l}</small></dd></div>)}
            </dl>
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
              {place.photos.map(([img, alt, sec], j) => (
                <button key={img} type="button" className={(j === k ? 'on' : '') + (sec ? ' film' : '')} aria-label={alt} aria-current={j === k || undefined}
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
                    {pinned.photos.map(([img, alt, sec], j) => sec
                      ? <Film key={img} name={img} run={j === pk && visible && !quiet} label={alt} hidden={j !== pk} className={j === pk ? 'on' : ''} />
                      : <img key={img} src={pic(img)} alt={j === pk ? alt : ''} aria-hidden={j !== pk} className={j === pk ? 'on' : ''} loading="lazy" />)}
                  </div>
                  {pinned.photos.length > 1 && (
                    <>
                      <div className="v-pop-bars" aria-hidden="true">{pinned.photos.map((_, j) => <i key={`${j}-${pin}-${pk}`} className={j < pk ? 'done' : j === pk ? (quiet ? 'done' : 'now') : ''} />)}</div>
                      <div className="v-pop-row">
                        {pinned.photos.map(([img, alt, sec], j) => (
                          <button key={img} type="button" className={(j === pk ? 'on' : '') + (sec ? ' film' : '')} aria-label={alt} onClick={() => setPk(j)} style={{ backgroundImage: `url(${thumb(img)})` }} />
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
