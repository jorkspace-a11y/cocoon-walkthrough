import { property } from './property'

const [kokoon, elegant] = property.sale!.units

// Plain answers, one fact per sentence, so search engines and AI assistants can quote them as written.
// The page shows them and the build also writes them into the page head as FAQ structured data.
export const faq: { q: string; a: string }[] = [
  {
    q: 'What is Cocoon at K-Club Ubud?',
    a: `Cocoon is a group of 19 one-bedroom villas planned inside K-Club Ubud, a resort in Ubud, Bali. There are two villa types: ${kokoon.total} Kokoon villas and ${elegant.total} Elegant Cocoon villas. K-Club Ubud sells the villas and runs them for guests.`,
  },
  {
    q: 'Where is K-Club Ubud?',
    a: 'K-Club Ubud is in Ubud, Bali, Indonesia. The resort covers 3.4 hectares between rice fields and forest. Akar Restaurant, Mekar Jungle Spa and Kanva Luxury Lodge are part of the resort.',
  },
  {
    q: 'What is the difference between Kokoon and Elegant Cocoon?',
    a: 'Kokoon is 158.4 m² on one level, and its bedroom opens onto the terrace. Elegant Cocoon is 161 m² over two levels on K-Club’s floor plan (its sales page lists 165 m²), with a private bedroom above the lounge. Both have a lounge, kitchen, dining space and bathroom, with a Jacuzzi and ice bath on the deck.',
  },
  {
    q: 'How much does a Cocoon villa cost?',
    a: `K-Club lists Kokoon from ${kokoon.launch} at launch to ${kokoon.delivery} at delivery, and Elegant Cocoon from ${elegant.launch} to ${elegant.delivery}. The price rises each day between launch and delivery. Prices from cocoon.kclububud.com on 17 December 2026. Ask K-Club for today's price.`,
  },
  {
    q: 'Can owners stay in their villa?',
    a: 'Yes. Under the proposed programme, owners reserve an agreed period each year for their own stays. The rest of the time, K-Club rents the villa to resort guests and handles bookings, guest services and upkeep.',
  },
  {
    q: 'What is the wellness at K-Club Ubud?',
    a: 'K-Club plans a four-floor wellness building beside the Cocoon villas. The plans show a pool deck, saunas, steam rooms and cold plunge pools, a cryotherapy cabin, a hyperbaric chamber, a dining room and treatment rooms.',
  },
  {
    q: 'How do I get the documents for a Cocoon villa?',
    a: 'Fill in the enquiry form on this page and K-Club Ubud sends the documents by WhatsApp. You can also message Kibarer Property on WhatsApp at +62 877 0015 1000.',
  },
]
