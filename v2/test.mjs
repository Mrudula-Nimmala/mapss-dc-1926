// Exercise the actual navigation embedded in the published V2 page.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=file=>readFileSync(new URL(file,import.meta.url),'utf8')
const page=read('../v2.html')
const part=(source,from,to)=>{
 const i=source.indexOf(from),j=source.indexOf(to,i+1)
 assert(i>=0&&j>i,from)
 return source.slice(i,j)
}
const nav=(from,to)=>part(page,from,to)
const scene=read('../src/scene.js')
const navigation=[
 'const '+read('../src/block.js').split('document.getElementById(id),')[1],
 'const T={MathUtils:{clamp:(v,a,b)=>Math.min(b,Math.max(v,a))}}',
 scene.slice(scene.indexOf('const records=evidence')),
 part(read('../src/cars.js'),'const vehicles=','function cars('),
 nav('const lamps=','function button()'),
 nav('function stopWalk()','function turnAround()'),
 nav('const streetDetails=','const detailsMenu='),
 nav('const paces=','function changePace'),
 nav('function travelSpeed(','function frame('),
 `const pos={x:0,y:0,z:22},$=()=>({hidden:true}),button=()=>{},resetInput=()=>{}
 let goal,focus,look,dir,tour,dirty,velocity,route
 ;({free,ground,datum,path,pos,streetDetails,walkPastWilson,stopWalk,
    advance:dt=>{followPath(dt);return {goal,look}}})`
].join('\n')
const {free,ground,datum,path,pos,streetDetails,walkPastWilson,advance,stopWalk}=runInNewContext(navigation,{})
const east=streetDetails['wilson-east'],west=streetDetails['wilson-west']
const stops=[[84.5,25.8],east,streetDetails['wilson-door'],west,[83.75,9.5]]
for(const [X,Z] of stops){
 assert(free(X,Z))
 for(const [x,z] of stops){
  if(X===x&&Z===z)continue
  Object.assign(pos,{x:X,z:Z})
  let u=X,v=Z
  for(const [a,b] of path(x,z)){
   const n=Math.ceil(Math.hypot(a-u,b-v)*40)
   for(let k=1;k<=n;k++)assert(free(u+(a-u)*k/n,v+(b-v)*k/n))
   u=a;v=b
  }
  assert(Math.hypot(u-x,v-z)<.4)
 }
}
assert(!free(83.75,8.7))
for(const offset of [-1.037,1.037])assert(!free(83.75+offset,9.39))
assert(Math.abs(ground(83.75,9.5)-datum(83.75)-1.2)<.001)
for(let z=12.2;z>9.5;z-=.025){
 const rise=ground(83.75,z-.025)-ground(83.75,z)
 assert(rise>=-1e-6&&rise<.04)
}
for(const fps of [24,60,120])for(const [x,z] of [east,west]){
 Object.assign(pos,{x,z,y:ground(x,z)+1.67})
 walkPastWilson()
 for(let frame=0;frame<fps*16;frame++){
  const before=pos.x
  const {goal,look}=advance(1/fps)
  assert(free(pos.x,pos.z)&&pos.z===z)
  assert(Math.abs(pos.x-before)<=1.651/fps)
  assert(look.every(Number.isFinite))
  if(!goal)break
 }
 // followPath completes a segment within one millimetre of its endpoint.
 assert(Math.abs(Math.abs(pos.x-x)-19)<.001)
 walkPastWilson()
 assert.equal(advance(1/fps).goal,'promenade')
 stopWalk()
 assert.equal(advance(1/fps).goal,null)
}
console.log('V2 passed 20 approach routes, landing and column checks, and six sidewalk walks.')
