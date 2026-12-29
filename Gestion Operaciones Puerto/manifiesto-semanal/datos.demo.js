// Datos ficticios y deterministas para la propuesta web. No contienen filas del libro operativo.
;(() => {
  const weights = {}
  const codes = Array.from({length:24}, (_,i)=>{
    const name = 'REF-' + String(i+1).padStart(2,'0')
    weights[name] = [20,17,13][i%3]
    return name
  })
  const rows = Array.from({length:120}, (_,i)=>{
    const truck = i%5<2
    const farm = String(i%13+1).padStart(2,'0')
    const n = String(i+1).padStart(3,'0')
    const products = Array.from({length:1+i%4},(_,j)=>[codes[(i*7+j*5)%24],54*(1+(i+j*3)%6)])
    const sum = kg => products.reduce((t,[k,q])=>t+(!kg||weights[k]===kg?q:0),0)
    return {
      id:i+3,date:(14+Math.floor(i/20))+'/09',farm:'Finca demo '+farm,code:'F'+farm,
      receipt:'DEMO-'+n,plate:'SIM '+n,container:truck?null:'CT-DEMO-'+n,seal:truck?null:'S-'+n,
      chassis:truck?null:'CH-'+n,transport:truck?'Camión':'Contenedor',kind:truck?null:'High Cube',
      carrier:'Transporte demo',fruit:i%3?'Convencional':'Orgánica',sector:'Sector '+(i%4+1),
      farmTurn:1+i%4,portTurn:i%20+1,arrival:'08:00',cut:'09:00',loaded:'10:20',
      departure:'10:45',port:'12:30',unloaded:'13:15',company:'Empresa demo',group:'Grupo '+farm,
      boxes:sum(),pallets:sum()/54,products,w20:sum(20),w17:sum(17),w13:sum(13)
    }
  })
  window.manifestData = {rows,weights}
})()
