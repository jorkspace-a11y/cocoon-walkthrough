import { roomId } from '../film'
import { property } from '../property'
import { whatsappHref } from '../contact'
import MotionToggle from './MotionToggle'
import { stops } from '../sample'

const { brand } = property
const HEAD = 'text-[13px] text-white/60'
const LINK = 'inline-flex items-center min-h-11 md:min-h-8 text-[15px] text-white/90 hover:text-white underline-offset-4 hover:underline transition-colors duration-200'

// Everything a guest might still need at the bottom: the rooms and how to reach the villa. The form is right above, so no second Reserve button.
export default function Footer() {
  return (
    <footer id="contact" className="relative z-20 bg-gradient-to-t from-[#0a0a0a] via-[#0a0a0a]/80 to-transparent px-6 md:px-10 pt-24 md:pt-40">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-x-8 gap-y-10 items-start">
        {stops.length > 0 && (
          <nav aria-label="Rooms">
            <p className={HEAD}>The rooms</p>
            <ul className="mt-2">
              {stops.map((s) => (
                <li key={s.name}>
                  <a className={LINK} href={`#${roomId(s.name)}`}>{s.name}</a>
                </li>
              ))}
            </ul>
          </nav>
        )}
        <nav aria-label="Project">
          <p className={HEAD}>K-Club Ubud</p>
          <a href="#story">The K-Club story</a>
          <a href="#plot-map">Resort master plan</a>
          <a href="#wellness">The wellness</a>
          <a href="#units">Compare the villas</a>
          <a href="#prices">Future prices</a>
          <a href="#tour">Virtual tour</a>
          <a href="#ownership">Ownership</a>
          <a href="#investment-schema">Investment scheme</a>
          <a href="#faq">Questions</a>
          <MotionToggle className={LINK} />
        </nav>
        <address className="col-span-2 md:col-span-1">
          <p className={HEAD}>Contact</p>
          <a href="#reserve">Investment enquiry</a>
          <a href={whatsappHref} data-place="footer" target="_blank" rel="noreferrer">WhatsApp · Kibarer Property</a>
          <a href="mailto:reservations@kclububud.com">Resort reservations</a>
          <a href="https://instagram.com/kclububud" target="_blank" rel="noreferrer">Instagram ↗</a>
          <a href="https://facebook.com/Kclub.Hotel.Ubud" target="_blank" rel="noreferrer">Facebook ↗</a>
          <a href="https://www.youtube.com/channel/UCrMS3ANBOBNea2yU9D-EDxA" target="_blank" rel="noreferrer">YouTube ↗</a>
        </address>
      </div>
      {/* Ends quietly: the brand as in the top bar, and the year */}
      <div className="mt-16 flex items-center justify-between gap-6 border-t border-white/15 py-5">
        <a href="#villa" className="inline-flex items-center min-h-11 text-white text-[21px] leading-none" style={{ fontFamily: 'var(--font-display)' }}>
          <img src="./assets/project/logo-128.webp" alt={brand} width="97" height="128" className="h-16 w-auto" />
        </a>
        <p className="text-[13px] text-white/60 text-right">
          {property.sale && <>Villa and wellness images are concept renders.<br /></>}
          &copy; {new Date().getFullYear()} {brand}
        </p>
      </div>
    </footer>
  )
}
