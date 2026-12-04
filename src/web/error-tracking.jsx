import React,{useState,useRef,useEffect,useId} from 'react';
import {createRoot} from 'react-dom/client';
import {Card,Button,Chip,TextInput,SelectInput,FilterToolbar,Table,Pagination,IconButton,ViewIcon,CloseIcon,TableRowActions} from '@banasandev/banasan-ui';
import '@banasandev/banasan-ui/style.css';
import './error-tracking.css';
import {errorRecords as records,errorDay,currentDay,monthLabel,weekKey,weekLabel,actionLabels,dateFromTimestamp,emptyLogFilters,filterLogs} from './error-tracking-data.js';
import {ErrorCharts} from './error-tracking-charts.jsx';
const date=value=>value==null?'—':dateFromTimestamp(value).toLocaleString('es-CO',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'America/Bogota'});
const values=key=>[...new Set(records.map(row=>row[key]).filter(value=>value!=null))].sort((a,b)=>String(a).localeCompare(String(b)));
const options=(key,all='Todos')=>[{value:'',label:all},...values(key).map(value=>({value:String(value),label:key==='action'?(actionLabels[value]||value):key==='status'&&value==='pending'?'Pendiente':String(value)}))];
const stateLabel=value=>value==='pending'?'Pendiente':value;
function DetailDisclosure({title,subtitle,label,children}){
 const [expanded,setExpanded]=useState(false),id=useId();
 return <section className="et-disclosure"><div className="et-disclosure-heading"><div><h3 id={`${id}-title`}>{title}</h3><p>{subtitle}</p></div><Button variant="outlined" aria-expanded={expanded} aria-controls={`${id}-content`} onClick={()=>setExpanded(value=>!value)}>{expanded?'Ocultar':`Ver ${label}`}</Button></div><div id={`${id}-content`} className="et-disclosure-content" role="region" aria-labelledby={`${id}-title`} hidden={!expanded}>{children}</div></section>;
}
function Payload({item,onClose}){
 const dialog=useRef(null),[feedback,setFeedback]=useState('');
 useEffect(()=>{dialog.current.showModal();const previous=document.body.style.overflow;document.body.style.overflow='hidden';return()=>{document.body.style.overflow=previous;};},[]);
 let payload=item.payload_json??'';try{if(payload)payload=JSON.stringify(JSON.parse(payload),null,2);}catch{}
 async function copy(){try{await navigator.clipboard.writeText(payload);setFeedback('Payload copiado.');}catch{setFeedback('No se pudo copiar. Selecciona el contenido para copiarlo.');}}
 const fullDate=value=>value==null?'—':dateFromTimestamp(value).toLocaleString('es-CO',{year:'numeric',month:'short',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'America/Bogota'});
 const sections=[
 ['Contexto del registro',[['Identificador',item.id],['Acción',item.action],['Usuario',item.user_id],['Empresa',item.company_id],['Plataforma',item.platform],['Versión de la app',item.app_version],['Ruta de pantalla',item.screen_route]]],
 ['Petición y sincronización',[['Método HTTP',item.request_method],['Ruta de petición',item.request_path],['Estado HTTP',item.http_status],['Tipo de tarea de sincronización',item.sync_task_type]]],
 ['Estado y reintentos',[['Estado',item.status],['Prioridad',item.priority],['Reintentos',item.retry_count],['Próximo intento',fullDate(item.next_attempt_at)]]],
 ['Fechas del registro',[['Ocurrencia',fullDate(item.occurred_at)],['Recepción',fullDate(item.received_at)],['Creación',fullDate(item.created_at)],['Actualización',fullDate(item.updated_at)]]]
 ];
 return <dialog ref={dialog} className="et-dialog" aria-labelledby="et-dialog-title" onCancel={event=>{event.preventDefault();onClose();}} onClick={event=>{if(event.target===event.currentTarget){const r=event.currentTarget.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)onClose();}}}><header><div><h2 id="et-dialog-title">Detalle del error</h2><p>{item.id} · {fullDate(item.occurred_at)}</p></div><IconButton variant="ghost" onClick={onClose} aria-label="Cerrar detalle"><CloseIcon/></IconButton></header><div className="et-dialog-body"><section className="et-code-section"><div className="et-code-heading"><h3>Payload JSON</h3><Button variant="outlined" onClick={copy} disabled={!payload}>Copiar JSON</Button></div>{payload?<pre tabIndex={0} aria-label="Payload JSON">{payload}</pre>:<p>No se adjuntó payload a este registro.</p>}{feedback&&<p className="et-feedback" role="status">{feedback}</p>}</section><div className="et-detail-sections"><DetailDisclosure title="Mensaje" subtitle={item.error_code} label="mensaje"><p className="et-message">{item.message}</p></DetailDisclosure>{sections.map(([title,fields],index)=><DetailDisclosure key={title} title={title} subtitle={`${fields.length} datos del registro`} label={['contexto','petición','seguimiento','fechas'][index]}><dl className="et-detail-data">{fields.map(([label,value])=><div key={label}><dt>{label}</dt><dd>{value??'—'}</dd></div>)}</dl></DetailDisclosure>)}</div></div><footer><small>Prioridad {item.priority} · {item.retry_count} {item.retry_count===1?'reintento':'reintentos'}</small><Button variant="outlined" onClick={onClose}>Cerrar</Button></footer></dialog>;
}
function App(){
 const today=currentDay(),initialMonth=today.slice(0,7);
 const [filters,setFilters]=useState(emptyLogFilters),[month,setMonth]=useState(initialMonth),[grouping,setGrouping]=useState('week'),[scope,setScope]=useState('month'),[week,setWeek]=useState(''),[page,setPage]=useState(1),[size,setSize]=useState(5),[selected,setSelected]=useState(null);
 const origin=useRef(null);
 // Keep action categories visible while selecting one action in the table.
 const contextRows=filterLogs(records,{...filters,action:''});
 const periodRows=filterLogs(records,filters).filter(row=>scope==='today'?errorDay(row)===today:errorDay(row).startsWith(month)&&(!week||weekKey(row)===week));
 const current=Math.min(page,Math.max(1,Math.ceil(periodRows.length/size)));
 function filter(key){return value=>{setFilters(previous=>({...previous,[key]:value}));setPage(1);};}
 function selectMonth(value){setMonth(value);setWeek('');setScope('month');setPage(1);}
 function selectGrouping(value){setGrouping(value);setWeek('');setScope('month');setPage(1);}
 function selectToday(){setScope('today');setWeek('');setPage(1);}
 function selectPeriod(value){if(grouping==='month'){selectMonth(value);}else{setWeek(previous=>previous===value?'':value);setScope('month');setPage(1);}}
 function clear(){setFilters(emptyLogFilters);setMonth(initialMonth);setGrouping('week');setScope('month');setWeek('');setPage(1);}
 function open(item){origin.current=document.activeElement;setSelected(item);}
 function close(){setSelected(null);requestAnimationFrame(()=>origin.current?.focus());}
 const periodLabel=scope==='today'?'Hoy':week?`${weekLabel(week)} · ${monthLabel(month)}`:monthLabel(month);
 const active=Object.values(filters).some(value=>value!=='')||week||scope==='today'||month!==initialMonth;

 const columns=[{key:'error',header:'Error',render:row=><div className="et-cell"><Button variant="ghost" className="et-record" onClick={()=>open(row)}>{row.id}</Button><strong>{row.message}</strong><small>{row.error_code}</small></div>},{key:'action',header:'Acción / petición',render:row=><div className="et-cell"><strong>{actionLabels[row.action]||row.action}</strong><small>{row.request_method??'—'} {row.request_path??''}</small></div>},{key:'identity',header:'Usuario / empresa',render:row=><div className="et-cell"><strong>{row.user_id??'—'}</strong><small>{row.company_id??'—'}</small></div>},{key:'platform',header:'Plataforma / versión',render:row=><div className="et-cell"><strong>{row.platform}</strong><small>{row.app_version??'—'}</small></div>},{key:'state',header:'Estado / seguimiento',render:row=><div className="et-cell"><Chip preset="info">{stateLabel(row.status)}</Chip><small>P{row.priority} · {row.retry_count} reintentos</small></div>},{key:'time',header:'Ocurrencia / recepción',render:row=><div className="et-cell"><strong>{date(row.occurred_at)}</strong><small>{row.received_at==null?'Sin fecha de recepción':`Recibido ${date(row.received_at)}`}</small></div>}];
 return <div className="et"><div className="page-header"><div><p className="page-eyebrow">Monitoreo móvil</p><h1 className="page-title">Seguimiento de Errores</h1><p className="page-subtitle">Consulta los errores reportados y revisa el detalle de cada evento.</p></div></div>
 <ErrorCharts rows={contextRows} today={today} month={month} grouping={grouping} scope={scope} week={week} module={filters.action} onMonth={selectMonth} onGrouping={selectGrouping} onToday={selectToday} onPeriod={selectPeriod} onModule={filter('action')}/>
 <Card className="card standard-master-card et-register"><div className="card-header et-register-heading"><h2 className="card-title">Registro de errores</h2></div>
 <FilterToolbar primaryCount={4} active={!!active} onClear={clear} className="et-log-toolbar">
 <TextInput id="et-search" label="Buscar error" placeholder="ID, código, mensaje o ruta" value={filters.query} onChange={filter('query')}/>
 <SelectInput id="et-scope" label="Período" value={scope==='today'?'today':week?'week':'month'} onChange={value=>{setScope(value==='today'?'today':'month');if(value!=='week')setWeek('');setPage(1);}} options={[{value:'today',label:'Hoy'},{value:'month',label:monthLabel(month)},...(week?[{value:'week',label:periodLabel}]:[])]}/>
 <SelectInput id="et-platform" label="Plataforma" value={filters.platform} onChange={filter('platform')} options={options('platform')}/>
 <SelectInput id="et-status" label="Estado" value={filters.status} onChange={filter('status')} options={options('status')}/>
 <SelectInput id="et-action" label="Acción" value={filters.action} onChange={filter('action')} options={options('action')}/>
 <SelectInput id="et-code" label="Código de error" value={filters.error_code} onChange={filter('error_code')} options={options('error_code')}/>
 </FilterToolbar>
 <Table columns={columns} data={periodRows.slice((current-1)*size,current*size)} rowKey={row=>row.id} minWidth="1140px" rowProps={row=>({onClick:event=>{if(!event.target.closest('button'))open(row);},className:'et-clickable'})} tableProps={{'aria-label':'Registro de errores'}} actionsHeader="Acciones" actionsWidth="70px" actions={row=><TableRowActions label={`Acciones de ${row.id}`}><IconButton variant="ghost" title="Ver detalle" aria-label={`Ver detalle ${row.id}`} onClick={()=>open(row)}><ViewIcon/></IconButton></TableRowActions>} emptyState={<div className="et-empty"><h3>No hay errores con estos filtros</h3><p>Prueba otro período, acción o criterio técnico.</p></div>}/>
 <Pagination page={current} pageSize={size} total={periodRows.length} pageSizeOptions={[5,10,20]} onPageChange={setPage} onPageSizeChange={value=>{setSize(value);setPage(1);}}/></Card>{selected&&<Payload item={selected} onClose={close}/>}</div>;
}
createRoot(document.getElementById('error-tracking')).render(<App/>);
