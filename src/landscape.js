let dirty=true,ready=false
const V=(...a)=>new T.Vector3(...a),loader=new T.TextureLoader(),hits=[]
const fileOf=k=>k in elevations||k.endsWith('-garden')?'panoramas/'+k+'.jpg':'Street-Photos/'+k+'.png'
const load=k=>loader.loadAsync(fileOf(k)).then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy());return t})
function object(geo,mat,x=0,y=0,z=0,shadow=true){
 let m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.castShadow=shadow;m.receiveShadow=true;scene.add(m);return m
}
const flat=(map,color=0xffffff)=>new T.MeshBasicMaterial({map,color})
const lit=(map,color=0xffffff)=>new T.MeshLambertMaterial({map,color,side:T.DoubleSide})
function sample(t,x,y,w,h,mirror=true){
 let c=document.createElement('canvas');c.width=w;c.height=h
 c.getContext('2d').drawImage(t.image,x,y,w,h,0,0,w,h)
 let tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace
 tx.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
 tx.wrapS=tx.wrapT=mirror?T.MirroredRepeatWrapping:T.RepeatWrapping;return tx
}
const sun=new T.DirectionalLight(0xffe2bb,3.41)
sun.position.set(4,48,63);sun.target.position.set(64,0,22);sun.castShadow=true
scene.add(sun,sun.target,new T.HemisphereLight(0xe3edff,0xb9a797,1.85))
Object.assign(sun.shadow.camera,{left:-92,right:92,bottom:-64,top:64,near:1,far:190});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00014;sun.shadow.normalBias=.022;sun.shadow.mapSize.setScalar(Math.min(4096,r.capabilities.maxTextureSize))
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false
scene.background=new T.Color(0xb3d2f1);scene.fog=new T.FogExp2(0xe7cfb9,.0101)
let sky
// Low-frequency colour, winter light and aggregate from the panoramic road.
// Both scales use world coordinates. No texture swap or blend keyed to a stop.
function pavement(mat,road,plates){
 mat.customProgramCacheKey=()=>road?'pano-asphalt':'pano-paving'
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 streetPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nstreetPos=(modelMatrix*vec4(position,1.)).xyz;')
  shader.uniforms.roadPhoto={value:plates['2320']}
  shader.uniforms.gutterPhoto={value:plates['2300']}
  shader.fragmentShader='varying vec3 streetPos; uniform sampler2D roadPhoto,gutterPhoto;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    vec2 ground=streetPos.xz-vec2(0.,22.);
    float verge=abs(ground.y);
    vec2 mirrorUV=abs(2.*fract(ground/vec2(26.,7.)) - 1.);
    `+(road?`
    float sway=.027*sin(ground.x*.85)+.018*sin(ground.x*1.973);
    vec2 asphaltUV=vec2(.14+mirrorUV.x*.72,.073+.118*mirrorUV.y+sway);
    vec3 painted=texture2D(roadPhoto,asphaltUV).rgb;
    vec2 fineUV=fract((ground+vec2(.24*ground.y,.13*ground.x))/vec2(7.8,1.5));
    vec3 grit=texture2D(gutterPhoto,vec2(.35,.08)+fineUV*vec2(.34,.069)).rgb;
    float edge=smoothstep(3.8,4.75,verge);
    diffuseColor.rgb=(diffuseColor.rgb*.51+painted*.51+grit*.19)*vec3(1.01,.955,.93);
    diffuseColor.rgb*=1.-.39*edge;
    vec2 roadPos=ground+vec2(0.,22.);
    float shade=0.;
    ${vehicles.map(([x,z])=>`{
      vec2 local=abs(roadPos-vec2(${x.toFixed(3)},${z.toFixed(3)}));
      float core=length(max(vec2(0.),local-vec2(1.61,.59)));
      float wheel=length((local-vec2(1.375,.76))*vec2(1.,1.66));
      shade=max(shade,max(.88*(1.-smoothstep(.09,.66,core)),.99*(1.-smoothstep(.035,.33,wheel))));
    }`).join('')}
    diffuseColor.rgb*=1.-shade;
    `:`
    vec2 grid=ground*vec2(.707,1.02);
    grid.x+=mod(floor(grid.y),2.)*.25;
    vec2 cell=fract(grid);
    vec2 seam=min(cell,1.-cell)/max(fwidth(grid),vec2(.003));
    float joint=smoothstep(0.,1.25,min(seam.x,seam.y));
    float variety=fract(sin(dot(floor(grid),vec2(35.3,79.1)))*4281.);
    diffuseColor.rgb*=.71+.21*joint+.115*variety;
    `))
 }
}
function world(atlas,bark,far,plates){
 const q=atlas.image.width/2|0
 const asphalt=sample(atlas,4,4,q-8,q-8),paving=sample(atlas,q+4,4,q-8,q-8),brick=sample(atlas,7,q+6,q-14,q-12,false),bush=sample(atlas,q+4,q+4,q-8,q-8)
 const rind=sample(bark,576,932,68,277)
 atmosphere(far,plates)
 const grass=sample(far,100,901,500,100);grass.repeat.set(50,230)
 const lawn=object(new T.PlaneGeometry(470,470),lit(grass,0x928d79),64,-.185,22,false);lawn.rotation.x=-PI/2
 // Retain the surveyed model's street coordinates, paving, drains and lamps.
 // The old building faces are replaced as a unit to avoid duplicate windows.
 for(const p of g.meshes[0].primitives){
  const c=g.materials[p.material].name.slice(1)
  if(!['696660','b4a995','c6bfb0','787d4f','28302f','797267','f4deb0'].includes(c))continue
  const verts=array(p.attributes.POSITION),N=array(p.attributes.NORMAL),indices=array(p.indices),geo=new T.BufferGeometry()
  let I=indices
  if(c==='28302f'){
   I=[]
   for(let i=0;i<indices.length;i+=3){
    const dz=Math.abs(verts[indices[i]*3+2])
    if(dz<5.58)I.push(indices[i],indices[i+1],indices[i+2])
   }
   I=new Uint32Array(I)
  }
  const m=c==='696660'?asphalt:c==='787d4f'?grass:c==='b4a995'||c==='c6bfb0'?paving:null
  const tint=m===asphalt?0xc1bdd1:m===paving?(c==='b4a995'?0xcfbfb1:0xe1dace):m===grass?0xafa080:'#'+c
  const mat=lit(m,tint)
  if(m===asphalt||c==='b4a995')pavement(mat,m===asphalt,plates)
  const uv=[],scale=m===asphalt?3.86:m===grass?240:2
  for(let i=0;i<verts.length;i+=3){
   const x=verts[i],y=verts[i+1],z=verts[i+2],top=Math.abs(N[i+1])>.7,u=Math.abs(N[i])>.7?z:x
   uv.push(u/scale,(top?z:y)/scale)
  }
  geo.setAttribute('position',new T.BufferAttribute(verts,3));geo.setAttribute('normal',new T.BufferAttribute(N,3));geo.setIndex(new T.BufferAttribute(I,1));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  object(geo,mat,64,0,22)
 }
 streetscape(plates,paving,brick)
 foliage(rind,bush);cars(plates['2339']);detailGround()
}
function foliage(rind,leaves){
 const stems=[],twigs=[],dummy=new T.Object3D(),hedges=[],sprays=[]
 function stick(p,q,diam){let d=q.clone().sub(p);dummy.position.lerpVectors(p,q,.5);dummy.scale.set(diam,d.length()*1.035,diam);dummy.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());dummy.updateMatrix();stems.push(dummy.matrix.clone())}
 function fork(p,vec,radius,n){
  let q=p.clone().add(vec)
  if(radius>.033){
   let mid=p.clone().lerp(q,.48);mid.x+=vec.length()*.24*(random()-.5);mid.z+=vec.length()*.27*(random()-.5)
   stick(p,mid,radius);stick(mid,q,radius*.88)
  }
  else twigs.push(p.x,p.y,p.z,q.x,q.y,q.z)
  if(n===3){
   let u=vec.clone().normalize(),length=vec.length()*(1.26+random()*.94)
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
  let [x,z]=trees[i],h=4.4+random()*2.36,R=.202+random()*.105
  let base=V(x,-.07,z),p=V(x+random()*.3,h,z+.1)
  const knee=base.clone().lerp(p,.40).add(V(.09*(random()-.5),0,.13*(random()-.5)))
  stick(base,knee,R*1.11);stick(knee,p,R*.93)
  for(let j=0;j<7;j++){
   const a=j*2.39+i
   stick(V(x+Math.cos(a)*.276,-.015,z+Math.sin(a)*.27),V(x,.32+random()*.45,z),R*.48)
  }
  for(let j=0;j<7;j++){
   let a=j*2.4+i*.7,k=1.69+random()*2.39
   let u=V(Math.cos(a)*k,2.55+random()*2.89,Math.sin(a)*k)
   fork(base.clone().lerp(p,.72+random()*.275),u,R*(.34+.24*random()),5)
  }
 }
 let mesh=new T.InstancedMesh(new T.CylinderGeometry(.79,1.04,1,8,1,true),lit(rind,0xc4b6ac),stems.length)
 stems.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 const geom=new T.BufferGeometry();geom.setAttribute('position',new T.Float32BufferAttribute(twigs,3))
 const lines=new T.LineSegments(geom,new T.LineBasicMaterial({color:0x443225,transparent:true,opacity:.37}));scene.add(lines)
 let spray=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:boughTexture(),transparent:true,alphaTest:.07,side:T.DoubleSide,depthWrite:false,opacity:.99,forceSinglePass:true}),sprays.length)
 sprays.forEach((m,i)=>spray.setMatrixAt(i,m));scene.add(spray)
 function shrub(x,z,size,h){
  dummy.position.set(x,h*.31,z);dummy.scale.set(size,h*.73,size*.96);dummy.rotation.set(.12*random(),random()*6,.09*random());dummy.updateMatrix()
  hedges.push(dummy.matrix.clone())
 }
 for(let [a,x,z,w] of active)for(let d of [-1,1])for(let i=2.36;i<w/2-.12;i+=.67){
  shrub(x+d*i,22+Math.sign(z-22)*10.53,.75+random()*.12,i<3?1.14:.69+random()*.36)
  shrub(x+d*i,22+Math.sign(z-22)*12.3,.68+random()*.23,.89+random()*.6)
 }
 for(let x=92;x<117;x+=2.1)shrub(x,-3+random()*3,2.4,1.43+random()*3.26)
 for(let d of [-1,1])for(let x=-43;x<180;x+=1.46){
  if(!(d<0&&x>92&&x<116)&&!active.some(a=>(a[2]-22)*d>0&&Math.abs(x-a[1])<a[3]*.5+.9))shrub(x,22+d*(12+random()*2),2.12,1.69+random()*1.37)
 }
 let body=new T.SphereGeometry(1,13,9),p=body.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i),j=.99+.035*Math.sin(39*x+18*z)+.041*Math.cos(25*y-28*z)+.024*Math.sin(16*x-32*y)
  p.setXYZ(i,x*j,Math.sign(y)*Math.pow(Math.abs(y),.77)*j,z*j)
 }
 body.computeVertexNormals()
 let bush=new T.InstancedMesh(body,lit(leaves,0x928877),hedges.length)
 hedges.forEach((m,i)=>bush.setMatrixAt(i,m));bush.castShadow=bush.receiveShadow=true;scene.add(bush)
}
