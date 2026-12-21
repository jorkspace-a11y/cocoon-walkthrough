import { createContext, useContext, useLayoutEffect, useRef, useState } from 'react'
import { property } from '../property'
import { whatsappHref } from '../contact'

// The film's own timeline at the foot of the screen moves between rooms, so the top bar stays this small.
// Sale pages get menus instead of plain links: one dark panel that changes shape between them.
const { sale, stack, views } = property
const navLinks = [
  !sale && views?.length && { label: '360°', href: '#views' },
  property.rooms?.length && { label: 'Photos', href: '#rooms' },
  Object.values(property.contact).some(Boolean) && { label: 'Contact', href: '#contact' },
].filter((link) => !!link)

// Menu photos only download once a menu has been opened, so they do not slow the first visit.
const MenuOpened = createContext(false)

const ITEM = 'flex items-center min-h-9 text-[14px] text-white/80 hover:text-white transition-colors duration-200'

function VillasMenu() {
  const [active, setActive] = useState(0)
  const opened = useContext(MenuOpened)
  return (
    <div className="flex gap-2 p-2 w-[min(94vw,510px)]">
      <div className="flex-1">
        {sale!.units.map((u, i) => (
          <a key={u.name} href={i ? './elegant.html' : '#villa'}
            onFocus={() => setActive(i)} onPointerEnter={() => setActive(i)}
            className={`flex items-center justify-between rounded-md p-3 text-white ${active === i ? 'bg-white/10' : ''}`}>
            <span><strong className="block text-sm font-medium">{u.name}</strong>
              <span className="block mt-1 text-xs text-white/75">{i ? 'Two levels' : 'One level'} · {u.size.replace('About ', '≈ ')}</span>
            </span><span aria-hidden="true">→</span>
          </a>
        ))}
        <div className="px-3">
          <a href="#units" className={ITEM}>Compare villas and floor plans</a>
          <a href="./model/" className={ITEM}>Elegant Cocoon 3D model</a>
          <a href="#prices" className={ITEM}>Future prices</a>
          <a href="#inside" className={ITEM}>Inside the villas</a>


        </div>
      </div>
      <div className="relative w-[50%] overflow-hidden rounded-md">
        {sale!.units.map((u,i) => <img key={u.name} src={opened ? u.photo : undefined} alt="" className={`absolute inset-0 size-full object-cover transition-opacity duration-300 ${active===i?'opacity-100':'opacity-0'}`} />)}
      </div>
    </div>
  )
}

function StackMenu() {
  const opened = useContext(MenuOpened)
  const groups = [...new Set(stack!.shots.map((s) => s.group))]
  return (
    <div className="grid grid-cols-3 gap-x-5 gap-y-4 p-6 w-[34rem]">
      {groups.map((g) => {
        const shot = stack!.shots.find((s) => s.group === g)!
        return (
          <a key={g} href={g === 'The estate' ? '#plot-map' : '#wellness'} className="group block">
            <img src={opened ? shot.photo : undefined} alt="" className="w-full aspect-[16/10] object-cover rounded-md opacity-90 group-hover:opacity-100 transition-opacity duration-200" />
            <span className="mt-2 block text-[14px] text-white/80 group-hover:text-white transition-colors duration-200">{g}</span>
          </a>
        )
      })}
    </div>
  )
}

const menus = [sale && { label: 'Villas', body: <VillasMenu /> }, stack && { label: stack.label, body: <StackMenu /> }].filter((m) => !!m)

export default function Navbar() {
  const [open, setOpen] = useState<number | null>(null)
  const [box, setBox] = useState({ left: 0, width: 0, height: 0 })
  const nav = useRef<HTMLElement>(null)
  const triggers = useRef<(HTMLButtonElement | null)[]>([])
  const bodies = useRef<(HTMLDivElement | null)[]>([])
  const leave = useRef(0)

  useLayoutEffect(() => {
    if (open === null) return
    const t = triggers.current[open]!.getBoundingClientRect(), n = nav.current!.getBoundingClientRect(), b = bodies.current[open]!
    const width = b.offsetWidth
    setBox({ left: Math.max(16, Math.min(t.left - n.left + t.width / 2 - width / 2, n.width - width - 16)), width, height: b.offsetHeight })
  }, [open])

  const [opened, setOpened] = useState(false)
  const show = (i: number) => {
    clearTimeout(leave.current)
    setOpened(true)
    setOpen(i)
  }
  const hide = () => {
    clearTimeout(leave.current)
    leave.current = window.setTimeout(() => setOpen(null), 180)
  }

  return (
    <header className="animate-fade-down" style={{ animationDelay: '0.15s' }}>
      <nav
        ref={nav}
        className="relative flex items-center justify-between px-4 md:px-10 py-2 md:py-5"
        aria-label="Main"
        onClick={(e) => { if ((e.target as HTMLElement).closest('a')) setOpen(null) }}
        onPointerEnter={() => setOpened(true)}
        onFocus={() => setOpened(true)}
        onPointerLeave={hide}
        onKeyDown={(e) => e.key === 'Escape' && setOpen(null)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setOpen(null)}
      >
        <a href="#villa" className="flex items-center gap-2.5 shrink-0 min-h-11">
          <img src="./assets/project/logo-128.webp" alt={property.brand} width="97" height="128" className="h-12 md:h-16 w-auto" />
        </a>
        <div className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-6">
          <a href="#story" className={ITEM}>Our story</a>
          {menus.map((m, i) => (
            <button
              key={m.label}
              ref={(el) => {
                triggers.current[i] = el
              }}
              type="button"
              aria-expanded={open === i}
              aria-controls={`menu-${i}`}
              onPointerEnter={(e) => e.pointerType === 'mouse' && show(i)}
              onClick={(e) => (open===i && (!e.detail || !matchMedia('(hover:hover)').matches) ? setOpen(null) : show(i))}
              className={`hidden md:inline-flex items-center min-h-11 text-[14px] transition-colors duration-200 ${open === i ? 'text-white' : 'text-white/85 hover:text-white'}`}
            >
              {m.label}<svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" className={`ml-2 transition-transform ${open===i?'rotate-180':''}`}><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor"/></svg>
            </button>
          ))}
          {navLinks.map((link) => (
            <a key={link.href} href={link.href} className="hidden md:block text-[14px] text-white/85 hover:text-white transition-colors duration-200">
              {link.label}
            </a>
          ))}
          <a href="#views" className={ITEM}>360° tour</a>
          <a href="#ownership" className={ITEM}>Ownership</a>
          <a href="#faq" className={ITEM}>Questions</a>
        </div>
        <div className="flex items-center gap-4 md:gap-6">
          {sale && (
            <a href={whatsappHref} data-place="top bar" target="_blank" rel="noreferrer" className={ITEM} aria-label="WhatsApp Kibarer Property">
              WhatsApp
            </a>
          )}
          <a
            href="#reserve"
            className="inline-flex items-center min-h-11 px-4 rounded-md bg-[#ededed] hover:bg-white text-[13px] font-medium text-[#0a0a0a] transition-colors duration-200"
          >
            {sale ? 'Request details' : 'Reserve your stay'}
          </a>
        </div>

        {menus.length > 0 && (
          <div
            onPointerEnter={() => clearTimeout(leave.current)}
            className={`absolute top-[calc(100%-6px)] left-0 hidden md:block overflow-hidden rounded-md border border-white/12 bg-[#0a0a0a]/95 backdrop-blur-xl shadow-[0_24px_60px_rgba(0,0,0,0.45)] transition-[transform,width,height,opacity] duration-[380ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${open === null ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
            style={{ transform: `translateX(${box.left}px)`, width: box.width, height: box.height }}
          >
            {menus.map((m, i) => (
              <div
                key={m.label}
                id={`menu-${i}`}
                ref={(el) => {
                  bodies.current[i] = el
                }}
                inert={open !== i}
                className={`absolute left-0 top-0 w-max transition-opacity duration-300 ${open === i ? 'opacity-100' : 'opacity-0'}`}
              >
                <MenuOpened.Provider value={opened}>{m.body}</MenuOpened.Provider>
              </div>
            ))}
          </div>
        )}
      </nav>
    </header>
  )
}

