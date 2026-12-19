import {build} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=f=>readFileSync(f,'utf8')
const change=(s,a,b)=>{
 if(!s.includes(a))throw Error('V1 integration changed at '+a)
 return s.replace(a,()=>b)
}
const [{output}]=await build({define:{'process.env.NODE_ENV':'"production"'},build:{write:false,lib:{entry:'main.tsx',name:'MapssV2',formats:['iife']}}})
const app=output.find(o=>o.type==='chunk').code
let base=read('../walk.html').replace(/<header>[\s\S]*?<\/header>/,'<div id="v2"></div>')
base=base.replace('Free walk · S Street','MAPSS II · S Street').replace('</head>','<style>'+read('style.css')+'</style></head>')
base=change(base,'<script src="src/block.js"></script>','<script>'+app.replaceAll('</script','<\\/script')+'</script><script src="src/block.js"></script>')
let relief=read('../src/relief.js')
relief=change(relief,'face(l,e,r,b,0,[1,1,.83,.83])',"if(addr==='2340')wilsonFront(x,pad,z,w,h,brick,paving,plates[addr]);else face(l,e,r,b,0,[1,1,.83,.83])")
relief=change(relief,'for(const [i,v] of cfg.lines.entries())',"if(addr!=='2340'){for(const [i,v] of cfg.lines.entries())")
relief=change(relief,'const threshold=','}const threshold=')
relief=change(relief,'lift(dl,dt,dr,cap,bay+.10)',"if(addr!=='2340'){lift(dl,dt,dr,cap,bay+.10)")
relief=change(relief,'const stairs=','}const stairs=')
let nav=read('../src/nav.js')
nav=change(nav,'let i=indexOf(location.hash.slice(1))',"let i=indexOf(location.hash.slice(1)||'2340')")
nav=change(nav,"if(pos.x>120)dir=-1","if(!location.hash&&!entry.has('corner')&&!entry.has('detail')&&!entry.has('bearing')){pos.set(84.5,1.67,25.8);yaw=-.04;pitch=.239;dir=-1}if(pos.x>120)dir=-1")
nav=change(nav,"if($('info').open||e.target","if(document.querySelector('dialog[open]')||e.target")
nav+="\nwindow.mapss={toggleMap,stopWalk,visitWilson:()=>visit(indexOf('2340')),archive:()=>{stopWalk();keys={}}}"
for(const [id,js] of [['relief',read('wilson.js')+'\n'+relief],['nav',nav]]){
 base=base.replace(new RegExp('<script src="src/'+id+'[.]js[^"]*"></script>'),()=>'<script>'+js+'</script>')
}
if(!base.includes('window.mapss=')||!base.includes('function wilsonFront'))throw Error('Bundling failed')
const licenses=['react','react-dom','scheduler'].map(p=>p+'\n'+read('node_modules/'+p+'/LICENSE')).join('\n')
writeFileSync('../v2.html',base.trimEnd()+'\n<!--\n'+licenses+'\n-->\n')
