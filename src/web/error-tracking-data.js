const events=[
 ['2026-12-04T10:52:00-05:00','MOV-014','Android','Sincronización','SYNC_TIMEOUT','Tiempo de espera agotado al enviar registros'],
 ['2026-12-04T10:37:00-05:00','MOV-021','Android','Entregas','UPLOAD_FAILED','No fue posible adjuntar la evidencia'],
 ['2026-12-04T09:48:00-05:00','MOV-008','iOS','Autenticación','SESSION_EXPIRED','La sesión ha expirado'],
 ['2026-12-04T08:16:00-05:00','MOV-014','Android','Sincronización','SYNC_TIMEOUT','Tiempo de espera agotado al enviar registros'],
 ['2026-12-03T16:24:00-05:00','MOV-032','Android','Planeación','REQUEST_TIMEOUT','No fue posible consultar la programación'],
 ['2026-12-03T14:08:00-05:00','MOV-021','Android','Entregas','UPLOAD_FAILED','No fue posible adjuntar la evidencia'],
 ['2026-12-03T11:42:00-05:00','MOV-008','iOS','Sincronización','NETWORK_UNAVAILABLE','Conexión interrumpida durante el envío'],
 ['2026-12-03T08:31:00-05:00','MOV-021','Android','Sincronización','SYNC_TIMEOUT','Tiempo de espera agotado al enviar registros'],
 ['2026-12-02T15:46:00-05:00','MOV-032','Android','Planeación','REQUEST_TIMEOUT','No fue posible consultar la programación'],
 ['2026-12-02T10:12:00-05:00','MOV-021','Android','Entregas','SERVER_ERROR','Respuesta inesperada al confirmar la entrega'],
 ['2026-12-01T13:27:00-05:00','MOV-008','iOS','Autenticación','SESSION_EXPIRED','La sesión ha expirado'],
 ['2026-12-01T09:05:00-05:00','MOV-032','Android','Sincronización','SYNC_TIMEOUT','Tiempo de espera agotado al enviar registros']
];
const historyDates=['2026-11-02','2026-11-04','2026-11-10','2026-11-11','2026-11-18','2026-11-19','2026-11-24','2026-11-25','2026-11-28','2026-10-02','2026-10-12','2026-10-22'];
historyDates.forEach((day,index)=>events.push([day+'T09:30:00-05:00',...events[index].slice(1)]));
export const actionLabels={sync_records:'Sincronizar registros',submit_delivery:'Registrar entrega',fetch_schedule:'Consultar programación',refresh_session:'Renovar sesión'};
export const moduleColors={sync_records:'#278565',submit_delivery:'#d29329',fetch_schedule:'#5779c5',refresh_session:'#cb5d60'};
export const moduleNames=Object.keys(moduleColors);
export function dateFromTimestamp(value){if(value==null)return null;return new Date(Math.abs(value)<100000000000?value*1000:value);}
export const errorRecords=events.map(([time,,platform,process,error_code,message],index)=>{
 const id=`ERR-${String(1042-index).padStart(5,'0')}`,occurred_at=Date.parse(time),app_version=platform==='iOS'?'2.8.1':'2.8.2';
 const action=process==='Entregas'?'submit_delivery':process==='Planeación'?'fetch_schedule':process==='Autenticación'?'refresh_session':'sync_records';
 const request_method=action==='fetch_schedule'?'GET':'POST',request_path=action==='submit_delivery'?'/deliveries':action==='fetch_schedule'?'/schedules':action==='refresh_session'?'/auth/refresh':'/sync/records';
 const http_status=error_code==='SERVER_ERROR'?500:error_code==='SESSION_EXPIRED'?401:error_code==='UPLOAD_FAILED'?413:null;
 return {id,occurred_at,received_at:index%4===0?null:occurred_at+120000,platform,user_id:`USR-${String(index%4+1).padStart(3,'0')}`,company_id:`EMP-${String(index%2+1).padStart(3,'0')}`,action,request_method,request_path,screen_route:action==='submit_delivery'?'/entregas':action==='fetch_schedule'?'/planeacion':action==='refresh_session'?'/login':'/sincronizacion',error_code,message,payload_json:JSON.stringify({request_id:`req-${1042-index}`,action,request:{method:request_method,path:request_path},error:{code:error_code,message,http_status},context:{pending_records:action==='sync_records'?3:0}}),app_version,http_status,sync_task_type:action==='sync_records'?'upload_records':null,status:'pending',priority:index%3+1,retry_count:index%3,next_attempt_at:index%3?occurred_at+300000:null,created_at:occurred_at,updated_at:occurred_at+(index%3)*60000};
});
export const errorDay=row=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Bogota',year:'numeric',month:'2-digit',day:'2-digit'}).format(dateFromTimestamp(row.occurred_at));
export const currentDay=()=>errorDay({occurred_at:Date.now()});
export const monthLabel=value=>new Intl.DateTimeFormat('es-CO',{month:'long',year:'numeric',timeZone:'America/Bogota'}).format(new Date(`${value}-01T12:00:00-05:00`));
export function weekKey(row){const date=new Date(`${errorDay(row)}T12:00:00Z`);date.setUTCDate(date.getUTCDate()-(date.getUTCDay()+6)%7);return date.toISOString().slice(0,10);}
export function weekLabel(value){const date=new Date(value+'T12:00:00Z');date.setUTCDate(date.getUTCDate()+3);const first=new Date(Date.UTC(date.getUTCFullYear(),0,1));return `Sem. ${Math.ceil((((date-first)/86400000)+1)/7)}`;}
export function errorAnalytics(rows,{today=currentDay(),month=today.slice(0,7),grouping='week'}={}){
 const todayRows=rows.filter(row=>errorDay(row)===today);
 const names=[...new Set(rows.map(row=>row.action))];
 const modules=names.filter(name=>todayRows.some(row=>row.action===name));
 const scopeRows=rows.filter(row=>grouping==='week'?errorDay(row).startsWith(month):errorDay(row).startsWith(month.slice(0,4)));
 const start=new Date(`${month}-01T12:00:00Z`),end=new Date(Date.UTC(start.getUTCFullYear(),start.getUTCMonth()+1,0,12));
 const days=[];for(let date=new Date(start);date<=end;date.setUTCDate(date.getUTCDate()+1)){const day=date.toISOString().slice(0,10);if(day<=today)days.push(day);}
 const periods=grouping==='week'?[...new Set(days.map(day=>weekKey({occurred_at:Date.parse(day+'T12:00:00-05:00')})))]:Array.from({length:12},(_,i)=>`${month.slice(0,4)}-${String(i+1).padStart(2,'0')}`).filter(value=>value<=today.slice(0,7));
 const periodFor=row=>grouping==='week'?weekKey(row):errorDay(row).slice(0,7);
 const timelineModules=names.filter(name=>scopeRows.some(row=>row.action===name));
 const totals=periods.map(period=>scopeRows.filter(row=>periodFor(row)===period).length);
 return {todayRows,modules,totalToday:todayRows.length,periods,totals,timelineModules,
 distribution:{categories:modules.map(id=>({id,label:actionLabels[id]||id,color:moduleColors[id]})),series:[{id:'events',label:'Errores hoy',color:'var(--color-primary-500)',values:modules.map(module=>todayRows.filter(row=>row.action===module).length)}]},
 timeline:{categories:periods.map(id=>({id,label:grouping==='week'?weekLabel(id):new Intl.DateTimeFormat('es-CO',{month:'short',timeZone:'America/Bogota'}).format(new Date(`${id}-01T12:00:00-05:00`))})),series:timelineModules.map(name=>({id:name,label:actionLabels[name]||name,color:moduleColors[name],values:periods.map(period=>scopeRows.filter(row=>periodFor(row)===period&&row.action===name).length)}))}};
}


export const emptyLogFilters={query:'',platform:'',status:'',action:'',error_code:''};
export function filterLogs(rows,filters){return rows.filter(row=>{
 const searchable=[row.id,row.message,row.error_code,row.action,row.request_path,row.screen_route,row.user_id,row.company_id].filter(Boolean).join(' ').toLocaleLowerCase('es');
 if(filters.query&&!searchable.includes(filters.query.trim().toLocaleLowerCase('es')))return false;
 return ['platform','status','action','error_code'].every(key=>!filters[key]||String(row[key]??'')===String(filters[key]));
});}
