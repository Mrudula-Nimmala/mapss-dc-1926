const fs=require('fs'),assert=require('assert')
const js=['block','scene','cars','nav'].map(x=>fs.readFileSync(require('path').join(__dirname,'..','src',x+'.js'),'utf8')).join('\n')
const segment=(a,b)=>js.slice(js.indexOf(a),js.indexOf(b,js.indexOf(a)))
const def=segment('[lots,evidence]=','const T=THREE'),defs=segment('records=evidence,active=','PI=Math.PI')
const core=segment('const lamps=','function stopWalk()'),vantage=segment('function vantage(','function visit(')
const code='const '+def+'\nconst '+defs+'PI=Math.PI;\n'+segment('const vehicles=','function cars(')+core+vantage
const pos={x:-13.2,z:25.6},index={0:'2300',1:'2310',2:'2320',3:'2340',4:'2346',5:'2301',6:'2339',7:'2343'}
const {active,free,path,vista}=Function('pos','index',code+';function lot(i){return active.find(v=>v[0]===index[i])};return {active,free,path,vista:vantage}')(pos,index)
let targets=[[-13.2,25.6],[-15,22],[143,22]]
for(let i=0;i<8;i++){
 let [a,x,z]=active.find(v=>v[0]===index[i])
 targets.push(vista(i),[x,z<22?12:32])
}
for(const x of [-21,153])for(const z of [4,22,40])targets.push([x,z])
const details=Function(segment('const streetDetails=','const detailsMenu=')+';return streetDetails')()
for(const [x,z] of Object.values(details)){
 assert(free(x,z))
 targets.push([x,z])
}
let skips=0,tested=0,collisions=0
for (const [X,Z] of targets)for(const [x,z] of targets){
 if(Math.hypot(X-x,Z-z)<.5)continue
 pos.x=X;pos.z=Z;let route=path(x,z)
 if(!route.length){skips++;console.log('skipped',X,Z,x,z);continue}
 let u=X,v=Z
 for(let [a,b] of route){
  const n=Math.ceil(Math.hypot(a-u,b-v)*30)
  for(let k=1;k<=n;k++)if(!free(u+(a-u)*k/n,v+(b-v)*k/n)){
   if(collisions<4)console.log('hit',u,v,'to',a,b,'at',u+(a-u)*k/n,v+(b-v)*k/n)
   collisions++;break
  }
  u=a;v=b
 }
 assert(Math.hypot(u-x,v-z)<.4)
 tested++
}
console.log({tested,skips,collisions})

assert.strictEqual(skips,0)
assert.strictEqual(collisions,0)
assert.strictEqual(tested,870)
