// Two more pieces adapted from 21st.dev, in the site's own type and colours:
// - useGlide: https://21st.dev/@microkit/components/microkit-glide-pill-tabs (the selection slides between options;
//   here it is the site's underline that slides, not a pill)
// - Reveal: https://21st.dev/@motiondotdev/components/motion-scroll-word-reveal (words brighten as the paragraph reaches reading height)
import { Fragment, useCallback, useEffect, useRef } from 'react'
import { calm } from '../../useScrollRect'

// Put the returned ref on a row of buttons that use aria-pressed or aria-checked.
// The row draws one underline (CSS ::after) and moves it under the chosen word.
export function useGlide<T extends HTMLElement>() {
  const stop = useRef<(() => void) | null>(null)
  return useCallback((row: T | null) => {
    stop.current?.()
    stop.current = null
    if (!row) return
    row.classList.add('glide')
    let shown = false
    const place = () => {
      const chosen = row.querySelector<HTMLElement>('[aria-pressed="true"], [aria-checked="true"]')
      if (!chosen || !chosen.offsetWidth) { row.classList.remove('glide-on'); shown = false; return }
      // Measure the words, not the button, so the line is as wide as the label even in a stretched grid cell.
      // A parent can be scaled while it scrolls into view, so screen sizes are divided back to the row's own size.
      const range = document.createRange()
      range.selectNodeContents(chosen)
      const text = range.getBoundingClientRect()
      const button = chosen.getBoundingClientRect()
      const box = row.getBoundingClientRect()
      const scale = box.width / (row.offsetWidth || 1) || 1
      const snap = !shown || calm()
      if (snap) row.classList.add('glide-snap')
      row.style.setProperty('--gx', (text.left - box.left) / scale - row.clientLeft + 'px')
      row.style.setProperty('--gy', (button.bottom - box.top) / scale - row.clientTop + 'px')
      row.style.setProperty('--gw', text.width / scale + 'px')
      row.classList.add('glide-on')
      shown = true
      if (snap) { void row.offsetWidth; row.classList.remove('glide-snap') }
    }
    const watch = new MutationObserver(place)
    watch.observe(row, { subtree: true, attributes: true, attributeFilter: ['aria-pressed', 'aria-checked'] })
    const resize = new ResizeObserver(() => { shown = false; place() })
    resize.observe(row)
    document.fonts?.ready.then(() => { shown = false; place() })
    place()
    stop.current = () => { watch.disconnect(); resize.disconnect() }
  }, [])
}

// A paragraph whose words go from dim to full as it scrolls up to reading height.
// The text stays whole in the page for screen readers and search engines; only the brightness of each word changes.
export function Reveal({ text, className }: { text: string; className?: string }) {
  const ref = useRef<HTMLParagraphElement>(null)
  useEffect(() => {
    const p = ref.current
    if (!p) return
    const words = [...p.querySelectorAll<HTMLElement>('.rw')]
    let frame = 0
    const read = () => {
      frame = 0
      const vh = innerHeight
      const r = p.getBoundingClientRect()
      if (r.bottom < -vh || r.top > vh * 2) return
      if (calm()) { words.forEach(w => { w.style.opacity = '' }); return }
      // From the first line entering at the bottom of the screen to the whole paragraph sitting above the lower fifth,
      // or to the end of the page if the page cannot scroll that far.
      const top = r.top + scrollY
      const start = top - vh
      const end = Math.max(start + 1, Math.min(top + r.height - vh * 0.8, document.documentElement.scrollHeight - vh - 2))
      const progress = Math.min(1, Math.max(0, (scrollY - start) / (end - start)))
      const n = words.length
      words.forEach((w, i) => {
        const from = n < 2 ? 0 : (i / (n - 1)) * 0.8
        const t = Math.min(1, Math.max(0, (progress - from) / 0.2))
        w.style.opacity = String(0.28 + 0.72 * t)
      })
    }
    const schedule = () => { if (!frame) frame = requestAnimationFrame(read) }
    addEventListener('scroll', schedule, { passive: true })
    addEventListener('resize', schedule)
    addEventListener('cocoon-motion', schedule)
    read()
    return () => {
      cancelAnimationFrame(frame)
      removeEventListener('scroll', schedule)
      removeEventListener('resize', schedule)
      removeEventListener('cocoon-motion', schedule)
    }
  }, [text])
  const words = text.split(' ')
  return <p ref={ref} className={className}>
    {words.map((word, i) => <Fragment key={i}><span className="rw">{word}</span>{i < words.length - 1 ? ' ' : null}</Fragment>)}
  </p>
}
