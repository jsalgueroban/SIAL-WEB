import React,{useId,useLayoutEffect,useRef,useState} from 'react'
import './ScrollingMultiSelect.css'

const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim()

export default function ScrollingMultiSelect({label,options,value,onChange,placeholder='Todas',searchPlaceholder='Buscar',emptyText='Sin coincidencias'}){
 const id=useId()
 const host=useRef(null),trigger=useRef(null),search=useRef(null),viewport=useRef(null),text=useRef(null)
 const [open,setOpen]=useState(false),[query,setQuery]=useState('')
 const [width,setWidth]=useState(0),[above,setAbove]=useState(false)
 const selected=new Set(value)
 const names=new Map(options.map(o=>[o.value,o.label]))
 const labels=value.map(v=>names.get(v)??String(v))
 const summary=labels.join('   ·   ')
 const results=options.filter(o=>normalize(o.label).includes(normalize(query)))
 useLayoutEffect(()=>{
  const measure=()=>setWidth(text.current.scrollWidth>viewport.current.clientWidth+1?text.current.scrollWidth:0)
  const observer=new ResizeObserver(measure)
  observer.observe(viewport.current)
  observer.observe(text.current)
  measure()
  return ()=>observer.disconnect()
 },[summary])
 useLayoutEffect(()=>{
  if(!open)return
  const position=()=>{
   const rect=trigger.current.getBoundingClientRect()
   setAbove(innerHeight-rect.bottom<310&&rect.top>innerHeight-rect.bottom)
  }
  position()
  search.current.focus({preventScroll:true})
  const outside=e=>{if(!host.current.contains(e.target)){setOpen(false);setQuery('')}}
  document.addEventListener('pointerdown',outside)
  window.addEventListener('resize',position)
  return ()=>{document.removeEventListener('pointerdown',outside);window.removeEventListener('resize',position)}
 },[open])
 function close(restore=true){
  setOpen(false);setQuery('')
  if(restore)trigger.current.focus({preventScroll:true})
 }
 function keyDown(e){
  if(e.key==='Escape'&&open){e.preventDefault();e.stopPropagation();close();return}
  if(!['ArrowDown','ArrowUp'].includes(e.key))return
  e.preventDefault()
  if(!open){setOpen(true);return}
  const nodes=[search.current,...host.current.querySelectorAll('input[type=checkbox]:enabled')]
  const pos=nodes.indexOf(e.target)+(e.key==='ArrowDown'?1:-1)
  nodes[(pos+nodes.length)%nodes.length].focus()
 }
 const toggle=v=>onChange(selected.has(v)?value.filter(k=>k!==v):[...value,v])
 const moving=width>0&&value.length>0
 return <div className="sial-scroll-select" ref={host} onKeyDown={keyDown}
  onBlur={e=>{if(e.relatedTarget&&!e.currentTarget.contains(e.relatedTarget))close(false)}}>
  <label htmlFor={id}>{label}</label>
  <div className="sms-control">
   <button type="button" id={id} ref={trigger} aria-expanded={open} aria-controls={open?id+'-panel':undefined}
    aria-label={label+': '+(labels.join(', ')||placeholder)} title={labels.join(', ')||placeholder}
    onClick={()=>open?close():setOpen(true)}>
    <span className="sms-window" ref={viewport} aria-hidden="true">
     <span key={summary} className={'sms-track'+(moving?' moving':'')} style={{animationDuration:Math.max(6,(width+32)/38)+'s'}}>
      <span ref={text}>{summary||placeholder}</span>{moving&&<span>{summary}</span>}
     </span>
    </span>
   </button>

  </div>
  {open&&<div className={'sms-panel'+(above?' above':'')} id={id+'-panel'} role="group" aria-label={label}>
   <input type="search" ref={search} aria-label={searchPlaceholder} placeholder={searchPlaceholder} value={query} onChange={e=>setQuery(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&results.length===1&&!results[0].disabled){e.preventDefault();toggle(results[0].value)}}}/>
   <div className="sms-list">
    {results.map(o=><label key={o.value}><input type="checkbox" checked={selected.has(o.value)} disabled={o.disabled} onChange={()=>toggle(o.value)}/>{o.label}</label>)}
    {!results.length&&<span role="status">{emptyText}</span>}
   </div>
   <div className="sms-footer"><button type="button" disabled={!value.length} onClick={()=>onChange([])}>Limpiar selección</button><button type="button" onClick={()=>close()}>Listo</button></div>
  </div>}
 </div>
}
