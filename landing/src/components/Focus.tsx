import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../useScrollRect'

// A section title in big condensed capitals. When it comes into view each word rises out of its own line.
export default function Focus({ line, italic, className = '' }: { line: string; italic: string; className?: string }) {
  const heading = useRef<HTMLHeadingElement>(null)
  const reduced = useReducedMotion()
  const [seen, setSeen] = useState(false)

  useEffect(() => {
    const h = heading.current
    if (!h || reduced) return
    const watch = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      watch.disconnect()
      setSeen(true)
    }, { threshold: 0.4 })
    watch.observe(h)
    return () => watch.disconnect()
  }, [reduced])

  let n = 0
  const row = (text: string) => text.split(' ').filter(Boolean).map((w) => {
    const i = n++
    return [<span key={i} className="focus-word"><span style={{ transitionDelay: `${i * 70}ms` }}>{w}</span></span>, ' ']
  })
  return (
    <h2 ref={heading} aria-label={line + ' ' + italic} className={`focus-h ${reduced || seen ? 'is-seen' : ''} ${className}`}>
      <span aria-hidden="true">{row(line)}</span>
      <br />
      <span aria-hidden="true">{row(italic)}</span>
    </h2>
  )
}
