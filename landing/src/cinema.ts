// Scroll distance (in svh) to frame position for the cinematic opening. Every step between two frames costs
// some scrolling: little while the camera simply travels, more where the source rushes or cuts, and a lot
// around each chapter so the camera nearly stands still there.
import type { Cinema } from './property'

const OPEN = 55 // the title holds over the first frames while the words sink
const OPEN_FRAMES = 3
const TRAVEL = 0.75 // per frame while travelling
const SLOW = 2.6 // per frame where the source moves too fast
const CUT = 18 // across a hard cut: the two shots dissolve over this much scrolling
const HOLD = 34 // at a chapter, spread over DRIFT frames
const DRIFT = 4

export type Journey = {
  at: Float64Array // at[i]: scroll position (svh) where frame i (0-based) is fully on screen
  length: number
  chapters: { name: string; frame: number; start: number; end: number; focus: number }[]
  cut: Uint8Array // cut[i] = 1 when the step from frame i to i + 1 is a hard cut
}

export function journey(c: Cinema): Journey {
  const count = c.segments.reduce((n, s) => n + s.to - s.from + 1, 0)
  const cost = new Float64Array(Math.max(0, count - 1)).fill(TRAVEL)
  const cut = new Uint8Array(count)
  for (const [a, b] of c.slow) for (let i = a - 1; i < b - 1 && i < cost.length; i++) cost[i] = SLOW
  for (const f of c.cuts) if (f - 1 < cost.length) { cost[f - 1] = CUT; cut[f - 1] = 1 }
  for (let i = 0; i < OPEN_FRAMES - 1 && i < cost.length; i++) cost[i] = OPEN / (OPEN_FRAMES - 1)
  const holds = c.chapters.slice(1).map((ch) => {
    const a = Math.max(OPEN_FRAMES, ch.frame - 1 - DRIFT / 2)
    for (let i = a; i < a + DRIFT && i < cost.length; i++) if (!cut[i]) cost[i] = HOLD / DRIFT
    return [a, Math.min(count - 1, a + DRIFT)] as const
  })
  const at = new Float64Array(count)
  for (let i = 1; i < count; i++) at[i] = at[i - 1] + cost[i - 1]
  const chapters = c.chapters.map((ch, i) => {
    const [a, b] = i ? holds[i - 1] : [0, OPEN_FRAMES - 1]
    return { name: ch.name, frame: ch.frame - 1, start: at[a], end: at[b], focus: ch.focus ?? 0.5 }
  })
  return { at, length: at[count - 1], chapters, cut }
}

// Frame position (fractional, 0-based) at a scroll position, and back.
export function frameAt(j: Journey, pos: number) {
  const { at } = j
  if (pos <= 0) return 0
  if (pos >= j.length) return at.length - 1
  let lo = 0
  let hi = at.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (at[mid] <= pos) lo = mid
    else hi = mid
  }
  return lo + (pos - at[lo]) / (at[hi] - at[lo] || 1)
}

// Where an upright phone slice of the frame sits (0 left, 1 right), easing from one chapter's focus to the next.
export function focusAt(j: Journey, pos: number) {
  const ch = j.chapters
  if (pos <= ch[0].end) return ch[0].focus
  for (let i = 1; i < ch.length; i++) {
    if (pos <= ch[i].start) {
      const t = (pos - ch[i - 1].end) / (ch[i].start - ch[i - 1].end || 1)
      const s = t * t * (3 - 2 * t)
      return ch[i - 1].focus + (ch[i].focus - ch[i - 1].focus) * s
    }
    if (pos <= ch[i].end) return ch[i].focus
  }
  return ch[ch.length - 1].focus
}

// The chapter the visitor is in: from the start of its hold until the start of the next one.
export function chapterAt(j: Journey, pos: number) {
  let n = 0
  j.chapters.forEach((c, i) => { if (pos >= c.start - 1) n = i })
  return n
}

export function framePaths(c: Cinema, small: boolean) {
  const list: string[] = []
  for (const s of c.segments)
    for (let n = s.from; n <= s.to; n++) list.push(`${s.dir}/${small ? 'm/' : ''}frame-${String(n).padStart(4, '0')}.webp`)
  return list
}
