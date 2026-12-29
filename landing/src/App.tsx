import './v28/v28.css'
import { useEffect, useLayoutEffect, useState } from 'react'
import { usePrices } from './components/Prices'
import Nav28 from './v28/Nav28'
import Hero28 from './v28/Hero28'
import Story28 from './v28/Story28'
import Villa28 from './v28/Villa28'
import Scheme28 from './v28/Scheme28'
import Ask28, { Dock } from './v28/Ask28'
import Foot28 from './v28/Foot28'
import { villas } from './v28/data'

// V28 (29 Dec 2026), from the client's review of the atelier: the curtain opening, the K-Club story with the places
// and the resort plan, the two villas on full pages, the investment scheme, questions with the enquiry, a short footer.
// The section menu, the wellness, compare, 360 tour, 3D model and ownership blocks are gone (client, 29 Dec 2026).
// The villa a visitor picked stays picked on the next visit, for the form.
const VILLA = 'cocoon-villa'
const UNITS = ['Kokoon', 'Elegant Cocoon', 'Both']
const savedVilla = () => { try { const v = localStorage.getItem(VILLA) || ''; return UNITS.includes(v) ? v : '' } catch { return '' } }

export default function App() {
  const prices = usePrices()
  const [unit, setUnit] = useState(savedVilla)
  const [villa, setVilla] = useState(() => (unit === 'Kokoon' ? 'kokoon' : 'elegant'))
  useEffect(() => { try { if (unit) localStorage.setItem(VILLA, unit) } catch { /* private mode */ } }, [unit])

  // A shared fragment can arrive before React has rendered its destination.
  // Leave normal visits and browser-restored scroll positions alone.
  useLayoutEffect(() => {
    if (!location.hash || window.scrollY !== 0) return
    const target = document.getElementById(location.hash.slice(1))
    if (!target) return
    target.scrollIntoView({ behavior: 'instant' })
    const start = window.scrollY
    document.fonts.ready.then(() => {
      if (window.scrollY === start && location.hash === '#' + target.id) target.scrollIntoView({ behavior: 'instant' })
    })
  }, [])

  return (
    <main className="v28">
      <Nav28 />
      <Hero28 />
      <Story28 />
      {villas.map(v => <Villa28 key={v.id} villa={v} onInvest={setVilla} onAsk={setUnit} />)}
      <Scheme28 prices={prices} villa={villa} setVilla={setVilla} onAsk={setUnit} />
      <Ask28 prices={prices} unit={unit} setUnit={setUnit} />
      <Foot28 />
      <Dock />
    </main>
  )
}
