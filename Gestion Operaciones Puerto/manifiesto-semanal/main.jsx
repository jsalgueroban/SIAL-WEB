import ScrollingMultiSelect from './ScrollingMultiSelect.jsx'
import React,{useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Button,IconButton,HelpTooltip,Notice,KeyValueGrid,Chip,Card,Table,Pagination,Drawer,TextInput,SelectInput,SearchSelectInput,FilterToolbar} from '@banasandev/banasan-ui'
import {SialChartPanel} from '@banasandev/banasan-ui/charts'
import '@banasandev/banasan-ui/style.css'
import Matrix from './Matrix.jsx'

const data=window.manifestData?.rows||[]
const fmt=n=>n.toLocaleString('es-CO')
const norm=s=>String(s??'').toUpperCase().normalize('NFD').replace(/[\u0300-\u036f\s-]/g,'')
const distinct=(a,k)=>[...new Set(a.map(r=>r[k]).filter(Boolean))].sort()
const total=(a,k='boxes')=>a.reduce((n,r)=>n+(r[k]||0),0)
const referenceOptions=[...Array.from(new Set(data.flatMap(row=>row.products.map(([code])=>code)))).sort((a,b)=>a.localeCompare(b,'es',{numeric:true})).map(value=>({value,label:value}))]
const farms=distinct(data,'code').map(value=>({value,label:data.find(r=>r.code===value).farm+' · '+value})).sort((a,b)=>a.label.localeCompare(b.label))
async function loadFarms({query,page,pageSize}){
 const list=farms.filter(f=>norm(f.label).includes(norm(query)))
 return {options:list.slice((page-1)*pageSize,page*pageSize),total:list.length}
}
const col=(key,header,render=r=>r[key],align='left')=>({key,header,render,align,sortable:true})
const number=(key,label)=>col(key,label,r=>fmt(r[key]??0),'right')
const line=(title,sub)=><div className="cell"><strong>{title}</strong><small>{sub}</small></div>
const records=[col('date','Fecha'),col('farm','Finca',r=>line(r.farm,r.code)),col('receipt','Remisión'),col('plate','Vehículo',r=>line(r.plate,r.container||'Camión')),col('fruit','Fruta',r=><Chip tone={r.fruit==='Sin clasificar'?'warning':r.fruit==='Orgánica'?'success':'info'}>{r.fruit}</Chip>),number('pallets','Estibas'),number('boxes','Cajas')]
const references=[col('name','Referencia'),number('count','Registros'),number('boxes','Cajas'),col('share','Participación',r=>fmt(+r.share.toFixed(2))+' %','right')]
const days=[col('date','Fecha'),number('count','Registros'),number('truck','Cajas en camión'),number('sea','Cajas en contenedor'),number('boxes','Total cajas')]
function Facts({items}){
 return <KeyValueGrid variant="plain" columns={2} items={Object.entries(items).map(([label,value])=>({label,value:value??'—'}))}/>
}
function Detail({r,close}){
 return <Drawer show={!!r} onClose={close} title="Detalle de carga" subtitle={r?'Remisión '+r.receipt+' · Fila '+r.id:''} width="540px">{r&&<div className="manifest-detail">
 <section><h2>{r.farm} · {r.code}</h2>
 <Facts items={{'Fecha':r.date+'/2026','Sector':r.sector,'Tipo de fruta':r.fruit,'Estibas':fmt(r.pallets)}}/>
 {r.fruit==='Sin clasificar'&&<Notice variant="warning">El manifiesto registra 0 como tipo de fruta. Revisa el dato en origen.</Notice>}</section>
 <section><h2>Transporte</h2>
 <Facts items={{'Tipo':r.transport,'Placa':r.plate,...(r.container?{'Contenedor':r.container,'Sello':r.seal,'Chasis':r.chassis}:{}),'Transportador':r.carrier,'Conductor':r.driver}}/></section>
 <section><h2>Turnos y horarios</h2>
 <Facts items={{'Turno en finca':r.farmTurn,'Turno en puerto':r.portTurn,'Llegada a finca':r.arrival,'Salida de finca':r.departure,'Llegada a puerto':r.port}}/></section>
 <section><h2>Referencias <Chip tone="info">{fmt(r.boxes)} cajas</Chip></h2>
 <Table minWidth="0px" columns={[col('name','Referencia'),number('boxes','Cajas')].map(c=>({...c,sortable:false}))} data={r.products.map(([name,boxes],id)=>({name,boxes,id}))} rowKey={x=>x.id} striped/>
 </section></div>}</Drawer>
}
const archive='38 · 2026'
function currentWeek(){
 const day=new Date(new Intl.DateTimeFormat('sv-SE',{timeZone:'America/Bogota'}).format(new Date())+'T00:00:00Z')
 day.setUTCDate(day.getUTCDate()+4-(day.getUTCDay()||7))
 const year=day.getUTCFullYear()
 return Math.floor((day-Date.UTC(year,0,1))/604800000)+1+' · '+year
}
function Metrics({rows,dark}){
 const [byFruit,setByFruit]=useState(false)

 const palette=dark?['#62b4ff','#53cfc8','#f5bd60']:['#005ca8','#008579','#c48619']
 const key=byFruit?'fruit':'transport'
 const categories=(byFruit?['Convencional','Orgánica','Sin clasificar']:['Contenedor','Camión']).filter(name=>rows.some(r=>r[key]===name))
 const distribution={categories:categories.map((label,i)=>({id:label,label,color:palette[i]})),series:[{id:'registros',label:'Registros',color:palette[0],values:categories.map(name=>rows.filter(r=>r[key]===name).length)}]}
 const weights=['w20','w17','w13',...(rows.some(r=>r.unknown)?['unknown']:[])]
 const comparison={categories:weights.map(id=>({id,label:id==='unknown'?'Sin peso':id.slice(1)+' kg'})),series:['Contenedor','Camión'].map((name,i)=>({id:name,label:name,color:palette[i],values:weights.map(w=>total(rows.filter(r=>r.transport===name),w))}))}
 const settings={motion:false,labels:false,valueAxisMinInterval:1}
 return <section className="manifest-summary" aria-label="Resumen de carga">
 {rows.length>0&&<div className="matrix-metrics">
 <div className="matrix-distribution">
 <div className="matrix-switch" role="group" aria-label="Distribuir registros por">{['Transporte','Fruta'].map((name,i)=><Button key={name} variant={byFruit===Boolean(i)?'filled':'outlined'} aria-pressed={byFruit===Boolean(i)} onClick={()=>setByFruit(Boolean(i))}>{name}</Button>)}</div>
 <SialChartPanel key={key+dark} kind="donut" title="Registros" description="Total filtrado" label={'Registros por '+(byFruit?'fruta':'transporte')} height={174} data={distribution} settings={settings}/>
 </div>
 <div className="matrix-pallets">
 <SialChartPanel key={String(dark)} kind="grouped" title="Cajas por peso" description="Contenedor y camión" label="Cantidad de cajas por peso y tipo de transporte" height={174} summary={{value:fmt(total(rows)),label:'cajas'}} data={comparison} showLegendValues settings={{...settings,categoryLabelInterval:0}}/>
 </div>
 </div>}
 </section>
}
function DailySummary({daily,dark,mobile,openDay}){
 const [sort,setSort]=useState({key:'date',direction:'asc'})
 const categories=daily.map(r=>({id:r.date,label:r.date}))
 const colors=dark?['#62b4ff','#53cfc8']:['#005ca8','#008579']
 const boxes={categories,series:['sea','truck'].map((key,i)=>({id:key,label:i?'Camión':'Contenedor',color:colors[i],values:daily.map(r=>r[key])}))}
 const counts={categories,series:[{id:'count',label:'Registros',color:colors[0],values:daily.map(r=>r.count)}]}
 const settings={motion:false,labels:false,valueAxisMinInterval:1,categoryLabelInterval:0}
 const ordered=[...daily].sort((a,b)=>String(a[sort.key]).localeCompare(String(b[sort.key]),'es',{numeric:true})*(sort.direction==='asc'?1:-1))
 return <>
 <div className="daily-plots">
 <SialChartPanel title="Cajas por día" description="Por tipo de transporte" kind="stacked" label="Cajas por fecha y transporte" data={boxes} height={190} settings={settings} showLegendValues/>
 <SialChartPanel title="Registros por día" description="Filas del manifiesto" kind={daily.length>1?"line":"grouped"} label="Registros por fecha" data={counts} height={190} settings={{...settings,labels:true}} showLegendValues/>
 </div>
 <Card className="daily-values">
 <div className="manifest-section"><h2>Detalle por fecha</h2><Chip tone="info">{daily.length} {daily.length===1?'fecha':'fechas'}</Chip></div>
 {mobile?daily.map(r=><article key={r.date}><strong>{r.date} · {fmt(r.boxes)} cajas</strong><p>{r.count} registros · {fmt(r.sea)} en contenedor · {fmt(r.truck)} en camión</p><Consult label={r.date} onClick={()=>openDay(r.date)}/></article>):
 <Table columns={days} data={ordered} rowKey={r=>r.date} striped minWidth="680px" sort={sort} onSortChange={setSort} actionsHeader="Consulta" actions={r=><Consult label={r.date} onClick={()=>openDay(r.date)}/>}/>}
 </Card></>
}
function Consult({label,onClick}){
 return <IconButton className="consult-row" variant="outlined" aria-label={'Consultar '+label} title={'Consultar '+label} onClick={onClick}>
 <svg width="18" height="18" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.8" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>
 </IconButton>
}
function selectProducts(rows,selection){
 if(!selection.length)return rows
 const codes=new Set(selection)
 return rows.flatMap(row=>{
  const products=row.products.filter(([code])=>codes.has(code))
  if(!products.length)return []
  const weights={w20:0,w17:0,w13:0,unknown:0}
  let boxes=0
  for(const [code,n] of products){
   const kg=window.manifestData.weights[code]
   weights[kg?'w'+kg:'unknown']+=n
   boxes+=n
  }
  return [{...row,...weights,products,boxes}]
 })
}
function App(){
 const [today]=useState(currentWeek)
 const [week,setWeek]=useState(today)
 const [dailyView,setDailyView]=useState(false)
 const [showCharts,setShowCharts]=useState(false)
 const available=week===archive
 const weeks=[...new Set([today,archive])].map(value=>({value,label:'Semana '+value}))
 function changeWeek(v){setShowCharts(false);setWeek(v);setFilters({});switchTo(0)}
 const [mobile,setMobile]=useState(innerWidth<760)
 React.useEffect(()=>{const resize=()=>setMobile(innerWidth<760);window.addEventListener('resize',resize);return ()=>window.removeEventListener('resize',resize)},[])
 const [filters,setFilters]=useState({}),[mode,setMode]=useState(0),[page,setPage]=useState(1),[size,setSize]=useState(10),[sort,setSort]=useState(),[detail,setDetail]=useState(null),[dark,setDark]=useState(document.documentElement.dataset.theme==='dark')
 React.useEffect(()=>{const o=new MutationObserver(()=>setDark(document.documentElement.dataset.theme==='dark'));o.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});return()=>o.disconnect()},[])
 const update=(key,value)=>{setFilters({...filters,[key]:value});setPage(1)}
 function switchTo(m){setMode(m);setPage(1);setSort(m===1?{key:'boxes',direction:'desc'}:undefined)}
 const q=norm(filters.search)
 const filtered=(available?data:[]).filter(r=>['date','code','transport','fruit'].every(k=>!filters[k]||r[k]===filters[k])&&(!q||[r.receipt,r.plate,r.container,r.farm,r.code,r.seal,r.driver].some(v=>norm(v).includes(q))))
 const selected=filters.reference||[]
 const rows=selectProducts(filtered,selected)
 function choose(codes){update('reference',codes?.length?codes:undefined)}
 function inspectReference(code){choose([code]);switchTo(0)}
 const products=new Map()
 for(const row of rows)for(const [name,boxes] of row.products){
 const entry=products.get(name)||{name,boxes:0,ids:new Set()}
 entry.boxes+=boxes;entry.ids.add(row.id);products.set(name,entry)
 }
 const refs=[...products.values()].map(r=>({...r,count:r.ids.size,share:100*r.boxes/total(rows)}))
 const daily=distinct(rows,'date').map(date=>{
 const a=rows.filter(r=>r.date===date),truck=total(a.filter(r=>r.transport==='Camión'))
 return {date,truck,sea:total(a)-truck,boxes:total(a),count:a.length}
 })
 const list=mode===1?refs:rows
 if(sort)list.sort((a,b)=>(typeof a[sort.key]==='number'?a[sort.key]-b[sort.key]:String(a[sort.key]).localeCompare(String(b[sort.key]),'es',{numeric:true}))*(sort.direction==='asc'?1:-1))
 const options=k=>[{label:({date:'Todas',transport:'Todos',fruit:'Todos'})[k],value:''},...distinct(data,k).map(value=>({label:value,value}))]
 const labels=['Matriz','Referencias']
 const measures=[[selected.length?'Estibas de carga':'Estibas',total(rows,'pallets')],['Fincas',distinct(rows,'code').length],['Contenedores',distinct(rows,'container').length],['Remisiones',distinct(rows,'receipt').length],selected.length?['Cajas',total(rows)]:['Referencias',refs.length]]
 return <>
 <div className="manifest-page">
 <div>
 <div className="page-eyebrow"><a href="index.html">Operaciones de puerto</a> / Embarques · Semana 38 de 2026</div>
 <div className="manifest-heading">
 <div className="sial-heading-with-help"><h1 className="page-title">Manifiesto de embarque</h1>
 <HelpTooltip label="Información sobre Manifiesto de embarque">Consulta las cargas de la semana por finca, transporte y referencia. Los indicadores se actualizan con los filtros. Una remisión puede ocupar varias filas. Los contenedores se cuentan una sola vez. Las cajas corresponden a las referencias elegidas. Las estibas se cuentan por carga porque no están desglosadas por referencia.</HelpTooltip></div>
 <div className="metric-line" aria-label="Indicadores filtrados">{measures.map(([label,n])=><span key={label}>{label} <b>{available?fmt(n):'—'}</b></span>)}</div>
 </div></div>
 <Card className="matrix-filters manifest-filters">
 <FilterToolbar actions={<IconButton aria-controls="manifest-charts" className="chart-toggle" aria-label={showCharts?'Ocultar gráficas':'Mostrar gráficas'} title={showCharts?'Ocultar gráficas':'Mostrar gráficas'} variant="base" disabled={!rows.length&&!showCharts} aria-expanded={showCharts} onClick={()=>setShowCharts(!showCharts)}><svg width="20" height="20" viewBox="0 0 20 20" strokeLinecap="round" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M2 2v16h16M6 14V9m5 5V3m5 11V6"/></svg></IconButton>} active={Object.values(filters).some(Boolean)} onClear={()=>{setFilters({});setPage(1)}} clearLabel="Limpiar filtros">
 <SelectInput label="Semana" value={week} options={weeks} onChange={changeWeek}/>
 <TextInput id="search" label="Búsqueda" placeholder="Remisión, placa, sello, finca o contenedor" value={filters.search||''} onChange={v=>update('search',v)}/>
 <ScrollingMultiSelect label="Referencias" placeholder="Todas" searchPlaceholder="Buscar referencia" emptyText="Sin coincidencias" options={referenceOptions} value={selected} onChange={choose}/>
 <SearchSelectInput label="Finca" placeholder="Todas" searchPlaceholder="Nombre o código" loadOptions={loadFarms} selectedOption={farms.find(f=>f.value===filters.code)} value={filters.code||''} onChange={v=>update('code',v)}/>
 {['date','transport','fruit'].map((k,i)=><SelectInput key={k} label={['Fecha','Transporte','Fruta'][i]} options={options(k)} value={filters[k]||''} onChange={v=>update(k,v)}/>)}
 </FilterToolbar>

 </Card>
 {!available?<Card className="week-empty"><h2>Sin manifiesto para la semana {week}</h2><p>Los datos del manifiesto corresponden a la semana 38 de 2026.</p><Button onClick={()=>changeWeek(archive)}>Ver semana 38 de 2026</Button></Card>:<>
 {showCharts&&<section className="analytics-area" id="manifest-charts" aria-label="Gráficas del manifiesto">
 <div className="analytics-header"><h2>Gráficas del manifiesto</h2>
 <div role="group" aria-label="Tipo de análisis" className="flow-modes">
 {['Distribución','Resumen diario'].map((v,i)=><button key={v} type="button" aria-pressed={dailyView===Boolean(i)} onClick={()=>setDailyView(Boolean(i))}>{v}</button>)}
 </div></div>
 {!rows.length?<p>Sin datos para los filtros seleccionados.</p>:dailyView?
 <DailySummary daily={daily} dark={dark} mobile={mobile} openDay={date=>{update('date',date);switchTo(0);setShowCharts(false);requestAnimationFrame(()=>document.querySelector('.manifest-views button')?.focus())}}/>:
 <Metrics rows={rows} dark={dark}/>}
 </section>}
 <section className="manifest-content" aria-label="Consulta de embarque">
 <Matrix filterKey={JSON.stringify(filters)} selection={selected} rows={rows} open={setDetail} weights={window.manifestData.weights} dates={distinct(data,'date')} date={filters.date} changeDate={v=>update('date',v)}
 vessel={<div className="vessel"><div className="ship-title"><h2>{window.manifestData.vessel}</h2>
 <HelpTooltip label="Información del embarque">Manifiesto de la semana 38 de 2026, hoja Base. Consulta local sin conexión a datos en tiempo real.</HelpTooltip></div><div className="ship-meta"><Chip tone="info">{window.manifestData.shipment}</Chip><span>{window.manifestData.customer}</span></div></div>}
 views={<div role="group" aria-label="Vista del manifiesto" className="manifest-views flow-modes">{labels.map((label,i)=><button type="button" key={label} aria-pressed={mode===i} onClick={()=>switchTo(i)}>{label}</button>)}</div>}
 references={mode===1?list:null}>
 {mode===1&&<div className="ref-body">
 {mobile&&list.length?list.slice((page-1)*size,page*size).map(r=><article className="compact" key={r.id??r.name??r.date}>
 <div className="row"><strong>{r.farm||r.name||r.date}</strong><div style={{marginLeft:'auto'}}>{fmt(r.boxes)} cajas</div></div>
 <p>{r.count} registros · {fmt(+r.share.toFixed(2))} %</p>
 <Consult label={r.name} onClick={()=>inspectReference(r.name)}/>
 </article>):<Table columns={references} data={list.slice((page-1)*size,page*size)} rowKey={r=>r.id??r.name??r.date} striped minWidth="680px" sort={sort} onSortChange={s=>{setSort(s);setPage(1)}} emptyState="Sin resultados. Ajusta la búsqueda o limpia los filtros." actionsHeader="Consulta" actions={r=><Consult label={r.name} onClick={()=>inspectReference(r.name)}/>}/>}
 {mode!==0&&<Pagination page={page} pageSize={size} total={list.length} pageSizeOptions={[5,10,20,50,100]} onPageChange={setPage} onPageSizeChange={s=>{setSize(s);setPage(1)}} label="referencias"/>}
 </div>}</Matrix></section></>}
 </div><Detail r={detail} close={()=>setDetail(null)}/></>
}
createRoot(document.getElementById('manifest')).render(data.length?<App/>:<p>La consulta requiere los datos locales del manifiesto de la semana 38.</p>)
