import './components/Experience.css'
import { memo, useEffect, useLayoutEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import type { Stay } from './booking'
import Scrollymation from './components/Scrollymation'
import FilmHero from './components/FilmHero'
import CinemaHero from './components/CinemaHero'
import { property } from './property'
import { usePrices } from './components/Prices'
import Reserve from './components/Reserve'
import { EstateNav } from './components/Story'
import { CursorLabel } from './components/redesign/interactive'
import { Grounds22, Story22, Wellness22 } from './components/v22/Story'
import { Tour22, Villas22 } from './components/v22/Villas'
import { Faq22, Ownership22 } from './components/v22/Ownership'
import { useReducedMotion } from './useScrollRect'
import './components/redesign/redesign.css'
import './components/v22/v22.css'

// The villa a visitor picked stays picked on the next visit: the villas, the tour, the investment scheme and the form all read it.
const VILLA = 'cocoon-villa'
const savedVilla = () => {
  try { const v = localStorage.getItem(VILLA); return v === 'Kokoon' || v === 'Elegant Cocoon' || v === 'Both' ? v : undefined } catch { return undefined }
}
import Footer from './components/Footer'

// Sections that do not read the villa choice render once, so picking a villa only redraws what shows it.
const Nav = memo(EstateNav)
const Story = memo(Story22)
const Grounds = memo(Grounds22)
const Wellness = memo(Wellness22)
const Faq = memo(Faq22)
const Foot = memo(Footer)

function App() {
  const prices = usePrices()
  const [stay, setStay] = useState<Stay>(() => ({ checkIn: '', checkOut: '', guests: '2', unit: savedVilla() }))
  const calm = useReducedMotion()
  useEffect(() => {
    try { if (stay.unit) localStorage.setItem(VILLA, stay.unit) } catch { /* private mode */ }
  }, [stay.unit])
  // A shared fragment can arrive before React has rendered its destination.
  // Leave normal visits and browser-restored scroll positions alone.
  useLayoutEffect(() => {
    if (!location.hash || window.scrollY !== 0) return
    const target = document.getElementById(location.hash.slice(1))
    if (!target) return
    target.scrollIntoView({ behavior: 'instant' })

    // On WebKit the local fonts can change the height of earlier sections.
    const start = window.scrollY
    document.fonts.ready.then(() => {
      if (window.scrollY === start && location.hash === '#' + target.id) {
        target.scrollIntoView({ behavior: 'instant' })
      }
    })
  }, [])

  const page = (
    <>
      <div className="estate"><Nav /></div>
      <Story />
      <Grounds />
      <Wellness />
      <Villas22 prices={prices} stay={stay} setStay={setStay} />
      <Tour22 stay={stay} setStay={setStay} />
      <Ownership22 prices={prices} stay={stay} setStay={setStay} />
      <Faq />
      <Reserve prices={prices} stay={stay} setStay={setStay} />
      <Foot />
    </>
  )

  return (
    <MotionConfig reducedMotion={calm ? 'always' : 'never'}>
    <main className="relative bg-[#0a0a0a]">
      {property.cinema && property.heroFilm ? (
        <CinemaHero>{page}</CinemaHero>
      ) : property.heroFilm ? (
        <FilmHero>{page}</FilmHero>
      ) : (
        <Scrollymation stay={stay} setStay={setStay}>{page}</Scrollymation>
      )}
      <CursorLabel />
    </main>
    </MotionConfig>
  )
}

export default App
