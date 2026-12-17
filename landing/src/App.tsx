import { useState } from 'react'
import type { Stay } from './booking'
import Scrollymation from './components/Scrollymation'
import Rooms from './components/Rooms'
import Units from './components/Units'
import Views from './components/Views'
import Ring from './components/Ring'
import Stack from './components/Stack'
import Reserve from './components/Reserve'
import Footer from './components/Footer'

function App() {
  const [stay, setStay] = useState<Stay>({ checkIn: '', checkOut: '', guests: '2' })
  return (
    <main className="relative bg-[#0a0a0a]">
      <Scrollymation stay={stay} setStay={setStay}>
        <Units stay={stay} setStay={setStay} />
        <Ring />
        <Views />
        <Stack />
        <Rooms />
        <Reserve stay={stay} setStay={setStay} />
        <Footer />
      </Scrollymation>
    </main>
  )
}

export default App
