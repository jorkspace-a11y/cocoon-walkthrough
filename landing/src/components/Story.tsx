import { useState } from 'react'
import { groupId } from '../useScrollRect'
import './Story.css'

const places = [
  ['Cocoon villas',92,20,'cocoon','The planned villas sit at the edge of the estate, facing the trees.'],
  ['Gray Wellness',70,47,'wellness','The proposed four-storey club connects the villas to the pool deck and treatment rooms.'],
  ['Villa area',56,20,'villas','The original villas sit between the rice fields and the forest.'],
  ['Kraton',81,22,'kraton','Kraton sits beside the proposed Cocoon plots.'],
  ['Akar Restaurant',65,38,'akar','The dining room looks out across the forest.'],
  ['Mekar Jungle Spa',73,66,'mekar','The spa brings guests into the trees for their treatments.'],
  ['Kanva Luxury Lodge',47,75,'kanva','Tented lodges offer another way to stay close to the jungle.'],
  ['Invisible Villa',8,90,'invisible','Mirrored walls reflect the foliage around the villa.'],
] as const

const floors = [
  ['Pool deck and thermal circuit','The ground floor brings saunas, steam rooms and cold plunge pools together around a lounge.'],
  ['Nourishment and vitality','The second floor pairs a dining area and juice bar with private consultation spaces.'],
  ['Performance and recovery','Plans include massage rooms, a cryotherapy cabin and a hyperbaric chamber.'],
  ['Diagnostics and aesthetics','Private rooms are planned for thermal mapping, light therapy, dry flotation and facial treatments.'],
]

export function Story(){
  const [active,select]=useState(0)
  const [name,,,photo,description]=places[active]
  return <div className="estate">
    <nav aria-label="Explore K-Club" className="estate-links">
      {Object.entries({story:'Our story','plot-map':'Resort map',units:'Villas',prices:'Prices',wellness:'Biohacking',ownership:'Ownership',reserve:'Enquire'}).map(([id,label])=><a key={id} href={'#'+id}>{label}</a>)}
    </nav>
    <section id="story" className="estate-split">
      <div>

        <h2>The K‑Club <em>story</em></h2>
        <p>K-Club’s founders wanted guests to feel comfortable walking barefoot through the resort. In Ubud, they built the villas among the trees and connected them to Akar Restaurant and Mekar Spa by footpath.</p>
        <p>The 3.4-hectare property became K-Club’s flagship in Bali. The next phase brings two new villa designs to the edge of the rice fields.</p>
        <a href="#plot-map">Walk the grounds ↓</a>
      </div>
      <img width="1440" height="1080" src="./assets/project/resort.webp" alt="The K-Club resort among rice fields and forest in Ubud"/>
    </section>
    <section id="plot-map">

      <h2>Resort <em>master plan</em></h2>
      <div className="estate-map">
        <div className="estate-pins">
          <img src="./assets/project/map.webp" alt="Aerial plan of the resort" loading="lazy"/>
          {places.map(([label,x,y],i)=><button key={label} style={{left:x+'%',top:y+'%'}} aria-pressed={i===active} aria-label={label} onClick={()=>select(i)}>{i+1}</button>)}
        </div>
        <div className="estate-detail">
          <img src={'./assets/project/'+photo+'.webp'} loading="lazy" alt={name}/>
          <div aria-live="polite"><small>0{active+1} / 08 · {active<2?'Planned':'On the grounds'}</small><h3>{name}</h3><p>{description}</p></div>
          <div className="estate-arrows"><button aria-label="Previous landmark" onClick={()=>select((active+7)%8)}>←</button><button aria-label="Next landmark" onClick={()=>select((active+1)%8)}>→</button></div>
        </div>
      </div>
    </section>
    <section id="expansion" className="estate-split">
      <div><h2>The <em>expansion</em></h2></div>
      <div><p>K-Club is planning 19 one-bedroom villas alongside Gray Wellness. A guest staying for a week can fit a swim, a treatment and dinner into each day without arranging transport.</p>

      <a href="#units">Compare the two villas ↓</a></div>
    </section>
  </div>
}

export function Wellness(){
  return <section id="wellness" className="estate estate-split">
    <div><h2>Gray Wellness <em>Biohacking Club</em></h2>
    <p>K-Club plans four floors for the new club, with the pool deck at ground level and private treatment rooms upstairs.</p></div>
    <div>{floors.map(([label,copy],i)=><details key={label} name="floors" open={i===0}>
      <summary>0{i+1}　{label}</summary><p>{copy}</p>
      <a href={'#'+groupId('Level '+(i+1))}>See level {i+1} ↓</a>
    </details>)}</div>
  </section>
}

export function Ownership(){
  return <section id="ownership" className="estate estate-split">
    <div><h2>Villa <em>ownership</em></h2>
    <p>Under the proposed programme, owners reserve an agreed period each year for their own stays. K-Club would handle bookings, guest services and upkeep while the villa is in the rental programme.</p>
    <a href="#reserve">Request the ownership documents ↓</a></div>
    <div>
      <h3>How the projection works</h3>
      <p>K-Club projects a 15% to 16% annual return, assuming wellness guests pay premium nightly rates. Returns are not guaranteed. Ask for the occupancy model, fees, maintenance costs and the effect of owner stays on rental income.</p>
      <h3>Private financing</h3>
      <p>K-Club lists financing for both villas. Confirm the payment schedule, currency, eligibility and owner-use terms in writing.</p>
      <a href="https://cocoon.kclububud.com/#investment-schema" target="_blank" rel="noopener noreferrer">Review K-Club’s investment information ↗</a>
    </div>
  </section>
}
