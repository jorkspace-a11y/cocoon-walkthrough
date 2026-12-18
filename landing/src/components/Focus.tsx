import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../useScrollRect'

const CORNER = 'absolute size-2.5 border-white'

// A two line serif heading. When it comes into view a focus frame walks from word to word, stretching into each word's box and bringing it sharp.
export default function Focus({ line, italic, className = '' }: { line: string; italic: string; className?: string }) {
  const words = [...line.split(' ').map((w) => ({ w, em: false })), ...italic.split(' ').map((w) => ({ w, em: true }))]
  const heading = useRef<HTMLHeadingElement>(null)
  const frame = useRef<HTMLSpanElement>(null)
  const reduced = useReducedMotion()
  const [sharp, setSharp] = useState(-1)

  useEffect(() => {
    const h = heading.current
    if (!h || reduced) return
    const timers: number[] = []
    const watch = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        watch.disconnect()
        const spans = [...h.querySelectorAll<HTMLElement>('[data-word]')]
        spans.forEach((s, i) =>
          timers.push(
            window.setTimeout(() => {
              const f = frame.current!
              Object.assign(f.style, { left: `${s.offsetLeft - 8}px`, top: `${s.offsetTop - 4}px`, width: `${s.offsetWidth + 16}px`, height: `${s.offsetHeight + 8}px`, opacity: '1' })
              setSharp(i)
            }, 200 + i * 280),
          ),
        )
        timers.push(window.setTimeout(() => frame.current && (frame.current.style.opacity = '0'), 500 + spans.length * 280))
      },
      { threshold: 0.6 },
    )
    watch.observe(h)
    return () => {
      watch.disconnect()
      if (frame.current) frame.current.style.opacity = '0'
      timers.forEach(clearTimeout)
    }
  }, [words.length, reduced])

  const word = (i: number) => (
    <span
      key={i}
      data-word
      className="inline-block transition-[filter,opacity] duration-500 ease-out"
      style={reduced || i <= sharp ? undefined : { filter: 'blur(9px)', opacity: 0.35 }}
    >
      {words[i].w}
    </span>
  )
  const first = words.filter((w) => !w.em).length
  return (
    <h2 ref={heading} className={`relative ${className}`} style={{ fontFamily: 'var(--font-display)' }}>
      {words.slice(0, first).map((_, i) => [word(i), ' '])}
      <br />
      <em>{words.slice(first).map((_, i) => [word(first + i), ' '])}</em>
      <span ref={frame} aria-hidden="true" className="pointer-events-none absolute opacity-0 transition-[left,top,width,height,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]">
        <span className={`${CORNER} left-0 top-0 border-l border-t`} />
        <span className={`${CORNER} right-0 top-0 border-r border-t`} />
        <span className={`${CORNER} left-0 bottom-0 border-l border-b`} />
        <span className={`${CORNER} right-0 bottom-0 border-r border-b`} />
      </span>
    </h2>
  )
}
