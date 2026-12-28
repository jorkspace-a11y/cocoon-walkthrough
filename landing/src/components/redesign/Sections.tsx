import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useReducedMotion } from '../../useScrollRect'
import type { StayProps } from '../../booking'
import InvestmentSimulator from './Simulator'
import { property } from '../../property'
import { faq } from '../../faq'
import { type usePrices } from '../Prices'
import { AnimateDigits, ScrollRevealImage } from './ui'
import { Reveal, useGlide } from './modules'
import { Drift, Lens, Tilt, useFinePointer, useMedia, useSeen } from './interactive'
import Views from '../Views'
import './redesign.css'

// Real photographs with guests in them. The villa area, Akar and Mekar's own photos stay with their pins on the master plan below.
const scenes = [
  ['K-Club Ubud', 'resort', 'The resort among rice fields and forest in Ubud'],
  ['Morning yoga', 'yoga', 'Two guests on yoga mats in the bamboo shala, the jungle behind its round windows'],
  ['Mekar Jungle Spa', 'spa-guests', 'Two guests on massage beds under the bamboo roof of the jungle spa'],
] as const

export function StoryRedesign() {
  return <section id="story" className="rd rd-mag">
    <StoryPhoto />
    <MasterPlan />
    <WellnessBrief />
  </section>
}

// The story photo on its own, so the atelier (preview only) can place the map and the wellness elsewhere.
export function StoryPhoto() {
  const [active, select] = useState(0)
  const glide = useGlide<HTMLDivElement>()
  const [, image, alt] = scenes[active]
  return (
    <ScrollRevealImage src={'./assets/project/' + image + '.webp'} alt={alt} height="100svh" fromWidth="88%" fromScale={1.12}>
      <div className="mag-over">
        <div role="group" aria-label="Places at K-Club" className="mag-places" ref={glide}>
          {scenes.map(([label], i) =>
            <button key={label} type="button" aria-pressed={i === active}
              onPointerEnter={event => event.pointerType === 'mouse' && select(i)} onFocus={() => select(i)} onClick={() => select(i)}>{label}</button>)}
        </div>
        <div className="mag-bottom">
          <h2 className="mag-h">The K-Club{' '}<br />story</h2>
          <div className="mag-text">
            <Reveal text="The founders of K-Club Ubud wanted guests to walk barefoot through the resort." />
            <Reveal text="They built the villas among the trees. Footpaths lead to the yoga shala, Akar Restaurant and Mekar Jungle Spa." />
            <a className="mag-link" href="#plot-map">Walk the grounds</a>
          </div>
        </div>
      </div>
    </ScrollRevealImage>
  )
}

const places = [
  ['Cocoon villas', 92, 20, 'cocoon', 'K-Club plans to build the villas along the edge of the forest.', true],
  ['The wellness', 70, 47, 'wellness', 'The plans show a pool deck below three floors of dining and treatment rooms.', true],
  ['Villa area', 56, 20, 'villas', 'The original villas sit between the rice fields and the forest.', false],
  ['Kraton', 81, 22, 'kraton', 'Kraton sits beside the proposed Cocoon plots.', false],
  ['Akar Restaurant', 65, 38, 'akar', 'The dining room overlooks the forest.', false],
  ['Mekar Jungle Spa', 73, 66, 'mekar', 'A footpath leads into the trees to the treatment rooms.', false],
  ['Kanva Luxury Lodge', 47, 75, 'kanva', 'Tented lodges stand among the trees.', false],
  ['Invisible Villa', 8, 90, 'invisible', 'Mirrored walls reflect the foliage around the villa.', false],
] as const

export function MasterPlan() {
  const [active, select] = useState(0)
  // The card only shows while the mouse or keyboard is on the map or the list, so no pin stays hidden behind it.
  const [open, setOpen] = useState(false)
  const fine = useFinePointer()
  const wide = useMedia('(min-width: 1101px)')
  // Desktop with a mouse keeps the approved card exactly. Phones, tablets and touch screens get the same card,
  // sized to the map and placed by measurement (V24), with Prev, Next and a close button.
  const desktop = fine && wide
  const calm = useReducedMotion()
  const [name, x, y, photo, description] = places[active]
  const step = (by: number) => select((active + by + places.length) % places.length)
  // reveal: a tap, click or key that opens the card scrolls the page just enough to show all of it
  const reveal = useRef(false)
  // With a mouse on a narrow window the card opens once the pointer rests on a pin, so crossing the map does not
  // open cards that cover the pin the mouse is heading for. Desktop keeps the instant hover.
  const rest = useRef(0)
  const hover = (i: number) => { clearTimeout(rest.current); rest.current = window.setTimeout(() => { select(i); setOpen(true) }, 90) }
  useEffect(() => () => clearTimeout(rest.current), [])
  const pick = (i: number) => { select(i); setOpen(true); reveal.current = true }
  // The card sits beside the pin, on whichever side has more room, and never leaves the map.
  const side = x < 56 ? 'right' : 'left'
  const shift = y < 34 ? '0%' : y > 66 ? '-100%' : '-50%'
  const stage = useRef<HTMLDivElement>(null)
  const map = useRef<HTMLDivElement>(null)
  const fit = useRef<HTMLDivElement>(null)
  const [spot, setSpot] = useState({ left: 8, top: 8 })
  const spotRef = useRef(spot)
  useLayoutEffect(() => {
    if (desktop) return
    const frame = map.current, card = fit.current
    if (!frame || !card) return
    const place = () => {
      const W = frame.clientWidth, H = frame.clientHeight, w = card.offsetWidth, h = card.offsetHeight
      // gap: from the pin's centre to the card, just past the chosen pin's dot (34 px across on phones)
      const px = x / 100 * W, py = y / 100 * H, gap = W < 480 ? 20 : 24, edge = 8
      // On small phones a card beside a pin in the middle of the map can be taller than the room above or below it.
      // It may then hang up to 48 px past the bottom of the photo, into the empty space under the map, rather than cover the pin.
      const choose = (floor: number) => {
        const across = (left: number) => Math.min(Math.max(left, edge), Math.max(edge, W - w - edge))
        const down = (top: number) => Math.min(Math.max(top, edge), Math.max(edge, floor - h))
        const below = { left: across(px - w / 2), top: py + gap, room: floor - py - gap - h }
        const above = { left: across(px - w / 2), top: py - gap - h, room: py - gap - h - edge }
        const right = { left: px + gap, top: down(py - h / 2), room: W - edge - px - gap - w }
        const left = { left: px - gap - w, top: down(py - h / 2), room: px - gap - w - edge }
        const vertical = py > H / 2 ? [above, below] : [below, above]
        const sides = x < 56 ? [right, left] : [left, right]
        const order = w > W * .55 ? [...vertical, ...sides] : [...sides, ...vertical]
        const best = order.find(o => o.room >= 0)
        return best && { left: Math.round(across(best.left)), top: Math.round(down(best.top)) }
      }
      const fits = choose(H - edge) ?? (W < 480 ? choose(H + 48) : undefined)
      if (fits) { spotRef.current = fits; return setSpot(fits) }
      // Nothing fits: the side with the most room, the chosen pin stays drawn above the card
      const across = (left: number) => Math.min(Math.max(left, edge), Math.max(edge, W - w - edge))
      const options = [{ left: across(px - w / 2), top: py + gap, room: H - edge - py - gap - h }, { left: across(px - w / 2), top: py - gap - h, room: py - gap - h - edge }]
      const best = options[0].room > options[1].room ? options[0] : options[1]
      spotRef.current = { left: Math.round(best.left), top: Math.round(Math.min(Math.max(best.top, edge), Math.max(edge, H - h - edge))) }
      setSpot(spotRef.current)
    }
    place()
    const watch = new ResizeObserver(place)
    watch.observe(frame)
    watch.observe(card)
    return () => watch.disconnect()
  }, [desktop, x, y])
  useEffect(() => {
    if (desktop || !open || !reveal.current) return
    reveal.current = false
    const frame = requestAnimationFrame(() => {
      if (!map.current || !fit.current) return
      const top = map.current.getBoundingClientRect().top + spotRef.current.top, bottom = top + fit.current.offsetHeight
      const by = bottom > innerHeight - 12 ? bottom - innerHeight + 12 : top < 12 ? top - 12 : 0
      if (by) scrollBy({ top: by, behavior: calm ? 'auto' : 'smooth' })
    })
    return () => cancelAnimationFrame(frame)
  }, [desktop, open, active, calm])
  // A tap off the map, or on the bare photo, closes the card (iOS Safari gives tapped buttons no focus, so blur alone is not enough).
  useEffect(() => {
    if (desktop || !open) return
    const away = (event: PointerEvent) => {
      const target = event.target as Element
      if (!stage.current?.contains(target) || !target.closest('.mag-pins button, .mp-card-fit, .mp-list')) setOpen(false)
    }
    document.addEventListener('pointerdown', away)
    return () => document.removeEventListener('pointerdown', away)
  }, [desktop, open])
  // Closing hands the focus back to the chosen pin without opening the card again.
  const closing = useRef(false)
  const close = () => {
    setOpen(false)
    closing.current = true
    stage.current?.querySelector<HTMLButtonElement>('.mag-pins [aria-pressed=true]')?.focus({ preventScroll: true })
    closing.current = false
  }
  // Phones and tablets show the photo at most 150 px wide, so they load copies with a 420 px short side (430 KB for all
  // eight instead of 1.7 MB). Both sets are fetched as the map comes near, so the first card never opens on an empty frame.
  const folder = desktop ? './assets/project/' : './assets/project/m/'
  useEffect(() => {
    if (!map.current) return
    const near = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      near.disconnect()
      for (const [, , , file] of places) new Image().src = folder + file + '.webp'
    }, { rootMargin: '600px 0px' })
    near.observe(map.current)
    return () => near.disconnect()
  }, [folder])
  const shot = <AnimatePresence initial={false} mode="popLayout">
    <motion.img key={photo} src={folder + photo + '.webp'} alt={name} loading="lazy" decoding="async"
      initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
      transition={{ duration: calm ? 0 : 0.45, ease: [0.2, 0.75, 0.22, 1] }} />
  </AnimatePresence>
  const spring = calm ? { duration: 0 } : { type: 'spring' as const, stiffness: 170, damping: 24, opacity: { duration: 0.25 } }
  return <div id="plot-map" className="rd rd-mag">
    <div className="mag-head">
      <h3 className="mag-h mag-h-sub">Resort{' '}<br />master plan</h3>
    </div>
    <div className="mp-stage" ref={stage}
      onPointerEnter={event => desktop && event.pointerType === 'mouse' && setOpen(true)}
      onPointerLeave={event => { if (event.pointerType === 'mouse') { clearTimeout(rest.current); setOpen(false) } }}
      onFocus={event => { if (!closing.current && event.target.closest('.mag-pins, .mp-list')) { setOpen(true); reveal.current = true } }}
      onBlur={event => !event.currentTarget.contains(event.relatedTarget as Node | null) && setOpen(false)}
      onKeyDown={event => event.key === 'Escape' && open && close()}>
      <div className="mp-map" ref={map}>
        <img width="1371" height="1028" src="./assets/project/map.webp" alt="Aerial plan of the resort" loading="lazy" decoding="async" />
        {/* What each number stands for, read out by screen readers and by crawlers that skip the hover card */}
        <ul className="sr-only">
          {places.map(([label, , , , text, isPlanned]) => <li key={label}>{label}{isPlanned ? ' (planned)' : ''}: {text}</li>)}
        </ul>
        <div className="mag-pins" role="group" aria-label="Places on the map">
          {places.map(([label, px, py, , , isPlanned], i) =>
            <button key={label} type="button" style={{ left: px + '%', top: py + '%' }} aria-label={label}
              aria-pressed={i === active} data-planned={isPlanned || undefined}
              onPointerEnter={event => event.pointerType === 'mouse' && (desktop ? select(i) : hover(i))}
              onPointerLeave={() => clearTimeout(rest.current)}
              onFocus={() => select(i)} onClick={() => pick(i)}><span>{i + 1}</span></button>)}
        </div>
        {desktop ? <motion.div className="mp-card" data-side={side} aria-hidden="true"
          initial={false}
          animate={{ left: x + '%', top: y + '%', y: shift, x: side === 'right' ? '0%' : '-100%', opacity: open ? 1 : 0, scale: open ? 1 : 0.96 }}
          transition={spring}>
          {shot}
          <div className="mp-card-text">
            <h4>{name}</h4>
            <p>{description}</p>
          </div>
        </motion.div>
        : <motion.div ref={fit} className="mp-card mp-card-fit" data-open={open} role="group" aria-label="Place preview"
          aria-hidden={!open} inert={!open} initial={false}
          animate={{ left: spot.left, top: spot.top, opacity: open ? 1 : 0, scale: open ? 1 : 0.96 }}
          transition={spring}>
          <div className="mp-fit-photo">{shot}</div>
          <div className="mp-card-text" aria-live="polite">
            <h4>{name}</h4>
            <p>{description}</p>
            <div className="mp-fit-nav">
              <button type="button" aria-label="Previous place" onClick={() => step(-1)}>Prev</button>
              <button type="button" aria-label="Next place" onClick={() => step(1)}>Next</button>
            </div>
          </div>
          <button type="button" className="mp-fit-close" aria-label="Close the place preview" onClick={close}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M1 1l12 12M13 1L1 13" stroke="currentColor" strokeWidth="1.6" /></svg>
          </button>
        </motion.div>}
      </div>
      <div className="mp-side">
        <ol className="mp-list">
          {places.map(([label, , , , , isPlanned], i) =>
            <li key={label}><button type="button" aria-pressed={i === active}
              onPointerEnter={event => event.pointerType === 'mouse' && select(i)} onFocus={() => select(i)} onClick={() => pick(i)}>
              <span>{String(i + 1).padStart(2, '0')}</span>{label}{isPlanned && <em>Planned</em>}
            </button></li>)}
        </ol>
      </div>
    </div>
  </div>
}

const floors = [
  ['Pool deck & thermal circuit', '1b', '1a', 'Saunas, steam rooms and cold plunge pools beside the lounge on the ground floor.'],
  ['Dining & nutrition', '2a', '2b', 'A dining room and juice bar, with private consultation rooms.'],
  ['Performance & recovery', '3b', '3a', 'Massage rooms, a cryotherapy cabin and a hyperbaric chamber.'],
  ['Diagnostics & aesthetics', '4a', '4b', 'Thermal mapping, light therapy, dry flotation and facial treatments.'],
] as const

const shot = (code: string) => {
  const src = './photos/wellness-' + code + '.webp'
  const found = property.stack?.shots.find(item => item.photo === src)
  return { src, alt: found?.alt ?? '', room: found?.name.split(', ')[1] ?? '' }
}

// The wellness, kept short inside the story: what is planned, three figures, and one photo per floor.
// Pointing at the photo shows the floor's second room through a circle (Lens).
export function WellnessBrief() {
  const [active, select] = useState(0)
  const glide = useGlide<HTMLDivElement>()
  const calm = useReducedMotion()
  const [facts, seen] = useSeen<HTMLDListElement>()
  const [title, main, other, copy] = floors[active]
  const front = shot(main)
  const back = shot(other)
  return <div id="wellness" className="rd rd-mag">
    <div className="wb">
      <div className="wb-text">
        <h3 className="mag-h mag-h-sub">The wellness{' '}<br />next door</h3>
        <Reveal text="On the edge of the rice fields, K-Club plans to add 19 one-bedroom villas and the wellness to its 3.4-hectare resort: four floors of pools, dining, recovery and treatment rooms." />
        <dl className="mag-facts" ref={facts}>
          <div><dt>Planned Cocoon villas</dt><dd><AnimateDigits value={seen ? '19' : '00'} /></dd></div>
          <div><dt>Hectares of resort</dt><dd><AnimateDigits value={seen ? '3.4' : '0.0'} /></dd></div>
          <div><dt>Planned wellness floors</dt><dd><AnimateDigits value={seen ? '4' : '0'} /></dd></div>
        </dl>
      </div>
      <div className="wb-floors">
        <div role="group" aria-label="Floors of the wellness" className="wb-levels" ref={glide}>
          {floors.map(([label], i) => <button key={label} type="button" aria-pressed={i === active}
            onPointerEnter={event => event.pointerType === 'mouse' && select(i)} onFocus={() => select(i)} onClick={() => select(i)}>Level {i + 1}</button>)}
        </div>
        <figure className="wb-photo">
          <Lens src={back.src} alt={back.alt} active under={
            <AnimatePresence initial={false}>
              <motion.img key={front.src} src={front.src} alt={front.alt} loading="lazy" draggable={false}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                transition={{ duration: calm ? 0 : 0.4 }} />
            </AnimatePresence>} />
        </figure>
        <p className="wb-floor" aria-live="polite"><b>{title}.</b> {copy}</p>
      </div>
    </div>
  </div>
}

const terms = [
  {
    id: 'stays', label: 'Owner stays', summary: 'Reserve your own weeks each year',
    detail: 'Under the proposed programme, owners reserve an agreed period each year for their own stays. K-Club would handle bookings, guest services and upkeep while the villa is in the rental programme.',
  },
  {
    id: 'rental', label: 'Rental income', summary: 'K-Club projects 15% to 16% a year',
    detail: 'K-Club projects a 15% to 16% annual return, assuming wellness guests pay premium nightly rates. Returns are not guaranteed. Ask for the occupancy model, fees, maintenance costs and the effect of owner stays on rental income.',
  },
  {
    id: 'financing', label: 'Financing', summary: 'Private financing for both villas',
    detail: 'K-Club lists private financing for both villas. Confirm the payment schedule, currency, eligibility and owner-use terms in writing.',
  },
]

export function OwnershipRedesign({ simulator = true, ...props }: StayProps & { prices: ReturnType<typeof usePrices>; simulator?: boolean }) {
  return <section id="ownership" className="rd rd-mag">
    <div className="own">
      <div className="own-main">
        <h2 className="mag-h">Villa{' '}<br />ownership</h2>
        <div className="mag-terms">
          {terms.map((term, i) => <div key={term.id} className="mag-term" tabIndex={0}>
            <span className="mag-term-n">{String(i + 1).padStart(2, '0')}</span>
            <h3>{term.label}</h3>
            <p className="mag-lead">{term.summary}</p>
            <div className="mag-term-more"><p>{term.detail}</p></div>
          </div>)}
        </div>
        <div className="mag-actions">
          <a className="mag-button" href="#reserve">Request the ownership documents</a>
          <a className="mag-link" href="#investment-schema">See the investment scheme</a>
        </div>
      </div>
      <figure className="own-photo">
        <Drift src="./assets/stills/view.webp" alt="The jungle seen from the Elegant Cocoon balcony" amount={18} />
      </figure>
    </div>
    {simulator && <InvestmentSimulator {...props} />}
  </section>
}

export function TourChapter({ unit, pick, model = true }: { unit?: string; pick?: (unit: string) => void; model?: boolean }) {
  return <section id="tour" className="rd rd-mag">
    <div className="mag-head">
      <h2 className="mag-h">Virtual{' '}<br />tour</h2>
    </div>
    <Views embedded prefer={unit} onVilla={pick} />
    {model && <ModelTour />}
  </section>
}

export function ModelTour() {
  return <div id="model-tour-section" className="rd rd-mag">
    <a id="model-tour" href="./model/">
      <div className="mt-text">
        <h3 className="mag-h mag-h-sub">Walk through{' '}<br />Elegant Cocoon{' '}<br />in 3D</h3>
        <span className="mag-link">Open the 3D model</span>
      </div>
      <Tilt className="mt-card" strength={8}>
        <img src="./assets/stills/elegant-sunset-1400.webp" srcSet="./assets/stills/elegant-sunset-1400.webp 1400w, ./assets/stills/elegant-sunset-2400.webp 2400w"
          sizes="(max-width: 820px) 100vw, 55vw" alt="Elegant Cocoon at sunset in a clearing, lit paths through the garden" loading="lazy" draggable={false} />
      </Tilt>
    </a>
  </div>
}

export function FaqRedesign() {
  return <section id="faq" className="rd rd-mag">
    <div className="mag-head">
      <h2 className="mag-h">Questions</h2>
    </div>
    <div className="faq-list">
      {faq.map(({ q, a }, i) => <details key={q} className="faq-row" name="faq" open={i === 0}>
        <summary>
          <span className="mag-term-n">{String(i + 1).padStart(2, '0')}</span>
          <h3>{q}</h3>
          <span className="faq-sign" aria-hidden="true" />
        </summary>
        <p>{a}</p>
      </details>)}
    </div>
  </section>
}
