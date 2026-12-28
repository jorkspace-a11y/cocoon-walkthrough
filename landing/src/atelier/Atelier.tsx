import { Fragment, useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'motion/react'
import './atelier.css'

// The atelier (preview builds only, ?atelier in the address). Two parts that talk through postMessage:
// - the studio (?atelier): the real site in a frame on the left, the list of its sections on the right;
// - the page (?atelier&frame): the site itself, its blocks in the atelier's order, with Monter / Descendre / Cacher on
//   the block on screen.
// Nothing reaches production: a new order goes live only when it is written into App.tsx.

export type BlockId = 'nav' | 'story' | 'plot-map' | 'wellness' | 'units' | 'tour' | 'model' | 'ownership' | 'simulator' | 'faq' | 'reserve'
type Fixed = 'hero' | 'footer'
type Any = BlockId | Fixed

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
const IDS = BLOCKS.map((b) => b.id)
const NAME = Object.fromEntries(BLOCKS.map((b) => [b.id, b.name])) as Record<BlockId, string>
const isFixed = (id: Any): id is Fixed => id in FIXED
const nameOf = (id: Any) => (isFixed(id) ? FIXED[id] : NAME[id])
// Where each block starts on the page.
const SPOT: Record<Any, string> = {
  hero: '#villa', nav: '.estate', story: '#story', 'plot-map': '#plot-map', wellness: '#wellness', units: '#units',
  tour: '#tour', model: '#model-tour-section', ownership: '#ownership', simulator: '#investment-schema', faq: '#faq',
  reserve: '#reserve', footer: '#contact',
}

type Plan = { order: BlockId[]; hidden: BlockId[]; notes: Partial<Record<Any, string>> }
const fresh = (): Plan => ({ order: [...IDS], hidden: [], notes: {} })
const KEY = 'cocoon-atelier'
const same = (a: Plan, b: Plan) => JSON.stringify(a) === JSON.stringify(b)

// Anything read back (storage, a shared link, a message) is checked: unknown blocks dropped, missing ones put back.
function clean(raw: unknown): Plan {
  const p = (raw && typeof raw === 'object' ? raw : {}) as Partial<Plan>
  const known = (list: unknown) => (Array.isArray(list) ? list : []).filter((id): id is BlockId => IDS.includes(id as BlockId))
  const order = [...new Set(known(p.order))]
  IDS.forEach((id, i) => { if (!order.includes(id)) order.splice(Math.min(i, order.length), 0, id) })
  const notes: Plan['notes'] = {}
  if (p.notes && typeof p.notes === 'object') {
    for (const [k, v] of Object.entries(p.notes)) {
      if ((IDS.includes(k as BlockId) || k in FIXED) && typeof v === 'string' && v.trim()) notes[k as Any] = v.slice(0, 600)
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
const saved = (): Plan => {
  try { const s = localStorage.getItem(KEY); if (s) return clean(JSON.parse(s)) } catch { /* private mode */ }
  return fresh()
}
const save = (p: Plan) => { try { localStorage.setItem(KEY, JSON.stringify(p)) } catch { /* private mode */ } }
function initial(): Plan {
  const shared = /(?:^#|&)atelier=([\w-]+)/.exec(location.hash)?.[1]
  return (shared && fromCode(shared)) || saved()
}

function shift(p: Plan, id: BlockId, to: number): Plan {
  const from = p.order.indexOf(id)
  const at = Math.max(0, Math.min(p.order.length - 1, to))
  if (from < 0 || from === at) return p
  const order = [...p.order]
  order.splice(from, 1)
  order.splice(at, 0, id)
  return { ...p, order }
}
const flip = (p: Plan, id: BlockId): Plan => ({ ...p, hidden: p.hidden.includes(id) ? p.hidden.filter((h) => h !== id) : [...p.hidden, id] })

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

const pad = (n: number) => String(n).padStart(2, '0')
const thumb = (id: Any) => `./atelier/${id}.webp`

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
    notes.forEach(([k, v]) => lines.push(`${nameOf(k as Any)} : ${v!.trim()}`))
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
}

// ---- Messages between the studio and the page in its frame ----
type Msg =
  | { type: 'atelier:plan'; plan: Plan; show?: Any }
  | { type: 'atelier:show'; id: Any }
  | { type: 'atelier:here'; id: Any }
  | { type: 'atelier:ready' }
const send = (to: Window | null | undefined, msg: Msg) => to?.postMessage(msg, location.origin)
const isMsg = (e: MessageEvent): e is MessageEvent<Msg> =>
  e.origin === location.origin && typeof e.data?.type === 'string' && e.data.type.startsWith('atelier:')
const calm = () => document.documentElement.hasAttribute('data-reduced-motion')
// Once React has drawn the new order (two frames), run what needs the new layout.
const later = (run: () => void) => requestAnimationFrame(() => requestAnimationFrame(run))

function reveal(id: Any) {
  const el = document.querySelector(SPOT[id])
  if (!(el instanceof HTMLElement)) return
  const behavior: ScrollBehavior = calm() ? 'instant' : 'smooth'
  if (id === 'hero') { window.scrollTo({ top: 0, behavior }); return }
  el.scrollIntoView({ block: 'start', behavior })
  el.classList.remove('atl-flash')
  void el.offsetWidth
  el.classList.add('atl-flash')
  window.setTimeout(() => el.classList.remove('atl-flash'), 1700)
}

// =====================================================================================================================
// The page: the site's blocks in the atelier's order, and a bar for the block on screen.
// =====================================================================================================================
export default function AtelierPage({ blocks }: { blocks: Record<BlockId, ReactNode> }) {
  const [embedded] = useState(() => window.parent !== window)
  const [plan, setPlan] = useState<Plan>(() => (embedded ? saved() : initial()))
  const [here, setHere] = useState<Any>('hero')

  useEffect(() => { if (!embedded) save(plan) }, [plan, embedded])

  useEffect(() => {
    if (!embedded) return
    const on = (e: MessageEvent) => {
      if (!isMsg(e) || e.source !== window.parent) return
      const m = e.data
      if (m.type === 'atelier:plan') {
        const next = clean(m.plan)
        setPlan((p) => (same(p, next) ? p : next))
        const show = m.show
        if (show) later(() => reveal(show))
      }
      if (m.type === 'atelier:show') reveal(m.id)
    }
    window.addEventListener('message', on)
    send(window.parent, { type: 'atelier:ready' })
    return () => window.removeEventListener('message', on)
  }, [embedded])

  const shown = plan.order.filter((id) => !plan.hidden.includes(id))
  const shownKey = shown.join()

  // The block on screen: the last one whose top is above 40% of the window.
  useEffect(() => {
    const ids = [...shownKey.split(','), 'footer'] as Any[]
    let raf = 0
    const look = () => {
      raf = 0
      const line = window.innerHeight * 0.4
      let now: Any = 'hero'
      for (const id of ids) {
        const el = document.querySelector(SPOT[id])
        if (el && el.getBoundingClientRect().top <= line) now = id
      }
      setHere(now)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(look) }
    raf = requestAnimationFrame(look)
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { window.removeEventListener('scroll', on); window.removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [shownKey])

  useEffect(() => { if (embedded) send(window.parent, { type: 'atelier:here', id: here }) }, [here, embedded])
  // A thin outline shows which block the bar acts on.
  useEffect(() => {
    if (here === 'hero') return
    const el = document.querySelector(SPOT[here])
    el?.classList.add('atl-here')
    return () => el?.classList.remove('atl-here')
  }, [here, shownKey])

  const apply = (next: Plan, show?: Any) => {
    setPlan(next)
    if (embedded) send(window.parent, { type: 'atelier:plan', plan: next })
    if (show) later(() => reveal(show))
  }
  // Up and down skip the hidden blocks, so every press moves something on the page.
  const step = (id: BlockId, dir: -1 | 1) => {
    let to = plan.order.indexOf(id) + dir
    while (to >= 0 && to < plan.order.length && plan.hidden.includes(plan.order[to])) to += dir
    return to >= 0 && to < plan.order.length ? to : -1
  }
  const block = isFixed(here) ? null : here
  const up = block ? step(block, -1) : -1
  const down = block ? step(block, 1) : -1
  const n = here === 'hero' ? 1 : here === 'footer' ? plan.order.length + 2 : plan.order.indexOf(here) + 2
  const openStudio = () => {
    const query = location.search.replace(/([?&])frame(=[^&]*)?(&|$)/, (_, a, _b, c) => (c ? a : '')).replace(/[?&]$/, '')
    location.assign(location.pathname + query + '#atelier=' + toCode(plan))
  }

  const bar = (
    <div className="atl-bar" role="toolbar" aria-label="Section à l'écran">
      <span className="atl-bar-n">{pad(n)}</span>
      <span className="atl-bar-name">{nameOf(here)}</span>
      {block ? <>
        <button type="button" disabled={up < 0} onClick={() => apply(shift(plan, block, up), block)}>{Icon.up}<span>Monter</span></button>
        <button type="button" disabled={down < 0} onClick={() => apply(shift(plan, block, down), block)}>{Icon.down}<span>Descendre</span></button>
        <button type="button" onClick={() => apply(flip(plan, block))}>Cacher</button>
      </> : <span className="atl-bar-fixed">Fixe</span>}
      {!embedded && <button type="button" onClick={openStudio}>Toutes les sections</button>}
    </div>
  )

  return (
    <>
      {/* Keyed fragments, no wrapper: React moves the sections themselves and the page keeps its own markup. */}
      {shown.map((id) => <Fragment key={id}>{blocks[id]}</Fragment>)}
      {createPortal(bar, document.body)}
    </>
  )
}

// =====================================================================================================================
// The studio: the site in a frame, the list of its sections beside it.
// =====================================================================================================================
type Drag = { id: BlockId; x: number; y: number; ox: number; oy: number; w: number; live: boolean; sx: number; sy: number }

export function AtelierStudio() {
  const [plan, setPlan] = useState<Plan>(initial)
  const [here, setHere] = useState<Any>('hero')
  const [view, setView] = useState<'ordi' | 'tel'>('ordi')
  const [note, setNote] = useState<Any | null>(null)
  const [done, setDone] = useState<'claude' | 'link' | 'failed' | null>(null)
  const [drag, setDrag] = useState<Drag | null>(null)
  const frame = useRef<HTMLIFrameElement>(null)
  const list = useRef<HTMLOListElement>(null)
  const rows = useRef(new Map<BlockId, HTMLLIElement>())
  const dragRef = useRef<Drag | null>(null)
  const pointer = useRef({ x: 0, y: 0 })
  const dropped = useRef(0)
  const showNext = useRef<Any | null>(null)
  const planRef = useRef(plan)
  const aimRef = useRef<(y: number) => void>(() => {})
  const [src] = useState(() => location.pathname + location.search + (location.search ? '&' : '?') + 'frame')

  useLayoutEffect(() => {
    document.documentElement.classList.add('atl-studio-on')
    return () => document.documentElement.classList.remove('atl-studio-on')
  }, [])

  // Every change is kept in this browser and sent to the page, which redraws and, after a move, scrolls to the block.
  useEffect(() => {
    planRef.current = plan
    save(plan)
    send(frame.current?.contentWindow, { type: 'atelier:plan', plan, show: showNext.current ?? undefined })
    showNext.current = null
  }, [plan])

  useEffect(() => {
    const on = (e: MessageEvent) => {
      const win = frame.current?.contentWindow
      if (!isMsg(e) || !win || e.source !== win) return
      const m = e.data
      if (m.type === 'atelier:ready') send(win, { type: 'atelier:plan', plan: planRef.current })
      if (m.type === 'atelier:plan') { const next = clean(m.plan); setPlan((p) => (same(p, next) ? p : next)) }
      if (m.type === 'atelier:here') setHere(m.id)
    }
    window.addEventListener('message', on)
    return () => window.removeEventListener('message', on)
  }, [])

  // The row of the section on screen stays in sight in the list, unless the list is in use.
  useEffect(() => {
    if (isFixed(here) || dragRef.current || list.current?.matches(':hover, :focus-within')) return
    rows.current.get(here)?.scrollIntoView({ block: 'nearest' })
  }, [here])

  const move = (id: BlockId, to: number) => { showNext.current = id; setPlan((p) => shift(p, id, to)) }
  const toggle = (id: BlockId) => { if (plan.hidden.includes(id)) showNext.current = id; setPlan((p) => flip(p, id)) }
  const write = (id: Any, text: string) => setPlan((p) => ({ ...p, notes: { ...p.notes, [id]: text } }))
  // A click that ends a drag is not a "Voir".
  const show = (id: Any, at: number) => { if (at - dropped.current > 300) send(frame.current?.contentWindow, { type: 'atelier:show', id }) }

  const link = () => `${location.href.split('#')[0]}#atelier=${toCode(plan)}`
  const flash = (what: 'claude' | 'link' | 'failed') => { setDone(what); window.setTimeout(() => setDone(null), 1800) }

  // ---- Dragging a row: a copy follows the pointer, the row's place moves through the list under it ----
  // Hit tests use the rows' places in the list, not where their move animation has them, so a swap never flips back.
  const target = (y: number, id: BlockId) => {
    const box = list.current
    if (!box) return null
    const top = box.getBoundingClientRect().top - box.scrollTop
    let best: BlockId | null = null
    rows.current.forEach((el, key) => {
      const a = top + el.offsetTop
      if (y >= a && y <= a + el.offsetHeight) best = key
    })
    return best && best !== id ? best : null
  }
  const aim = (y: number) => {
    const d = dragRef.current
    if (!d?.live) return
    const hit = target(y, d.id)
    if (hit) setPlan((p) => shift(p, d.id, p.order.indexOf(hit)))
  }
  useEffect(() => { aimRef.current = aim })

  // Near the top or bottom of the list it scrolls on its own while a row is held.
  useEffect(() => {
    if (!drag?.live) return
    let raf = 0
    const tick = () => {
      const box = list.current
      if (box) {
        const { y } = pointer.current
        const r = box.getBoundingClientRect()
        // A short list (phones) gets narrow edges, so most of it stays a place to drop.
        const edge = Math.min(56, r.height * 0.14)
        const before = box.scrollTop
        if (y < r.top + edge) box.scrollTop -= Math.ceil(Math.min(edge, r.top + edge - y) / 7)
        else if (y > r.bottom - edge) box.scrollTop += Math.ceil(Math.min(edge, y - r.bottom + edge) / 7)
        if (box.scrollTop !== before) aimRef.current(y)
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [drag?.live])

  // Window listeners, not pointer capture: React moves the row's node while it is dragged, which would drop a capture.
  const grab = (id: BlockId) => (e: ReactPointerEvent<HTMLElement>) => {
    if (e.button !== 0 || dragRef.current) return
    const fromGrip = !!(e.target as HTMLElement).closest('.atl-grip')
    if (e.pointerType !== 'mouse' && !fromGrip) return
    const row = rows.current.get(id)
    if (!row) return
    if (e.pointerType === 'mouse') e.preventDefault()
    const r = row.getBoundingClientRect()
    const pid = e.pointerId
    const d: Drag = { id, x: e.clientX, y: e.clientY, ox: e.clientX - r.left, oy: e.clientY - r.top, w: r.width, live: fromGrip, sx: e.clientX, sy: e.clientY }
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
      aimRef.current(ev.clientY)
    }
    const end = (ev: PointerEvent) => {
      if (ev.pointerId !== pid) return
      const was = dragRef.current
      dragRef.current = null
      setDrag(null)
      // After a drop the site scrolls to the block where it landed.
      if (was?.live) { dropped.current = ev.timeStamp; later(() => send(frame.current?.contentWindow, { type: 'atelier:show', id: was.id })) }
      window.removeEventListener('pointermove', moveTo)
      window.removeEventListener('pointerup', end)
      window.removeEventListener('pointercancel', end)
    }
    window.addEventListener('pointermove', moveTo)
    window.addEventListener('pointerup', end)
    window.addEventListener('pointercancel', end)
  }

  const changes = movedBlocks(plan.order).size + plan.hidden.length + Object.values(plan.notes).filter((v) => v?.trim()).length
  const visible = plan.order.filter((id) => !plan.hidden.includes(id)).length + 2

  // A render helper, not a component: the rows keep their DOM (and the note keeps focus) across renders.
  const row = (id: Any, n: number) => {
    const block = isFixed(id) ? null : id
    const hidden = block ? plan.hidden.includes(block) : false
    const i = block ? plan.order.indexOf(block) : -1
    const text = plan.notes[id] ?? ''
    const name = nameOf(id)
    return (
      <motion.li
        key={id}
        layout={!drag || drag.id !== id ? 'position' : false}
        transition={{ type: 'spring', stiffness: 520, damping: 42 }}
        ref={(el: HTMLLIElement | null) => { if (block) { if (el) rows.current.set(block, el); else rows.current.delete(block) } }}
        className="atl-row"
        data-fixed={block ? undefined : ''}
        data-hidden={hidden ? '' : undefined}
        data-here={here === id ? '' : undefined}
        data-lifted={drag?.live && drag.id === id ? '' : undefined}
      >
        <button type="button" className="atl-pick" disabled={hidden} aria-label={`Voir ${name} sur le site`} title="Voir sur le site"
          onPointerDown={block ? grab(block) : undefined} onClick={(e) => show(id, e.timeStamp)}>
          <img src={thumb(id)} alt="" draggable={false} onError={(e) => { e.currentTarget.style.visibility = 'hidden' }} />
          <span className="atl-n">{pad(n)}</span>
        </button>
        <div className="atl-body">
          <div className="atl-name">{name}{!block && <span className="atl-tag">Fixe</span>}{hidden && <span className="atl-tag">Caché</span>}</div>
          <div className="atl-tools">
            {block && <>
              <button type="button" aria-label={`Monter ${name}`} title="Monter" disabled={i === 0} onClick={() => move(block, i - 1)}>{Icon.up}</button>
              <button type="button" aria-label={`Descendre ${name}`} title="Descendre" disabled={i === plan.order.length - 1} onClick={() => move(block, i + 1)}>{Icon.down}</button>
              <button type="button" className="atl-word" aria-pressed={hidden} onClick={() => toggle(block)}>{hidden ? 'Afficher' : 'Cacher'}</button>
            </>}
            <button type="button" className="atl-word" aria-expanded={note === id} data-has={text.trim() ? '' : undefined} onClick={() => setNote(note === id ? null : id)}>Note</button>
          </div>
        </div>
        {block && (
          <button type="button" className="atl-grip" aria-label={`Glisser ${name}`} title="Glisser" onPointerDown={grab(block)}>{Icon.grip}</button>
        )}
        {note === id && (
          <textarea className="atl-note" aria-label={`Note pour ${name}`} rows={3} maxLength={600} autoFocus
            placeholder="Ce que je veux changer ici" value={text} onChange={(e) => write(id, e.target.value)} />
        )}
      </motion.li>
    )
  }

  const lift = drag ? Math.min(1, 320 / drag.w) : 1
  const ghost = drag?.live ? (
    <div className="atl-ghost" aria-hidden="true" style={{ width: drag.w * lift, transform: `translate(${drag.x - drag.ox * lift}px, ${drag.y - drag.oy}px) rotate(-1deg)` }}>
      <img src={thumb(drag.id)} alt="" draggable={false} />
      <span className="atl-name">{NAME[drag.id]}</span>
    </div>
  ) : null

  return (
    <div className="atl-studio" data-view={view} data-dragging={drag?.live ? '' : undefined}>
      <div className="atl-stage">
        <iframe ref={frame} src={src} title="Le site Cocoon dans l'ordre de l'atelier" />
      </div>
      <aside className="atl-panel" aria-labelledby="atl-title">
        <header className="atl-head">
          <div className="atl-top">
            <h1 id="atl-title">Atelier</h1>
            <span className="atl-meta">{visible} sections{plan.hidden.length > 0 && `, ${plan.hidden.length} cachée${plan.hidden.length > 1 ? 's' : ''}`}</span>
            <div className="atl-views" role="group" aria-label="Taille du site">
              <button type="button" aria-pressed={view === 'ordi'} onClick={() => setView('ordi')}>Ordi</button>
              <button type="button" aria-pressed={view === 'tel'} onClick={() => setView('tel')}>Téléphone</button>
            </div>
          </div>
          <div className="atl-actions">
            <button type="button" onClick={async () => flash((await copy(summary(plan, link()))) ? 'claude' : 'failed')}>{done === 'claude' ? 'Copié' : 'Copier pour Claude'}</button>
            <button type="button" onClick={async () => flash((await copy(link())) ? 'link' : 'failed')}>{done === 'link' ? 'Lien copié' : 'Lien à partager'}</button>
            <button type="button" disabled={changes === 0} onClick={() => { setPlan(fresh()); setNote(null) }}>Tout remettre</button>
          </div>
          {done === 'failed' && <p className="atl-warn" role="status">La copie est bloquée par le navigateur.</p>}
        </header>
        <ol ref={list} className="atl-list">
          {row('hero', 1)}
          {plan.order.map((id, i) => row(id, i + 2))}
          {row('footer', plan.order.length + 2)}
        </ol>
      </aside>
      {ghost}
    </div>
  )
}
