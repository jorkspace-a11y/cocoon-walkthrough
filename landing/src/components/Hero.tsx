import type { CSSProperties, FormEvent, Ref } from 'react'
import { nextDay, today, type StayProps } from '../booking'
import { property } from '../property'
import { useTitleWidth } from '../useTitleWidth'
import MotionToggle from './MotionToggle'
import GridWarp from './GridWarp'

// Same as the booking form: lines on the picture, the guest's choices in the serif.
const FIELD = 'flex-1 text-left text-[13px] text-white/80'
const INPUT =
  'mt-1 block w-full min-h-10 bg-transparent border-b border-white/45 pb-1 text-[20px] leading-tight text-white [color-scheme:dark] outline-none transition-colors duration-200 hover:border-white/70 focus:border-white'
const SERIF = { fontFamily: 'var(--font-display)' }

const { villa, hero } = property

// Cuts the house shape out of the title, so the letters stand behind it. Same cover fit as the film.
const behindHouse: CSSProperties = hero.cutout
  ? {
      maskImage: `url(${hero.cutout}), linear-gradient(#000 0 0)`,
      maskSize: 'cover, 100% 100%',
      maskPosition: 'center',
      maskRepeat: 'no-repeat',
      maskComposite: 'exclude',
    }
  : {}

// Opening card: the villa name rises behind the house once the film is ready, and sinks back as you scroll (--sink, 0 to 1).
export default function Hero({ ref, ready, stay, setStay }: { ref: Ref<HTMLDivElement>; ready: boolean } & StayProps) {
  const em = useTitleWidth(villa)

  function toForm(e: FormEvent) {
    e.preventDefault()
    const section = document.getElementById('reserve')
    section?.scrollIntoView()
    section?.querySelector<HTMLInputElement>('input[name="name"]')?.focus({ preventScroll: true })
  }

  return (
    <div ref={ref} data-ready={ready} className="group absolute inset-0 z-10">
      {/* Search engines and screen readers get one plain title. The big warped name below is only the picture of it. */}
      <h1 className="sr-only">{property.title ?? villa}</h1>
      <div
        aria-hidden="true"
        className="absolute inset-0 text-center text-white [--fill:88.6vw] sm:[--fill:65.3vw] [--size:min(var(--fill)/var(--em),22rem)] [--middle:41.95%] sm:[--middle:37%]"
        style={{ '--em': em } as CSSProperties}
      >
        <span className="absolute inset-0" style={behindHouse}>
          <span
            className="absolute inset-x-0 top-(--middle) -translate-y-1/2 overflow-clip leading-[0.8] whitespace-nowrap text-(length:--size)"
            style={{ fontFamily: 'var(--font-condensed)' }}
          >
            <span className="block translate-y-[calc(var(--sink,0)*70%)]">
              <GridWarp>
              {[...villa].map((letter, i) => (
                <span
                  key={i}
                  className="inline-block whitespace-pre translate-y-[105%] group-data-[ready=true]:translate-y-0 transition-transform duration-[1100ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                  style={{ transitionDelay: `${250 + i * 45}ms` }}
                >
                  {letter}
                </span>
              ))}
              </GridWarp>
            </span>
          </span>
        </span>{' '}
        <span
          className="absolute inset-x-0 top-[calc(var(--middle)+var(--size)*0.4)] leading-none text-[clamp(2rem,5vw,4.5rem)] italic opacity-0 group-data-[ready=true]:opacity-100 transition-opacity duration-700 delay-[900ms] [text-shadow:0_1px_24px_rgba(0,0,0,0.5)]"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {hero.line}
        </span>
      </div>
      <MotionToggle className="motion-option absolute left-4 bottom-6 min-h-11 text-[13px] text-white" />

      {/* Phones and very short windows skip the bar: the Reserve button in the nav goes to the same form */}
      {!property.sale && (
      <form
        onSubmit={toForm}
        aria-label="Choose your dates"
        className="absolute bottom-20 left-1/2 -translate-x-1/2 hidden [@media(min-width:768px)_and_(min-height:520px)]:flex items-end gap-6 w-[min(46rem,calc(100%-5rem))]"
      >
        <label className={FIELD}>
          Check in
          <input className={INPUT} style={SERIF} type="date" min={today} value={stay.checkIn} onChange={(e) => setStay({ ...stay, checkIn: e.target.value })} />
        </label>
        <label className={FIELD}>
          Check out
          <input className={INPUT} style={SERIF} type="date" min={nextDay(stay.checkIn || today)} value={stay.checkOut} onChange={(e) => setStay({ ...stay, checkOut: e.target.value })} />
        </label>
        <label className={`${FIELD} max-w-24`}>
          Guests
          <input className={INPUT} style={SERIF} type="number" min={1} value={stay.guests} onChange={(e) => setStay({ ...stay, guests: e.target.value })} />
        </label>
        <button type="submit" className="min-h-12 px-7 rounded-md bg-[#ededed] hover:bg-white text-[14px] font-medium text-[#0a0a0a] transition-colors duration-200">
          Reserve
        </button>
      </form>
      )}
    </div>
  )
}
