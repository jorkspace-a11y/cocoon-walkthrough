import { useEffect, useRef, useState } from 'react'
import { property } from '../property'

const rooms = property.rooms ?? []

// Photos step up and down in height from tablets up, feet on one line.
const HEIGHTS = ['md:h-[clamp(290px,44vh,430px)]', 'md:h-[clamp(380px,60vh,580px)]', 'md:h-[clamp(330px,51vh,500px)]']

// The first photo fills the width with its name across the foot. The others follow in a strip that moves sideways.
export default function Rooms() {
  const strip = useRef<HTMLUListElement>(null)
  const [edge, setEdge] = useState({ start: true, end: true })

  const readEdge = () => {
    const el = strip.current
    if (el) setEdge({ start: el.scrollLeft < 2, end: el.scrollLeft > el.scrollWidth - el.clientWidth - 2 })
  }
  useEffect(() => {
    if (!strip.current) return
    const watch = new ResizeObserver(readEdge)
    for (const el of [strip.current, ...strip.current.children]) watch.observe(el)
    return () => watch.disconnect()
  }, [])
  const move = (by: number) => strip.current?.scrollBy({ left: by * strip.current.clientWidth * 0.6 })

  const [first, ...rest] = rooms
  if (!first) return null
  return (
    <section id="rooms" aria-label="Rooms" className="relative z-20 pb-24 md:pb-40 bg-[#0a0a0a]" style={{ fontFamily: 'var(--font-display)' }}>
      <figure>
        <div className="relative aspect-[4/5] md:aspect-[2/1]">
          <img src={first.photo} alt={first.alt} loading="lazy" className="size-full object-cover" />
          <div className="absolute inset-x-0 bottom-0 h-[45%] bg-gradient-to-b from-transparent to-[#0a0a0a]" />
        </div>
        <figcaption className="relative -mt-[0.52em] px-6 text-center italic leading-none text-white text-[clamp(3.2rem,9vw,8.5rem)] [text-shadow:0_2px_30px_rgba(0,0,0,0.45)]">
          {first.name}
        </figcaption>
      </figure>

      {rest.length > 0 && (
        <ul
          ref={strip}
          onScroll={readEdge}
          tabIndex={0}
          aria-label="More rooms, scroll sideways"
          className="mt-20 md:mt-28 flex items-end gap-3 overflow-x-auto list-none snap-x snap-proximity motion-safe:scroll-smooth px-6 md:px-12 lg:px-16 scroll-px-6 md:scroll-px-12 lg:scroll-px-16 [scrollbar-width:none]"
        >
          {rest.map((r, i) => (
            <li key={r.name} className="flex-none snap-start">
              <figure>
                <img
                  src={r.photo}
                  alt={r.alt}
                  loading="lazy"
                  className={`w-[76vw] aspect-[4/5] object-cover md:w-auto ${HEIGHTS[i % 3]} ${r.portrait ? 'md:aspect-[3/4]' : 'md:aspect-[16/10]'}`}
                />
                <figcaption className="mt-4 leading-none text-white text-[clamp(1.9rem,3vw,2.75rem)]">{r.name}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
      )}

      {!(edge.start && edge.end) && (
        <div className="hidden md:flex justify-end gap-2 mt-6 px-12 lg:px-16">
          <Arrow label="Previous rooms" off={edge.start} onClick={() => move(-1)} path="M10 3.5 5.5 8l4.5 4.5" />
          <Arrow label="Next rooms" off={edge.end} onClick={() => move(1)} path="M6 3.5 10.5 8 6 12.5" />
        </div>
      )}
    </section>
  )
}

function Arrow({ label, off, onClick, path }: { label: string; off: boolean; onClick: () => void; path: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      aria-disabled={off}
      onClick={onClick}
      className="grid place-items-center size-12 rounded-md border border-white/40 text-white hover:bg-white hover:text-[#0a0a0a] aria-disabled:opacity-35 aria-disabled:pointer-events-none transition-colors duration-200"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <path d={path} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}
