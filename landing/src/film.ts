// Turns scroll distance into film frames. The camera travels between stops and nearly stands still at each one.
export type Stop = { frame: number; name: string; side?: 'right'; focus?: number; fact?: string }

const TRAVEL = 0.8 // vh of scroll per frame while moving
const HOLD = 85 // vh of scroll at each stop
const DRIFT = 10 // frames that still pass during a stop, so the picture never freezes
export const OPENING = 45 // vh on the first card, before the camera sets off

type Keys = [pos: number, frame: number][]

export function timeline(frames: number, stops: Stop[]) {
  const keys: Keys = [[0, 0], [OPENING, 6]]
  const holds: { start: number; end: number }[] = []
  const travelTo = (frame: number) => {
    const [pos, last] = keys[keys.length - 1]
    if (frame > last) keys.push([pos + (frame - last) * TRAVEL, frame])
  }
  for (const stop of stops) {
    travelTo(stop.frame - DRIFT / 2)
    const [start, from] = keys[keys.length - 1]
    keys.push([start + HOLD, Math.min(frames - 1, from + DRIFT)])
    holds.push({ start, end: start + HOLD })
  }
  travelTo(frames - 1)
  return { keys, holds, length: keys[keys.length - 1][0] }
}

function between(keys: Keys, x: number, from: 0 | 1, to: 0 | 1) {
  const i = keys.findIndex((k) => k[from] >= x)
  if (i < 1) return i ? keys[keys.length - 1][to] : keys[0][to]
  const [a, b] = [keys[i - 1], keys[i]]
  return a[to] + ((b[to] - a[to]) * (x - a[from])) / (b[from] - a[from])
}
// Phones see a narrow slice of each frame. This is where that slice sits (0 left, 1 right): it turns toward
// each room's subject, arrives halfway through the stop, and comes back to the middle for the doors.
export function panTrack(stops: Stop[], holds: { start: number; end: number }[], door?: { start: number; end: number }) {
  const track: Keys = [[0, 0.5], [OPENING, 0.5]]
  stops.forEach((s, i) => {
    const focus = s.focus ?? 0.5
    track.push([(holds[i].start + holds[i].end) / 2, focus], [holds[i].end, focus])
  })
  if (door) track.push([door.start, 0.5], [door.end, 0.5])
  return track.sort((a, b) => a[0] - b[0])
}
export const panAt = (track: Keys, pos: number) => between(track, pos, 0, 1)

export const frameAt = (keys: Keys, pos: number) => between(keys, pos, 0, 1)
export const positionOf = (keys: Keys, frame: number) => between(keys, frame, 1, 0)

// Anchor id for a stop, so any link can take the camera to that room.
export const roomId = (name: string) => 'room-' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-')
