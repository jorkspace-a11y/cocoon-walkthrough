import { useEffect, useLayoutEffect, useRef, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { motion, useMotionValue, useMotionValueEvent, useScroll, useTransform } from 'motion/react'
import './scroll-expansion-hero.css'

// Adapted from the 21st.dev Scroll Expansion Hero by Arunachalam (ScrollExpandMedia, 21st.dev component 1932).
// Kept: the media set in from the edges that opens as the page scrolls, the backing layer that fades as it opens,
// the title over the media, the content that follows in children.
// Changed: the page scrolls as usual. Nothing listens for wheel or touch, nothing calls preventDefault or scrollTo,
// and the content after the hero sits in normal flow (no waiting for the media to open first, no extra scroll distance).
// The opening is a clip on the media, driven by the scroll position through Motion values, so no React state changes
// while the page scrolls. The media is never stretched, scaled, rounded or shadowed.
// Left out: the demo date and "scroll to expand" lines (props kept, nothing rendered unless given), the title split
// into words that slide sideways, YouTube embeds, remote demo files and next/image.
type Props = {
  mediaType?: 'video' | 'image'
  mediaSrc: string // '' until the media should start loading
  posterSrc: string
  // An element the page already painted as the poster (see hero-poster.ts): moved into the media frame, not loaded again.
  posterId?: string
  bgImageSrc?: string
  title?: ReactNode
  date?: string
  scrollToExpand?: string
  textBlend?: boolean
  // On top of the media and the title, and not clipped with the media: the menu and the controls.
  overlay?: ReactNode
  // How far the media is set in from the edges at the top of the page, as a share of the screen width (percent),
  // and how much scrolling opens it, as a share of the screen height.
  inset?: { wide: number; narrow: number }
  openOver?: number
  // The frame opens at once (Reduce motion).
  still?: boolean
  videoRef?: RefObject<HTMLVideoElement | null>
  onPoster?: (img: HTMLImageElement | null) => void
  className?: string
  style?: CSSProperties
  sectionRef?: RefObject<HTMLElement | null>
  label?: string
  children?: ReactNode
}

const ease = (t: number) => t * t * (3 - 2 * t)

export default function ScrollExpandMedia({
  mediaType = 'video',
  mediaSrc,
  posterSrc,
  posterId,
  bgImageSrc,
  title,
  date,
  scrollToExpand,
  textBlend = false,
  overlay,
  inset = { wide: 2.5, narrow: 1.5 },
  openOver = 0.3,
  still = false,
  videoRef,
  onPoster,
  className = '',
  style,
  sectionRef,
  label,
  children,
}: Props) {
  const frameRef = useRef<HTMLDivElement>(null)
  const { scrollY } = useScroll()
  const screen = useMotionValue(typeof window === 'undefined' ? 800 : window.innerHeight)
  const calm = useMotionValue(still ? 1 : 0)
  // 1 at the top of the page, 0 once the frame is open.
  const closed = useTransform(() => (calm.get() ? 0 : 1 - ease(Math.min(1, Math.max(0, scrollY.get() / (screen.get() * openOver))))))
  const backing = useTransform(closed, (k) => k)

  useEffect(() => { calm.set(still ? 1 : 0) }, [still, calm])
  useEffect(() => {
    const on = () => screen.set(window.innerHeight)
    window.addEventListener('resize', on)
    return () => window.removeEventListener('resize', on)
  }, [screen])
  // Fully open: no clip left to draw.
  useMotionValueEvent(closed, 'change', (k) => frameRef.current?.toggleAttribute('data-open', k < 0.0005))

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
    frame.toggleAttribute('data-open', closed.get() < 0.0005)
  }, [posterId, posterSrc, onPoster, closed])

  return (
    <div className="sx-wrap">
      <section
        ref={sectionRef}
        aria-label={label}
        className={`sx-hero ${className}`}
        style={{ '--sx-wide': `${inset.wide}vw`, '--sx-narrow': `${inset.narrow}vw`, ...style } as CSSProperties}
      >
        {bgImageSrc && <motion.img className="sx-backing" src={bgImageSrc} alt="" aria-hidden="true" style={{ opacity: backing }} />}
        <motion.div ref={frameRef} className="sx-frame" style={{ '--k': closed } as never}>
          {mediaType === 'video' ? (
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
          ) : (
            mediaSrc && <img className="sx-media" src={mediaSrc} alt="" />
          )}
          <div className="cv-shade" aria-hidden="true" />
        </motion.div>
        {title && <div className={textBlend ? 'sx-title sx-blend' : 'sx-title'}>{title}</div>}
        {(date || scrollToExpand) && (
          <div className="sx-notes">
            {date && <p>{date}</p>}
            {scrollToExpand && <p>{scrollToExpand}</p>}
          </div>
        )}
        {overlay}
      </section>
      {children}
    </div>
  )
}
