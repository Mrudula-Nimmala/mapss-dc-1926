const vehicles=[[21.5,18.65,0x382620],[47,25.36,0x223638],[74,18.65,0x5c251b],[121,25.36,0x402020]]
function cars(far){
 const batch=new Map(),up=V(0,1,0),root=new T.Object3D(),o=new T.Object3D()
 let cube=new T.BoxGeometry(1,1,1),tube=new T.CylinderGeometry(1,1,1,20),ring=new T.TorusGeometry(.361,.069,10,32),rim=new T.TorusGeometry(.297,.02,6,28)
 let env=far.clone();env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 const mat=(color,shine=40,reflectivity=.023)=>new T.MeshPhongMaterial({color,shininess:shine,envMap:env,reflectivity,combine:T.MixOperation})
 const rubber=mat(0x151414,7,.01),steel=mat(0x222023,70,.016),glass=mat(0x1c2323,97,.158),chrome=mat(0x987c58,70,.27),lamp=mat(0xffe4a4,45,.15),wood=mat(0x6b4020,20,.025)
 function shape(g,m,x,y,z,w,h,d,rx=0,ry=0,rz=0){
  let id=g.uuid+m.uuid;if(!batch.has(id))batch.set(id,[g,m,[]])
  o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix()
  batch.get(id)[2].push(o.matrix.clone().premultiply(root.matrix))
 }
 const box=(...args)=>shape(cube,...args)
 const disk=(m,x,y,z,r,h)=>shape(tube,m,x,y,z,r,h,r,PI/2)
 for(let [x,z,color] of vehicles){
  root.position.set(x,-.09,z);root.rotation.y=z<22?0:PI;root.updateMatrix()
  let paint=mat(color,72,.055)
  box(steel,0,.475,0,3.85,.18,1.27)
  box(paint,-.49,.898,0,2.51,.71,1.42)
  box(rubber,-.49,1.216,0,2.55,.055,1.45)
  box(steel,-.51,1.926,0,2.65,.115,1.54)
  box(rubber,-.51,1.996,0,2.52,.06,1.42)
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
    for(let j=0;j<14;j++){
     let k=.075+2.99*(j+.5)/14
     box(steel,t+Math.cos(k)*.55,.43+Math.sin(k)*.55,a*.769,.129,.047,.37,0,0,k+PI/2)
    }
   }
   shape(tube,chrome,1.824,1.141,.595*a,.149,.211,.149,0,0,PI/2)
   shape(tube,lamp,1.941,1.141,.595*a,.129,.024,.129,0,0,PI/2)
  }
  box(paint,1.351,.906,0,1.16,.676,.964)
  box(paint,1.351,1.255,0,1.158,.067,.842)
  box(chrome,1.939,.887,0,.084,.795,.976)
  box(steel,1.987,.873,0,.028,.682,.883)
  for(let j=0;j<23;j++)box(chrome,2.006,.873,-.4+j*.036,.014,.645,.006)
  for(let d of [-1,1])for(let j=0;j<12;j++)box(steel,1.12+j*.051,.98,d*.485,.022,.311,.012,0,0,-.09)
  shape(tube,chrome,1.932,1.32,0,.063,.094,.063)
  shape(ring,rubber,-1.844,.984,0,1,1,1,0,PI/2)
  shape(tube,steel,-1.844,.984,0,.311,.152,.311,0,0,PI/2)
 }
 for(let [g,m,arr] of batch.values()){
  let inst=new T.InstancedMesh(g,m,arr.length);arr.forEach((t,i)=>inst.setMatrixAt(i,t));inst.castShadow=inst.receiveShadow=true;scene.add(inst)
 }
}
