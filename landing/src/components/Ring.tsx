import { useEffect, useRef, useState } from 'react'
import { property } from '../property'
import { calm, useScrollRect } from '../useScrollRect'
import Focus from './Focus'

const ring = property.ring

// Pictures round a ring you stand inside. Scrolling past turns it a little; dragging or the arrows turn it to any picture.
export default function Ring() {
  const lightbox=useRef<HTMLDialogElement>(null)
  const [selected,select]=useState(-1)
  const swipe=useRef(0)
  const tapped=useRef<number|null>(null)
  function expand(i:number){select(i)}
  useEffect(()=>{if(selected>=0&&!lightbox.current?.open)lightbox.current?.showModal()},[selected])
  function shift(delta:number){select(i=>(i+delta+shots.length)%shots.length)}
  const section = useRef<HTMLElement>(null)
  const stage = useRef<HTMLDivElement>(null)
  const cards = useRef<(HTMLElement | null)[]>([])
  const scroll = useRef(0)
  const turn = useRef({ now: 0, to: 0 })
  const drag = useRef<{ id: number; x: number; at: number } | null>(null)
  const raf = useRef(0)
  const [front, setFront] = useState(0)
  const shots = ring?.shots ?? []
  const step = 360 / Math.max(1, shots.length)

  const paint = () => {
    const el = stage.current
    if (!el) return
    const w = el.clientWidth
    const radius = Math.max(450, Math.min(1350,w*(w<640?1.22:1.02)))
    const angle = turn.current.now + scroll.current
    let best = 0, bestAbs = 999
    cards.current.forEach((c, i) => {
      if (!c) return
      const rel = ((((i * step + angle) % 360) + 540) % 360) - 180
      const a = Math.abs(rel)
      if (a < bestAbs) [best, bestAbs] = [i, a]
      c.style.transform = `translate(-50%, -50%) translateZ(${radius * 0.78}px) rotateY(${rel}deg) translateZ(${-radius}px)`
      c.style.opacity = String(Math.max(0, Math.min(1, 1.7 - a / 50)))
      c.style.filter = a > 20 ? `brightness(${Math.max(0.35, 1 - a / 87)})` : ''
      c.style.visibility = a > 95 ? 'hidden' : 'visible'
    })
    setFront(best)
  }
  const lastFrame = useRef(0)
  const animate = (time: number) => {
    const t = turn.current
    const frames = lastFrame.current ? (time - lastFrame.current) * 60 / 1000 : 1
    lastFrame.current = time
    t.now += (t.to - t.now) * (calm() ? 1 : 1 - Math.pow(0.88, frames))
    paint()
    raf.current = Math.abs(t.to - t.now) > 0.05 ? requestAnimationFrame(animate) : 0
  }
  const go = (to: number) => {
    turn.current.to = to
    if (!raf.current) {
      lastFrame.current = 0
      raf.current = requestAnimationFrame(animate)
    }
  }
  const snap = () => go(Math.round((turn.current.to + scroll.current) / step) * step - scroll.current)

  useScrollRect(section, (r) => {
    scroll.current = calm() ? 0 : Math.max(-1,Math.min(1,r.top/innerHeight))*step*.22
    paint()
  })
  useEffect(() => () => cancelAnimationFrame(raf.current), [])

  if (!ring || !shots.length) return null
  const by = (n: number) => go(Math.round((turn.current.to + scroll.current) / step) * step - scroll.current - n * step)

  return (
    <section id="inside" ref={section} className="relative z-20 pt-28 pb-16 bg-[#0a0a0a] overflow-hidden">
      <Focus line={ring.heading} italic={ring.italic} className="px-6 md:px-10 text-[clamp(2.75rem,7vw,6rem)] leading-[0.9] tracking-[-0.02em] text-white" />
      <div
        ref={stage}
        role="group"
        aria-roledescription="carousel"
        aria-label={`${ring.heading} ${ring.italic}`}
        className="relative mt-6 h-[clamp(340px,62vh,640px)] [perspective:1000px] cursor-grab active:cursor-grabbing touch-pan-y select-none"
        onPointerDown={(e) => {
          if(!e.isPrimary||e.button!==0)return
          const hit=cards.current.findIndex(card=>{
            if(!card||card.style.visibility==='hidden')return false
            const box=card.getBoundingClientRect()
            return e.clientX>=box.left&&e.clientX<=box.right&&e.clientY>=box.top&&e.clientY<=box.bottom
          })
          tapped.current=hit<0?null:hit
          ;((e.target as HTMLElement).closest('figure')||e.currentTarget).setPointerCapture(e.pointerId)
          drag.current = { id: e.pointerId, x: e.clientX, at: turn.current.to }
        }}
        onPointerMove={(e) => {
          if (drag.current?.id !== e.pointerId) return
          if(Math.abs(e.clientX-drag.current.x)>6)tapped.current=null
          go(drag.current.at + ((e.clientX - drag.current.x) / e.currentTarget.clientWidth) * 120)
        }}

        onClick={()=>{if(tapped.current!==null)expand(tapped.current);tapped.current=null}}
        onPointerCancel={e => { if (drag.current?.id === e.pointerId) tapped.current = null }}
        onLostPointerCapture={e => {
          if (drag.current?.id !== e.pointerId) return
          drag.current = null
          snap()
        }}
      >
        <div className="absolute inset-0 [transform-style:preserve-3d]">
          {shots.map((s, i) => (
            <figure

              data-index={i} key={s.photo}
              ref={(el) => {
                cards.current[i] = el
              }}
              aria-hidden={i !== front}
              className="absolute left-1/2 top-1/2 w-[min(57vw,740px)] max-sm:w-[68vw] aspect-[4/5] sm:aspect-[16/10] [backface-visibility:hidden]"
            >
              <img src={s.photo} alt={s.alt} draggable={false} loading="lazy" className="size-full object-cover rounded-md" />
            </figure>
          ))}
        </div>
      </div>
      <div className="gallery-caption mt-6 flex items-center justify-between gap-6 px-6 md:px-10">
        <p aria-live="polite" className="text-[clamp(1.75rem,3vw,2.75rem)] leading-none text-white" style={{ fontFamily: 'var(--font-display)' }}>
          {shots[front].name}
        </p>
        <div className="flex gap-2">
          <button type="button" className="expand-picture" onClick={()=>expand(front)}>Full view</button>
          {[['Previous picture', -1, 'M10 3.5 5.5 8l4.5 4.5'], ['Next picture', 1, 'M6 3.5 10.5 8 6 12.5']].map(([label, n, d]) => (
            <button
              key={label}
              type="button"
              aria-label={label as string}
              onClick={() => by(n as number)}
              className="grid place-items-center size-12 rounded-md border border-white/40 text-white hover:bg-white hover:text-[#0a0a0a] transition-colors duration-200"
            >
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path d={d as string} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </div>
      </div>
      <dialog onClose={()=>select(-1)} ref={lightbox} className="gallery-full" aria-label="Villa photographs"
        onKeyDown={e=>{if(e.key==='ArrowLeft')shift(-1);if(e.key==='ArrowRight')shift(1)}}>
        {shots[selected]&&<>
          <button className="gallery-close" aria-label="Close photograph" onClick={()=>lightbox.current?.close()}>×</button>
          <img onTouchStart={e=>{swipe.current=e.touches.length===1?e.touches[0].clientX:NaN}}
           onTouchEnd={e=>{const dx=e.changedTouches[0].clientX-swipe.current;if(Math.abs(dx)>50)shift(dx<0?1:-1)}}
           alt={shots[selected].alt} src={shots[selected].photo.replace('./photos/inside-elegant-', './photos/full/inside-elegant-')} />
          <div><button aria-label="Previous photograph" onClick={()=>shift(-1)}>←</button>
          <span aria-live="polite">{shots[selected].name}</span>
          <button aria-label="Next photograph" onClick={()=>shift(1)}>→</button></div>
        </>}
      </dialog>
    </section>
  )
}
