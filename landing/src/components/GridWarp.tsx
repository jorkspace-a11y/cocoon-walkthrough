import { useEffect, useRef, useState, type ReactNode } from 'react'
import { cellInset, trackType } from '../../../title-motion.js'
import { useReducedMotion } from '../useScrollRect'

// The title read through a coarse grid that the pointer drags. Each cell moves as a solid block, so letters shear into
// stepped slices along the pointer's path and knit back together behind it. Touch drags use the same motion as a mouse.
export default function GridWarp({ children, rows = 5, cols = 12, local = false }: {
  children: ReactNode; rows?: number; cols?: number; local?: boolean
}) {
  // A section only needs its slices while a gesture is in progress.
  const [slicing, setSlicing] = useState(false)
  const box = useRef<HTMLSpanElement>(null)
  const on = !useReducedMotion()

  useEffect(() => {
    const el = box.current
    if (!on || !el) return
    return trackType(el, rows, cols, local ? setSlicing : undefined)
  }, [on, rows, cols, local])

  if (!on) return <>{children}</>
  return (
    <span ref={box} className="title-warp relative block select-none" style={{ touchAction: 'pan-y pinch-zoom' }}>
      <span className={local && !slicing ? 'block' : 'invisible block'}>{children}</span>
      {(!local || slicing) && Array.from({ length: rows * cols }, (_, i) => {
        return (
          <span
            key={i}
            data-cell
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 block will-change-transform"
            style={{ clipPath: cellInset(i, rows, cols) }}
          >
            {children}
          </span>
        )
      })}
    </span>
  )
}

export function SectionType({ children }: { children: ReactNode }) {
  return <span className="warp-fit"><GridWarp local rows={5} cols={10}>{children}</GridWarp></span>
}
