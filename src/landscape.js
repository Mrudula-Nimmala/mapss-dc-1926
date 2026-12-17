let dirty=true,ready=false
const V=(...a)=>new T.Vector3(...a),loader=new T.TextureLoader(),facades={},hits=[]
const fileOf=k=>k==='door'?'Hoover-Views/03-Entrance.png':(fronts[k]?fronts[k][0]:'Street-Photos/'+k+'.png')
const load=k=>loader.loadAsync(fileOf(k)).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy());return t})
function object(geo,mat,x=0,y=0,z=0,shadow=true){
 let m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m
}
const flat=(map,color=0xffffff)=>new T.MeshBasicMaterial({map,color})
const lit=(map,color=0xffffff)=>new T.MeshLambertMaterial({map,color,side:T.DoubleSide})
function sample(t,x,y,w,h,mirror=true){
 let c=document.createElement('canvas');c.width=w;c.height=h
 c.getContext('2d').drawImage(t.image,x,y,w,h,0,0,w,h)
 let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace
 tx.anisotropy=Math.min(8,r.capabilities.getMaxAnisotropy())
 tx.wrapS=tx.wrapT=mirror?T.MirroredRepeatWrapping:T.RepeatWrapping;return tx
}
const sun=new T.DirectionalLight(0xffe3b9,2.68)
sun.position.set(16,53,61);sun.target.position.set(64,0,22);sun.castShadow=true
scene.add(sun,sun.target,new T.HemisphereLight(0xfff5ee,0xc1b8b4,1.89))
Object.assign(sun.shadow.camera,{left:-92,right:92,bottom:-64,top:64,near:1,far:190});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00014;sun.shadow.normalBias=.022;sun.shadow.mapSize.setScalar(Math.min(4096,r.capabilities.maxTextureSize))
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false
scene.background=new T.Color(0xb3d2f1);scene.fog=new T.FogExp2(0xe2d7c7,.0082)
let sky
function world(atlas,bark,far){
 let q=atlas.image.width/2|0
 let asphalt=sample(atlas,4,4,q-8,q-8),paving=sample(atlas,q+4,4,q-8,q-8),brick=sample(atlas,7,q+6,q-14,q-12,false),bush=sample(atlas,q+4,q+4,q-8,q-8)
 let rind=sample(bark,576,932,68,277)
 atmosphere(far)
 let grass=sample(far,100,901,500,100);grass.repeat.set(50,230)
 let lawn=object(new T.PlaneGeometry(470,470),lit(grass,0x928d79),64,-.185,22,false);lawn.rotation.x=-PI/2
 for(let p of g.meshes[0].primitives){
  const c=g.materials[p.material].name.slice(1),verts=array(p.attributes.POSITION),N=array(p.attributes.NORMAL),I=array(p.indices),geo=new T.BufferGeometry()
  let rock=['b4a995','b9a68e','c6bfb0','c4b59d','c8b8a5','dfd4ba','eadac0'].includes(c)
  let m=active.some(a=>a[8]===c&&a[0]!=='2346')?brick:c==='696660'?asphalt:rock?paving:c==='787d4f'?grass:null
  let tint=m===brick?0xe3d7ce:m===asphalt?0xc7cde0:m===paving?(c==='b4a995'?0xb8b6b4:0xe1ded6):m===grass?0xa4a183:'#'+c
  const mat=lit(m,tint)
  if(!m){mat.color.multiplyScalar(.83)}
  if(c==='eadac0'||c==='dfd4ba')mat.color.multiplyScalar(1.36)
  let uv=[],scale=m===brick?1.78:m===asphalt?2.85:m===grass?240:2
  for(let i=0;i<verts.length;i+=3){
   let x=verts[i],y=verts[i+1],z=verts[i+2],top=Math.abs(N[i+1])>.7,u=Math.abs(N[i])>.7?z:x
   uv.push(u/scale,(top?z:y)/scale)
  }
  geo.setAttribute('position',new T.BufferAttribute(verts,3));geo.setAttribute('normal',new T.BufferAttribute(N,3));geo.setIndex(new T.BufferAttribute(I,1));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  object(geo,mat,64,0,22)
 }
 for(let [a,x,z,w,depth,h] of active){
  let tx=facades[a],[file,l,t,right,b]=fronts[a],d=z<22?1:-1
  const front=tx.clone();front.repeat.set((right-l)/1536,(b-t)/1024);front.offset.set(l/1536,1-b/1024);front.needsUpdate=true
  let wall=object(new T.PlaneGeometry(w,h),flat(front),x,h/2,z+d*(a==='2300'?.265:.423),false);wall.rotation.y=d<0?PI:0
  // Split the photographic wall into projecting bays for a parallax cue at street level.
  const bands={'2300':[[.365,.663,.4]],'2310':[[.38,.622,.56]],'2320':[[.421,.581,.61]],'2340':[[.405,.59,.51]],'2301':[[.36,.637,.55]],'2343':[[.395,.61,.59]],'2346':[[.44,.57,.57]],'2339':[[.395,.61,.53]]}
  for(const [u,v,dist] of bands[a]){
   const part=tx.clone();part.repeat.set((right-l)*(v-u)/1536,(b-t)/1024);part.offset.set((l+u*(right-l))/1536,1-b/1024);part.needsUpdate=true
   let px=x+d*w*((u+v)/2-.5)
   const face=object(new T.PlaneGeometry(w*(v-u),h),flat(part),px,h/2,z+d*dist,false);face.rotation.y=wall.rotation.y
   object(new T.BoxGeometry(w*(v-u)-.005,h-.015,dist-.13),lit(brick,0x997764),px,h/2,z+d*(dist+.126)/2,false)
  }
  let hit=new T.Mesh(new T.BoxGeometry(w,h+2,depth+1),new T.MeshBasicMaterial());hit.position.set(x,h/2+1,z-d*(depth-1)/2);hit.userData.a=a;hit.updateMatrixWorld();hits.push(hit)
 }
 const close=sample(facades.door,604,254,329,426)
 object(new T.PlaneGeometry(2.87,3.76),flat(close),.15,3.39,8.416,false)
 foliage(rind,bush);cars(far);detailGround();sideSashes()
}
function foliage(rind,leaves){
 const stems=[],twigs=[],dummy=new T.Object3D(),hedges=[],sprays=[]
 function stick(p,q,diam){let d=q.clone().sub(p);dummy.position.lerpVectors(p,q,.5);dummy.scale.set(diam,d.length()*1.035,diam);dummy.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());dummy.updateMatrix();stems.push(dummy.matrix.clone())}
 function fork(p,vec,radius,n){
  let q=p.clone().add(vec)
  if(radius>.033){
   let mid=p.clone().lerp(q,.48);mid.x+=vec.length()*.084*(random()-.5);mid.z+=vec.length()*.091*(random()-.5)
   stick(p,mid,radius);stick(mid,q,radius*.88)
  }
  else twigs.push(p.x,p.y,p.z,q.x,q.y,q.z)
  if(n===3){
   let u=vec.clone().normalize(),length=vec.length()*(1.38+random()*1.65)
   dummy.position.copy(p).addScaledVector(u,length*.5);dummy.scale.set(length*1.2,length,1)
   dummy.quaternion.setFromUnitVectors(V(0,1,0),u);dummy.rotateY(random()*PI);dummy.updateMatrix();sprays.push(dummy.matrix.clone())
  }
  if(!n)return
  let a=random()*PI*2
  for(let i=0;i<2;i++){
   let k=a+i*2.85,L=vec.length(),u=vec.clone().multiplyScalar(.72)
   u.x+=Math.sin(k)*L*.50;u.y+=(random()-.43)*.34*L;u.z+=Math.cos(k)*L*.50
   u.setLength(L*(.58+random()*.26));fork(q,u,radius*.655,n-1)
  }
 }
 for(let i=0;i<trees.length;i++){
  let [x,z]=trees[i],h=4.1+random()*1.95,R=.248+random()*.105
  let base=V(x,-.07,z),p=V(x+random()*.3,h,z+.1)
  stick(base,p,R);stick(base,base.clone().add(V(.02,.43,.01)),R*1.22)
  for(let j=0;j<7;j++){
   let a=j*2.4+i*.7,k=1.45+random()*1.53
   let u=V(Math.cos(a)*k,1.93+random()*2.44,Math.sin(a)*k)
   fork(p.clone().add(V(0,-1.6*random(),0)),u,R*(.302+.165*random()),6)
  }
 }
 let mesh=new T.InstancedMesh(new T.CylinderGeometry(.81,1.025,1,9),lit(rind,0xa99f94),stems.length)
 stems.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(twigs,3))
 const lines=new T.LineSegments(geom,new T.LineBasicMaterial({color:0x31241c,transparent:true,opacity:.46}));scene.add(lines)
 let spray=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:boughTexture(),transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.87,forceSinglePass:true}),sprays.length)
 sprays.forEach((m,i)=>spray.setMatrixAt(i,m));scene.add(spray)
 function shrub(x,z,size,h){
  dummy.position.set(x,h*.31,z);dummy.scale.set(size,h*.73,size*.96);dummy.rotation.set(.12*random(),random()*6,.09*random());dummy.updateMatrix()
  hedges.push(dummy.matrix.clone())
 }
 for(let [a,x,z,w] of active)for(let d of [-1,1])for(let i=2.36;i<w/2-.12;i+=.67){
  shrub(x+d*i,22+Math.sign(z-22)*10.53,.75+random()*.12,i<3?1.57:.84+random()*.36)
  shrub(x+d*i,22+Math.sign(z-22)*12.3,.68+random()*.23,.89+random()*.6)
 }
 for(let d of [-1,1])for(let x=-43;x<180;x+=1.46){
  if(!active.some(a=>(a[2]-22)*d>0&&Math.abs(x-a[1])<a[3]*.5+.9))shrub(x,22+d*(12+random()*2),2.12,1.65+random()*1.48)
 }
 let body=new T.SphereGeometry(1,23,16),p=body.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i),j=.99+.035*Math.sin(39*x+18*z)+.041*Math.cos(25*y-28*z)+.024*Math.sin(16*x-32*y)
  p.setXYZ(i,x*j,Math.sign(y)*Math.pow(Math.abs(y),.77)*j,z*j)
 }
 body.computeVertexNormals()
 let bush=new T.InstancedMesh(body,lit(leaves,0x989684),hedges.length)
 hedges.forEach((m,i)=>bush.setMatrixAt(i,m));bush.castShadow=bush.receiveShadow=true;scene.add(bush)
}
