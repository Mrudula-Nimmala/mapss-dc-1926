// Exercise actual meshes and navigation without a browser or a GPU.
const assert=require('node:assert/strict')
const {readFileSync}=require('node:fs')
const path=require('node:path')
const T=require('../vendor/three.min.js')
const source=name=>readFileSync(path.join(__dirname,'..','src',name+'.js'),'utf8')
const nav=source('nav')
const part=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i+1);assert.ok(i>=0&&j>i,a);return s.slice(i,j)}
const block=source('block').slice(source('block').indexOf('[lots,evidence]='))
const scene=source('scene')
const ground=source('landscape')
const code='const '+block+'\n'+scene.slice(scene.indexOf('const records=evidence'))+'\n'+
 part(ground,'const fileOf=','const load=')+source('relief')+
 ';return {active,elevations,streetscape,fileOf}'
const hits=[],created=[]
const make=(geometry,material)=>{const mesh=new T.Mesh(geometry,material);created.push(mesh);return mesh}
const getMaterial=map=>new T.MeshBasicMaterial({map})
const {active,elevations,streetscape,fileOf}=Function('T','object','flat','lit','hits','scene',code)(T,make,getMaterial,getMaterial,hits,new T.Scene())
const photos={}
for(const key of [...Object.keys(elevations),'north-garden','south-garden']){
 const file=fileOf(key)
 assert.equal(file,'panoramas/'+key+'.jpg')
 const data=readFileSync(path.join(__dirname,'..',file))
 assert.equal(data.readUInt16BE(0),0xffd8)
 photos[key]=new T.Texture({width:1774,height:887})
}
const atlas=new T.Texture({width:768,height:768})
streetscape(photos,atlas,atlas)
assert.deepEqual(hits.map(h=>h.userData.a),active.map(a=>a[0]))
for(const plate of Object.values(photos)){
 const mesh=created.find(o=>o.material.map===plate)
 assert.ok(mesh)
 const {position,uv}=mesh.geometry.attributes
 assert.ok(position.count>0&&position.count===uv.count)
 assert.ok(position.array.every(Number.isFinite))
 assert.ok(uv.array.every(x=>x>=0&&x<=1))
 mesh.geometry.computeBoundingBox()
 assert.ok(mesh.geometry.boundingBox.min.y>=-10)
 assert.ok(mesh.geometry.boundingBox.max.y<26)
}
// Advance the shipped animation code at different frame rates and inject a stall.
// Check every step in both directions, including turns, speed changes and final braking.
const terrain=scene.slice(scene.indexOf('// USGS EPQS'))
const grade=Function('clamp',terrain+';return {streetElevation,surfaceLift,curbOffset}')(T.MathUtils.clamp)
assert.ok(Math.abs(grade.streetElevation(-21)-grade.streetElevation(153)-12.075)<.001)
for(let x=-21;x<153;x+=.5){
 const fall=grade.streetElevation(x)-grade.streetElevation(x+.5)
 assert.ok(fall>.025&&fall<.045)
}
for(const x of [0,34,80,120]){
 const center=grade.surfaceLift(x,22)
 for(const side of [-1,1]){
  const gutter=grade.surfaceLift(x,22+side*4.75)
  assert.ok(center-gutter>.08)
  assert.ok(grade.surfaceLift(x,22+side*8.95)>gutter)
 }
}
const motion=part(nav,'function smoothAngle','async function boot')
const details=part(nav,'const streetDetails=','const detailsMenu=')
const fleet=new T.Scene()
const vehicles=Function('T','scene',`
 const V=(...xyz)=>new T.Vector3(...xyz),clamp=T.MathUtils.clamp,PI=Math.PI
 ${terrain}
 ${source('cars')}
 cars(new T.Texture())
 return vehicles
`)(T,fleet)
const stops=Function(details+';return streetDetails')()
assert.equal(new Set(vehicles.map(v=>v[3])).size,4)
for(const [x,z,,style] of vehicles){
 assert.equal(stops[style][2],x)
 assert.equal(stops[style][4],z)
}
assert.ok(fleet.children.length>0)
for(const mesh of fleet.children){
 assert.ok(mesh.instanceMatrix.array.every(Number.isFinite))
 assert.ok(mesh.geometry.attributes.position.array.every(Number.isFinite))
}
const harness=Function('T',`
${details}
const scene=new T.Scene(),cam=new T.PerspectiveCamera(),pos=cam.position
const PI=Math.PI,clamp=T.MathUtils.clamp,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
let keys={};const sky={position:new T.Vector3()},r={render(){}},document={hidden:false,querySelectorAll:()=>[]}
const free=(x,z)=>x<=144&&x>=-16
let t=1,yaw=0,pitch=0,last=0,focus=null,drag=null,dir=1,route=[],goal=null,look=null,velocity=0
let tour=false,ready=true,dirty=true,fullScale=1,renderScale=1
const $=()=>({open:false}),requestAnimationFrame=()=>{},adaptResolution=()=>{},updateUI=()=>{},button=()=>{},V=(...a)=>new T.Vector3(...a)
${terrain}
${part(nav,"function ground(","// Half-metre")}
${part(nav,"const paces=","function changePace")}
${part(nav,"function stopWalk()","function vantage")}
${part(nav,"const strides=","onkeydown=e=>")}
const path=(x,z)=>[[x,z]]
${motion}
function manual(key,taps,holdFrames=0,start=0){
 stopWalk();pos.set(start,ground(start,22)+1.67,22);yaw=PI/2;pace=1
 for(let i=0;i<taps;i++){
  inputKey(key,1)
  for(let j=0;j<holdFrames;j++)frame(t+=16)
  releaseKey(key,1,holdFrames>0)
 }
 const released=pos.x
 for(let i=0;i<160;i++)frame(t+=33)
 return {x:pos.x,z:pos.z,released,blocked}
}
function run(dt,start,sign,speed){
 pos.set(start,ground(start,22)+1.67,22);dir=sign;pace=speed
 yaw=-sign*PI/2;drive()
 let steps=0,max=0,angle=0
 while(goal&&steps<30000){
  const previous=pos.clone(),heading=yaw
  t+=steps===37?1250:dt
  frame(t)
  if((pos.x-previous.x)*sign<0||pos.z!==22||!Number.isFinite(pos.x))throw Error('Invalid step')
  if(Math.abs(pos.y-ground(pos.x,pos.z)-1.67)>.035)throw Error('Eye height drift')
  max=Math.max(max,previous.distanceTo(pos))
  angle=Math.max(angle,Math.abs(yaw-heading))
  steps++
 }
 return {x:pos.x,steps,max,angle,dir}
}
return {run,manual,ground,groundHit}`)
const {run,manual,ground:height,groundHit}=harness(T)
for(const x of [24,104]){
 const eye=new T.Vector3(64,height(64,22)+1.67,22)
 const target=new T.Vector3(x,height(x,22),22)
 const hit=groundHit(new T.Ray(eye,target.clone().sub(eye).normalize()))
 assert.ok(hit&&hit.distanceTo(target)<.001)
}
for(const [key,dx,dz] of [['w',1,0],['s',-1,0],['a',0,-1],['d',0,1]]){
 for(const taps of [1,3]){
  const {x,z}=manual(key,taps)
  assert.ok(Math.abs(x-1.5*taps*dx)<1e-5&&Math.abs(z-22-1.5*taps*dz)<1e-5)
 }
}
const hold=manual('w',1,80)
assert.ok(hold.x>2.5&&hold.x===hold.released)
assert.ok(manual('w',1,0,144).blocked)
for(const dt of [1000/60,1000/30,70]){
 for(const sign of [-1,1])for(const speed of [0,1,2]){
  const result=run(dt,sign>0?-16:144,sign,speed)
  assert.ok(Math.abs(result.x-(sign>0?144:-16))<.001)
  assert.ok(result.max<=Math.hypot(1,.08)*4.15*.05+.0001)
  assert.ok(result.angle<=1.34*.05+.0001)
  assert.equal(result.dir,-sign)
 }
}
console.log('Verified 10 panorama maps on fixed 3D geometry, 8 house targets and 18 full-length walks with bounded camera steps.')
