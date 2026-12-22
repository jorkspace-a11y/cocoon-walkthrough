import { property } from './property'

// Opens a WhatsApp chat with the first line already typed, so the sales team knows the visitor came from this page.
export const whatsappHref = `https://wa.me/${property.booking.whatsapp}?text=${encodeURIComponent(
  'Hello, I saw the Cocoon villas at K-Club Ubud and would like the details.',
)}`
