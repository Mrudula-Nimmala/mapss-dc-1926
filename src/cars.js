const vehicles=[[21.5,18.65,0x382620],[47,25.36,0x223638],[74,18.65,0x5c251b],[121,25.36,0x402020]]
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
 const fender=new T.TorusGeometry(.535,.066,10,36,Math.PI)
 const rubber=mat(0x151414,7,.01),steel=mat(0x222023,70,.016),glass=mat(0x11181a,97,.071),chrome=mat(0xad9266,82,.39),lamp=mat(0xa09073,60,.52),wood=mat(0x6b4020,20,.025)
 function shape(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  let id=g.uuid+m.uuid;if(!batch.has(id))batch.set(id,[g,m,[]])
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix()
  batch.get(id)[2].push(o.matrix.clone().premultiply(root.matrix))
 }
 const box=(...args)=>shape(cube,...args)
 const disk=(m,x,y,z,r,h)=>shape(tube,m,x,y,z,r,h,r,PI/2)
 for(let [x,z,color] of vehicles){
  root.position.set(x,surfaceLift(x,z)-.09,z)
  root.quaternion.setFromUnitVectors(up,gradeNormal(x,z));root.rotateY(z<22?0:PI);root.updateMatrix()
  let paint=mat(color,79,.036)
  box(steel,0,.475,0,3.85,.18,1.27)
  shape(body,paint,-.49,.871,0,1,1,1)
  box(rubber,-.49,1.216,0,2.55,.055,1.45)
  shape(roof,steel,-.51,1.955,0,1,1,1)
  box(chrome,-.51,1.878,0,2.599,.016,1.55)
  box(steel,.88,1.873,0,.22,.045,1.47,0,0,-.31)
  for(let a of [-1,1]){
   box(glass,-.49+1.237*a,1.549,0,.036,.641,1.368)
   box(steel,-.49+1.247*a,1.552,0,.048,.046,1.38)
   if(a<0){
    box(paint,-1.758,1.319,0,.046,.187,1.383)
    box(paint,-1.758,1.803,0,.046,.158,1.383)
    for(let d of [-1,1])box(paint,-1.76,1.559,d*.598,.05,.42,.186)
   }
   box(chrome,2.098*a,.437,0,.058,.085,1.89)
   box(steel,1.966*a,.395,0,.3,.072,.1)
   box(steel,-.49,.445,.79*a,2.2,.089,.282)
   box(chrome,-.49,.459,.934*a,2.18,.026,.018)
   for(let t of [-1.693,-.53,.71])box(paint,t,1.551,.69*a,.094,.698,.078)
   for(let t of [-1.12,.09]){
    box(glass,t,1.554,.686*a,1.13,.625,.042)
    box(steel,t,.881,.722*a,1.185,.612,.024);box(paint,t,.881,.741*a,1.144,.565,.023)
    box(chrome,t+.413,1.1,.775*a,.145,.028,.033)
   }
   box(chrome,-.49,1.197,.743*a,2.49,.014,.022)
   for(let t of [-1.378,1.372]){
    let Z=a*.762
    shape(ring,rubber,t,.43,Z,1,1,1);shape(rim,chrome,t,.43,Z,1,1,1)
    disk(steel,t,.43,Z,.104,.18);disk(chrome,t,.43,Z+a*.102,.072,.07)
    for(let j=0;j<6;j++)box(wood,t,.43,Z,.026,.601,.046,0,0,PI*j/6)
    shape(fender,steel,t,.43,Z,1,1,2.83)
    shape(fender,chrome,t,.43,Z+a*.175,1,1,.135)
   }
   shape(tube,chrome,1.824,1.141,.595*a,.149,.211,.149,0,0,PI/2)
   shape(tube,lamp,1.944,1.141,.595*a,.129,.024,.129,0,0,PI/2)
   shape(rim,chrome,1.956,1.141,.595*a,.466,.466,.66,0,PI/2)
   box(chrome,1.80,.952,.588*a,.032,.214,.032)
   box(steel,1.94,.89,.62*a,.039,.038,.45)
   box(chrome,.715,1.56,.684*a,.069,.655,.038)
   box(chrome,1.378,.429,.895*a,.054,.055,.023)
  }
  shape(bonnet,paint,1.351,.918,0,1,1,1)
  shape(radiator,chrome,1.939,.893,0,1,1,1)
  box(chrome,1.38,1.278,0,1.08,.018,.022)
  box(rubber,1.996,.873,0,.028,.682,.883)
  for(let j=0;j<33;j++)box(steel,2.018,.873,-.4+j*.025,.014,.645,.009)
  box(steel,2.123,.46,0,.025,.172,.458)
  box(chrome,2.138,.523,0,.014,.009,.444)
  box(chrome,2.138,.391,0,.014,.009,.444)
  shape(tube,chrome,2.021,1.153,0,.066,.024,.052,0,0,PI/2)
  for(let d of [-1,1])for(let j=0;j<12;j++)box(steel,1.12+j*.051,.98,d*.485,.022,.311,.012,0,0,-.09)
  shape(tube,chrome,1.932,1.32,0,.063,.094,.063)
  shape(ring,rubber,-1.844,.984,0,1,1,1,0,PI/2)
  shape(tube,steel,-1.844,.984,0,.311,.152,.311,0,0,PI/2)
 }
 for(let [g,m,arr] of batch.values()){
  let inst=new T.InstancedMesh(g,m,arr.length);arr.forEach((t,i)=>inst.setMatrixAt(i,t));inst.castShadow=inst.receiveShadow=true;scene.add(inst)
 }
}
