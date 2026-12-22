import './components/Experience.css'
import { useLayoutEffect, useState } from 'react'
import type { Stay } from './booking'
import Scrollymation from './components/Scrollymation'
import FilmHero from './components/FilmHero'
import CinemaHero from './components/CinemaHero'
import { property } from './property'
import Units from './components/Units'
import { usePrices } from './components/Prices'
import Reserve from './components/Reserve'
import { EstateNav } from './components/Story'
import { StoryRedesign, TourChapter, OwnershipRedesign, FaqRedesign } from './components/redesign/Sections'
import { CursorLabel } from './components/redesign/interactive'
import Footer from './components/Footer'

function App() {
  const prices = usePrices()
  const [stay, setStay] = useState<Stay>({ checkIn: '', checkOut: '', guests: '2' })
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
      <div className="estate"><EstateNav /></div>
      <StoryRedesign />
      <Units prices={prices} stay={stay} setStay={setStay} />
      <TourChapter />
      <OwnershipRedesign prices={prices} stay={stay} setStay={setStay} />
      <FaqRedesign />
      <Reserve prices={prices} stay={stay} setStay={setStay} />
      <Footer />
    </>
  )

  return (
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
  )
}

export default App
