import './components/Experience.css'
import { useLayoutEffect, useState } from 'react'
import type { Stay } from './booking'
import Scrollymation from './components/Scrollymation'
import Rooms from './components/Rooms'
import Units from './components/Units'
import { usePrices } from './components/Prices'
import Views from './components/Views'
import Ring from './components/Ring'
import Reserve from './components/Reserve'
import { EstateNav } from './components/Story'
import { StoryRedesign, MasterPlanRedesign, ExpansionRedesign, WellnessRedesign, OwnershipRedesign, InvestmentRedesign, ModelTourRedesign, FaqRedesign } from './components/redesign/Sections'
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
        <Rooms />
        <ModelTourRedesign />
        <OwnershipRedesign />
        <InvestmentRedesign prices={prices} stay={stay} setStay={setStay} />
        <FaqRedesign />
        <Reserve prices={prices} stay={stay} setStay={setStay} />
        <Footer />
      </Scrollymation>
      <CursorLabel />
    </main>
  )
}

export default App
