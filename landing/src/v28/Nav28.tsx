import { useEffect, useRef, useState } from 'react'
import { whatsappHref } from '../contact'
import { pic, thumb } from './data'
import Waves from './Waves'

// The top menu (V28): same items as before, on a bar that fades from dark to clear instead of a solid one.
// Villas opens a panel (black, with the wave lines) on desktop; on phones Menu opens a full-screen sheet.
const LINKS: [string, string][] = [['Story', '#story'], ['Resort', '#resort'], ['Investment', '#investment'], ['Questions', '#questions']]
const VILLAS = [
  { id: 'kokoon', name: 'Kokoon', line: '158.4 m² · one level · 8 villas', img: 'kokoon' },
  { id: 'elegant', name: 'Elegant Cocoon', line: '161 m² · two levels · 11 villas', img: 'elegant' },
]

export default function Nav28() {
  const [panel, setPanel] = useState(false)
  const [sheet, setSheet] = useState(false)
  const bar = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!panel && !sheet) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { setPanel(false); setSheet(false) } }
    const out = (e: PointerEvent) => { if (panel && !bar.current?.contains(e.target as Node)) setPanel(false) }
    const away = () => setPanel(false)
    window.addEventListener('keydown', key)
    window.addEventListener('pointerdown', out)
    if (panel) window.addEventListener('scroll', away, { passive: true })
    return () => { window.removeEventListener('keydown', key); window.removeEventListener('pointerdown', out); window.removeEventListener('scroll', away) }
  }, [panel, sheet])
  useEffect(() => {
    document.documentElement.classList.toggle('v-locked', sheet)
    return () => document.documentElement.classList.remove('v-locked')
  }, [sheet])
  const close = () => { setPanel(false); setSheet(false) }
  return (
    <header ref={bar} className="v-nav">
      <a href="#top" className="v-nav-logo" aria-label="K-Club Ubud, back to the top"><img src="./assets/project/logo-128.webp" alt="K-Club Ubud" width="97" height="128" /></a>
      <nav aria-label="Main" className="v-nav-links">
        <button type="button" aria-expanded={panel} aria-controls="v-villas" onClick={() => setPanel(p => !p)}
          onPointerEnter={e => e.pointerType === 'mouse' && setPanel(true)}>
          Villas<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" /></svg>
        </button>
        {LINKS.map(([l, h]) => <a key={l} href={h} onClick={close}>{l}</a>)}
      </nav>
      <div className="v-nav-right">
        <a href={whatsappHref} data-place="nav" target="_blank" rel="noreferrer" className="v-nav-wa">WhatsApp</a>
        <a href="#reserve" className="v-btn v-btn-light">Request details</a>
        <button type="button" className="v-nav-menu" aria-expanded={sheet} aria-controls="v-sheet" onClick={() => setSheet(true)}>Menu</button>
      </div>

      {panel && (
        <div id="v-villas" className="v-panel" onPointerLeave={e => e.pointerType === 'mouse' && setPanel(false)}>
          <Waves />
          {VILLAS.map(v => (
            <a key={v.id} href={'#' + v.id} className="v-panel-villa" onClick={close}>
              <img src={pic(v.img)} alt="" loading="lazy" />
              <b>{v.name}</b><small>{v.line}</small>
            </a>
          ))}
          <ul>
            <li className="v-panel-h">The villas</li>
            <li><a href="#kokoon" onClick={close}>Floor plans</a></li>
            <li><a href="#investment" onClick={close}>Investment scheme</a></li>
            <li><a href="#questions" onClick={close}>Questions</a></li>
            <li><a href="#reserve" onClick={close}>Request details</a></li>
          </ul>
        </div>
      )}

      {sheet && (
        <div id="v-sheet" className="v-sheet" role="dialog" aria-modal="true" aria-label="Menu">
          <Waves />
          <div className="v-sheet-top">
            <img src="./assets/project/logo-128.webp" alt="K-Club Ubud" width="97" height="128" />
            <button type="button" onClick={() => setSheet(false)} autoFocus>Close</button>
          </div>
          <nav aria-label="Sections">
            {[['Villas', '#kokoon'] as [string, string], ...LINKS].map(([l, h], i) => (
              <a key={l} href={h} onClick={close}>{l}<small>{String(i + 1).padStart(2, '0')}</small></a>
            ))}
          </nav>
          <div className="v-sheet-villas">
            {VILLAS.map(v => <a key={v.id} href={'#' + v.id} onClick={close} style={{ backgroundImage: `url(${thumb(v.img)})` }}><b>{v.name}</b></a>)}
          </div>
          <div className="v-sheet-cta">
            <a href={whatsappHref} data-place="menu" target="_blank" rel="noreferrer" className="v-btn v-btn-line">WhatsApp</a>
            <a href="#reserve" onClick={close} className="v-btn v-btn-light">Request details</a>
          </div>
        </div>
      )}
    </header>
  )
}
