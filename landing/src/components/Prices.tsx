import {useState,useEffect} from 'react'

const source='https://cocoon.kclububud.com/'
export const terms=['Tomorrow','In 7 days','In 1 month','In 6 months','In 1 year']
const key='club-eur-1'
type Quote={total:number,sold:number,left:number,price:number,step:number,launch:number,delivery:number,future:number[]}
type Data={at:number,units:Record<string,Quote>}
export const eur=(x:number)=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(x)
function parse(html:string):Data{
  // Inert template: never insert third-party markup or load its images/scripts.
  const template=document.createElement('template')
  template.innerHTML=html
  const root=template.content
  root.querySelectorAll('script,style,noscript').forEach(n=>n.remove())
  function text(node:Node){
    const walk=document.createTreeWalker(node,NodeFilter.SHOW_TEXT)
    const parts=[]
    while(walk.nextNode())parts.push(walk.currentNode.textContent)
    return parts.join(' ').replace(/\s+/g,' ').replace(/,/g,'')
  }
  const all=text(root)
  const listing=root.querySelector('#collection')
  if(!listing || !/Price Kokoon Elegant Cocoon Tomorrow/.test(all))throw Error('Price table changed')
  const rows=text(listing)
  const units:Data['units']={}
  for(const [i,name] of ['Kokoon','Elegant Cocoon'].entries()){
    const pattern=String.raw`(\d+) Units? • (\d+) Sold • (\d+) Available ${name} Today's Price €\s*(\d+) Daily Appreciation \+€\s*(\d+)[^]*?Launch: €\s*(\d+)[^]*?Delivery: €\s*(\d+)`
    const m=rows.match(new RegExp(pattern))
    if(!m)throw Error(name)
    const [total,sold,left,price,step,launch,delivery]=m.slice(1).map(Number)
    const future=terms.map(term=>{
      const pair=all.match(new RegExp(term+String.raw` €\s*(\d+) \| €\s*(\d+)`))
      return Number(pair?.[i+1])
    })
    if(total<1||sold+left!==total||launch<=0||price<launch||price>delivery||
      future.some((v,j)=>!Number.isSafeInteger(v)||v>(delivery)||v<(j?future[j-1]:price)))throw Error('Inconsistent listing')
    units[name]={total,sold,left,price,step,launch,delivery,future}
  }
  return {at:Date.now(),units}
}
function cached():Data|null{
  try{
    const data=JSON.parse(localStorage.getItem(key)||'null')
    if(data && Date.now()-data.at<86400000 && ['Kokoon','Elegant Cocoon'].every(n=>data.units[n].future.length===5))return data
  }catch{ /* storage disabled */ }
  return null
}
export function usePrices(){
  const [data,set]=useState(cached)
  const [state,status]=useState('checking')
  useEffect(()=>{
    let active=true,busy=false
    const refresh=async()=>{
      if(busy||document.hidden)return
      busy=true
      try{
        const response=await fetch(source,{credentials:'omit',cache:'no-store',signal:AbortSignal.timeout(16000)})
        if(!response.ok)throw Error('Unavailable')
        const next=parse(await response.text())
        if(!active)return
        set(next);status('ok')
        try{localStorage.setItem(key,JSON.stringify(next))}catch{/* optional */}
      }catch{
        if(active){set(cached());status('offline')}
      }finally{busy=false}
    }
    refresh()
    const id=setInterval(refresh,900000)
    document.addEventListener('visibilitychange',refresh)
    window.addEventListener('online',refresh)
    return ()=>{active=false;clearInterval(id);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('online',refresh)}
  },[])
  return {data,state}
}
export function Prices({data,state,term,choose}:ReturnType<typeof usePrices>&{term:number,choose:(i:number)=>void}){
  return <div id="prices">
    {data&&<div className="periods" role="group" aria-label="Compare asking prices">
      {[state==='ok'?'Today':'Last price',...terms].map((label,i)=>
        <button key={label} aria-pressed={i===term} onClick={()=>choose(i)}>{label}</button>)}
    </div>}
    <p role="status">{state==='checking'?'Checking K-Club…':state==='offline'?'Live prices unavailable. ':''}
    <a href={source+'#collection'} target="_blank" rel="noreferrer">K-Club ↗</a>
    {data && (state==='ok'?' · Updated ':' · Last verified ')+new Date(data.at).toLocaleString('en-GB',{timeZone:'Asia/Makassar',dateStyle:'medium',timeStyle:'short'})+' Bali time'}</p>
  </div>
}
