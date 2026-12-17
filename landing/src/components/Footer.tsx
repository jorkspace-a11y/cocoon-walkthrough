import { roomId } from '../film'
import { property } from '../property'
import { stops } from '../sample'

const { brand, villa, contact, booking } = property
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
        <div>
          <p className={HEAD}>Contact</p>
          <address className="mt-2 flex flex-col not-italic">
            {booking.whatsapp && (
              <a className={LINK} href={`https://wa.me/${booking.whatsapp}`} target="_blank" rel="noopener noreferrer">WhatsApp</a>
            )}
            {contact.email && <a className={LINK} href={`mailto:${contact.email}`}>{contact.email}</a>}
            {contact.instagram && <a className={LINK} href={contact.instagram} target="_blank" rel="noopener noreferrer">Instagram</a>}
          </address>
        </div>
        <div className="col-span-2 md:col-span-1">
          <p className={HEAD}>The villa</p>
          <p className="mt-2 text-[15px] leading-8 text-white/90">
            {villa}
            {contact.address && <><br />{contact.address}</>}
          </p>
        </div>
      </div>
      {/* Ends quietly: the brand as in the top bar, and the year */}
      <div className="mt-16 flex items-center justify-between gap-6 border-t border-white/15 py-5">
        <a href="#villa" className="inline-flex items-center min-h-11 text-white text-[21px] leading-none" style={{ fontFamily: 'var(--font-display)' }}>
          <img src="./assets/project/logo.png" alt={brand} width="360" height="475" className="h-16 w-auto" />
        </a>
        <p className="text-[13px] text-white/60">&copy; {new Date().getFullYear()} {brand}</p>
      </div>
    </footer>
  )
}
