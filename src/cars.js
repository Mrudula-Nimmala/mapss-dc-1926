const vehicles=[[21.5,18.65,0x281f23,'sedan'],[47,25.36,0x1c393e,'coupe'],[74,18.65,0x59211e,'touring'],[121,25.36,0x121b26,'coach']]
function cars(far){
 const batch=new Map(),up=V(0,1,0),root=new T.Object3D(),o=new T.Object3D()
 let cube=new T.BoxGeometry(1,1,1),tube=new T.CylinderGeometry(1,1,1,20),ring=new T.TorusGeometry(.361,.069,10,32),rim=new T.TorusGeometry(.297,.02,6,28)
 let env=far.clone();env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 const mat=(color,shine=40,reflectivity=.023)=>new T.MeshPhongMaterial({color,shininess:shine,envMap:env,reflectivity,combine:T.MixOperation})
 // Rounded coachwork, separate from the narrow square window and door trim.
 function coachwork(w,h,d,radius){
  const geo=new T.BoxGeometry(w,h,d,12,6,10),{position,normal}=geo.attributes
  const inset=V(w/2-radius,h/2-radius,d/2-radius)
  for(let i=0;i<position.count;i++){
   const p=V().fromBufferAttribute(position,i),base=p.clone().clamp(inset.clone().negate(),inset)
   const n=p.sub(base).normalize(),v=base.addScaledVector(n,radius)
   position.setXYZ(i,v.x,v.y,v.z);normal.setXYZ(i,n.x,n.y,n.z)
  }
  return geo
 }
 const bonnet=coachwork(1.19,.718,.995,.143),roof=coachwork(2.72,.188,1.58,.089)
 const radiator=coachwork(.123,.823,.975,.061),body=coachwork(2.59,.79,1.46,.087)
 // Rolled sheet-metal wings sweep into the running board.
 function wing(front){
  const p=[],indices=[]
  const path=new T.CatmullRomCurve3((front?
   [[-1.01,.43],[-.79,.47],[-.55,.74],[-.34,.918],[0,.975],[.35,.91],[.58,.752],[.67,.69]]:
   [[-.57,.445],[-.50,.72],[-.33,.905],[0,.97],[.33,.88],[.55,.64],[.68,.46],[.9,.43]]
  ).map(([x,y])=>V(x,y,0)))
  const section=[[-.181,-.06],[-.181,-.02],[-.164,0],[-.105,.012],[.105,.012],[.164,0],[.181,-.02],[.181,-.06]]
  for(let i=0;i<=32;i++){
   const {x,y}=path.getPoint(i/32)
   for(let j=0;j<section.length;j++){
    const [z,h]=section[j],n=p.length/3
    p.push(x,y+h,z)
    if(i&&j)indices.push(n-9,n-1,n,n-9,n,n-8)
   }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setIndex(indices);g.computeVertexNormals()
  return g
 }
 const frontWing=wing(true),rearWing=wing(false)
 const rubber=mat(0x161619,6,.003),steel=mat(0x121315,68,.032),glass=mat(0x172124,110,.21)
 const chrome=mat(0x9d9990,100,.61),lamp=mat(0xc9c5ad,75,.36),wood=mat(0x663723,18,.015)
 const leather=mat(0x42271d,18,.007),canvas=mat(0x312e28,6,.008),red=mat(0x880e08,45,.04)
 const cushion=coachwork(.17,.48,1.23,.08),fold=coachwork(.38,.11,1.47,.054)
 const ball=new T.SphereGeometry(1,20,14),bead=new T.TorusGeometry(.347,.006,6,40)
 const steering=new T.TorusGeometry(.182,.013,8,32)
 steel.side=T.DoubleSide
 glass.transparent=true;glass.opacity=.57;glass.depthWrite=false
 lamp.emissive.setHex(0x26251c)
 function shape(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  let id=g.uuid+m.uuid;if(!batch.has(id))batch.set(id,[g,m,[]])
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix()
  batch.get(id)[2].push(o.matrix.clone().premultiply(root.matrix))
 }
 const box=(...args)=>shape(cube,...args)
 const disk=(m,x,y,z,r,h)=>shape(tube,m,x,y,z,r,h,r,PI/2)
 for(const [x,z,color,style] of vehicles){
  root.position.set(x,surfaceLift(x,z)-.09,z)
  root.quaternion.setFromUnitVectors(up,gradeNormal(x,z));root.rotateY(z<22?0:PI);root.updateMatrix()
  const paint=mat(color,96,.033),open=style==='touring',short=style==='coupe',town=style==='coach'
  const rear=short?-.68:-1.74,top=short?1.751:town?1.937:open?1.726:1.852
  const mid=(rear+.74)/2,H=top-1.232,cy=1.232+.5*H
  // Chassis, sill and hollow passenger compartment.
  box(steel,0,.447,0,3.78,.133,1.18)
  shape(body,paint,-.49,.655,0,1,.37,.91)
  box(rubber,-.47,.794,0,2.36,.04,1.32)
  box(paint,.66,1.009,0,.28,.52,1.36)
  box(wood,.51,1.113,0,.06,.234,1.29)
  box(paint,-1.68,1.014,0,.19,.52,1.34)
  if(short)shape(body,paint,-1.192,.965,0,.456,.59,.946,0,0,.102)
  // Channel-stitched bench seats, steering column and wood-rimmed wheel.
  for(const seat of short?[-.411]:[-1.437,-.384]){
   shape(cushion,leather,seat,1.133,0,1,1.16,1,0,0,.135)
   shape(cushion,leather,seat+.25,.88,0,1,1,1,0,0,PI/2)
   for(let j=-5;j<=5;j++)shape(ball,leather,seat+.079,1.155,j*.106,.035,.23,.052,0,0,.135)
  }
  shape(tube,steel,.406,1.105,-.343,.022,.49,.022,0,0,.78)
  shape(steering,wood,.234,1.279,-.343,1,1,1,PI/2,0,.78)
  box(chrome,.234,1.279,-.343,.022,.022,.35)
  box(chrome,.234,1.279,-.343,.355,.018,.018,0,0,.78)
  // Split windscreen, sloped frame and visor.
  box(glass,.736,cy,0,.008,H,1.353,0,0,.075)
  for(const k of [0,.52,1])box(open?chrome:steel,.736+(.5-k)*H*.075,1.232+k*H,0,.042,.032,1.398)
  if(!open){
   shape(roof,steel,mid,top+.07,0,(.74-rear+.16)/2.72,1,1)
   box(steel,.865,top-.04,0,.248,.041,1.47,0,0,-.29)
   for(const a of [-1,1]){
    box(paint,rear,cy,a*.588,.073,H,.237)
    box(paint,rear,cy+a*H*.405,0,.073,H*.19,.96)
   }
   // The rear window sits between two corner posts and two rails.
   box(glass,rear,cy,0,.012,H*.62,.956)
  }else{
   for(let j=0;j<3;j++)shape(fold,canvas,-1.632-j*.036,1.226+j*.088,0,1,1,1,0,0,.075*j)
   for(const side of [-1,1])box(leather,-1.682,1.398,.493*side,.47,.046,.057,0,0,.14)
  }
  for(const a of [-1,1]){
   const edge=a*.691
   box(paint,-.494,.962,edge,2.51,.524,.063)
   box(steel,-.466,1.213,a*.718,2.53,.06,.044)
   box(chrome,-.466,1.22,a*.744,2.49,.012,.008)
   box(open?chrome:paint,.736,cy,edge,.058,H+.06,.059,0,0,.075)
   if(!open){
    box(glass,mid,cy,edge,.74-rear,H,.009)
    box(steel,mid,top-.011,edge,.74-rear,.076,.099)
    const posts=short?[rear+.102]:town?[rear+.112,-1.09,-.27]:[rear+.093,-.51]
    for(const t of posts)box(paint,t,cy,edge,t===posts[0]?.264:.083,H,.081)
    box(chrome,mid,top+.012,a*.773,.74-rear+.12,.012,.015)
   }
   for(const [l,r] of short?[[rear,.703]]:town?[[-1.09,-.27],[-.27,.7]]:[[-1.55,-.51],[-.51,.704]]){
    for(const t of [l,r])box(rubber,t,.933,a*.728,.009,.49,.012)
    box(chrome,l+.144,1.12,a*.754,.136,.02,.036)
    disk(chrome,l+.196,1.12,a*.74,.027,.03)
    for(const y of [.81,1.117])box(steel,r-.015,y,a*.732,.021,.052,.019)
   }
   // Ribbed boards, rolled fenders, spoke wheels and inset hubs.
   box(steel,-.076,.417,a*.757,1.68,.067,.357)
   box(chrome,-.076,.438,a*.94,1.68,.012,.013)
   for(let i=0;i<6;i++)box(rubber,-.076,.454,a*(.72+i*.034),1.56,.008,.017)
   for(const t of [-1.378,1.372]){
    const Z=a*.762
    shape(t>0?frontWing:rearWing,steel,t,0,Z,1,1,1)
    shape(ring,rubber,t,.43,Z,1,1,1)
    shape(bead,rubber,t,.43,Z+.067*a,1,1,1)
    shape(rim,chrome,t,.43,Z+.019*a,1,1,1)
    disk(steel,t,.43,Z,.126,.155);disk(chrome,t,.43,Z+a*.091,.079,.04)
    shape(ball,chrome,t,.43,Z+a*.107,.062,.062,.028)
    const n=short||town?14:6
    for(let j=0;j<n;j++)box(n===6?wood:chrome,t,.43,Z+.038*a,n===6?.033:.009,.599,.023,0,0,PI*j/n)
   }
   // Headlamp bowls, clear convex lenses, light bar and tail lights.
   shape(ball,steel,1.81,1.087,.624*a,.166,.149,.149)
   shape(tube,chrome,1.89,1.087,.624*a,.152,.08,.152,0,0,PI/2)
   shape(ball,lamp,1.93,1.087,.624*a,.049,.13,.13)
   shape(rim,chrome,1.931,1.087,.624*a,.466,.466,.66,0,PI/2)
   box(chrome,1.835,.925,.624*a,.031,.203,.032)
   box(steel,1.84,.89,.603*a,.039,.038,.38)
   shape(tube,chrome,-1.865,.806,.565*a,.069,.14,.069,0,0,PI/2)
   shape(ball,red,-1.94,.806,.565*a,.024,.055,.055)
   box(steel,-1.827,.662,.565*a,.059,.286,.051)
   for(const end of [-1,1]){
    box(steel,end*1.982,.412,.431*a,.387,.059,.052)
    box(chrome,end*2.134,.432,.42*a,.044,.066,.865)
    box(chrome,end*2.1,.432,.901*a,.049,.067,.148,0,end*a*-.53)
    box(chrome,end*2.156,.433,.448*a,.029,.169,.047)
   }
  }
  shape(bonnet,paint,1.342,.916,0,1,1,1)
  shape(radiator,chrome,1.939,.893,0,1,1,1)
  box(chrome,1.354,1.279,0,1.158,.014,.022)
  box(rubber,2.004,.89,0,.019,.712,.864)
  for(let j=-19;j<=19;j++)box(steel,2.019,.89,j*.0215,.014,.693,.009)
  for(let j=-14;j<=14;j++)box(steel,2.018,.89+j*.023,0,.013,.006,.836)
  shape(tube,chrome,2.033,1.173,0,.057,.024,.048,0,0,PI/2)
  for(const d of [-1,1])for(let j=0;j<15;j++){
   const t=1.009+j*.048
   box(rubber,t,.958,d*.499,.016,.274,.009,0,0,-.095)
   box(paint,t+.008,.958,d*.507,.018,.274,.017,0,0,-.095)
  }
  shape(tube,chrome,1.932,1.319,0,.054,.069,.054)
  shape(ball,chrome,1.931,1.362,0,.081,.023,.057)
  // Rear-mounted spare, rim, hub and retaining straps.
  shape(ring,rubber,-1.906,.921,0,1,1,1,0,PI/2)
  shape(rim,chrome,-1.942,.921,0,1,1,1,0,PI/2)
  shape(tube,steel,-1.918,.921,0,.104,.325,.104,0,0,PI/2)
  for(let j=0;j<6;j++)box(wood,-1.936,.921,0,.04,.596,.024,PI*j/6)
  shape(ball,chrome,-2.078,.921,0,.029,.076,.076)
 }
 for(let [g,m,arr] of batch.values()){
  let inst=new T.InstancedMesh(g,m,arr.length);arr.forEach((t,i)=>inst.setMatrixAt(i,t));inst.castShadow=m!==glass;inst.receiveShadow=true;scene.add(inst)
 }
}
