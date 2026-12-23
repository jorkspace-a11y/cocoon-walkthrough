// Scroll distance (in svh) to frame for the cinematic opening. Each frame owns a stretch of scrolling and is shown,
// whole, for all of it: no frame is ever blended with another, so nothing doubles up and a cut stays a clean cut.
// The camera travels quickly, slows where the source rushes, and stops on each chapter's own frame.
import type { Cinema } from './property'

const OPEN = 40 // the first frame stays while the words sink
const TRAVEL = 0.75 // per frame while travelling
const SLOW = 1.6 // per frame where the source moves too fast
const CUT = 3 // the last frame of a shot stays a moment before the cut
const HOLD = 30 // a chapter's frame: the camera stops there

export type Journey = {
  at: Float64Array // at[i]: scroll position (svh) where frame i (0-based) comes on screen; it stays until at[i + 1]
  length: number // where the last frame ends
  count: number
  chapters: { name: string; frame: number; start: number; end: number; focus: number }[]
  shot: Uint16Array // shot[i]: which shot frame i belongs to (a hard cut starts a new one)
  focus: Float32Array // focus[i]: the part of frame i kept in view where the screen crops it (see Cinema.chapters)
}

const smooth = (t: number) => t * t * (3 - 2 * t)

// Focus per frame: each chapter's own value on its frame, eased in between. With 16:9 frames, phones read frames
// already cut around this value (see scripts/slim-frames.py, which reads it from focusList), so it depends on frames only.
export function focusList(c: Cinema, count: number) {
  const ch = c.chapters.map((x) => ({ f: x.frame - 1, v: x.focus ?? 0.5 }))
  const out = new Float32Array(count)
  for (let i = 0; i < count; i++) {
    let v = ch[ch.length - 1].v
    if (i <= ch[0].f) v = ch[0].v
    else
      for (let k = 1; k < ch.length; k++)
        if (i <= ch[k].f) {
          v = ch[k - 1].v + (ch[k].v - ch[k - 1].v) * smooth((i - ch[k - 1].f) / (ch[k].f - ch[k - 1].f))
          break
        }
    out[i] = v
  }
  return out
}

export function journey(c: Cinema): Journey {
  const count = c.segments.reduce((n, s) => n + s.to - s.from + 1, 0)
  const stay = new Float64Array(count).fill(TRAVEL)
  for (const [a, b] of c.slow) for (let i = a - 1; i <= b - 1 && i < count; i++) stay[i] = SLOW
  const shot = new Uint16Array(count)
  const cutAfter = new Set(c.cuts.map((f) => f - 1))
  for (let i = 1; i < count; i++) shot[i] = shot[i - 1] + (cutAfter.has(i - 1) ? 1 : 0)
  for (const i of cutAfter) if (i < count) stay[i] = Math.max(stay[i], CUT)
  for (const ch of c.chapters.slice(1)) if (ch.frame - 1 < count) stay[ch.frame - 1] = HOLD
  stay[0] = OPEN
  const at = new Float64Array(count + 1)
  for (let i = 0; i < count; i++) at[i + 1] = at[i] + stay[i]
  const chapters = c.chapters.map((ch) => ({
    name: ch.name,
    frame: ch.frame - 1,
    start: at[ch.frame - 1],
    end: at[ch.frame],
    focus: ch.focus ?? 0.5,
  }))
  return { at, length: at[count], count, chapters, shot, focus: focusList(c, count) }
}

// The frame on screen at a scroll position.
export function frameAt(j: Journey, pos: number) {
  const { at, count } = j
  if (pos <= 0) return 0
  if (pos >= j.length) return count - 1
  let lo = 0
  let hi = count
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (at[mid] <= pos) lo = mid
    else hi = mid
  }
  return lo
}

// The chapter the visitor is in: from its stop until the next chapter's stop.
export function chapterAt(j: Journey, pos: number) {
  let n = 0
  j.chapters.forEach((c, i) => { if (pos >= c.start - 0.5) n = i })
  return n
}

// hd: the segment folders themselves (2560 wide, or the one size the film has); m/ 1600 wide; s/ phone slices.
export type FrameSet = 'hd' | 'm' | 's'
export function framePaths(c: Cinema, set: FrameSet) {
  const list: string[] = []
  const sub = set === 'hd' || c.width ? '' : `${set}/`
  for (const s of c.segments)
    for (let n = s.from; n <= s.to; n++) list.push(`${s.dir}/${sub}frame-${String(n).padStart(4, '0')}.webp`)
  return list
}
