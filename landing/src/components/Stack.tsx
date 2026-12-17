import { useRef, useState } from 'react'
import { property } from '../property'
import { groupId, useScrollRect } from '../useScrollRect'
import Focus from './Focus'

const stack = property.stack
const STEP = 70 // vh of scrolling per picture

// Pictures stacked into fog. Scrolling brings the front one at you and past; the rail jumps to any group.
export default function Stack() {
  const section = useRef<HTMLElement>(null)
  const cards = useRef<(HTMLElement | null)[]>([])
  const [front, setFront] = useState(0)
  const shots = stack?.shots ?? []
  const last = shots.length - 1

  useScrollRect(section, (r) => {
    const span = r.height - innerHeight
    const p = Math.max(0, Math.min(1, -r.top / span)) * last
    cards.current.forEach((c, i) => {
      if (!c) return
      const d = i - p
      const z = d < 0 ? -d * 700 : -d * 240
      c.style.transform = `translate3d(-50%, calc(-50% - ${Math.max(0, d) * 40}px), ${z}px)`
      c.style.opacity = String(d < 0 ? Math.max(0, 1 + d * 3.5) : Math.max(0, 1 - d * 0.24))
      c.style.setProperty('--fog', String(Math.min(0.85, Math.max(0, d) * 0.28)))
      c.style.visibility = d < -0.5 || d > 5 ? 'hidden' : 'visible'
    })
    setFront(Math.round(p))
  })

  if (!stack || !shots.length) return null
  const groups = [...new Set(shots.map((s) => s.group))]
  const jump = (i: number) => {
    const el = section.current!
    scrollTo({ top: el.getBoundingClientRect().top + scrollY + (i / last) * (el.offsetHeight - innerHeight) + 1 })
  }

  return (
    <section id="stack" ref={section} className="relative z-20 bg-[#0a0a0a]" style={{ height: `calc(${last * STEP}vh + 100svh)` }}>
      {groups.map((g) => {
        const i = shots.findIndex((s) => s.group === g)
        return <span key={g} id={groupId(g)} aria-hidden="true" className="absolute left-0" style={{ top: `${i * STEP}vh` }} />
      })}
      <div className="sticky top-0 h-svh overflow-hidden">
        <Focus line={stack.heading} italic={stack.italic} className="absolute left-6 md:left-10 top-24 z-20 text-[clamp(2.5rem,6vw,5.5rem)] leading-[0.9] tracking-[-0.02em] text-white" />

        <div className="absolute inset-0 [perspective:1100px]">
          {shots.map((s, i) => (
            <figure
              key={s.photo}
              ref={(el) => {
                cards.current[i] = el
              }}
              aria-hidden={i !== front}
              className="absolute left-[calc(50%-16px)] sm:left-1/2 top-[57%] w-[min(76vw,920px)] aspect-[4/5] sm:aspect-[16/10] will-change-transform"
              style={{ zIndex: shots.length - i }}
            >
              <img src={s.photo} alt={s.alt} loading="lazy" className="size-full object-cover rounded-md" />
              <span className="absolute inset-0 rounded-md bg-[#0a0a0a]" style={{ opacity: 'var(--fog, 0)' }} />
            </figure>
          ))}
        </div>

        <p aria-live="polite" className="absolute left-6 md:left-10 bottom-8 z-20 text-[clamp(1.75rem,3vw,2.75rem)] leading-none text-white [text-shadow:0_2px_20px_rgba(0,0,0,0.6)]" style={{ fontFamily: 'var(--font-display)' }}>
          {shots[front].name}
        </p>

        <nav aria-label={`${stack.label}, jump to`} className="absolute right-4 md:right-10 top-1/2 -translate-y-1/2 z-20 flex flex-col items-end">
          {groups.map((g) => {
            const idx = shots.flatMap((s, i) => (s.group === g ? [i] : []))
            const here = idx.includes(front)
            return (
              <button
                key={g}
                type="button"
                onClick={() => jump(idx[0])}
                aria-label={g} aria-current={here || undefined}
                className={`group flex items-center gap-3 min-h-11 text-[13px] transition-colors duration-200 ${here ? 'text-white' : 'text-white/75 hover:text-white'}`}
              >
                <span className="hidden sm:inline">{g}</span>
                <span className="stack-short" aria-hidden="true">{g==='The estate'?'Map':g==='Gray Wellness'?'Club':g.replace('Level ','L')}</span>
                <span className="flex flex-col gap-1">
                  {idx.map((i) => (
                    <span key={i} className={`block h-px transition-[width,background-color] duration-300 ${i === front ? 'w-8 bg-white' : 'w-4 bg-white/40'}`} />
                  ))}
                </span>
              </button>
            )
          })}
        </nav>
      </div>
    </section>
  )
}
