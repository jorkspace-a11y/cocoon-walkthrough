import { useEffect, useRef, useState } from 'react'
import { film, pic } from './data'

// A short muted film from /assets/v29 (V29, 29 Dec 2026). It plays only while `run` is true and it is on screen;
// otherwise it rests on its poster. Data Saver and slow connections get the poster only.
const net = typeof navigator !== 'undefined' ? (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection : undefined
export const lean = !!net && (!!net.saveData || /(^|-)[23]g$/.test(net.effectiveType ?? ''))

type Props = { name: string; run: boolean; label?: string; className?: string; loop?: boolean; hidden?: boolean }

export default function Film({ name, run, label, className, loop, hidden }: Props) {
  const ref = useRef<HTMLVideoElement>(null)
  const [seen, setSeen] = useState(false)
  const go = run && seen && !lean

  useEffect(() => {
    const v = ref.current
    if (!v) return
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.2 })
    io.observe(v)
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const v = ref.current
    if (!v) return
    v.muted = true
    if (go) v.play().catch(() => {})
    else v.pause()
  }, [go])

  return (
    <video ref={ref} className={className} src={go || seen ? film(name) : undefined} poster={pic(name)} muted playsInline loop={loop}
      preload={go ? 'auto' : 'none'} aria-label={hidden ? undefined : label} aria-hidden={hidden || undefined} />
  )
}
