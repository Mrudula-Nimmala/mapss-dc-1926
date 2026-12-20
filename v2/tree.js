// Wilson House, 2340 S Street. The Blender export is in metres, Y up.
// Its origin is the soil line and local +Z faces the street.
let wilsonTree=null
async function loadWilsonTree(){
 const controller=new AbortController()
 const timer=setTimeout(()=>controller.abort(),25000)
 try{
  const response=await fetch('assets/wilson-tree.glb',{signal:controller.signal})
  if(!response.ok)throw Error('Tree request failed ('+response.status+')')
  const gltf=await new MapssV2.GLTFLoader().parseAsync(await response.arrayBuffer(),'')
  const root=gltf.scene,meshes=[]
  root.traverse(node=>{if(node.isMesh)meshes.push(node)})
  const trunk=meshes.find(o=>o.material.map&&o.material.normalMap)
  const shoots=meshes.find(o=>o.parent===trunk)
  if(!trunk||!shoots)throw Error('Incomplete Wilson tree')
  for(const mesh of meshes){
   mesh.castShadow=mesh.receiveShadow=true
   mesh.material.side=T.FrontSide
  }
  for(const tex of [trunk.material.map,trunk.material.normalMap]){
   tex.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
  }
  // Only conform the buried roots to the street grade. The stem stays vertical.
  const [x,z]=trees.find(([x,z])=>x===81&&z<22)
  const ground=surfaceLift(x,z)
  root.position.set(x,ground+.007,z)
  const p=trunk.geometry.attributes.position
  const shade=new Float32Array(p.count*3)
  for(let i=0;i<p.count;i++){
   const h=p.getY(i)
   if(h<.15)p.setY(i,h+(surfaceLift(x+p.getX(i),z+p.getZ(i))-ground)*clamp(1-h/.15,0,1))
   const tone=.26+.62*clamp(h/.32,0,1)
   shade.set([tone,tone,tone],i*3)
  }
  trunk.geometry.setAttribute('color',new T.BufferAttribute(shade,3))
  trunk.material.vertexColors=true
  shoots.material.color.multiplyScalar(.73)
  p.needsUpdate=true
  root.add(rootSoil(root.position))
  addTwigLevels(trunk,shoots)
  return root
 }catch(error){
  // The existing procedural tree is kept in this case, including its collisions.
  console.warn('Wilson House is using the fallback tree.',error)
  return null
 }finally{clearTimeout(timer)}
}

// A shallow, irregular soil bed lets each root disappear into the grade.
// Use a separate seed so that the other street trees retain their silhouettes.
function rootSoil(origin){
 let seed=2340
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const rim=80,rings=38,points=[],colors=[],index=[]
 for(let k=0;k<=rings;k++)for(let i=0;i<rim;i++){
  const a=2*PI*i/rim,t=k/rings
  const d=t*(.53+.045*Math.cos(5*a)+.028*Math.sin(9*a)+.008*rand())
  const x=d*Math.cos(a)*1.18,z=d*Math.sin(a)
  const y=surfaceLift(origin.x+x,origin.z+z)-origin.y+.018
  const relief=.042*Math.exp(-d*10)+.009*Math.sin(a*3+d*8)*(1-t)
  points.push(x,y+relief+.006*(rand()-.24)+.008-.041*t**8,z)
  const tone=(.36+.67*rand()+.38*rand()**6)*(.34+.66*clamp((d-.07)/.19,0,1))
  colors.push(.094*tone,.056*tone,.029*tone)
  if(k){
   const j=k*rim+i,next=k*rim+(i+1)%rim
   index.push(j-rim,next,j)
   if(k>1)index.push(next-rim,next,j-rim)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.setIndex(index);geo.computeVertexNormals()
 const bed=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1}))
 bed.receiveShadow=true
 return bed
}

// Each segment of the editable Blender splines joins two pentagonal rings.
// Far away, keep the same outline of the larger shoots and skip subpixel tips.
// Share vertex buffers and use hysteresis so stepping back and forth is stable.
function addTwigLevels(trunk,shoots){
 const g=shoots.geometry,p=g.attributes.position,id=g.index?.array
 if(!id||id.length%30||p.count%5)return
 const distant=[],a=V(),b=V()
 for(let i=0;i<id.length;i+=30){
  const j=id[i]
  if(id[i+1]!==j+1||id[i+2]!==j+6)return
  a.fromBufferAttribute(p,j);b.fromBufferAttribute(p,j+1)
  if(a.distanceToSquared(b)>.0035**2)for(let k=i;k<i+30;k++)distant.push(id[k])
 }
 if(!distant.length||distant.length===id.length)return
 const reduced=new T.BufferGeometry()
 for(const [key,attr] of Object.entries(g.attributes))reduced.setAttribute(key,attr)
 reduced.setIndex(distant)
 const far=new T.Mesh(reduced,shoots.material)
 far.castShadow=far.receiveShadow=true
 const levels=new T.LOD()
 levels.addLevel(shoots,0)
 levels.addLevel(far,33,.14)
 trunk.add(levels)
}
