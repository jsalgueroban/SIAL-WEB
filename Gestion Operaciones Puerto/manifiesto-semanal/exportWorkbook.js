const colors={fixed:'123B61',log:'245784',kg:'08796F',sum:'534A88',ref:'126E83'}
const fill=rgb=>({type:'pattern',pattern:'solid',fgColor:{argb:'FF'+rgb}})
const edge={style:'thin',color:{argb:'FFDCE4EB'}}
export default async function exportWorkbook(groups,rows,mode,value,totals){
 const workbook=new window.ExcelJS.Workbook()
 workbook.creator='SIAL'
 workbook.title=`Manifiesto ${window.manifestData.shipment} · Semana 38 de 2026`
 const isRefs=mode==='Referencias'
 const sheet=workbook.addWorksheet(mode,{views:[{state:'frozen',xSplit:isRefs?1:3,ySplit:2,topLeftCell:isRefs?'B3':'D3',showGridLines:false}]})
 const cols=groups.flatMap(g=>g[1])
 let index=1
 for(const [title,fields,tone] of groups){
  if(!fields.length)continue
  const last=index+fields.length-1
  if(last>index)sheet.mergeCells(1,index,1,last)
  const cell=sheet.getCell(1,index)
  cell.value=title
  cell.fill=fill(colors[tone])
  cell.font={bold:true,color:{argb:'FFFFFFFF'},size:11}
  cell.alignment={horizontal:'center',vertical:'middle',shrinkToFit:true}
  index=last+1
 }
 sheet.getRow(1).height=25
 sheet.getRow(2).height=24
 cols.forEach(([key,label,width],i)=>{
  sheet.getColumn(i+1).width=Math.max(width/7.2,label.length+6,key==='farm'?25:12)
  const cell=sheet.getCell(2,i+1)
  cell.value=label
  cell.fill=fill('EFF4F9')
  cell.font={bold:true,color:{argb:'FF123B61'}}
  cell.alignment={vertical:'middle',horizontal:'left'}
 })
 rows.forEach((r,n)=>{
  const line=sheet.addRow(cols.map(([key])=>value(r,key)??null))
  line.height=20
  cols.forEach(([key,,,numeric],i)=>{
   const cell=line.getCell(i+1)
   cell.border={bottom:edge,right:edge}
   cell.alignment={vertical:'middle',horizontal:numeric?'right':'left'}
   if(numeric)cell.numFmt='#,##0;-#,##0;;@'
   if(key==='share')cell.numFmt='0.00%'
   if(key==='boxes'||(key.startsWith('@')&&cell.value)){
    cell.fill=fill('E4F1FA');cell.font={bold:true,color:{argb:'FF005CA8'}}
   }else if(n%2)cell.fill=fill('F6F9FC')
  })
 })
 const end=rows.length+2
 sheet.autoFilter={from:{row:2,column:1},to:{row:end,column:cols.length}}
 const foot=sheet.getRow(end+1)
 foot.height=24
 cols.forEach(([key,,,numeric],i)=>{
  const cell=foot.getCell(i+1),letter=sheet.getColumn(i+1).letter
  cell.value=i===2?'Total filtrado':i===0||numeric?{formula:'SUBTOTAL('+(i===0?103:109)+','+letter+'3:'+letter+end+')',result:i===0?rows.length:totals[i]}:null
  cell.font={bold:true,color:{argb:'FF123B61'}}
  if(isRefs){
   cell.value=i===0?'Total filtrado':i===1?null:{formula:'SUBTOTAL(109,'+letter+'3:'+letter+end+')',result:rows.reduce((n,r)=>n+value(r,key),0)}
   if(key==='share')cell.numFmt='0.00%'
  }
  if(numeric)cell.numFmt='#,##0'
  cell.fill=fill('DDEEF9')
  cell.border={top:{style:'medium',color:{argb:'FF005CA8'}}}
 })
 const file=await workbook.xlsx.writeBuffer()
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([file],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}))
 a.download='Manifiesto-'+window.manifestData.shipment+'-2026-S38-'+mode+'.xlsx'
 a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
