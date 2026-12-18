import './components/Experience.css'
import { useLayoutEffect, useState } from 'react'
import type { Stay } from './booking'
import Scrollymation from './components/Scrollymation'
import Rooms from './components/Rooms'
import Units from './components/Units'
import Views from './components/Views'
import Ring from './components/Ring'
import Stack from './components/Stack'
import Reserve from './components/Reserve'
import { Story, Wellness, Ownership } from './components/Story'
import Footer from './components/Footer'

function App() {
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
        <Story />
        <Units stay={stay} setStay={setStay} />
        <Ring />
        <Views />
        <Wellness />
        <Stack />
        <Rooms />
        <a id="model-tour" href="./model/">
          <img loading="lazy" src="./photos/full/inside-elegant-exterior.webp" alt="" />
          <span>Explore Elegant Cocoon in 3D ↗</span>
        </a>
        <Ownership />
        <Reserve stay={stay} setStay={setStay} />
        <Footer />
      </Scrollymation>
    </main>
  )
}

export default App
