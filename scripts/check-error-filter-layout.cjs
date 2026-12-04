async page=>{
 page.setDefaultTimeout(10000);const errors=[];page.on('pageerror',e=>errors.push(e.message));const check=(ok,label)=>{if(!ok)throw new Error(label);};const results=[];
 await page.setViewportSize({width:1440,height:1000});await page.goto('http://127.0.0.1:5184/Errores/seguimiento-de-errores.html');
 const aligned=()=>{const fields=[...document.querySelectorAll('.et-log-toolbar [data-additional="false"]')].filter(n=>!n.hidden);if(!fields.length)return false;const boxes=fields.map(n=>n.getBoundingClientRect());return boxes.every(r=>Math.abs(r.bottom-boxes[0].bottom)<2)&&document.documentElement.scrollWidth<=innerWidth;};
 for(const width of [1440,1280,1100,980,768,390]){
  await page.setViewportSize({width,height:1000});await page.waitForFunction(aligned);
  const before=await page.locator('.et-log-toolbar').boundingBox();
  await page.locator('#et-chart-week').click();await page.getByRole('option',{name:'Sem. 49',exact:true}).click();
  await page.waitForFunction(aligned);
  const active=await page.locator('.et-log-toolbar').boundingBox();check(active.height<160,`Toolbar compacto ${width}: ${active.height}`);
  const count=await page.locator('.et-log-toolbar [data-additional="false"]').count();
  if(width===1440)check(count===4,'Cuatro principales en escritorio');
  await page.getByRole('button',{name:'Más filtros',exact:true}).click();await page.waitForFunction(aligned);
  check(await page.locator('#et-code').isVisible(),'Código desplegado');
  await page.getByRole('button',{name:'Menos filtros',exact:true}).click();await page.waitForFunction(aligned);
  await page.getByRole('button',{name:'Limpiar filtros',exact:true}).click();await page.waitForFunction(aligned);
  results.push({width,primary:count,idleHeight:before.height,activeHeight:active.height});
 }
 await page.setViewportSize({width:1440,height:1000});await page.locator('#et-chart-week').click();await page.getByRole('option',{name:'Sem. 49',exact:true}).click();await page.waitForFunction(aligned);
 await page.mouse.move(0,0);await page.screenshot({path:'docs/error-tracking/filters-active-week.png',fullPage:true});
 check(!errors.length,errors.join(';'));return{passed:true,results,errors};
}
