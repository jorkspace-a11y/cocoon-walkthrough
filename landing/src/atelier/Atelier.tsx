import { Fragment, useCallback, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import './atelier.css'

// The atelier (preview builds only, ?atelier in the address): the client moves, hides and annotates the blocks of the
// page on a board, and the real page behind it follows at once. Nothing here reaches production: a new order goes
// live only when it is written into App.tsx. The choice is kept in this browser and can be shared as a link.

export type BlockId = 'nav' | 'story' | 'plot-map' | 'wellness' | 'units' | 'tour' | 'model' | 'ownership' | 'simulator' | 'faq' | 'reserve'
type Fixed = 'hero' | 'footer'

// The page as it is live, top to bottom. The hero opens it and the footer closes it: both stay in place.
export const BLOCKS: readonly { id: BlockId; name: string }[] = [
  { id: 'nav', name: 'Menu des sections' },
  { id: 'story', name: "L'histoire K-Club" },
  { id: 'plot-map', name: 'Plan du resort' },
  { id: 'wellness', name: 'The wellness' },
  { id: 'units', name: 'Comparer les villas' },
  { id: 'tour', name: 'Visite 360' },
  { id: 'model', name: 'Maquette 3D' },
  { id: 'ownership', name: 'Propriété' },
  { id: 'simulator', name: "Simulateur d'investissement" },
  { id: 'faq', name: 'Questions' },
  { id: 'reserve', name: 'Formulaire' },
]
const FIXED: Record<Fixed, string> = { hero: 'Hero', footer: 'Pied de page' }
// Where each block starts on the page, for "Voir".
const SPOT: Record<BlockId | Fixed, string> = {
  hero: '#villa', nav: '.estate', story: '#story', 'plot-map': '#plot-map', wellness: '#wellness', units: '#units',
  tour: '#tour', model: '#model-tour-section', ownership: '#ownership', simulator: '#investment-schema', faq: '#faq',
  reserve: '#reserve', footer: '#contact',
}
const IDS = BLOCKS.map((b) => b.id)
const NAME = Object.fromEntries(BLOCKS.map((b) => [b.id, b.name])) as Record<BlockId, string>

type Plan = { order: BlockId[]; hidden: BlockId[]; notes: Partial<Record<BlockId | Fixed, string>> }
const fresh = (): Plan => ({ order: [...IDS], hidden: [], notes: {} })
const KEY = 'cocoon-atelier'

// Anything read back (storage, a shared link) is checked: unknown blocks dropped, missing ones put back in place.
function clean(raw: unknown): Plan {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Partial<Plan>
  const known = (list: unknown) => (Array.isArray(list) ? list : []).filter((id): id is BlockId => IDS.includes(id as BlockId))
  const order = [...new Set(known(p.order))]
  IDS.forEach((id, i) => { if (!order.includes(id)) order.splice(Math.min(i, order.length), 0, id) })
  const notes: Plan['notes'] = {}
  if (p.notes && typeof p.notes === 'object') {
    for (const [k, v] of Object.entries(p.notes)) {
      if ((IDS.includes(k as BlockId) || k in FIXED) && typeof v === 'string' && v.trim()) notes[k as BlockId] = v.slice(0, 600)
    }
  }
  return { order, hidden: [...new Set(known(p.hidden))], notes }
}

const toCode = (p: Plan) => {
  const bytes = new TextEncoder().encode(JSON.stringify(p))
  let bin = ''
  bytes.forEach((b) => { bin += String.fromCharCode(b) })
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
const fromCode = (code: string): Plan | null => {
  try {
    const bin = atob(code.replace(/-/g, '+').replace(/_/g, '/'))
    return clean(JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)))))
  } catch { return null }
}

function initial(): Plan {
  const shared = /(?:^#|&)atelier=([\w-]+)/.exec(location.hash)?.[1]
  const fromLink = shared ? fromCode(shared) : null
  if (fromLink) return fromLink
  try { const saved = localStorage.getItem(KEY); if (saved) return clean(JSON.parse(saved)) } catch { /* private mode */ }
  return fresh()
}

const thumb = (id: BlockId | Fixed) => `./atelier/${id}.webp`
const pad = (n: number) => String(n).padStart(2, '0')
const coarse = () => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches

// The blocks that were picked up and put elsewhere: everything outside the longest run still in its first order.
function movedBlocks(order: BlockId[]) {
  const at = order.map((id) => IDS.indexOf(id))
  const len: number[] = [], prev: number[] = []
  at.forEach((v, i) => {
    len[i] = 1; prev[i] = -1
    for (let j = 0; j < i; j++) if (at[j] < v && len[j] + 1 > len[i]) { len[i] = len[j] + 1; prev[i] = j }
  })
  let k = len.indexOf(Math.max(0, ...len))
  const kept = new Set<BlockId>()
  while (k >= 0) { kept.add(order[k]); k = prev[k] }
  return new Set(order.filter((id) => !kept.has(id)))
}

function summary(p: Plan, link: string) {
  const lines = ['Atelier Cocoon', '', 'Ordre :', `01 ${FIXED.hero}`]
  const shifted = movedBlocks(p.order)
  p.order.forEach((id, i) => {
    const moved = shifted.has(id) ? ' (déplacé)' : ''
    const hidden = p.hidden.includes(id) ? ' (caché)' : ''
    lines.push(`${pad(i + 2)} ${NAME[id]}${moved}${hidden}`)
  })
  lines.push(`${pad(p.order.length + 2)} ${FIXED.footer}`)
  const notes = Object.entries(p.notes).filter(([, v]) => v?.trim())
  if (notes.length) {
    lines.push('', 'Notes :')
    notes.forEach(([k, v]) => lines.push(`${k in FIXED ? FIXED[k as Fixed] : NAME[k as BlockId]} : ${v!.trim()}`))
  }
  lines.push('', `Lien : ${link}`)
  return lines.join('\n')
}

async function copy(text: string) {
  try { await navigator.clipboard.writeText(text); return true } catch { /* fall back below */ }
  const area = document.createElement('textarea')
  area.value = text
  area.style.cssText = 'position:fixed;opacity:0;top:0;left:0'
  document.body.append(area)
  area.select()
  let ok = false
  try { ok = document.execCommand('copy') } catch { ok = false }
  area.remove()
  return ok
}

const Icon = {
  up: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 13V3M3.5 7.5 8 3l4.5 4.5" /></svg>,
  down: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3.5 8.5 8 13l4.5-4.5" /></svg>,
  grip: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 3.5h0M10.5 3.5h0M5.5 8h0M10.5 8h0M5.5 12.5h0M10.5 12.5h0" /></svg>,
  close: <svg viewBox="0 0 16 16" aria-hidden="true"><path d="m3.5 3.5 9 9M12.5 3.5l-9 9" /></svg>,
}

type Drag = { id: BlockId; x: number; y: number; ox: number; oy: number; w: number; h: number; live: boolean; sx: number; sy: number }

export default function Atelier({ blocks }: { blocks: Record<BlockId, ReactNode> }) {
  const [plan, setPlan] = useState<Plan>(initial)
  const [open, setOpen] = useState(false)
  const [note, setNote] = useState<BlockId | Fixed | null>(null)
  const [done, setDone] = useState<'claude' | 'link' | 'failed' | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const board = useRef<HTMLDivElement>(null)
  const launcher = useRef<HTMLButtonElement>(null)
  const cards = useRef(new Map<BlockId, HTMLLIElement>())
  const dragRef = useRef<Drag | null>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const grids = useRef<HTMLOListElement>(null)
  // A drag's window listeners outlive the render that set them up: they reach the latest aim through this ref.
  const aimRef = useRef<(x: number, y: number) => void>(() => {})

  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(plan)) } catch { /* private mode */ } }, [plan])

  // The board covers the page; the page keeps its place behind it.
  useLayoutEffect(() => {
    if (!open) return
    const root = document.documentElement
    const before = root.style.overflow
    const back = launcher.current
    root.style.overflow = 'hidden'
    // The page behind the board is out of reach for Tab and screen readers while the board is open.
    const page = document.getElementById('root')
    page?.setAttribute('inert', '')
    board.current?.querySelector<HTMLElement>('.atl-close')?.focus({ preventScroll: true })
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', key)
    return () => {
      root.style.overflow = before
      page?.removeAttribute('inert')
      window.removeEventListener('keydown', key)
      // The launcher is back once the board has closed.
      requestAnimationFrame(() => (back?.isConnected ? back : document.querySelector<HTMLElement>('.atl-launch'))?.focus({ preventScroll: true }))
    }
  }, [open])

  const move = useCallback((id: BlockId, to: number) => setPlan((p) => {
    const from = p.order.indexOf(id)
    const at = Math.max(0, Math.min(p.order.length - 1, to))
    if (from < 0 || from === at) return p
    const order = [...p.order]
    order.splice(from, 1)
    order.splice(at, 0, id)
    return { ...p, order }
  }), [])
  const toggle = (id: BlockId) => setPlan((p) => ({ ...p, hidden: p.hidden.includes(id) ? p.hidden.filter((h) => h !== id) : [...p.hidden, id] }))
  const write = (id: BlockId | Fixed, text: string) => setPlan((p) => ({ ...p, notes: { ...p.notes, [id]: text } }))

  const link = () => `${location.href.split('#')[0]}#atelier=${toCode(plan)}`
  const flash = (what: 'claude' | 'link' | 'failed') => { setDone(what); window.setTimeout(() => setDone(null), 1800) }

  const show = (id: BlockId | Fixed) => {
    setOpen(false)
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const el = document.querySelector(SPOT[id])
      if (!(el instanceof HTMLElement)) return
      if (id === 'hero') window.scrollTo({ top: 0 })
      else el.scrollIntoView({ block: 'start' })
      el.classList.remove('atl-flash')
      void el.offsetWidth
      el.classList.add('atl-flash')
      window.setTimeout(() => el.classList.remove('atl-flash'), 1700)
    }))
  }

  // ---- Dragging a card: a copy follows the pointer, the card's place moves through the grid under it ----
  // Hit tests use the cards' places in the grid, not where their move animation has them, so a swap never flips back.
  const target = (x: number, y: number, id: BlockId) => {
    const grid = grids.current?.getBoundingClientRect()
    if (!grid) return null
    let best: BlockId | null = null
    let dist = Infinity
    cards.current.forEach((el, key) => {
      const left = grid.left + el.offsetLeft
      const top = grid.top + el.offsetTop
      const w = el.offsetWidth
      const h = el.offsetHeight
      if (x >= left && x <= left + w && y >= top && y <= top + h) { best = key; dist = -1 }
      else if (dist >= 0) {
        const d = Math.hypot(x - (left + w / 2), y - (top + h / 2))
        if (d < dist && d < Math.max(w, h)) { best = key; dist = d }
      }
    })
    return best && best !== id ? best : null
  }
  const aim = (x: number, y: number) => {
    const d = dragRef.current
    if (!d?.live) return
    const hit = target(x, y, d.id)
    if (hit) move(d.id, plan.order.indexOf(hit))
  }
  useEffect(() => { aimRef.current = aim })

  // Near the top or bottom edge the board scrolls on its own while a card is held.
  useEffect(() => {
    if (!drag?.live) return
    let raf = 0
    const tick = () => {
      const b = board.current
      if (b) {
        const { x, y } = pointer.current
        const edge = 72
        const before = b.scrollTop
        if (y < edge) b.scrollTop -= Math.ceil((edge - y) / 6)
        else if (y > window.innerHeight - edge) b.scrollTop += Math.ceil((y - window.innerHeight + edge) / 6)
        if (b.scrollTop !== before) aimRef.current(x, y)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [drag?.live])

  // Window listeners, not pointer capture: React moves the card's node while it is dragged, which would drop a capture.
  const down = (id: BlockId) => (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0 || dragRef.current) return
    const fromGrip = !!(e.target as HTMLElement).closest('.atl-grip')
    if (e.pointerType !== 'mouse' && !fromGrip) return
    const card = cards.current.get(id)
    if (!card) return
    if (e.pointerType === 'mouse') e.preventDefault()
    const r = card.getBoundingClientRect()
    const pid = e.pointerId
    const d: Drag = { id, x: e.clientX, y: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, w: r.width, h: r.height, live: fromGrip, sx: e.clientX, sy: e.clientY }
    dragRef.current = d
    pointer.current = { x: e.clientX, y: e.clientY }
    if (d.live) setDrag(d)
    const moveTo = (ev: PointerEvent) => {
      const now = dragRef.current
      if (!now || ev.pointerId !== pid) return
      pointer.current = { x: ev.clientX, y: ev.clientY }
      const live = now.live || Math.hypot(ev.clientX - now.sx, ev.clientY - now.sy) > 6
      const next = { ...now, x: ev.clientX, y: ev.clientY, live }
      dragRef.current = next
      if (!live) return
      setDrag(next)
      aimRef.current(ev.clientX, ev.clientY)
    }
    const end = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return
      dragRef.current = null
      setDrag(null)
      window.removeEventListener('pointermove', moveTo)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
    }
    window.addEventListener('pointermove', moveTo)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
  }

  const visible = plan.order.filter((id) => !plan.hidden.includes(id))
  const changes = movedBlocks(plan.order).size + plan.hidden.length + Object.values(plan.notes).filter((v) => v?.trim()).length

  // A render helper, not a component: the cards keep their DOM (and the note keeps focus) across renders.
  const card = (id: BlockId | Fixed, n: number, fixed?: boolean) => {
    const block = !fixed ? (id as BlockId) : null
    const hidden = block ? plan.hidden.includes(block) : false
    const i = block ? plan.order.indexOf(block) : -1
    const text = plan.notes[id] ?? ''
    const name = block ? NAME[block] : FIXED[id as Fixed]
    return (
      <motion.li
        key={id}
        layout={!drag || drag.id !== id ? 'position' : false}
        transition={{ type: 'spring', stiffness: 520, damping: 42 }}
        ref={(el: HTMLLIElement | null) => { if (block) { if (el) cards.current.set(block, el); else cards.current.delete(block) } }}
        className="atl-card"
        data-fixed={fixed ? '' : undefined}
        data-hidden={hidden ? '' : undefined}
        data-lifted={drag?.live && drag.id === id ? '' : undefined}
      >
        <div className="atl-thumb" onPointerDown={block ? down(block) : undefined}>
          <img src={thumb(id)} alt="" draggable={false} loading="lazy" onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} />
          <span className="atl-n">{pad(n)}</span>
          {fixed && <span className="atl-tag">Fixe</span>}
          {hidden && <span className="atl-tag">Caché</span>}
        </div>
        <div className="atl-name">{name}</div>
        <div className="atl-tools">
          {block && <span className="atl-set">
            <button type="button" className="atl-grip" aria-label={`Glisser ${name}`} title="Glisser"
              onPointerDown={down(block)}>{Icon.grip}</button>
            <button type="button" aria-label={`Monter ${name}`} title="Monter" disabled={i === 0} onClick={() => move(block, i - 1)}>{Icon.up}</button>
            <button type="button" aria-label={`Descendre ${name}`} title="Descendre" disabled={i === plan.order.length - 1} onClick={() => move(block, i + 1)}>{Icon.down}</button>
          </span>}
          <span className="atl-set">
          {block && <button type="button" className="atl-word" aria-pressed={hidden} onClick={() => toggle(block)}>{hidden ? 'Afficher' : 'Cacher'}</button>}
          <button type="button" className="atl-word" aria-expanded={note === id} data-has={text.trim() ? '' : undefined} onClick={() => setNote(note === id ? null : id)}>Note</button>
          <button type="button" className="atl-word" disabled={hidden} onClick={() => show(id)}>Voir</button>
          </span>
        </div>
        {note === id && (
          <textarea className="atl-note" aria-label={`Note pour ${name}`} rows={3} maxLength={600} autoFocus
            placeholder="Ce que je veux changer ici" value={text} onChange={(e) => write(id, e.target.value)} />
        )}
      </motion.li>
    )
  }

  const lift = drag ? Math.min(1, 300 / drag.w, (window.innerWidth * 0.6) / drag.w) : 1
  const ghost = drag?.live ? (
    <div className="atl-ghost" aria-hidden="true" style={{ width: drag.w * lift, transform: `translate(${drag.x - drag.ox * lift}px, ${drag.y - Math.min(drag.oy, 140) * lift}px) rotate(-1.2deg)` }}>
      <img src={thumb(drag.id)} alt="" draggable={false} />
      <div className="atl-name">{NAME[drag.id]}</div>
    </div>
  ) : null

  const ui = (
    <>
      {!open && (
        <button ref={launcher} type="button" className="atl-launch" onClick={() => setOpen(true)} aria-haspopup="dialog">
          Atelier{changes > 0 && <span className="atl-count">{changes}</span>}
        </button>
      )}
      {open && (
        <div ref={board} className="atl" role="dialog" aria-modal="true" aria-labelledby="atl-title" data-dragging={drag?.live ? '' : undefined} data-coarse={coarse() ? '' : undefined}>
          <header className="atl-head">
            <h2 id="atl-title">Atelier</h2>
            <span className="atl-meta">{visible.length + 2} blocs affichés{plan.hidden.length > 0 && `, ${plan.hidden.length} caché${plan.hidden.length > 1 ? 's' : ''}`}</span>
            <div className="atl-actions">
              <button type="button" onClick={async () => flash((await copy(summary(plan, link()))) ? 'claude' : 'failed')}>{done === 'claude' ? 'Copié' : 'Copier pour Claude'}</button>
              <button type="button" onClick={async () => flash((await copy(link())) ? 'link' : 'failed')}>{done === 'link' ? 'Lien copié' : 'Lien à partager'}</button>
              <button type="button" disabled={changes === 0} onClick={() => { setPlan(fresh()); setNote(null) }}>Tout remettre</button>
            </div>
            <button type="button" className="atl-close" aria-label="Fermer l'atelier" onClick={() => setOpen(false)}>{Icon.close}</button>
            {done === 'failed' && <p className="atl-warn" role="status">La copie est bloquée par le navigateur.</p>}
          </header>
          <ol ref={grids} className="atl-grid">
            {card('hero', 1, true)}
            {plan.order.map((id, i) => card(id, i + 2))}
            {card('footer', plan.order.length + 2, true)}
          </ol>
          {ghost}
        </div>
      )}
    </>
  )

  return (
    <>
      {/* Keyed fragments, no wrapper: React moves the sections themselves and the page keeps its own markup. */}
      {plan.order.filter((id) => !plan.hidden.includes(id)).map((id) => <Fragment key={id}>{blocks[id]}</Fragment>)}
      {createPortal(ui, document.body)}
    </>
  )
}
