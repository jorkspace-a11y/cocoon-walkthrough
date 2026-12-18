import {useRef,useState,useLayoutEffect} from 'react'

export default function Choice({label,name,items,value,onChange,placeholder}:{placeholder?:string,label:string,name:string,items:string[],value?:string,onChange?:(s:string)=>void}){
  const [local,set]=useState(placeholder ?? items[0])
  const selected=value||local
  const [open,toggle]=useState(false)
  const trigger=useRef<HTMLButtonElement>(null)
  const list=useRef<HTMLDivElement>(null)
  function focus(i:number){
    list.current?.querySelectorAll('button')[(i+items.length)%items.length]?.focus({preventScroll:true})
  }
  useLayoutEffect(()=>{
    if(!open)return
    focus(Math.max(0,items.indexOf(selected)))
    const el=list.current!
    const rect=el.getBoundingClientRect()
    if(rect.bottom>innerHeight-12)el.scrollIntoView({block:'center',behavior:'instant'})
  },[open])

  function close(){toggle(false);trigger.current?.focus()}
  return <div className="choice" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))toggle(false)}}
    onKeyDown={e=>{
      if(e.key==='Escape'){close();return}
      if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){
        e.preventDefault()
        const i=open?Number((e.target as HTMLElement).dataset.index||0):items.indexOf(selected)
        if(!open){toggle(true);return}
        focus(e.key==='Home'?0:e.key==='End'?items.length-1:i+(e.key==='ArrowDown'?1:-1))
      }
    }}>
    <input type="hidden" name={name} value={items.includes(selected) ? selected : ''}/>
    <button ref={trigger} type="button" aria-expanded={open} aria-controls={name+'-options'} onClick={()=>{toggle(!open)}}>
      <span>{label}</span>{selected}
      <svg width="16" height="10" viewBox="0 0 16 10" aria-hidden="true"><path d="M1 1l7 7 7-7" stroke="currentColor" fill="none"/></svg>
    </button>
    <div ref={list} id={name+'-options'} hidden={!open} role="group" aria-label={label}>
      {items.map((item,i)=><button key={item} type="button" data-index={i} aria-pressed={item===selected}
        onMouseDown={e=>e.preventDefault()} onClick={()=>{set(item);onChange?.(item);close()}}>{item}</button>)}
    </div>
  </div>
}
