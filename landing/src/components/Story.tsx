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
      {Object.entries({story:'Our story','plot-map':'Resort map',units:'Villas',wellness:'Gray Wellness',ownership:'Ownership',reserve:'Enquire'}).map(([id,label])=><a key={id} href={'#'+id}>{label}</a>)}
    </nav>
    <section id="story" className="estate-split">
      <div>
        <small>Our story · Ubud, Bali</small>
        <h2>How K‑Club <em>began.</em></h2>
        <p>At K-Club Ubud, the walk from your villa to lunch takes you through the trees. K-Club’s founders wanted guests to feel at home walking barefoot through the resort. They designed the villas, restaurant and spa around the forest.</p>
        <p>Ubud became K-Club’s flagship. Across Bali, the team has carried the same idea into each property, choosing the setting first and shaping the buildings around it.</p>
        <a href="#plot-map">Walk the grounds ↓</a>
      </div>
      <img width="1440" height="1080" src="./assets/project/resort.webp" alt="The K-Club resort among rice fields and forest in Ubud"/>
    </section>
    <section id="plot-map">
      <small>The estate · 3.4 hectares</small>
      <h2>Find your way <em>around.</em></h2>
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
      <div><small>The expansion</small><h2>Room for a <em>longer stay.</em></h2></div>
      <div><p>K-Club is planning 19 one-bedroom villas alongside Gray Wellness. A guest staying for a week can fit a swim, a treatment and dinner into each day without arranging transport.</p>
      <p>K-Club expects longer stays and repeat visits to support demand throughout the year. Guests may also spend more on meals and treatments during their stay. These are assumptions behind the expansion.</p>
      <a href="#units">Compare the two villas ↓</a></div>
    </section>
  </div>
}

export function Wellness(){
  return <section id="wellness" className="estate estate-split">
    <div><small>Planned wellness club</small><h2>A day at <em>Gray Wellness.</em></h2>
    <p>Start at the pool and follow the plans upstairs. Each level serves a different part of a guest’s day.</p></div>
    <div>{floors.map(([label,copy],i)=><details key={label} name="floors" open={i===0}>
      <summary>0{i+1}　{label}</summary><p>{copy}</p>
      <a href={'#'+groupId('Level '+(i+1))}>See level {i+1} ↓</a>
    </details>)}</div>
  </section>
}

export function Ownership(){
  return <section id="ownership" className="estate estate-split">
    <div><small>Villa ownership</small><h2>Staying here <em>as an owner.</em></h2>
    <p>Under the proposed programme, owners reserve an agreed period each year for their own stays. K-Club would handle bookings, guest services and upkeep while the villa is in the rental programme.</p>
    <a href="#reserve">Request the ownership documents ↓</a></div>
    <div>
      <h3>How the projection works</h3>
      <p>K-Club projects a 15–16% annual return, assuming wellness guests pay premium nightly rates. Returns are not guaranteed. Ask for the occupancy model, fees, maintenance costs and the effect of owner stays on rental income.</p>
      <h3>Private financing</h3>
      <p>K-Club lists financing for both villas. Confirm the payment schedule, currency, eligibility and owner-use terms in writing.</p>
      <a href="https://cocoon.kclububud.com/#investment-schema" target="_blank" rel="noopener noreferrer">Review K-Club’s investment information ↗</a>
    </div>
  </section>
}
