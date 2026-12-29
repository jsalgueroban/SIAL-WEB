import React,{useState,useRef,useEffect} from 'react'
import {Button,Chip,Pagination} from '@banasandev/banasan-ui'

const fmt=n=>n.toLocaleString('es-CO')
const base=[['id','#',46],['date','Fecha',74],['farm','Finca',158]]
const source=[['code','Código',80],['receipt','Remisión',150],['farmTurn','T. finca',80],['portTurn','T. puerto',86]]
const vehicle=[['plate','Placa',90],['container','Contenedor',142],['seal','Sello',115],['chassis','Chasis',100],['transport','Transporte',120],['driver','Conductor',285],['carrier','Transportador',210],['kind','Tipo de contenedor',174],['seal2','Segundo sello',130]]
const load=[['w20','20 kg',76,true],['w17','17 kg',76,true],['w13','13 kg',76,true]]
const sums=[['pallets','Estibas',82,true],['boxes','Cajas',94,true]]
const times=[['exitPort','Salida puerto',135],['arrival','Llegada finca',127],['cut','Fin de corte',124],['loaded','Fin de carga',124],['departure','Salida finca',124],['port','Llegada puerto',138],['unloaded','Fin descargue',140]]
const origin=[['fruit','Fruta',130],['sector','Sector',140],['company','Razón social',224],['group','Grupo productor',226]]
const value=(r,key)=>key.startsWith('@')?r.q[key.slice(1)]:r[key]
const modes=['General','Por referencia','Horarios','Vista extendida']
import exportWorkbook from './exportWorkbook.js'
export default function Matrix({filterKey,selection,rows,open,weights,dates,date,changeDate,vessel,views,references,children}){
 const [mode,setMode]=useState(0),[wide,setWide]=useState(false),[sort,setSort]=useState(['id',1]),[focus,setFocus]=useState(null),[find,setFind]=useState('')
 const grid=useRef(null),anchor=useRef(null)
 const [range,setRange]=useState(null)
 useEffect(()=>{setRange(null);anchor.current=null},[sort,mode,find,rows])
 function select(i,j,extend){
 const from=extend&&anchor.current?anchor.current:[i,j]
 anchor.current=from
 setRange([Math.min(i,from[0]),Math.max(i,from[0]),Math.min(j,from[1]),Math.max(j,from[1])])
 setFocus({id:pageRows[i].id,key:cols[j][0]})
 }
 useEffect(()=>{const exit=e=>{if(e.key==='Escape'&&!document.querySelector('[role=dialog]'))setWide(false)}
 window.addEventListener('keydown',exit);return()=>window.removeEventListener('keydown',exit)},[])
 useEffect(()=>{grid.current?.scrollTo(0,0);setFocus(null)},[mode,find,date,rows.length,Boolean(references)])
 const selectionKey=JSON.stringify(selection)
 useEffect(()=>{
  if(selection.length){setMode(1);setFind('');setSort(['id',1]);setFocus(null);grid.current?.scrollTo(0,0)}
 },[selectionKey])
 const names=new Map(selection.map(code=>[code,0]))
 const data=rows.map(r=>{
 const q={}
 for(const [k,n] of r.products){q[k]=(q[k]||0)+n;names.set(k,(names.get(k)||0)+n)}
 return {...r,q}
 })
 const productGroups=[20,17,13,null].map(w=>[w?w+' kg · Referencias':'Sin peso en cabecera',Array.from(names.keys()).filter(k=>(weights[k]??null)===w&&k.toLowerCase().includes(find.toLowerCase())).sort((a,b)=>names.get(b)-names.get(a)).map(k=>['@'+k,k,Math.max(112,k.length*8+34),true]),'ref'])
 const groups=[['Origen',base,'fixed']]
 const sumFields=selection.length?[['pallets','Estibas de carga',148,true],sums[1]]:sums
 const add=(title,cols,tone)=>groups.push([title,cols,tone])
 if(mode===0){
 add('Despacho',[source[1],vehicle[0],vehicle[1]],'log')
 add('Cajas por peso',rows.some(r=>r.unknown)?[...load,['unknown','Sin peso',100,true]]:load,'kg')
 add('Totales',sumFields,'sum')
 add('Información de carga',[origin[0],...source.slice(2),...vehicle.slice(2)],'log')
 }else if(mode===1){
 add('Totales',sumFields,'sum');groups.push(...productGroups)
 }else if(mode===2){
 add('Vehículo',vehicle.slice(0,2),'log');add('Tiempos de operación',times,'kg');add('Turnos',source.slice(2),'log');add('Totales',sumFields,'sum')
 }else{
 add('Identificación',source,'log');add('Transporte',vehicle,'kg');add('Producción',[...origin,['production','Semana producción',165],['transfer','Traslado',118],['modality','Modalidad',145]],'log')
 if(!selection.length)add('Carga',[['long20','Larga 20 kg',132],['short20','Corta 20 kg',132],['equiv20','Total 20 kg',132],['net','Peso neto',126],['gross','Peso bruto',126]],'kg');add('Horarios',times,'kg');groups.push(...productGroups);add('Cajas por peso',rows.some(r=>r.unknown)?[...load,['unknown','Sin peso',100,true]]:load,'kg');add('Totales',sumFields,'sum')
 }
 const dialog=useRef(null)
 const [prefs,setPrefs]=useState(()=>{try{return JSON.parse(localStorage.getItem('sial.manifiesto.columnas.v1'))||{}}catch{return {}}})
 const [temporary,setTemporary]=useState(false)
 const hidden=Array.isArray(prefs[mode])?prefs[mode].filter(k=>!selection.includes(k.slice(1))):[]
 function save(next){
 const updated={...prefs,[mode]:next}
 setPrefs(updated);setFocus(null);setRange(null);anchor.current=null
 try{localStorage.setItem('sial.manifiesto.columnas.v1',JSON.stringify(updated))}catch{setTemporary(true)}
 }
 const visible=groups.map(([title,cc,tone])=>[title,cc.filter(c=>tone==='fixed'||!hidden.includes(c[0])),tone])
 const cols=visible.flatMap(g=>g[1])
 const [key,dir]=cols.some(c=>c[0]===sort[0])?sort:['id',1]
 if(cols.some(c=>c[0]===key))data.sort((a,b)=>{
 const x=value(a,key),y=value(b,key)
 return dir*(typeof x==='number'||typeof y==='number'?(x||0)-(y||0):String(x??'').localeCompare(String(y??''),'es',{numeric:true}))
 })
 const [busy,setBusy]=useState(false),[failure,setFailure]=useState(false)
 async function download(){
 setBusy(true);setFailure(false)
 try{
 if(references){
 const fields=[['name','Referencia',205],['count','Registros',112],['boxes','Cajas',110,true],['share','Participación',128]]
 await exportWorkbook([['Distribución por referencia',fields,'fixed']],references,'Referencias',(r,k)=>k==='share'?r.share/100:r[k],[])
 }else await exportWorkbook(visible,data,modes[mode],value,totals)
 }
 catch(error){console.error(error);setFailure(true)}
 finally{setBusy(false)}
 }
 const totals=cols.map(([k,,,sum])=>sum?data.reduce((n,r)=>n+(value(r,k)||0),0):null)
 const [page,setPage]=useState(1),[size,setSize]=useState(20)
 const current=Math.min(page,Math.max(1,Math.ceil(data.length/size)))
 const pageRows=data.slice((current-1)*size,current*size)
 useEffect(()=>setPage(1),[filterKey,sort,mode,find,Boolean(references)])
 useEffect(()=>{
  setRange(null);anchor.current=null;setFocus(null)
  if(grid.current)grid.current.scrollTop=0
 },[current,size,filterKey,sort])
 const block=range?pageRows.slice(range[0],range[1]+1).map(r=>cols.slice(range[2],range[3]+1).map(c=>value(r,c[0])??'')):[]
 const many=block.length>1||block[0]?.length>1
 const cells=block.flat()
 function copy(e){
 if(!cells.length)return
 e.preventDefault()
 e.clipboardData.setData('text/plain',block.map(row=>row.join('\\t')).join('\\n'))
 }
 const selected=pageRows.find(r=>r.id===focus?.id)
 const selectedCol=cols.find(c=>c[0]===focus?.key)
 function move(e,i,j){
 const d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowRight:[0,1],ArrowLeft:[0,-1]}[e.key]
 if(e.key==='Enter')open(pageRows[i])
 if(!d)return
 e.preventDefault()
 const target=grid.current.querySelector('tbody').rows[i+d[0]]?.cells[j+d[1]]
 if(target){select(i+d[0],j+d[1],e.shiftKey);target.focus({preventScroll:true});target.scrollIntoView({block:'nearest',inline:'nearest'})}
 }
 const rail=useRef(null)
 useEffect(()=>{
 const el=grid.current,slider=rail.current
 if(!el||!slider)return
 const sync=()=>{
 slider.max=String(Math.max(0,el.scrollWidth-el.clientWidth))
 slider.value=String(el.scrollLeft)
 slider.parentElement.hidden=Number(slider.max)===0
 }
 const observer=new ResizeObserver(sync)
 observer.observe(el);observer.observe(el.querySelector('table'))
 el.addEventListener('scroll',sync);sync()
 return ()=>{observer.disconnect();el.removeEventListener('scroll',sync)}
 },[Boolean(references)])
 const header=<div className="manifest-bar">{vessel}<div className="export-action"> <Button variant="outlined" disabled={!data.length||busy} onClick={download}><svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M10 2v10m-4-4 4 4 4-4M3 12v5h14v-5"/></svg>{busy?'Preparando Excel…':'Exportar a Excel'}</Button>
 {failure&&<span role="alert">No se pudo generar el Excel. Intenta de nuevo.</span>}
</div></div>
 if(references)return <>{header}<div className="tools">{views}<Chip tone="info">{references.length} {references.length===1?'referencia':'referencias'}</Chip></div>{children}</>
 return <>{header}<div className={'book'+(wide?' expanded':'')}>
 <div className="tools">{views}


 {!selection.length&&(mode===1||mode===3)&&<input className="find" aria-label="Filtrar columnas de referencia" placeholder="Buscar columna…" value={find} onChange={e=>setFind(e.target.value)}/>}
 <div className="flow-actions">
 <Chip tone="info">{fmt(data.length)} {data.length===1?'registro':'registros'}</Chip>
  <div className="flow-modes" role="group" aria-label="Visualización del manifiesto">{modes.map((m,i)=><button key={m} aria-pressed={mode===i} onClick={()=>{setMode(i);setSort(['id',1]);setFind('')}}>{m}</button>)}</div>
 <button type="button" className="flow-columns" aria-haspopup="dialog" onClick={()=>dialog.current.showModal()}>
 <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="2" y="3" width="16" height="14" rx="2"/><path d="M7 3v14M13 3v14"/></svg>
 Columnas {cols.length}/{groups.reduce((n,g)=>n+g[1].length,0)}
 </button>
 <button type="button" className="flow-expand" aria-label={wide?'Restaurar matriz':'Ampliar matriz'} title={wide?'Restaurar matriz':'Ampliar matriz'} aria-pressed={wide} onClick={()=>setWide(!wide)}>
 <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d={wide?'M9 3v6H3M15 3v6h6M3 15h6v6M21 15h-6v6':'M4 10V4h6M14 4h6v6M4 14v6h6M14 20h6v-6'}/></svg>
 </button></div>
 <dialog className="col-picker" ref={dialog} aria-label="Seleccionar columnas" onKeyDown={e=>e.stopPropagation()}>
 <div className="col-title"><h2>Columnas · {modes[mode]}</h2><Chip tone="info">{cols.length} visibles</Chip></div>
 <div className="col-options">{groups.filter(g=>g[1].length).map(([title,cc,tone])=><fieldset key={title}><legend>{title}</legend>{cc.map(([id,name])=><label key={id}><input type="checkbox" disabled={tone==='fixed'||selection.includes(id.slice(1))} checked={tone==='fixed'||!hidden.includes(id)} onChange={()=>save(hidden.includes(id)?hidden.filter(x=>x!==id):[...hidden,id])}/>{name}{tone==='fixed'&&' · Fija'}</label>)}</fieldset>)}</div>
 <div className="col-foot"><Button variant="ghost" onClick={()=>save([])}>Mostrar todas</Button><Button variant="ghost" onClick={()=>{save([]);setSort(['id',1]);setFind('')}}>Restablecer vista</Button><Button onClick={()=>dialog.current.close()}>Listo</Button></div>
 </dialog>
 {temporary&&<small>Preferencias temporales</small>}


 </div>
 <div className="sheets">{['',...dates].map(d=><button key={d} onClick={()=>changeDate(d)} aria-pressed={(date||'')===d}>{d||'Semana 38'}</button>)}</div>
 <div className="formula"><b>{many?cells.length+' celdas':selected&&selectedCol?'Fila '+selected.id:modes[mode]}</b><span>{many?'Ctrl + C para copiar a Excel':selected&&selectedCol?selectedCol[1]+'  ·  '+(value(selected,selectedCol[0])??'Sin dato'):find&&!cols.some(c=>c[0].startsWith('@'))?'Ninguna referencia coincide':'Mayús + clic para seleccionar un rango · Ctrl + C para copiar · Clic en finca para abrir la carga.'}</span>{selected&&<button onClick={()=>open(selected)}>Ver detalle ›</button>}</div>
 <div className="matrix-rail">
 <button type="button" aria-label="Desplazar a la izquierda" onClick={()=>grid.current.scrollBy({left:-320})}>‹</button>
 <input ref={rail} type="range" min="0" defaultValue="0" aria-label="Desplazamiento horizontal" onInput={e=>{grid.current.scrollLeft=Number(e.target.value)}}/>
 <button type="button" aria-label="Desplazar a la derecha" onClick={()=>grid.current.scrollBy({left:320})}>›</button>
 </div>
 <div className="sheet" onCopy={copy} ref={grid} tabIndex={0} role="region" aria-label="Matriz del manifiesto">
 <table aria-label={modes[mode]} style={{width:cols.reduce((s,c)=>s+c[2],0),minWidth:"100%"}}>
 <colgroup>{cols.map((c,i)=><col key={c[0]} style={{width:i<3||(!c[0].startsWith("@")&&i!==cols.length-1)?c[2]:undefined}}/>)}</colgroup>
 <thead><tr>{visible.filter(g=>g[1].length).map(([title,cc,tone])=><th key={title} scope="colgroup" className={tone} colSpan={cc.length}>{title}</th>)}</tr>
 <tr>{cols.map(([k,label])=><th key={k} scope="col" aria-sort={key!==k?'none':dir===1?'ascending':'descending'}><button onClick={()=>setSort([k,key===k?-dir:1])}>{label}<span>{key===k?(dir===1?'↑':'↓'):'↕'}</span></button></th>)}</tr></thead>
 <tbody>{pageRows.map((r,i)=><tr key={r.id} className={(i&&r.date!==pageRows[i-1].date?'day ':'')+(selected===r?'chosen':'')}>{cols.map(([k,label,w,sum],j)=>{
 const v=value(r,k),active=selected===r&&focus?.key===k
 return <td key={k} title={String(v??'')} tabIndex={active||(!selected&&i===0&&j===0)?0:-1} onMouseDown={e=>{if(e.shiftKey)e.preventDefault();select(i,j,e.shiftKey);if(e.shiftKey)e.currentTarget.focus({preventScroll:true})}} onFocus={e=>{if(!anchor.current&&e.target===e.currentTarget)select(i,j,false)}} onKeyDown={e=>move(e,i,j)} onDoubleClick={()=>open(r)} className={(sum?'numeric ':'')+(k==='boxes'?'strong ':k.startsWith('@')&&v?'quantity ':'')+(active?'cursor ':'' )+(range&&i>=range[0]&&i<=range[1]&&j>=range[2]&&j<=range[3]?'picked':'')}>
 {k==='farm'?<button onClick={()=>open(r)}>{v}</button>:sum?v?fmt(v):'':v??'—'}</td>
 })}</tr>)}</tbody>
 <tfoot><tr>{cols.map(([k],i)=><td key={k} className="numeric">{i===2?'Total filtrado':i===0?data.length:totals[i]!==null?fmt(totals[i]):''}</td>)}</tr></tfoot>
 </table>{!data.length&&<p className="empty">Sin resultados. Ajusta la búsqueda o limpia los filtros.</p>}
 </div>

 <div className="matrix-pagination">
 <Pagination page={current} pageSize={size} total={data.length} pageSizeOptions={[5,10,20,50,100]} onPageChange={setPage} onPageSizeChange={s=>{setSize(s);setPage(1)}} label="registros"/>
 </div>
 </div></>
}
