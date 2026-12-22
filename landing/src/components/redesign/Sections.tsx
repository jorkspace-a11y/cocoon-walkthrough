import { useRef, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useReducedMotion } from '../../useScrollRect'
import type { StayProps } from '../../booking'
import InvestmentSimulator from './Simulator'
import { property } from '../../property'
import { faq } from '../../faq'
import { type usePrices } from '../Prices'
import { AnimateDigits, ScrollRevealImage } from './ui'
import { Reveal, useGlide } from './modules'
import { Drift, Lens, Tilt, useSeen } from './interactive'
import Views from '../Views'
import './redesign.css'

// Real photographs with guests in them. The villa area, Akar and Mekar's own photos stay with their pins on the master plan below.
const scenes = [
  ['K-Club Ubud', 'resort', 'The resort among rice fields and forest in Ubud'],
  ['Morning yoga', 'yoga', 'Two guests on yoga mats in the bamboo shala, the jungle behind its round windows'],
  ['Mekar Jungle Spa', 'spa-guests', 'Two guests on massage beds under the bamboo roof of the jungle spa'],
] as const

export function StoryRedesign() {
  const [active, select] = useState(0)
  const glide = useGlide<HTMLDivElement>()
  const [, image, alt] = scenes[active]
  return <section id="story" className="rd rd-mag">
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
    <MasterPlan />
    <WellnessBrief />
  </section>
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

// V23: the preview of the chosen place sits in the side column under the index (under the map below 1100 px),
// so the aerial photo stays clear. Before, a card floated beside the pin and hid the pins around it.
function MasterPlan() {
  const [active, setActive] = useState(0)
  const calm = useReducedMotion()
  const warm = useRef(false)
  // The place shown before, kept under the new photo while it wipes in.
  const [last, setLast] = useState(-1)
  const [name, , , , description, planned] = places[active]
  // The eight place photos load once the map is first used, so changing place never shows an empty frame.
  const preload = () => {
    if (warm.current) return
    warm.current = true
    places.forEach(([, , , file]) => { const img = new Image(); img.src = './assets/project/' + file + '.webp' })
  }
  const select = (i: number) => {
    preload()
    if (i === active) return
    setLast(active)
    setActive(i)
  }
  const step = (by: number) => select((active + by + places.length) % places.length)
  return <div id="plot-map" className="rd rd-mag">
    <div className="mag-head">
      <h3 className="mag-h mag-h-sub">Resort{' '}<br />master plan</h3>
    </div>
    <div className="mp-stage" onPointerEnter={preload} onFocus={preload}>
      <div className="mp-map">
        <img width="1371" height="1028" src="./assets/project/map.webp" alt="Aerial plan of the resort" loading="lazy" decoding="async" />
        {/* What each number stands for, read out by screen readers and by crawlers that skip the preview */}
        <ul className="sr-only">
          {places.map(([label, , , , text, isPlanned]) => <li key={label}>{label}{isPlanned ? ' (planned)' : ''}: {text}</li>)}
        </ul>
        <div className="mag-pins" role="group" aria-label="Places on the map">
          {places.map(([label, px, py, , , isPlanned], i) =>
            <button key={label} type="button" style={{ left: px + '%', top: py + '%' }} aria-label={label + (isPlanned ? ', planned' : '')}
              aria-pressed={i === active} data-planned={isPlanned || undefined}
              onPointerEnter={event => event.pointerType === 'mouse' && select(i)}
              onFocus={() => select(i)} onClick={() => select(i)}><span>{i + 1}</span></button>)}
        </div>
      </div>
      <div className="mp-side">
        <ol className="mp-list">
          {places.map(([label, , , , , isPlanned], i) =>
            <li key={label}><button type="button" aria-pressed={i === active}
              onPointerEnter={event => event.pointerType === 'mouse' && select(i)} onFocus={() => select(i)} onClick={() => select(i)}>
              <span>{String(i + 1).padStart(2, '0')}</span>{label}{isPlanned && <em>Planned</em>}
            </button></li>)}
        </ol>
        <div className="mp-card mp-card-static" aria-live="polite">
          {/* Every place photo is stacked here. The chosen one wipes down over the last one, which stays until it has covered it
              (the clip-path wipe of https://21st.dev/@youcefbnm/components/slideshow). */}
          <div className="mp-shots">
            {places.map(([label, , , file], i) => <motion.div key={file} className="mp-shot" aria-hidden={i !== active || undefined}
              style={{ zIndex: i === active ? 2 : i === last ? 1 : 0 }}
              initial={false}
              animate={{ clipPath: i === active || i === last ? 'inset(0% 0% 0% 0%)' : 'inset(0% 0% 100% 0%)' }}
              transition={i === active && !calm ? { duration: 0.8, ease: [0.33, 1, 0.68, 1] } : { duration: 0 }}>
              <img src={'./assets/project/' + file + '.webp'} alt={i === active ? label : ''} loading="lazy" decoding="async" />
            </motion.div>)}
          </div>
          <div className="mp-card-text">
            <h4><span className="mp-card-n">{String(active + 1).padStart(2, '0')}</span>{name}{planned && <em>Planned</em>}</h4>
            <p>{description}</p>
          </div>
          <div className="mag-arrows">
            <button type="button" aria-label="Previous place" onClick={() => step(-1)}>Prev</button>
            <button type="button" aria-label="Next place" onClick={() => step(1)}>Next</button>
          </div>
        </div>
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

export function OwnershipRedesign(props: StayProps & { prices: ReturnType<typeof usePrices> }) {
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
    <InvestmentSimulator {...props} />
  </section>
}

export function TourChapter({ unit, pick }: { unit?: string; pick?: (unit: string) => void }) {
  return <section id="tour" className="rd rd-mag">
    <div className="mag-head">
      <h2 className="mag-h">Virtual{' '}<br />tour</h2>
    </div>
    <Views embedded prefer={unit} onVilla={pick} />
    <ModelTour />
  </section>
}

function ModelTour() {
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
