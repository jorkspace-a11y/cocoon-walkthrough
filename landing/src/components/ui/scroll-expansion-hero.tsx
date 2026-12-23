import { useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { useScroll } from 'motion/react'
import './scroll-expansion-hero.css'

// Adapted from the 21st.dev Scroll Expansion Hero by Arunachalam (ScrollExpandMedia, 21st.dev component 1932),
// composed like the approved Wellness hero (V27): a full-bleed aerial behind, the film in a centred rectangle, the
// title across both. As the page scrolls, the rectangle opens to the full screen and hands over to the next section.
// Kept from the 21st component: the media that grows out of a centred box while the backing fades, the title over it,
// the content after it in children.
// Changed: the page scrolls as any page. Nothing listens for wheel or touch, nothing calls preventDefault or
// scrollTo, nothing holds the page at the top until the media has opened. The stage is position: sticky inside a
// taller rail, so the browser's own scrolling moves through the opening and back. The opening is a clip on the media
// (then a mask, for the last part), driven by the scroll position through Motion's scroll value, written as CSS
// variables: no React render while the page scrolls. The film is never stretched or scaled up by the opening.
// From the Wellness hero (Liquid Intelligence and Solaris adaptations): the thin glass edge of the rectangle, the
// light that follows a mouse over it and the slight turn of the rectangle towards the mouse, the dissolve of the
// rectangle's edge into the full picture, and the fade that hands the screen to the next section.
// Left out: the demo date and "scroll to expand" lines, the title split into words that slide sideways, YouTube
// embeds, remote demo files, next/image, and the Wellness refraction strips drawn on canvas (they copy pixels of a
// still image; under a playing film they would show a frozen frame at the edges).

// Share of the rail's scroll (0 at the top of the page, 1 when the next section reaches the top of the screen).
export const STAGES = {
  open: [0.25, 0.8], // the rectangle grows to the full screen
  merge: [0.42, 0.795], // its edge dissolves into the full picture, the aerial behind steps back
  words: [0.62, 0.84], // the title and Explore more fade
  handover: [0.82, 1], // the next section comes up through the picture
} as const

type Props = {
  mediaSrc: string // '' until the film should start loading
  posterSrc: string
  // An element the page already painted as the poster (see hero-poster.ts): moved into the frame, not loaded again.
  posterId?: string
  backdrop?: ReactNode // full-bleed picture behind the frame
  title?: ReactNode // over the frame, fades as it opens
  header?: ReactNode // the menu: on top, and first for the keyboard
  overlay?: ReactNode // film controls: on top, after the title for the keyboard
  still?: boolean // Reduce motion: the framed picture stays as it is and the page scrolls past it
  videoRef?: RefObject<HTMLVideoElement | null>
  onPoster?: (img: HTMLImageElement | null) => void
  // true once the next section has taken the whole screen (the stage is then hidden), false when scrolled back.
  onGone?: (gone: boolean) => void
  className?: string
  style?: CSSProperties
  sectionRef?: RefObject<HTMLElement | null>
  label?: string
  children?: ReactNode
}

const clamp = (n: number) => Math.max(0, Math.min(1, n))
const clampSigned = (n: number) => Math.max(-1, Math.min(1, n))
const step = ([a, b]: readonly [number, number], n: number) => { const t = clamp((n - a) / (b - a)); return t * t * (3 - 2 * t) }
const fine = () => typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches

export default function ScrollExpandMedia({
  mediaSrc,
  posterSrc,
  posterId,
  backdrop,
  title,
  header,
  overlay,
  still = false,
  videoRef,
  onPoster,
  onGone,
  className = '',
  style,
  sectionRef,
  label,
  children,
}: Props) {
  const railRef = useRef<HTMLDivElement>(null)
  const ownStage = useRef<HTMLElement>(null)
  const stageRef = sectionRef ?? ownStage
  const frameRef = useRef<HTMLDivElement>(null)
  const pictureRef = useRef<HTMLDivElement>(null)
  const { scrollY } = useScroll()
  const goneRef = useRef(onGone)
  useLayoutEffect(() => { goneRef.current = onGone })

  // One effect holds the whole stage: the scroll stages, the measurements, the mouse light. Nothing in it renders.
  useLayoutEffect(() => {
    const rail = railRef.current!
    const stage = stageRef.current!
    const frame = frameRef.current!
    const picture = pictureRef.current!
    let box = { top: 0, travel: 1, w: 1, h: 1, cx: 0, cy: 0 }
    const now = { p: -1, reveal: 0, air: 1, gone: false }
    const t = { x: 0, y: 0, aimX: 0, aimY: 0, grip: 0, goal: 0, last: 0, raf: 0 }

    // The light and the slight turn towards the mouse (Wellness hero, after Liquid Intelligence). Transforms only.
    const reflect = () => {
      const s = still ? 0 : now.air
      const dx = t.x * s, dy = t.y * s
      const { w } = box
      frame.style.transform = dx || dy
        ? `perspective(${Math.max(1200, w * 1.45)}px) translate3d(${(dx * Math.min(7, w * 0.008)).toFixed(2)}px,${(dy * 4).toFixed(2)}px,0) rotateY(${(dx * 1.05).toFixed(3)}deg) rotateX(${(-dy * 0.8).toFixed(3)}deg)`
        : ''
      const back = stage.querySelector<HTMLElement>('.sx-backdrop')
      if (back) back.style.transform = dx || dy ? `translate3d(${(-dx * 3).toFixed(2)}px,${(-dy * 2).toFixed(2)}px,0) scale(${1 + 0.014 * t.grip * s})` : ''
      stage.style.setProperty('--light-x', `${50 + 45 * t.x}%`)
      stage.style.setProperty('--light-y', `${50 + 43 * t.y}%`)
      stage.style.setProperty('--light', ((0.19 + 0.56 * t.grip) * s).toFixed(3))
    }
    const settle = () => {
      cancelAnimationFrame(t.raf)
      Object.assign(t, { x: 0, y: 0, aimX: 0, aimY: 0, grip: 0, goal: 0, last: 0, raf: 0 })
      reflect()
    }

    // Everything the scroll position decides, written as CSS variables and attributes on the stage.
    const draw = () => {
      const { top, travel, h } = box
      const p = still ? 0 : clamp((scrollY.get() - top) / travel)
      if (p === now.p) return
      now.p = p
      const reveal = still ? 0 : step(STAGES.open, p)
      const air = still ? 1 : 1 - step(STAGES.merge, p)
      const words = still ? 0 : step(STAGES.words, p)
      const fade = still ? 0 : step(STAGES.handover, p)
      now.reveal = reveal
      now.air = air
      stage.style.setProperty('--reveal', reveal.toFixed(4))
      stage.style.setProperty('--air', air.toFixed(4))
      stage.style.setProperty('--words', words.toFixed(4))
      stage.style.setProperty('--fade', fade.toFixed(4))
      frame.toggleAttribute('data-merge', air > 0 && air < 1)
      frame.toggleAttribute('data-open', air === 0)
      stage.toggleAttribute('data-words-gone', words >= 1)
      // The next section comes up under the stage; the picture clears from the top of that section down, so the
      // section shows through exactly where it is (Wellness hero handover).
      if (fade > 0 && p < 1) {
        const next = Math.max(0, top + travel - scrollY.get())
        const anchor = next + 1 + (h - next) * (1 - fade)
        const feather = Math.min(h * 0.53, h * (1 - p) * 5)
        picture.style.maskImage = `linear-gradient(#000 ${anchor.toFixed(1)}px, transparent ${(anchor + feather).toFixed(1)}px)`
      } else picture.style.maskImage = ''
      const gone = !still && p >= 1
      if (gone !== now.gone) {
        now.gone = gone
        stage.toggleAttribute('data-gone', gone)
        goneRef.current?.(gone)
      }
      if (air === 0 || gone) settle()
      else reflect()
    }

    const measure = () => {
      const cs = getComputedStyle(stage)
      box = {
        top: rail.getBoundingClientRect().top + window.scrollY,
        travel: Math.max(1, rail.offsetHeight),
        w: stage.clientWidth,
        h: stage.clientHeight,
        cx: parseFloat(cs.getPropertyValue('--cx')) || 0,
        cy: parseFloat(cs.getPropertyValue('--cy')) || 0,
      }
      now.p = -1
      draw()
    }
    measure()
    const unscroll = scrollY.on('change', draw)
    const ro = new ResizeObserver(measure)
    ro.observe(rail)
    ro.observe(document.documentElement)

    // Mouse over the stage: aim the light and the turn, follow with the same easing at any refresh rate.
    const follow = (time: number) => {
      t.raf = 0
      const dt = t.last ? Math.min(60, time - t.last) : 16
      t.last = time
      const k = 1 - Math.exp(-dt / (t.goal ? 86 : 150))
      t.x += (t.aimX - t.x) * k
      t.y += (t.aimY - t.y) * k
      t.grip += (t.goal - t.grip) * k
      const rest = Math.abs(t.aimX - t.x) + Math.abs(t.aimY - t.y) + Math.abs(t.goal - t.grip) < 0.0025
      if (rest) { t.x = t.aimX; t.y = t.aimY; t.grip = t.goal; t.last = 0 }
      reflect()
      if (!rest) t.raf = requestAnimationFrame(follow)
    }
    const aim = (a: number, b: number, g: number) => {
      t.aimX = a; t.aimY = b; t.goal = g
      if (!t.raf) t.raf = requestAnimationFrame(follow)
    }
    const leave = () => { if (t.goal || t.aimX || t.aimY) aim(0, 0, 0) }
    const move = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !fine() || still || !now.air || now.gone) return
      const { w, h, cx, cy } = box
      const r = stage.getBoundingClientRect()
      const u = e.clientX - r.left, v = e.clientY - r.top
      if (u < 0 || u > w || v < 0 || v > h) { leave(); return }
      const left = w * cx * (1 - now.reveal), top = h * cy * (1 - now.reveal)
      aim(clampSigned((u - w / 2) / (w / 2 - left * 0.55)), clampSigned((v - h / 2) / (h / 2 - top * 0.55)), 1)
    }
    stage.addEventListener('pointermove', move, { passive: true })
    stage.addEventListener('pointerleave', leave, { passive: true })
    window.addEventListener('blur', leave)
    return () => {
      unscroll()
      ro.disconnect()
      cancelAnimationFrame(t.raf)
      stage.removeEventListener('pointermove', move)
      stage.removeEventListener('pointerleave', leave)
      window.removeEventListener('blur', leave)
    }
  }, [still, scrollY, stageRef])

  // The poster the page painted before any script ran becomes the poster of the frame.
  useLayoutEffect(() => {
    const frame = frameRef.current!
    let pic = posterId ? document.getElementById(posterId) : null
    if (!pic) {
      const img = document.createElement('img')
      img.src = posterSrc
      img.alt = ''
      pic = img
    }
    frame.prepend(pic)
    onPoster?.(pic instanceof HTMLImageElement ? pic : pic.querySelector('img'))
  }, [posterId, posterSrc, onPoster])

  return (
    <div className="sx-wrap">
      <div ref={railRef} className="sx-rail">
        <div className="sx-track">
          <section ref={stageRef} aria-label={label} className={`sx-hero ${className}`} style={style}>
            <div ref={pictureRef} className="sx-picture">
              {backdrop}
              <div ref={frameRef} className="sx-frame">
                <video
                  ref={videoRef}
                  src={mediaSrc || undefined}
                  muted
                  loop
                  playsInline
                  preload={mediaSrc ? 'auto' : 'none'}
                  disablePictureInPicture
                  aria-hidden="true"
                  tabIndex={-1}
                />
                <div className="cv-shade" aria-hidden="true" />
                <div className="sx-edge" aria-hidden="true" />
              </div>
            </div>
            {header}
            {title && <div className="sx-title">{title}</div>}
            {overlay}
          </section>
        </div>
      </div>
      {children}
    </div>
  )
}
