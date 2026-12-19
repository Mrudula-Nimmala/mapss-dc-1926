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
    float crossDist=min(abs(ground.x+21.),abs(ground.x-153.));
    vec2 corner=vec2(8.35-crossDist,9.4-verge);
    float toCurb=length(max(corner,vec2(0.)))+min(0.,max(corner.x,corner.y))-4.65;
    float edge=1.-smoothstep(.0,.69,toCurb);
    diffuseColor.rgb=(diffuseColor.rgb*.73+painted*.12+grit*.08+fall*.12)*vec3(.91,.96,1.0);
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
    float dx=min(abs(ground.x+21.),abs(ground.x-153.));
    vec2 grid=vec2((ground.x+.42*sign(ground.y))/1.48,(verge-6.56)/1.4);
    if(dx<8.35&&verge>=9.4)grid=vec2((verge-9.4)/1.48,(dx-3.7)/1.55);
    else if(dx<8.35&&verge>4.74){
     vec2 arc=max(vec2(.0001),vec2(8.35-dx,9.4-verge));
     grid=vec2(atan(arc.x,arc.y)*3.1831,(4.65-length(arc))/1.55);
    }
    float grain=texture2D(gutterPhoto,vec2(.32,.08)+fract(ground*.31)*vec2(.28,.10)).r;
    grid+=.009*(grain-.15);
    diffuseColor.rgb*=.63+.37*smoothstep(.01,.18,abs(verge-6.56)+grain*.11);
    grid.x+=.002*sin(ground.y*4.);
    vec2 cell=fract(grid);
    vec2 seam=min(cell,1.-cell)/max(fwidth(grid),vec2(.003));
    float joint=smoothstep(.07,1.22,min(seam.x,seam.y));
    float variety=fract(sin(dot(floor(grid),vec2(35.3,79.1)))*4281.);
    diffuseColor.rgb*=(.34+.65*joint+.18*variety)*mix(vec3(.76,.8,.89),vec3(1.24,1.13,1.),winterLight);
    `))
 }
}
// Reuse the winter lawn sample at different angles to avoid rows of mirrored grass.
function winterGrass(mat){
 mat.customProgramCacheKey=()=>'winter-grass'
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec2 turfPos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\nturfPos=(modelMatrix*vec4(position,1.)).xz;')
  shader.fragmentShader='varying vec2 turfPos;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
   vec2 p=turfPos+.04*sin(turfPos.yx*7.2)+.08*sin(turfPos*3.1);
   vec3 a=texture2D(map,mat2(.75,2.3,-.4,4.1)*p).rgb;
   vec3 b=texture2D(map,mat2(-1.1,4.2,.86,1.8)*p).rgb;
   float blend=.5+.25*sin(p.x*2.6+p.y*3.3)+.25*sin(p.y*5.3-p.x*.72);
   float margin=abs(abs(turfPos.y-22.)-5.74);
   diffuseColor.rgb*=mix(a,b,blend)*mix(vec3(.64,.59,.56),vec3(.9,1.,.84),blend);
   diffuseColor.rgb*=1.-.35*smoothstep(.61,.8,margin)*(1.-smoothstep(.8,1.,margin));
  `)
 }
}
// Both junctions are illustrative. A common section sweeps around the four
// corners of each crossing so the granite lip, gutter and footway stay joined.
function sidewalks(paving,asphalt,plates,grass){
 const stripSoil=masonry(grass,true)
 const slab=masonry(paving,true),stone=masonry(paving,true),channel=masonry(asphalt,true)
 function strip(point,len,straight=false){
  const count=Math.ceil(len/1.48),step=len/count
  for(let j=0;j<count;j++){
   const start=j*step,shade=.87+.12*Math.sin(j*7.4)+.04*Math.sin(start*3.81)
   const divisions=straight||len>15?1:6
   for(let i=0;i<divisions;i++){
    const a=start+i*step/divisions,b=a+step/divisions
    function band(batch,d,h,D,H,tone,scale=310){
     batch.quad(point(a,d,h),point(b,d,h),point(b,D,H),point(a,D,H),
       [a*scale,d*scale,b*scale,(D+Math.abs(H-h))*scale],tone)
    }
    band(channel,-.36,-.085,-.04,-.086,.94)
    band(channel,-.04,-.086,0,-.084,.42)
    band(stone,0,-.09,.004,.045,[.38,.38,.79,.79])
    band(stone,.004,.045,.023,.063,1.18*shade)
    band(stone,.023,.063,.218,.063,shade)
    band(stone,.218,.063,.233,.032,.68)
    if(!i){
     const q=(u,d,y)=>point(u,d,y)
     stone.quad(q(a,0,-.086),q(a+.013,0,-.086),q(a+.013,-.002,.065),q(a,-.002,.065),[0,0,5,44],.27)
     stone.quad(q(a,0,.065),q(a+.013,0,.065),q(a+.013,.219,.065),q(a,.219,.065),[0,0,5,52],.42)
    }
    if(straight&&len>100){
     // Front gardens meet a continuous walk. Short spurs connect it to the curb.
     band(stripSoil,.22,.018,1.765,.018,.92,165)
     band(slab,1.765,.029,3.18,.029,1.02)
     band(slab,3.18,.029,4.65,.029,1.02)
     band(slab,4.65,.029,4.65,-.23,.61)
    }else{
     band(slab,.22,.028,1.81,.028,.98)
     band(slab,1.81,.028,3.19,.028,1.04)
     band(slab,3.19,.028,4.65,.028,1.02)
    }
   }
  }
 }
 for(const s of [-1,1]){
  for(const [l,r] of [[-112,-29.35],[-12.65,144.65],[161.35,242]]){
   strip((t,d,h)=>[l+t,h,22+s*(4.75+d)],r-l,true)
  }
  for(const x of [-21,153])for(const k of [-1,1]){
   const cx=x+k*8.35
   strip((t,d,h)=>[cx-k*(4.65-d)*Math.sin(t/4.65),h,22+s*(9.4-(4.65-d)*Math.cos(t/4.65))],Math.PI*4.65/2)
   strip((t,d,h)=>[x+k*(3.7+d),h,22+s*(9.4+t)],69)
  }
 }
 for(const [,x,z] of active){
  const side=Math.sign(z-22),near=22+side*4.98,far=22+side*6.52
  const l=x-.8,r=x+.8
  slab.quad([l,.036,near],[r,.036,near],[r,.036,far],[l,.036,far],[0,0,550,515],.93)
  for(let j=0;j<4;j++){
   const a=22+side*(9.36+j*1.2),b=a+side*1.2
   slab.quad([x-1.55,.032,a],[x+1.55,.032,a],[x+1.55,.032,b],[x-1.55,.032,b],[0,0,940,360],.92)
  }
 }
 winterGrass(stripSoil.finish().material)
 const walk=slab.finish()
 pavement(walk.material,false,plates)
 stone.finish();channel.finish()
 // Subdivide the carriageway for the longitudinal profile, crown and returns.
 // Use a single metre-based UV frame across all three streets.
 const road=masonry(asphalt,true)
 function grid(x0,x1,z0,z1,n,m){
  const p=(i,j)=>[x0+(x1-x0)*i/n,-.09,z0+(z1-z0)*j/m]
  for(let i=0;i<n;i++)for(let j=0;j<m;j++){
   const a=p(i,j),b=p(i+1,j),c=p(i+1,j+1),d=p(i,j+1)
   road.quad(a,b,c,d,[a[0]*200,a[2]*200,c[0]*200,c[2]*200])
  }
 }
 grid(-112,242,17.25,26.75,708,20)
 for(const x of [-21,153])for(const s of [-1,1]){
  grid(x-8.35,x+8.35,22+s*4.75,22+s*9.4,36,10)
  grid(x-3.7,x+3.7,22+s*9.4,22+s*78.4,16,69)
 }
 const surface=road.finish()
 surface.material.color.setHex(0xb8b8bd)
 pavement(surface.material,true,plates)
 // Small crowned cast-iron access covers and recessed gutter grates.
 const iron=new T.MeshPhongMaterial({color:0x463f36,shininess:14,specular:0x706251})
 const recess=new T.MeshLambertMaterial({color:0x181716})
 const hoop=new T.TorusGeometry(.335,.019,6,40)
 const cover=new T.CylinderGeometry(.331,.331,.012,40)
 const treads=[],d=new T.Object3D(),up=V(0,1,0)
 function detail(x,z,w,h,l,angle=0){
  d.position.set(x,surfaceLift(x,z)-.075,z)
  d.quaternion.setFromUnitVectors(up,gradeNormal(x,z));d.rotateY(angle)
  d.scale.set(w,h,l);d.updateMatrix();treads.push(d.matrix.clone())
 }
 for(const [x,z] of [[-4,21],[51,22.7],[110,21.5],[141,22.2]]){
  const y=surfaceLift(x,z)-.082
  for(const [geo,mat] of [[cover,recess],[hoop,iron]]){
   const part=object(geo,mat,x,y,z,false)
   part.quaternion.setFromUnitVectors(up,gradeNormal(x,z))
   if(geo===hoop)part.rotateX(PI/2)
  }
  for(let i=-6;i<=6;i++)for(let j=-6;j<=6;j++){
   if(i*i+j*j<39)detail(x+i*.048,z+j*.048,.031,.007,.031,.785)
  }
 }
 for(const s of [-1,1])for(const x of [-10,28,68,104,142]){
  const z=22+4.53*s
  const pit=object(new T.BoxGeometry(.84,.018,.35),recess,x,surfaceLift(x,z)-.09,z,false)
  pit.quaternion.setFromUnitVectors(up,gradeNormal(x,z))
  for(let i=-7;i<=7;i++)detail(x+i*.055,z,.023,.016,.35)
  for(const side of [-1,1])detail(x,z+side*.168,.85,.016,.026)
 }
 const metal=new T.InstancedMesh(new T.BoxGeometry(),iron,treads.length)
 treads.forEach((m,i)=>metal.setMatrixAt(i,m));metal.receiveShadow=true;scene.add(metal)
}
function world(atlas,bark,far,plates){
 const q=atlas.image.width/2|0
 const asphalt=sample(atlas,4,4,q-8,q-8),paving=sample(atlas,q+4,4,q-8,q-8),brick=sample(atlas,7,q+6,q-14,q-12,false),bush=sample(atlas,q+4,q+4,q-8,q-8)
 const rind=sample(bark,576,932,68,277)
 atmosphere(far,plates)
 const grass=sample(plates["south-garden"],737,487,134,26)
 const terrain=new T.PlaneGeometry(400,210,250,120)
 terrain.rotateX(-PI/2)
 const verts=terrain.attributes.position
 for(let i=0;i<verts.count;i++)verts.setY(i,surfaceLift(64+verts.getX(i),22+verts.getZ(i))-.19)
 terrain.computeVertexNormals()
 winterGrass(object(terrain,lit(grass,0xe7edcc),64,0,22,false).material)
 // Retain only the original lamp meshes and keep their shafts vertical.
 for(const p of g.meshes[0].primitives){
  const c=g.materials[p.material].name.slice(1)
  if(c!=='28302f'&&c!=='f4deb0')continue
  const v=array(p.attributes.POSITION).slice(),idx=array(p.indices),indices=[]
  for(let i=0;i<idx.length;i+=3){
   const k=idx[i]*3
   if(Math.abs(Math.abs(v[k+2])-5.22)<.36&&lamps.some(x=>Math.abs(v[k]+64-x)<.36))indices.push(idx[i],idx[i+1],idx[i+2])
  }
  const geo=new T.BufferGeometry()
  for(let k=0;k<v.length;k+=3){
   const x=lamps.find(x=>Math.abs(v[k]+64-x)<.4)
   if(x!==undefined)v[k+1]+=surfaceLift(x,v[k+2]>0?27.22:16.78)
  }
  geo.setIndex(indices)
  geo.setAttribute('position',new T.BufferAttribute(v,3))
  geo.setAttribute('normal',new T.BufferAttribute(array(p.attributes.NORMAL),3))
  const mat=c==='28302f'?new T.MeshPhongMaterial({color:0x323131,specular:0x98887c,shininess:24}):
   new T.MeshPhongMaterial({color:0xfff0ce,emissive:0x443526,specular:0xffffee,shininess:42})
  object(geo,mat,64,0,22)
 }
 sidewalks(paving,asphalt,plates,grass)
 streetscape(plates,paving,brick)
 foliage(rind,bush);cars(plates['2339']);detailGround()
}
// Continuous tapered limbs, with the texture following each centreline.
// A single indexed mesh per block keeps even the fine forks inexpensive.
function winterTrees(rind){
 const points=[],uv=[],light=[],ids=[],sprays=[],dummy=new T.Object3D()
 const up=V(0,1,0)
 function sweep(curve,radius,sides,tone,bole=false){
  let u=V(1,0,0),walk=random(),phase=random()*6.28
  const repeat=bole?3:1
  for(let i=0;i<curve.length;i++){
   const t=i/(curve.length-1),p=curve[i],dir=curve[Math.min(curve.length-1,i+1)].clone().sub(curve[Math.max(0,i-1)]).normalize()
   if(i)walk+=curve[i-1].distanceTo(p)
   if(Math.abs(dir.dot(u))>.99)u=V(0,0,1)
   const v=dir.clone().cross(u).normalize()
   u=v.clone().cross(dir).normalize()
   const r=radius(t),start=points.length/3
   for(let j=0;j<=sides;j++){
    const a=2*PI*j/sides
    const furrow=.5+.5*Math.cos(5*a+phase+t*2.6)
    const flare=bole?(.26+1.18*furrow**3)*Math.exp(-t*16):0
    const R=r*(.976+.045*furrow+.042*Math.sin(3*a+phase+t*6)+flare)
    const w=p.clone().addScaledVector(u,R*Math.cos(a)).addScaledVector(v,R*Math.sin(a))
    points.push(w.x,w.y,w.z)
    uv.push(repeat*j/sides,walk*(bole?.45:.93))
    const lum=tone*(.77+.22*furrow)*(bole?.48+.52*Math.min(1,t*6):1)
    light.push(lum,lum*.97,lum*.94)
    if(j<sides&&i){
     const k=start+j,h=k-sides-1
     ids.push(h,h+1,k,k,h+1,k+1)
    }
   }
  }
 }
 function limb(p,vec,R,n,tone){
  const L=vec.length(),curve=[p],bend=V(random()-.5,random()-.5,random()-.5).multiplyScalar(L*.32)
  bend.y+=n===2?L*.10:0
  const count=n===2?8:4
  for(let j=1;j<=count;j++){
   const t=j/count,q=p.clone().addScaledVector(vec,t).addScaledVector(bend,4*t*(1-t))
   q.x+=(random()-.5)*L*.021;q.z+=(random()-.5)*L*.021
   curve.push(q)
  }
  sweep(curve,t=>R*(1-.7*t),5+n*2,tone)
  if(!n){
   dummy.position.copy(curve[count]);dummy.quaternion.setFromUnitVectors(up,vec.clone().normalize());dummy.rotateY(random()*PI)
   const len=L*(1.24+random()*.9)
   dummy.translateY(len*.482);dummy.scale.set(len*1.13,len,1);dummy.updateMatrix();sprays.push(dummy.matrix.clone())
   return
  }
  // A leader and staggered side shoots, instead of a symmetric Y at every tip.
  const phase=random()*PI*2
  for(let i=0;i<3;i++){
   const at=i===0?count:i===1?count-1:count/2
   const angle=phase+2.4*i
   const child=vec.clone().normalize().multiplyScalar(i?.59:.86)
   const spread=i?.75:.29
   child.x+=spread*Math.cos(angle);child.z+=spread*Math.sin(angle)
   child.y+=.24+random()*.33
   child.setLength(L*(i?.43+.22*random():.55+.24*random()))
   limb(curve[at],child,R*(i===2?.52:.38),n-1,tone*.93)
   if(i===2||n===2){
    const pt=curve[at-1],length=L*(.18+.18*random())
    dummy.position.copy(pt);dummy.quaternion.setFromUnitVectors(up,child.clone().normalize())
    dummy.rotateY(random()*PI);dummy.rotateZ(.67);dummy.translateY(length*.48)
    dummy.scale.set(length,length,1);dummy.updateMatrix();sprays.push(dummy.matrix.clone())
   }
  }
 }
 const planting=[...trees,[94,6],[110,3],[113,8],[97,1],[102,-1],[30,39],[40,40],[59,37],[82,40],[129,42]]
 for(const [i,[x,z]] of planting.entries()){
  const garden=i>=trees.length,wilson=!garden&&x===81
  const size=wilson?.46:garden?.48+random()*.23:.59+random()*.55
  const R=wilson?.088:(.13+.099*random())*size,h=2.32+size*(1.4+random()*1.53)
  const phase=random()*6.28,tone=.62+random()*.5,lean=(random()-.5)*size*.68
  const base=surfaceLift(x,z),curve=[]
  for(let j=0;j<=16;j++){
   const t=j/16
   curve.push(V(x+t*lean+R*.44*Math.sin(phase+t*6)*t,base-.075+h*t,z+R*.77*Math.sin(t*4)*t))
  }
  sweep(curve,t=>R*(1.07-.43*t),16,tone,true)
  // Flutes continue into irregular roots, disappearing into the soil.
  for(let j=0;j<6;j++){
   const a=phase+j*1.047+random()*.39,L=Math.min(.59,R*(1.9+random()*1.4))
   const path=[]
   for(let k=0;k<=6;k++){
    const t=k/6,X=x+Math.cos(a+t*.16)*L*t,Z=z+Math.sin(a+t*.16)*L*t
    path.push(V(X,surfaceLift(X,Z)+R*(.98*(1-t)**3-.16*t),Z))
   }
   sweep(path,t=>R*(.52-.48*t),6,tone*.69)
  }
  const total=4+Math.floor(random()*3)
  for(let j=0;j<total;j++){
   const a=phase+j*2.4,span=(j?1.95+random()*2.16:.56)*size
   const b=curve[j?Math.floor(16-(j/total)*6):16]
   const v=V(Math.cos(a)*span,(j?1.98+random()*2.35:4.32)*size,Math.sin(a)*span)
   limb(b,v,R*(j?.29+random()*.22:.67),2,tone)
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geometry.setAttribute('color',new T.Float32BufferAttribute(light,3))
 geometry.setIndex(ids);geometry.computeVertexNormals()
 const bark=new T.MeshPhongMaterial({map:rind,bumpMap:rind,bumpScale:.028,vertexColors:true,shininess:5,specular:0x0b0b0a,color:0xa4a3a2})
 object(geometry,bark)
 const spray=new T.InstancedMesh(new T.PlaneGeometry(),new T.MeshBasicMaterial({map:boughTexture(),transparent:true,alphaTest:.045,side:T.DoubleSide,depthWrite:false,opacity:.78,forceSinglePass:true}),sprays.length)
 sprays.forEach((m,i)=>spray.setMatrixAt(i,m));scene.add(spray)
}
function foliage(rind,leaves){
 winterTrees(rind)
 const dummy=new T.Object3D(),hedges=[]
 function shrub(x,z,size,h){
  dummy.position.set(x,h*.31+surfaceLift(x,z),z);dummy.scale.set(size,h*.73,size*.96);dummy.rotation.set(.12*random(),random()*6,.09*random());dummy.updateMatrix()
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
  if(Math.abs(x+21)>9&&Math.abs(x-153)>9&&!(d<0&&x>92&&x<116)&&!active.some(a=>(a[2]-22)*d>0&&Math.abs(x-a[1])<a[3]*.5+.9))shrub(x,22+d*(12+random()*2),1.84,1.22+random()*1.55)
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
