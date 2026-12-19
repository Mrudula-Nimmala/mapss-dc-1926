let dirty=true,ready=false
const V=(...a)=>new T.Vector3(...a),loader=new T.TextureLoader(),hits=[]
const fileOf=k=>k in elevations||k.endsWith('-garden')?'panoramas/'+k+'.jpg':'Street-Photos/'+k+'.png'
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
 tx.anisotropy=Math.min(4,r.capabilities.getMaxAnisotropy())
 tx.wrapS=tx.wrapT=mirror?T.MirroredRepeatWrapping:T.RepeatWrapping;return tx
}
const sun=new T.DirectionalLight(0xffe4c6,4.02)
sun.position.set(4,48,63);sun.target.position.set(64,0,22);sun.castShadow=true
scene.add(sun,sun.target,new T.HemisphereLight(0xd6e6ff,0xceb59a,2.06))
Object.assign(sun.shadow.camera,{left:-92,right:92,bottom:-64,top:64,near:1,far:190});sun.shadow.camera.updateProjectionMatrix()
sun.shadow.bias=-.00014;sun.shadow.normalBias=.022;sun.shadow.mapSize.setScalar(Math.min(4096,r.capabilities.maxTextureSize))
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.shadowMap.autoUpdate=false
scene.background=new T.Color(0xb3d2f1);scene.fog=new T.FogExp2(0xccbbab,.0075)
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
  shader.uniforms.lightPhoto={value:plates['south-garden']}
  shader.fragmentShader='varying vec3 streetPos; uniform sampler2D roadPhoto,gutterPhoto,lightPhoto;\n'+shader.fragmentShader
   .replace('#include <map_fragment>',`#include <map_fragment>
    vec2 ground=streetPos.xz-vec2(0.,22.);
    float verge=abs(ground.y);
    // Project the long, soft branch shadows from the south plate at pavement
    // scale, with a slight skew so the shadow field crosses the curb.
    vec2 shadowCoord=ground*mat2(.046,.009,-.012,.088);
    vec2 penumbra=abs(2.*fract(shadowCoord+.013*sin(shadowCoord.yx*9.))-1.);
    vec3 fall=texture2D(lightPhoto,vec2(.116,.076)+penumbra*vec2(.769,.217)).rgb;
    float winterLight=smoothstep(.069,.244,dot(fall,vec3(.37,.52,.11)));
    vec2 mirrorUV=abs(2.*fract(ground/vec2(26.,7.)) - 1.);
    `+(road?`
    float sway=.027*sin(ground.x*.85)+.018*sin(ground.x*1.973);
    vec2 asphaltUV=vec2(.14+mirrorUV.x*.72,.073+.118*mirrorUV.y+sway);
    vec3 painted=texture2D(roadPhoto,asphaltUV).rgb;
    vec2 fineUV=fract((ground+vec2(.24*ground.y,.13*ground.x))/vec2(7.8,1.5));
    vec3 grit=texture2D(gutterPhoto,vec2(.35,.08)+fineUV*vec2(.34,.069)).rgb;
    float edge=smoothstep(3.8,4.75,verge);
    diffuseColor.rgb=(diffuseColor.rgb*.5+painted*.25+grit*.13+fall*.23)*vec3(.96,.99,1.08);
    diffuseColor.rgb*=mix(vec3(.76,.82,.94),vec3(1.36,1.24,1.06),winterLight);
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
    vec2 grid=vec2((ground.x+.42*sign(ground.y))/1.55,(verge-6.56)/1.4);
    float grain=texture2D(gutterPhoto,vec2(.32,.08)+fract(ground*.31)*vec2(.28,.10)).r;
    grid+=.009*(grain-.15);
    diffuseColor.rgb*=.63+.37*smoothstep(.01,.18,abs(verge-6.56)+grain*.11);
    grid.x+=.002*sin(ground.y*4.);
    vec2 cell=fract(grid);
    vec2 seam=min(cell,1.-cell)/max(fwidth(grid),vec2(.003));
    float joint=smoothstep(0.,1.25,min(seam.x,seam.y));
    float variety=fract(sin(dot(floor(grid),vec2(35.3,79.1)))*4281.);
    diffuseColor.rgb*=(.67+.23*joint+.135*variety)*mix(vec3(.76,.8,.89),vec3(1.24,1.13,1.),winterLight);
    `))
 }
}
function world(atlas,bark,far,plates){
 const q=atlas.image.width/2|0
 const asphalt=sample(atlas,4,4,q-8,q-8),paving=sample(atlas,q+4,4,q-8,q-8),brick=sample(atlas,7,q+6,q-14,q-12,false),bush=sample(atlas,q+4,q+4,q-8,q-8)
 const rind=sample(bark,576,932,68,277)
 atmosphere(far,plates)
 const grass=sample(plates["south-garden"],737,487,134,26);grass.repeat.set(92,255)
 const lawn=object(new T.PlaneGeometry(470,470),lit(grass,0xe7edcc),64,-.185,22,false);lawn.rotation.x=-PI/2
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
  // Shift the grass strip and its side faces from the back of the walk to the curb.
  if(c==='787d4f')for(let i=2;i<verts.length;i+=3){
   if(Math.abs(verts[i])<9)verts[i]-=Math.sign(verts[i])*2.24
  }
  const m=c==='696660'?asphalt:c==='787d4f'?grass:c==='b4a995'||c==='c6bfb0'?paving:null
  const tint=m===asphalt?0xc1bdd1:m===paving?(c==='b4a995'?0xcfbfb1:0xe1dace):m===grass?0xb8bbab:'#'+c
  if(c==='28302f'){
   // Smooth the vertical shafts while preserving horizontal edges and collars.
   const sums=new Map(),keys=[]
   for(let i=0;i<verts.length;i+=3){
    if(Math.abs(N[i+1])>.5)continue
    const key=[verts[i],verts[i+1],verts[i+2]].map(v=>v.toFixed(4)).join(',')
    keys.push([i,key])
    if(!sums.has(key))sums.set(key,V())
    sums.get(key).add(V(N[i],N[i+1],N[i+2]))
   }
   for(const [i,key] of keys)sums.get(key).normalize().toArray(N,i)
  }
  const mat=c==='28302f'?new T.MeshPhongMaterial({color:0x323131,specular:0x98887c,shininess:24}):
   c==='f4deb0'?new T.MeshPhongMaterial({color:0xfff0ce,emissive:0x443526,specular:0xffffee,shininess:42}):lit(m,tint)
  if(c==='c6bfb0'||m===grass){
   const curb=c==='c6bfb0'
   mat.customProgramCacheKey=()=>curb?'stone-setts':'tree-soil'
   mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 vergePos;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvergePos=position;')
    shader.uniforms.aggregate={value:asphalt}
    shader.fragmentShader='varying vec3 vergePos; uniform sampler2D aggregate;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     vec2 p=vec2(vergePos.x,abs(vergePos.z)+vergePos.y);
     float grit=texture2D(aggregate,p*.68).r;
     float mottling=texture2D(aggregate,p*.16).r;
     `+(curb?`
      float along=p.x*.69+.08*sin(p.x*1.39)+grit*.012;
      float joint=abs(fract(along+.5)-.5);
      float age=fract(sin(floor(along+.5)*31.61)*1933.);
      diffuseColor.rgb*=.77+.32*age+.51*grit;
      diffuseColor.rgb*=mix(.36,1.,smoothstep(.001,.006+fwidth(along),joint));
      diffuseColor.rgb*=smoothstep(-.14,.042,vergePos.y)*.53+.47;
     `:`
      float shoulder=smoothstep(.46,.76,abs(p.y-5.79)+.14*grit);
      vec3 earth=vec3(.135,.081,.04)*(.51+2.4*grit);
      diffuseColor.rgb=mix(diffuseColor.rgb,earth,clamp(.18+.74*shoulder+.23*sin(p.x*2.+p.y*6.),0.,1.))*(.61+2.2*mottling);
     `))
   }
  }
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
 foliage(rind,bush,plates);cars(plates['2339']);detailGround()
}
function foliage(rind,leaves,plates){
 const stems=[],dummy=new T.Object3D(),hedges=[],sprays=[]
 function stick(p,q,diam){let d=q.clone().sub(p);dummy.position.lerpVectors(p,q,.5);dummy.scale.set(diam,d.length()*1.035,diam);dummy.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());dummy.updateMatrix();stems.push(dummy.matrix.clone())}
 function fork(p,vec,radius,n){
  let q=p.clone().add(vec)
  const bend=V(random()-.5,random()-.5,random()-.5).multiplyScalar(vec.length()*.23)
  let prev=p
  for(let j=1;j<=4;j++){
   const k=j/4
   let next=p.clone().lerp(q,k).addScaledVector(bend,4*k*(1-k))
   stick(prev,next,radius*(1.12-.51*k));prev=next
  }
  if(n===0){
   let u=vec.clone().normalize(),length=vec.length()*(1.45+random()*.74)
   dummy.position.copy(p).addScaledVector(u,length*.5);dummy.scale.set(length*1.2,length,1)
   dummy.quaternion.setFromUnitVectors(V(0,1,0),u);dummy.rotateY(random()*PI);dummy.updateMatrix();sprays.push(dummy.matrix.clone())
  }
  if(!n)return
  let a=random()*PI*2
  for(let i=0;i<2;i++){
   let k=a+i*2.85,L=vec.length(),u=vec.clone().multiplyScalar(.72)
   u.x+=Math.sin(k)*L*.43;u.y+=(random()-.58)*.5*L;u.z+=Math.cos(k)*L*.43
   u.setLength(L*(.58+random()*.26));fork(q,u,radius*.555,n-1)
  }
 }
 // Vary the taper and root flare along one continuous trunk.
 function bole(base,p,R,phase){
  const g=new T.CylinderGeometry(1,1,1,20,20,true),v=g.attributes.position
  for(let i=0;i<v.count;i++){
   const t=v.getY(i)+.5,x=v.getX(i),z=v.getZ(i),a=Math.atan2(z,x)
   const c=base.clone().lerp(p,t)
   const flute=.5+.5*Math.cos(5*a+phase+t*3)
   const radius=R*(1.03-.36*t+.065*Math.sin(3*a+t*8)+(.53+1.42*flute**3)*Math.exp(-t*16))
   v.setXYZ(i,c.x+x*radius+R*.39*Math.sin(phase+t*5)*Math.sin(PI*t),c.y,c.z+z*radius)
  }
  g.computeVertexNormals()
  object(g,trunkMaterial)
 }
 const trunkMaterial=lit(rind,0xa5998c)
 rind.repeat.set(3,1.4)
 const planting=[...trees,[94,6],[110,3],[113,8],[97,1],[102,-1],[30,39],[40,40],[59,37],[82,40],[129,42]]
 for(let i=0;i<planting.length;i++){
  const small=i>=trees.length,scale=small?.46+random()*.27:.86+random()*.32
  let [x,z]=planting[i],h=(3.45+random()*2.1)*scale,R=(.102+random()*.182)*scale
  let base=V(x,-.07,z),p=V(x+random()*.43-.2,h,z+random()*.26-.13)
  bole(base,p,R,i*1.73)
  const branches=4+Math.floor(random()*4)
  for(let j=0;j<branches;j++){
   let a=j*2.4+i*.7,k=1.14+random()*2.55
   let u=V(Math.cos(a)*k,1.84+random()*2.71,Math.sin(a)*k).multiplyScalar(scale)
   if(!j)u.set(.36*scale,3.6*scale,.53*scale)
   fork(base.clone().lerp(p,j?.54+random()*.44:1),u,R*(j?.26+.26*random():.65),3)
  }
 }
 let mesh=new T.InstancedMesh(new T.CylinderGeometry(.87,1.05,1,8,1,true),lit(rind,0xaa9b8a),stems.length)
 stems.forEach((m,i)=>mesh.setMatrixAt(i,m));mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
 crowns(sprays,plates)
 let spray=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:boughTexture(),transparent:true,alphaTest:.07,side:T.DoubleSide,depthWrite:false,opacity:.52,forceSinglePass:true}),sprays.length)
 sprays.forEach((m,i)=>spray.setMatrixAt(i,m));scene.add(spray)
 function shrub(x,z,size,h){
  dummy.position.set(x,h*.31,z);dummy.scale.set(size,h*.73,size*.96);dummy.rotation.set(.12*random(),random()*6,.09*random());dummy.updateMatrix()
  hedges.push(dummy.matrix.clone())
 }
 for(let [a,x,z,w] of active)for(let d of [-1,1])for(let i=2.36;i<w/2-.12;i+=.67){
  shrub(x+d*i,22+Math.sign(z-22)*10.53,.75+random()*.12,i<3?1.14:.69+random()*.36)
  shrub(x+d*i,22+Math.sign(z-22)*12.3,.68+random()*.23,.89+random()*.6)
 }
 for(const [x,z] of [[94,8],[111,4],[114,8],[97,1],[113,1]]){
  for(let j=0;j<18;j++)shrub(x+random()*3-1.5,z+random()*2,.36+random()*.72,.37+random()*1.03)
 }
 for(let d of [-1,1])for(let x=-43;x<180;x+=1.46){
  if(!(d<0&&x>92&&x<116)&&!active.some(a=>(a[2]-22)*d>0&&Math.abs(x-a[1])<a[3]*.5+.9))shrub(x,22+d*(12+random()*2),1.84,1.22+random()*1.55)
 }
 let body=new T.SphereGeometry(1,13,9),p=body.attributes.position
 for(let i=0;i<p.count;i++){
  let x=p.getX(i),y=p.getY(i),z=p.getZ(i),j=.99+.035*Math.sin(39*x+18*z)+.041*Math.cos(25*y-28*z)+.024*Math.sin(16*x-32*y)
  p.setXYZ(i,x*j,Math.sign(y)*Math.pow(Math.abs(y),.77)*j,z*j)
 }
 body.computeVertexNormals()
 let bush=new T.InstancedMesh(body,lit(leaves,0xb1ab92),hedges.length)
 hedges.forEach((m,i)=>{
  bush.setMatrixAt(i,m)
  bush.setColorAt(i,new T.Color().setHSL(.082+random()*.13,.115+random()*.21,.64+random()*.31))
 });bush.castShadow=bush.receiveShadow=true;scene.add(bush)
}
