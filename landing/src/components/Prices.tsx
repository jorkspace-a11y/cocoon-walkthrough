import {useState,useEffect} from 'react'
import {readListing, type Quote} from '../quote'
import {useGlide} from './redesign/modules'

const source='https://cocoon.kclububud.com/'
export const terms=['Tomorrow','In 7 days','In 1 month','In 6 months','In 1 year']
const key='club-eur-2'
type Data={at:number,units:Record<string,Quote>}
export const eur=(x:number)=>new Intl.NumberFormat('en-IE',{style:'currency',currency:'EUR',maximumFractionDigits:0}).format(x)
function parse(html:string):Data{
  // Inert template: never insert third-party markup or load its images/scripts.
  const template=document.createElement('template')
  template.innerHTML=html
  const root=template.content
  root.querySelectorAll('script,style,noscript').forEach(n=>n.remove())
  const listing=root.querySelector('#collection')
  if(!listing)throw Error('Missing collection')
  const walk=document.createTreeWalker(listing,NodeFilter.SHOW_TEXT)
  const parts=[]
  while(walk.nextNode())parts.push(walk.currentNode.textContent)
  const at=Date.now()
  return {at,units:readListing(parts.join(' '),at)}
}
function cached():Data|null{
  try{
    const data=JSON.parse(localStorage.getItem(key)||'null')
    if(data && data.at<=Date.now() && Date.now()-data.at<86400000 && ['Kokoon','Elegant Cocoon'].every(n=>data.units[n].future.length===5))return data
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
    // K-Club changes its prices at midnight UTC, including on an open tab.
    let id:number
    const schedule=()=>{
      id=window.setTimeout(()=>{
        refresh()
        schedule()
      },Math.min(900000,86400000-Date.now()%86400000))
    }
    schedule()
    document.addEventListener('visibilitychange',refresh)
    window.addEventListener('online',refresh)
    return ()=>{active=false;clearTimeout(id);document.removeEventListener('visibilitychange',refresh);window.removeEventListener('online',refresh)}
  },[])
  return {data,state}
}
export function Prices({data,state,term,choose}:ReturnType<typeof usePrices>&{term:number,choose:(i:number)=>void}){
  const glide=useGlide<HTMLDivElement>()
  return <div id="prices">
    {data&&<div className="periods" role="group" aria-label="Compare asking prices" ref={glide}>
      {[state==='ok'?'Today':'Last price',...terms].map((label,i)=>
        <button key={label} aria-pressed={i===term} onClick={()=>choose(i)}>{label}</button>)}
    </div>}
    <p role="status">{state==='checking'?'Checking K-Club…':state==='offline'?'Live prices unavailable. ':''}
    <a href={source+'#collection'} target="_blank" rel="noreferrer">K-Club ↗</a>
    {data && (state==='ok'?' · Updated ':' · Last verified ')+new Date(data.at).toLocaleString('en-GB',{timeZone:'Asia/Makassar',dateStyle:'medium',timeStyle:'short'})+' Bali time'}</p>
  </div>
}
