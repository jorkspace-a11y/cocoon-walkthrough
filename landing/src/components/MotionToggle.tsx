import { useReducedMotion } from '../useScrollRect'

function toggleMotion() {
  const reduced = document.documentElement.toggleAttribute('data-reduced-motion')
  try {
    localStorage.setItem('cocoon-motion', reduced ? 'reduced' : 'full')
  } catch { /* The current page still honors the choice. */ }
  window.dispatchEvent(new Event('cocoon-motion'))
}

export default function MotionToggle({ className }: { className: string }) {
  const reduced = useReducedMotion()
  return (
    <button type="button" className={className} onClick={toggleMotion}>
      {reduced ? 'Enable motion' : 'Reduce motion'}
    </button>
  )
}
