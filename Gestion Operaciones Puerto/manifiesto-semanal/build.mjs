import {build} from 'vite'
import {readFileSync as read,writeFileSync as save,mkdirSync} from 'node:fs'
import path from 'node:path'
const qa=process.env.SIAL_QA_WEB?.replaceAll('\\','/')
if(!qa) throw Error('Define SIAL_QA_WEB con el checkout web de QA que contiene la dependencia instalada')
const ui=qa+'/node_modules/@banasandev/banasan-ui'
if(JSON.parse(read(ui+'/package.json')).version!=='2.0.0-qa.3') throw Error('Verifica la versión de QA')
const out=process.cwd()
mkdirSync(out,{recursive:true})
const {output}= (await build({configFile:false,resolve:{dedupe:['react','react-dom'],alias:[
{find:'@banasandev/banasan-ui/charts',replacement:ui+'/dist/charts.js'},
{find:'@banasandev/banasan-ui/style.css',replacement:ui+'/dist/banasan-ui.css'},
{find:'@banasandev/banasan-ui',replacement:ui+'/dist/banasan-ui.js'}]},
define:{'process.env.NODE_ENV':'"production"'},build:{write:false,lib:{entry:'main.jsx',formats:['iife'],name:'Manifiesto'},cssCodeSplit:false,rollupOptions:{onwarn(w,h){if(w.code!=='MODULE_LEVEL_DIRECTIVE')h(w)}}}}))[0]
save(out+'/qa.css',output.find(x=>x.fileName.endsWith('.css')).source)
save(out+'/matriz.js',output.find(x=>x.type==='chunk').code)
