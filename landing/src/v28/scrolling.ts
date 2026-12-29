// True while the page is being scrolled and for a moment after (V29 phone fix, 29 Dec 2026). The canvas backgrounds
// (MeshBg, Waves) skip their frames meanwhile, so a thumb scroll never waits for them.
let last = -1e9
if (typeof window !== 'undefined') window.addEventListener('scroll', () => { last = performance.now() }, { passive: true, capture: true })
export const scrolling = (now = performance.now()) => now - last < 200
