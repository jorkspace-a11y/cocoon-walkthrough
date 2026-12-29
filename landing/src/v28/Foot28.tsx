import { whatsappHref } from '../contact'
import MotionToggle from '../components/MotionToggle'
import Waves from './Waves'

// The short footer (V28): one row of links, one row with the year and Reduce motion, on the wave lines.
export default function Foot28() {
  return (
    <footer id="contact" className="v-foot">
      <Waves />
      <div className="v-foot-top">
        <a href="#top" aria-label="K-Club Ubud, back to the top"><img src="./assets/project/logo-128.webp" alt="K-Club Ubud" width="97" height="128" /></a>
        <nav aria-label="Sections">
          <a href="#kokoon">Villas</a><a href="#story">Story</a><a href="#resort">Resort</a><a href="#investment">Investment</a><a href="#questions">Questions</a>
        </nav>
        <nav aria-label="Contact" className="v-foot-right">
          <a href={whatsappHref} data-place="footer" target="_blank" rel="noreferrer">WhatsApp</a>
          <a href="mailto:contact@kibarerproperty.com">Email</a>
          <a href="https://instagram.com/kclububud" target="_blank" rel="noreferrer">Instagram</a>
          <a href="https://facebook.com/Kclub.Hotel.Ubud" target="_blank" rel="noreferrer">Facebook</a>
          <a href="https://www.youtube.com/channel/UCrMS3ANBOBNea2yU9D-EDxA" target="_blank" rel="noreferrer">YouTube</a>
        </nav>
      </div>
      <div className="v-foot-bot">
        <span>&copy; {new Date().getFullYear()} K-Club Ubud</span>
        <MotionToggle className="v-foot-motion" />
      </div>
    </footer>
  )
}
