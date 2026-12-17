import './components/Experience.css'
import { useState } from 'react'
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
        <a id="model-tour" href="./elegant.html#model">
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
