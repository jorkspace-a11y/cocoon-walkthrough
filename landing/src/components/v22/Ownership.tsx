// How ownership works, then the questions buyers ask. Techniques from 21st.dev, in the site's own type:
// - Slideshow (@youcefbnm, id 25998): the open question decides the picture, which changes with a clip-path wipe.
// - Accordion (@ddoemonn, id 23530): answers open with a smooth height, one at a time, keyboard first.
import { useId, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import type { StayProps } from '../../booking'
import { whatsappHref } from '../../contact'
import { faq } from '../../faq'
import { useReducedMotion } from '../../useScrollRect'
import InvestmentSimulator from '../redesign/Simulator'
import type { usePrices } from '../Prices'
import { ownership } from './content'

const EASE = [0.2, 0.75, 0.22, 1] as const

export function Ownership22(props: StayProps & { prices: ReturnType<typeof usePrices> }) {
  const [open, setOpen] = useState(0)
  const calm = useReducedMotion()
  const id = useId()
  const item = ownership[open]
  return <section id="ownership" className="v22 ow" aria-labelledby="ow-h">
    <div className="ow-grid">
      <div className="ow-list">
        <h2 id="ow-h" className="ow-h">Owning a Cocoon</h2>
        {ownership.map((o, i) => <div key={o.q} className="ow-item" data-open={i === open || undefined}>
          <h3>
            <button type="button" id={`${id}-q${i}`} aria-expanded={i === open} aria-controls={`${id}-a${i}`} onClick={() => setOpen(i)}>{o.q}</button>
          </h3>
          <div className="ow-answer" id={`${id}-a${i}`} role="region" aria-labelledby={`${id}-q${i}`}>
            <div>
              <p>{o.a}</p>
              {o.link && <a className="v22-link" href={o.link[1]}>{o.link[0]}</a>}
              {i === ownership.length - 1 && <a className="v22-link" href={whatsappHref} target="_blank" rel="noreferrer" data-place="ownership">WhatsApp Kibarer Property</a>}
            </div>
          </div>
        </div>)}
      </div>
      <div className="ow-media" aria-hidden={!item.photo}>
        <AnimatePresence initial={false}>
          <motion.div key={open} className="ow-slide"
            initial={{ clipPath: 'inset(100% 0 0 0)' }} animate={{ clipPath: 'inset(0% 0 0 0)' }} exit={{ opacity: 1, transition: { duration: calm ? 0 : 0.8 } }}
            transition={{ duration: calm ? 0 : 0.8, ease: EASE }}>
            {item.photo ? <img src={item.photo.src} srcSet={item.photo.srcSet} sizes="(max-width: 900px) 100vw, 50vw" width={item.photo.w} height={item.photo.h}
              alt={item.photo.alt} loading="lazy" decoding="async" draggable={false} />
              : item.figure && <p className="ow-figure"><span>{item.figure[0]}</span>{item.figure[1]}</p>}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
    <InvestmentSimulator {...props} />
  </section>
}

export function Faq22() {
  const [open, setOpen] = useState<number | null>(0)
  const id = useId()
  return <section id="faq" className="v22 fq" aria-labelledby="fq-h">
    <h2 id="fq-h" className="fq-h">Questions</h2>
    <div className="fq-list">
      {faq.map(({ q, a }, i) => <div key={q} className="fq-item" data-open={open === i || undefined}>
        <h3>
          <button type="button" id={`${id}-q${i}`} aria-expanded={open === i} aria-controls={`${id}-a${i}`} onClick={() => setOpen(open === i ? null : i)}>
            <span>{q}</span><i aria-hidden="true" />
          </button>
        </h3>
        <div className="fq-answer" id={`${id}-a${i}`} role="region" aria-labelledby={`${id}-q${i}`}><div><p>{a}</p></div></div>
      </div>)}
    </div>
  </section>
}
