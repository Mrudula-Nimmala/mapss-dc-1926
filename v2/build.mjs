import {build} from 'vite'
import {readFileSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
process.chdir(fileURLToPath(new URL('.',import.meta.url)))
const read=f=>readFileSync(f,'utf8')
const change=(s,a,b)=>{
 if(!s.includes(a))throw Error('V1 integration changed at '+a)
 return s.replace(a,()=>b)
}
// GLTFLoader uses the same r160 THREE instance as the street renderer.
const [{output}]=await build({define:{'process.env.NODE_ENV':'"production"'},build:{
 write:false,lib:{entry:'main.tsx',name:'MapssV2',formats:['iife']},
 rollupOptions:{external:['three'],output:{globals:{three:'THREE'}}}
}})
const app=output.find(o=>o.type==='chunk').code
let base=read('../walk.html').replace(/<header>[\s\S]*?<\/header>/,'<div id="v2"></div>')
base=base.replace('Free walk · S Street','MAPSS II · S Street').replace('</head>','<style>'+read('style.css')+'</style></head>')
base=change(base,'<script src="src/block.js"></script>','<script>'+app.replaceAll('</script','<\\/script')+'</script><script src="src/block.js"></script>')
let relief=read('../src/relief.js')
// Preserve Classic's lot foundations, picking targets and all other houses.
relief=change(relief,'  const X=u=>x+',`  if(addr==='2340'){
   wilsonFront(x,pad,z,w,h,depth,brick,paving)
  }else{
  const X=u=>x+`)
relief=change(relief,'  const hit=new T.Mesh','  }\n  const roof=cfg.roof||0\n  const hit=new T.Mesh')
relief=change(relief,'front.finish();foundation.finish()',`front.finish();foundation.finish()
  if(addr==='2340')continue`)
const architecture=['daylight.js','garden.js','wilson.js'].map(read).join('\n')
// Preserve the seeded placement of the rest of the block. Discard this tree's
// geometry before batching only when the replacement is ready to draw.
let landscape=read('../src/landscape.js')
landscape=change(landscape,'  const size=wilson?',`  const mark=wilson&&wilsonTree?[points.length,uv.length,light.length,ids.length,sprays.length]:null
  const size=wilson?`)
landscape=change(landscape,'   limb(b,v,R*(j?.29+random()*.22:.67),2,tone)\n  }',`   limb(b,v,R*(j?.29+random()*.22:.67),2,tone)
  }
  if(mark){
   [points.length,uv.length,light.length,ids.length,sprays.length]=mark
   scene.add(wilsonTree)
  }`)
let nav=read('../src/nav.js')
nav=change(nav,'let i=indexOf(location.hash.slice(1))',"let i=indexOf(location.hash.slice(1)||'2340')")
nav=change(nav,"if(pos.x>120)dir=-1",`if(entry.get('promenade')==='1')detailView('wilson-east',true)
 else if(entry.get('promenade')==='tree'){
  const [x,z,X,Y,Z]=treePass[0]
  pos.set(x,ground(x,z)+1.67,z);face(X,Y,Z);[yaw,pitch]=look;look=null
 }
 else if(!location.hash&&!entry.has('corner')&&!entry.has('detail')&&!entry.has('bearing')){
  pos.set(84.5,1.67,25.8);yaw=-.04;pitch=.239;dir=-1
 }
 if(pos.x>120)dir=-1`)
nav=change(nav,"if($('info').open||e.target","if(document.querySelector('dialog[open]')||e.target")
nav=change(nav,"<p>Ten AI panorama images",`<p>Choose Walk past Wilson House to follow the sidewalk at 2340. Choose Walk past Wilson tree for a view from the road. Drag to look away, or tap an arrow to take over. Street details includes close views of the bark, canopy and portico. You can climb the front steps as far as the closed doors.</p><p>Ten AI panorama images`)
nav=change(nav,'trees:[83.75,24.6,81,3.86','trees:[83.75,24.6,81,3.1')
nav=change(nav,'const streetDetails={',`const streetDetails={
 'wilson-bark':[79.84,17.85,81,1.95,16.38,'2340 · Tree close-up'],
 'wilson-canopy':[82.25,14.22,81,4.4,16.38,'2340 · Under the branches'],
 'wilson-east':[75.5,14.5,83.75,4.71,8.33,'2340 · East approach'],
 'wilson-door':[83.75,12.5,83.75,2.99,8.33,'2340 · Portico'],
 'wilson-west':[94.5,14.5,84.1,4.46,8.33,'2340 · Garden side'],`)
nav=change(nav,'function free(x,z,pad=0){',`function free(x,z,pad=0){
 // Leave the landing accessible between the columns but stop at the doors.
 const dx=Math.abs(x-83.75)
 if(dx<1.52&&(z<9.14+pad||(z<9.86+pad&&dx>.69-pad)))return false`)
nav=change(nav,'function ground(x,z){',`function ground(x,z){
 if(Math.abs(x-83.75)<1.44&&z<12.22){
  const start=surfaceLift(x,12.22)+.032
  const stair=datum(83.75)+.08+clamp((12.05-z)/.335+.8,0,7)*.16
  return start+(stair-start)*clamp((12.22-z)/.33,0,1)
 }`)
nav=change(nav,"const detailsMenu=",read('promenade.js')+"\nconst detailsMenu=")
nav=change(nav,"}else if(Object.hasOwn(streetDetails,v))","}else if(v==='promenade'||v==='tree-walk')walkPastWilson(v==='tree-walk');else if(Object.hasOwn(streetDetails,v))")
nav=change(nav,'if(drag[2]>3){','if(drag[2]>3){trackingWilson=false;')
nav=change(nav,"if(turn){yaw","if(turn){trackingWilson=false;look=null;yaw")
nav=change(nav,"const cruise=goal==='house'","const cruise=goal==='promenade'&&route.length===1?Math.min(activePace,1.65):goal==='house'")
nav=change(nav,"if(k===1)route.shift()","trackWilson();if(k===1)route.shift()")
nav=change(nav,"const label=streetDetails[goal]?.[5]","const label=goal==='promenade'?(treeWalk?'Wilson House · Curb tree':'Wilson House · Sidewalk'):streetDetails[goal]?.[5]")
nav=change(nav,"if(focus===null&&nearest!==current)",`const atTree=Math.hypot(pos.x-81,pos.z-16.38)<2.85 &&
  (pitch<-.45||Math.abs(wrap(Math.atan2(81-pos.x,pos.z-16.38)-yaw))<.9)
 if(atTree||(Math.abs(pos.x-83.75)<1.5&&pos.z<14)||goal==='promenade'&&trackingWilson&&route.length===1)nearest=indexOf('2340')
 if(focus===null&&nearest!==current)`)
nav=change(nav,' const modelReady=loadModel()','')
nav=change(nav,"const mats=await Promise.all(names.map(async k=>{let tx=await load(k);$('bar').value++;return tx}))\n await modelReady",`$('bar').max=names.length+2
 const counted=async promise=>{const result=await promise;$('bar').value++;return result}
 const [mats,tree]=await Promise.all([
  Promise.all(names.map(k=>counted(load(k)))),counted(loadWilsonTree()),counted(loadModel())
 ])
 wilsonTree=tree
 if(!tree)$('picker').querySelector('option[value="tree-walk"]').textContent='Walk past Wilson tree (fallback)'`)
nav=change(nav,"$('loading').hidden=true",`$('loading').hidden=true
 if(['1','tree'].includes(entry.get('promenade')))walkPastWilson(entry.get('promenade')==='tree')`)
nav=change(nav,'ready=true;dirty=true;r.shadowMap.needsUpdate=true;', 'winterLight();ready=true;dirty=true;')
nav=change(nav,'v=V(x,3.8+datum(x)',"v=V(x,(a==='2340'?14.4:3.8)+datum(x)")
nav+="\nwindow.mapss={toggleMap,stopWalk,visitWilson:()=>visit(indexOf('2340')),archive:()=>{stopWalk();keys={}}}"
for(const [id,js] of [['landscape',read('tree.js')+'\n'+landscape],['relief',architecture+'\n'+relief],['nav',nav]]){
 base=base.replace(new RegExp('<script src="src/'+id+'[.]js[^"]*"></script>'),()=>'<script>'+js+'</script>')
}
if(!base.includes('window.mapss=')||!base.includes('function wilsonFront')||!base.includes('function loadWilsonTree'))throw Error('Bundling failed')
const licenses=['react','react-dom','scheduler','three'].map(p=>p+'\n'+read('node_modules/'+p+'/LICENSE')).join('\n')
writeFileSync('../v2.html',base.trimEnd()+'\n<!--\n'+licenses+'\n-->\n')
