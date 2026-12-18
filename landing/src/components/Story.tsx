import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { property } from '../property'
import { groupId } from '../useScrollRect'
import GridWarp, { SectionType } from './GridWarp'
import './Story.css'

const places = [
  ['Cocoon villas', 92, 20, 'cocoon', 'K-Club plans to build the villas along the edge of the forest.'],
  ['Gray Wellness', 70, 47, 'wellness', 'The plans show a pool deck below three floors of dining and treatment rooms.'],
  ['Villa area', 56, 20, 'villas', 'The original villas sit between the rice fields and the forest.'],
  ['Kraton', 81, 22, 'kraton', 'Kraton sits beside the proposed Cocoon plots.'],
  ['Akar Restaurant', 65, 38, 'akar', 'The dining room overlooks the forest.'],
  ['Mekar Jungle Spa', 73, 66, 'mekar', 'A footpath leads into the trees to the treatment rooms.'],
  ['Kanva Luxury Lodge', 47, 75, 'kanva', 'Tented lodges stand among the trees.'],
  ['Invisible Villa', 8, 90, 'invisible', 'Mirrored walls reflect the foliage around the villa.'],
] as const

const floors = [
  ['Pool deck & thermal circuit', '1b', 'The plans put saunas, steam rooms and cold plunge pools beside the lounge on the ground floor.'],
  ['Dining & nutrition', '2a', 'The second floor pairs a dining room and juice bar with private consultation rooms.'],
  ['Performance & recovery', '3b', 'Plans include massage rooms, a cryotherapy cabin and a hyperbaric chamber.'],
  ['Diagnostics & aesthetics', '4a', 'K-Club plans to use the top floor for thermal mapping, light therapy, dry flotation and facial treatments.'],
] as const

const ownership = [
  ['Owner stays', 'lounge', 'Under the proposed programme, owners reserve an agreed period each year for their own stays. K-Club would handle bookings, guest services and upkeep while the villa is in the rental programme.'],
  ['Rental income', 'bedroom', 'K-Club projects a 15% to 16% annual return, assuming wellness guests pay premium nightly rates. Returns are not guaranteed. Ask for the occupancy model, fees, maintenance costs and the effect of owner stays on rental income.'],
  ['Financing', 'exterior', 'K-Club lists private financing for both villas. Confirm the payment schedule, currency, eligibility and owner-use terms in writing.'],
] as const

// Mount the hero's spring and slices only while a heading is near the viewport.
function EstateTitle({ line, italic }: { line: string; italic: string }) {
  const ref = useRef<HTMLHeadingElement>(null)
  const [near, setNear] = useState(false)
  useEffect(() => {
    const watch = new IntersectionObserver(([entry]) => setNear(entry.isIntersecting), { rootMargin: '100px' })
    watch.observe(ref.current!)
    return () => watch.disconnect()
  }, [])

  const type = <span className="estate-type">{line} <em>{italic}</em></span>
  return <h2 ref={ref} aria-label={line + ' ' + italic}>
    <span aria-hidden="true">
      {near ? <GridWarp rows={5} cols={10}>{type}</GridWarp> : type}
    </span>
  </h2>
}

function pick(active: number, select: (index: number) => void, index: number) {
  return {
    'aria-pressed': active === index,
    onClick: () => select(index),
    // Scrolling can move a button under a stationary pointer. Change the
    // picture on a deliberate mouse move or a tap, never on scroll alone.
    onPointerMove: (event: PointerEvent) => {
      if (index !== active && event.pointerType === 'mouse' && matchMedia('(any-hover: hover)').matches) select(index)
    },
  }
}

type Photo = { src: string; alt: string; srcSet?: string }

// Keep the visible pair in place while the next image loads. The loader must
// have its own key even when going back to the photo underneath.
function Photograph({ photo }: { photo: Photo }) {
  const [shown, setShown] = useState(photo)
  const [previous, setPrevious] = useState<Photo>()
  const next = shown.src !== photo.src
  return <div className="estate-photo">
    {previous && <img key={previous.src} {...previous} alt="" sizes="(max-width: 820px) 100vw, 50vw" />}
    <img key={shown.src} {...shown} sizes="(max-width: 820px) 100vw, 50vw" loading="lazy"
      className="estate-current" />
    {next && <img key={'load-' + photo.src} {...photo} alt="" sizes="(max-width: 820px) 100vw, 50vw"
      className="estate-loading" onLoad={() => {
        setPrevious(shown)
        setShown(photo)
      }} />}
  </div>
}

function Arrow({ back = false }: { back?: boolean }) {
  return <svg aria-hidden="true" width="34" height="14" viewBox="0 0 34 14" fill="none" stroke="currentColor">
    <path transform={back ? 'rotate(180 17 7)' : undefined} d="M0 7h33m-6-6 6 6-6 6" />
  </svg>
}

function Arrows({ item, active, count, select }: {
  item: string; active: number; count: number; select: (index: number) => void
}) {
  return <div className="estate-arrows">
    <button aria-label={'Previous ' + item} onClick={() => select((active + count - 1) % count)}><Arrow back /></button>
    <button aria-label={'Next ' + item} onClick={() => select((active + 1) % count)}><Arrow /></button>
  </div>
}

const scenes = [
  ['K-Club Ubud', 'resort', 'The resort among rice fields and forest in Ubud'],
  ['the villas', 'villas', 'The original villas at K-Club'],
  ['Akar Restaurant', 'akar', 'Akar Restaurant overlooking the forest'],
  ['Mekar Jungle Spa', 'mekar', 'Mekar Jungle Spa among the trees'],
] as const

function OurStory() {
  const [active, select] = useState(0)
  const [name, image, alt] = scenes[active]
  const place = (i: number) => <button {...pick(active, select, i)}>{scenes[i][0]}</button>
  return <section id="story">
    <EstateTitle line="The K-Club" italic="story" />
    <div className="story-copy">
      <p>The founders of {place(0)} wanted guests to walk barefoot through the resort.</p>
      <p>They built {place(1)} among the trees. Footpaths lead to {place(2)} and {place(3)}.</p>
      <a className="estate-link" href="#plot-map">Walk the grounds ↓</a>
    </div>
    <figure>
      <Photograph photo={{ src: './assets/project/' + image + '.webp', alt }} />
      <figcaption>
        <span aria-live="polite" className="story-location"><span key={name}>{active === 1 ? 'The villas' : name}</span></span>
        <Arrows item="photograph" active={active} select={select} count={scenes.length} />
      </figcaption>
    </figure>
  </section>
}

export function MasterPlan() {
  const [active, select] = useState(0)
  const [name, , , photo, description] = places[active]
  return <section id="plot-map">
    <EstateTitle line="Resort" italic="master plan" />
    <div className="estate-map">
      <div className="estate-pins" role="group" aria-label="Resort landmarks">
        <img width="1371" height="1028" src="./assets/project/map.webp" alt="Aerial plan of the resort" loading="lazy" />
        {places.map(([label, x, y, id], i) =>
          <button key={label} data-place={id} style={{ left: x + '%', top: y + '%' }} aria-label={label}
            {...pick(active, select, i)}><span>{i + 1}</span></button>
        )}
      </div>
      <div className="estate-detail">
        <Photograph photo={{ src: './assets/project/' + photo + '.webp', alt: name }} />
        <div className="estate-legend">
          <span>0{active + 1} / 0{places.length}</span>
          <div className="estate-track"><span style={{ width: 100 / places.length + '%', transform: 'translateX(' + active * 100 + '%)' }} /></div>
          <Arrows item="landmark" active={active} select={select} count={places.length} />
        </div>
        <div aria-live="polite" className="landmark-copy">
          <div key={name}>
            <h3><SectionType>{name}{active < 2 && <em> (planned)</em>}</SectionType></h3>
            <p>{description}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
}

export function EstateNav() {
  return <nav aria-label="Sections of the page" className="estate-links">
    {Object.entries({ story: 'Our story', 'plot-map': 'Resort map', units: 'Villas', prices: 'Prices', wellness: 'The wellness', ownership: 'Ownership', reserve: 'Enquire' })
      .map(([id, label]) => <a key={id} href={'#' + id}>{label}</a>)}
  </nav>
}

export function Expansion() {
  return <section id="expansion">
    <EstateTitle line="The" italic="expansion" />
    <div>
      <p>On the edge of the rice fields, K-Club plans to add 19 one-bedroom villas and Gray Wellness to its 3.4-hectare resort.</p>
      <a className="estate-link" href="#units">Compare the two villas ↓</a>
    </div>
  </section>
}

export function Story() {
  return <div className="estate">
    <EstateNav />
    <OurStory />
    <MasterPlan />
    <Expansion />
  </div>
}

export function Wellness() {
  const [active, select] = useState(0)
  const [, image, copy] = floors[active]
  const src = './photos/wellness-' + image + '.webp'
  const alt = property.stack?.shots.find(shot => shot.photo === src)?.alt ?? floors[active][0]
  return <section id="wellness" className="estate">
    <EstateTitle line="Gray Wellness" italic="Biohacking Club" />
    <div className="floor-list" role="group" aria-label="Planned floors">
      {floors.map(([label], i) =>
        <button key={label} {...pick(active, select, i)}>
          <span>0{i + 1}</span><span>{label}</span><Arrow />
        </button>
      )}
    </div>
    <Photograph photo={{ src, alt }} />
    <div className="floor-copy">
      <div aria-live="polite"><p key={image}>{copy}</p></div>
      <a className="estate-link" href={'#' + groupId('Level ' + (active + 1))}>See level {active + 1} ↓</a>
    </div>
  </section>
}

export function Ownership() {
  const [active, select] = useState(0)
  const [, room] = ownership[active]
  const file = 'inside-elegant-' + room + '.webp'
  return <section id="ownership" className="estate">
    <EstateTitle line="Villa" italic="ownership" />
    <Photograph photo={{
      src: './photos/' + file,
      srcSet: './photos/' + file + ' 1440w, ./photos/full/' + file + ' 3840w',
      alt: 'Elegant Cocoon ' + room,
    }} />
    <div className="ownership-copy">
      <div className="ownership-topics" role="group" aria-label="Ownership terms">
        {ownership.map(([label], i) => <button key={label} {...pick(active, select, i)}>{label}</button>)}
      </div>
      <div className="ownership-terms" aria-live="polite">
        {ownership.map(([label, , text], i) => <p key={label} aria-hidden={active !== i}>{text}</p>)}
      </div>
      <div className="ownership-links">
        <a className="estate-link" href="#reserve">Request ownership documents ↓</a>
        <a className="estate-link" href="#investment-schema">Investment scheme ↓</a>
      </div>
    </div>
  </section>
}
