import './components/Experience.css'
import { useLayoutEffect, useRef, useState } from 'react'
import type { Stay } from './booking'
import Scrollymation from './components/Scrollymation'
import { SectionType } from './components/GridWarp'
import Rooms from './components/Rooms'
import Units from './components/Units'
import { usePrices } from './components/Prices'
import Views from './components/Views'
import Ring from './components/Ring'
import Stack from './components/Stack'
import Reserve from './components/Reserve'
import { EstateNav } from './components/Story'
import { StoryRedesign, MasterPlanRedesign, ExpansionRedesign, WellnessRedesign, OwnershipRedesign, InvestmentRedesign } from './components/redesign/Sections'
import Footer from './components/Footer'

// Preview of the redesigned sections. Built separately into preview.html; the live home page uses App.tsx.
function App() {
  const prices = usePrices()
  const modelPress = useRef(0)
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

  return (
    <main className="relative bg-[#0a0a0a]">
      <Scrollymation stay={stay} setStay={setStay}>
        <div className="estate"><EstateNav /></div>
        <StoryRedesign />
        <MasterPlanRedesign />
        <ExpansionRedesign />
        <Units prices={prices} stay={stay} setStay={setStay} />
        <Ring />
        <Views />
        <WellnessRedesign />
        <Stack />
        <Rooms />
        <a id="model-tour" href="./model/" draggable={false}
          onPointerDown={event => { modelPress.current = event.clientX }}
          onClick={event => {
            if (event.detail && Math.abs(event.clientX - modelPress.current) > 8) event.preventDefault()
          }}>
          <img loading="lazy" src="./photos/full/inside-elegant-exterior.webp" alt="" />
          <h2><SectionType>Explore Elegant Cocoon in 3D ↗</SectionType></h2>
        </a>
        <OwnershipRedesign />
        <InvestmentRedesign prices={prices} stay={stay} setStay={setStay} />
        <Reserve prices={prices} stay={stay} setStay={setStay} />
        <Footer />
      </Scrollymation>
    </main>
  )
}

export default App
