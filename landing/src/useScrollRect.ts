import { useSyncExternalStore, useEffect, useRef, type RefObject } from 'react'

// Calls draw with the element's box once per frame while the page scrolls or resizes. Same passive listener as the film.
export function useScrollRect(ref: RefObject<HTMLElement | null>, draw: (r: DOMRect) => void) {
  const fn = useRef(draw)
  useEffect(() => {
    fn.current = draw
  })
  useEffect(() => {
    let raf = 0
    const run = () => {
      raf = 0
      if (ref.current) fn.current(ref.current.getBoundingClientRect())
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(run)
    }
    schedule()
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    return () => {
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      cancelAnimationFrame(raf)
    }
  }, [ref])
}

export const calm = () => document.documentElement.hasAttribute('data-reduced-motion')
const subscribe = (notify: () => void) => {
  window.addEventListener('cocoon-motion', notify)
  return () => window.removeEventListener('cocoon-motion', notify)
}
export const useReducedMotion = () => useSyncExternalStore(subscribe, calm)

// Anchor id for a group in the picture stack, shared by the stack and the menu.
export const groupId = (group: string) => `stack-${group.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`
