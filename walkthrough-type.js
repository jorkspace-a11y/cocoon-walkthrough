import { cellInset, trackType } from './title-motion.js'

const rows = 5, cols = 10

// Keep the walkthrough's existing title elements, word entrances and scroll
// transforms. Only draw copies of the text while the pointer is moving.
function bindHeading(heading) {
  const text = heading.textContent
  if (!text.trim()) return
  const box = document.createElement('b')
  box.className = 'tour-type'
  const original = document.createElement('i')
  original.textContent = text
  box.append(original)
  heading.replaceChildren(box)
  return trackType(box, rows, cols, active => {
    if (!active) {
      box.replaceChildren(original)
      return
    }
    const fragment = document.createDocumentFragment()
    for (let i = 0; i < rows * cols; i++) {
      const copy = original.cloneNode(true)
      copy.dataset.cell = ''
      copy.setAttribute('aria-hidden', 'true')
      copy.style.clipPath = cellInset(i, rows, cols)
      fragment.append(copy)
    }
    box.append(fragment)
  })
}

if (!document.documentElement.hasAttribute('data-reduced-motion')) {
  document.querySelectorAll('#intro h1 > span, #arrival h2, #project h2, #project h3').forEach(heading => {
    let disconnect = bindHeading(heading)
    // The map replaces the landmark name when a visitor picks another pin.
    if (heading.id === 'place-name') {
      new MutationObserver(() => {
        if (heading.firstElementChild?.classList.contains('tour-type')) return
        disconnect?.()
        disconnect = bindHeading(heading)
      }).observe(heading, { childList: true })
    }
  })
}
