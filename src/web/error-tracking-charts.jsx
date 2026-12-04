import React from 'react';
import {Card,Button,SelectInput} from '@banasandev/banasan-ui';
import {SialChart,AnimatedChartNumber} from '@banasandev/banasan-ui/charts';
import {errorAnalytics,moduleColors,monthLabel,actionLabels} from './error-tracking-data.js';
const settings={motion:true,labels:false,smooth:false,grid:true,zoom:false,legend:'hidden'};
const percent=(n,total)=>new Intl.NumberFormat('es-CO',{maximumFractionDigits:1}).format(total?n/total*100:0)+'%';
export function ErrorCharts({rows,today,month,grouping,scope,week,module,onMonth,onGrouping,onToday,onPeriod,onModule}){
 const a=errorAnalytics(rows,{today,month,grouping});
 const months=Array.from({length:12},(_,i)=>`${month.slice(0,4)}-${String(i+1).padStart(2,'0')}`).filter(value=>value<=today.slice(0,7)).map(value=>({value,label:monthLabel(value)}));
 const selectedIndex=a.timeline.categories.findIndex(period=>period.id===(grouping==='week'?week:month));
 const periodTotal=selectedIndex>=0?a.totals[selectedIndex]:a.totals.reduce((sum,value)=>sum+value,0);
 const periodCounts=a.timeline.series.map(series=>selectedIndex>=0?series.values[selectedIndex]:series.values.reduce((sum,value)=>sum+value,0));
 const selectTodayAction=name=>{onToday();onModule(module===name?'':name);};
 return <section className="et-charts et-analysis et-two-charts" aria-label="Análisis de errores móviles">
 <Card className="et-analysis-card et-today-card"><div className="et-analysis-heading"><div><h2>Procesos con errores hoy</h2><p>{new Intl.DateTimeFormat('es-CO',{day:'numeric',month:'long',timeZone:'America/Bogota'}).format(new Date(today+'T12:00:00-05:00'))}</p></div><span>01</span></div>
 <div className="et-today-content"><SialChart valuesPresentation="screen-reader" kind="donut" data={a.distribution} label="Errores de hoy por acción" height={220} settings={settings} selection={module?{categoryId:module}:undefined} onSelect={value=>selectTodayAction(value.categoryId)} center={<><strong><AnimatedChartNumber value={a.totalToday}/></strong><small>errores hoy</small></>}/>
 <div className="et-module-key" aria-label="Filtrar errores de hoy por acción">{a.modules.map((name,i)=><button key={name} aria-pressed={scope==='today'&&module===name} onClick={()=>selectTodayAction(name)}><i style={{background:moduleColors[name]}}/><span>{actionLabels[name]||name}</span><strong>{a.distribution.series[0].values[i]}</strong><small>{percent(a.distribution.series[0].values[i],a.totalToday)}</small></button>)}</div></div></Card>
 <Card className="et-analysis-card et-evolution-card"><div className="et-analysis-heading"><div><div className="et-evolution-title"><h2>Evolución de errores</h2><div className="et-month-picker"><SelectInput id="et-chart-month" label="Mes de evolución" variant="ghost" value={month} options={months} onChange={onMonth}/></div></div><p>{grouping==='week'?'Semanas del mes seleccionado':'Meses del año seleccionado'}</p></div><div className="et-analysis-tools et-heading-grouping" role="group" aria-label="Agrupar evolución"><Button variant="ghost" aria-pressed={grouping==='week'} onClick={()=>onGrouping('week')}>Semana</Button><Button variant="ghost" aria-pressed={grouping==='month'} onClick={()=>onGrouping('month')}>Mes</Button></div></div>
 <div className="et-evolution-content"><SialChart valuesPresentation="screen-reader" kind="line" label="Evolución de errores por acción" data={a.timeline} height={220} settings={{...settings,unit:'errores'}} selection={module?{seriesId:module}:undefined} onSelect={value=>onPeriod(value.categoryId)}/>
 <div className="et-evolution-data"><div className="et-period-summary"><strong>{periodTotal}</strong><span>errores {week?'en la semana':'en el mes'}</span></div><div className="et-daily-key">{a.timelineModules.map((name,index)=><button key={name} aria-pressed={module===name} onClick={()=>onModule(module===name?'':name)}><i style={{background:moduleColors[name]}}/><span>{actionLabels[name]||name}</span><strong>{periodCounts[index]}</strong></button>)}</div>{grouping==='week'&&<SelectInput id="et-chart-week" label="Semana" value={week} options={[{value:'',label:'Todo el mes'},...a.timeline.categories.map(period=>({value:period.id,label:period.label}))]} onChange={onPeriod}/>}</div></div></Card>
 </section>;
}
