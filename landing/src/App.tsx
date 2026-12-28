import './components/Experience.css'
import { lazy, memo, startTransition, Suspense, useCallback, useEffect, useLayoutEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import type { Stay } from './booking'
import Scrollymation from './components/Scrollymation'
import CocoonHero from './components/CocoonHero'
import { property } from './property'
import Units from './components/Units'
import { usePrices } from './components/Prices'
import Reserve from './components/Reserve'
import { EstateNav } from './components/Story'
import { StoryRedesign, StoryPhoto, MasterPlan, WellnessBrief, ModelTour, TourChapter, OwnershipRedesign, FaqRedesign } from './components/redesign/Sections'
import InvestmentSimulator from './components/redesign/Simulator'
import { useReducedMotion } from './useScrollRect'
import Footer from './components/Footer'

// Sections that do not read the villa choice render once, so picking a villa only redraws what shows it.
const Nav = memo(EstateNav)
const Story = memo(StoryRedesign)
const Tour = memo(TourChapter)
const Faq = memo(FaqRedesign)
const Foot = memo(Footer)

// The atelier: the site beside the list of its sections, to move and hide them. Only in preview builds, only with
// ?atelier in the address, and loaded as its own file, so the live page never carries it. ?atelier opens the studio;
// the studio shows the page itself in a frame (?atelier&frame).
const atelierOn = !!import.meta.env.VITE_PREVIEW && typeof location !== 'undefined' && new URLSearchParams(location.search).has('atelier')
const studioOn = atelierOn && !new URLSearchParams(location.search).has('frame')
const Atelier = atelierOn && !studioOn ? lazy(() => import('./atelier/Atelier')) : null
const Studio = studioOn ? lazy(() => import('./atelier/Atelier').then((m) => ({ default: m.AtelierStudio }))) : null

// The villa a visitor picked stays picked on the next visit: the compare, the investment scheme and the form all read it.
const VILLA = 'cocoon-villa'
const savedVilla = () => { try { return localStorage.getItem(VILLA) || undefined } catch { return undefined } }

function App() {
  const prices = usePrices()
  const [stay, setStay] = useState<Stay>(() => ({ checkIn: '', checkOut: '', guests: '2', unit: savedVilla() }))
  useEffect(() => {
    try { if (stay.unit) localStorage.setItem(VILLA, stay.unit) } catch { /* private mode */ }
  }, [stay.unit])
  // The tour's villa tabs read and set the same choice.
  const pickVilla = useCallback((unit: string) => startTransition(() => setStay(now => ({ ...now, unit }))), [])
  const calm = useReducedMotion()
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

  const page = Atelier ? (
    <Suspense fallback={null}>
      <Atelier blocks={{
        nav: <div className="estate"><Nav /></div>,
        story: <section id="story" className="rd rd-mag"><StoryPhoto /></section>,
        'plot-map': <MasterPlan />,
        wellness: <WellnessBrief />,
        units: <Units prices={prices} stay={stay} setStay={setStay} />,
        tour: <Tour unit={stay.unit} pick={pickVilla} model={false} />,
        model: <ModelTour />,
        ownership: <OwnershipRedesign prices={prices} stay={stay} setStay={setStay} simulator={false} />,
        simulator: <InvestmentSimulator prices={prices} stay={stay} setStay={setStay} />,
        faq: <Faq />,
        reserve: <Reserve prices={prices} stay={stay} setStay={setStay} />,
      }} />
      <Foot />
    </Suspense>
  ) : (
    <>
      <div className="estate"><Nav /></div>
      <Story />
      <Units prices={prices} stay={stay} setStay={setStay} />
      <Tour unit={stay.unit} pick={pickVilla} />
      <OwnershipRedesign prices={prices} stay={stay} setStay={setStay} />
      <Faq />
      <Reserve prices={prices} stay={stay} setStay={setStay} />
      <Foot />
    </>
  )

  return (
    <MotionConfig reducedMotion={calm ? 'always' : 'never'}>
    <main className="relative bg-[#0a0a0a]">
      {property.heroFilm ? (
        <CocoonHero>{page}</CocoonHero>
      ) : (
        <Scrollymation stay={stay} setStay={setStay}>{page}</Scrollymation>
      )}
    </main>
    </MotionConfig>
  )
}

function StudioRoot() {
  return <Suspense fallback={null}>{Studio && <Studio />}</Suspense>
}

export default Studio ? StudioRoot : App
