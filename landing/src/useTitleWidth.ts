import { useEffect, useState } from 'react'

// How wide a line of Bebas Neue runs, in ems, so big titles can fill the same width whatever they say.
export function useTitleWidth(text: string) {
  const [em, setEm] = useState(text.length * 0.42) // safe guess until the font lands
  useEffect(() => {
    let live = true
    document.fonts.load('100px "Bebas Neue"', text).then(() => {
      const ctx = document.createElement('canvas').getContext('2d')!
      ctx.font = '100px "Bebas Neue", "Arial Narrow", sans-serif'
      if (live) setEm(ctx.measureText(text).width / 100)
    })
    return () => { live = false }
  }, [text])
  return em
}
