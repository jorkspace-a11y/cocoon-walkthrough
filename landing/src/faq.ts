import { property } from './property'

const [kokoon, elegant] = property.sale!.units

// Plain answers, one fact per sentence, so search engines and AI assistants can quote them as written.
// The page shows them and the build also writes them into the page head as FAQ structured data.
// V28 (29 Dec 2026): the client asked for longer answers and for the payment plan first. The plan comes from the
// sales team's financing brochure of 17 Dec 2026; the 10% to 18% range was set by the client.
export const faq: { q: string; a: string }[] = [
  {
    q: 'How does the payment plan work?',
    a: 'You pay a down payment of €250,000 to €300,000. The rest of the price is a balance at 0% interest, with no bank loan. Once your villa opens to guests, you receive €1,000 a month and the rest of its net rental income goes toward the balance. When the balance is paid, the full net rental income is yours. The investment scheme above shows how many months that takes for each villa, down payment and projected return. The financing agreement sets the share of income, the fees and what happens if the villa earns less than planned.',
  },
  {
    q: 'What is Cocoon at K-Club Ubud?',
    a: `Cocoon is a group of 19 one-bedroom villas planned inside K-Club Ubud, a resort in Ubud, Bali. There are two villa types: ${kokoon.total} Kokoon villas on one level and ${elegant.total} Elegant Cocoon villas on two levels. Each villa has a lounge, a kitchen, a dining space, a bathroom and a timber deck with a Jacuzzi and an ice bath. K-Club Ubud sells the villas and runs them for guests.`,
  },
  {
    q: 'How much does a Cocoon villa cost?',
    a: `K-Club lists Kokoon from ${kokoon.launch} at launch to ${kokoon.delivery} at delivery, and Elegant Cocoon from ${elegant.launch} to ${elegant.delivery}. The price rises each day between launch and delivery, so an early buyer pays less. The investment scheme on this page reads today's price from K-Club's listing when you open it. Prices from cocoon.kclububud.com on 17 December 2026. Ask K-Club for today's price before you decide.`,
  },
  {
    q: 'What is the difference between Kokoon and Elegant Cocoon?',
    a: 'Kokoon is 158.4 m² on one level. It has a 40.7 m² living, dining and kitchen room, a 28.5 m² bedroom, a 12.3 m² bathroom and a foyer, and the bedroom opens onto the deck. Elegant Cocoon is 161 m² over two levels. The 50 m² lounge is on the ground floor. Timber stairs hung on ropes lead up to a 54.2 m² bedroom and a 20 m² bathroom with a freestanding stone bath. Both have a Jacuzzi and an ice bath on the deck.',
  },
  {
    q: 'Is the return guaranteed?',
    a: 'No. A projected return of 10% to 18% a year is an estimate, not a promise. The income of a villa depends on the nights booked, the nightly rate and the running costs of the resort. The investment scheme takes the price of the villa times the return you choose as its net rental income for a year. The financing agreement sets what you receive each month and what happens in a year when the villa earns less.',
  },
  {
    q: 'Where is K-Club Ubud?',
    a: 'K-Club Ubud is in Ubud, Bali, Indonesia. The resort covers 3.4 hectares between rice fields and forest. Akar Restaurant, Mekar Jungle Spa, Kraton, Kanva Luxury Lodge and the Invisible Villa are part of the resort, and footpaths join them to the yoga shala and the villa area.',
  },
  {
    q: 'What is the wellness at K-Club Ubud?',
    a: 'K-Club plans a four-floor wellness building beside the Cocoon villas. The plans show a pool deck, saunas, steam rooms and cold plunge pools, a cryotherapy cabin, a hyperbaric chamber, a dining room and treatment rooms.',
  },
  {
    q: 'How do I get the documents for a Cocoon villa?',
    a: 'Fill in the enquiry form on this page and K-Club Ubud sends the documents by WhatsApp. Choose the villa, when you plan to buy and the currency of the documents. You can also message Kibarer Property on WhatsApp at +62 877 0015 1000 or write to contact@kibarerproperty.com.',
  },
]
