// Pixel measurements on the same ten 1774 × 887 plates used in the 360° viewer.
// span: left, parapet or ridge, right, base. Door and bay measurements stay in
// image coordinates. Each plate has ONE fixed world transform, independent of view.
const elevations={
 '2300':{span:[665,231,1112,515],eave:282,roof:2.85,door:[812,349,973,494],bay:1.11,
  wing:[732,811],lines:[282,373,480],chimney:[682,169,717,1059,1093],windows:[735,785,1005,1064]},
 '2301':{span:[570,234,1202,604],eave:337,roof:3.6,door:[808,432,965,571],bay:.94,
  wing:[673,757],lines:[337,457,566],chimney:[590,199,634,1140,1182],windows:[630,715,798,886,978,1065,1145]},
 '2310':{span:[678,179,1054,599],door:[799,387,949,567],bay:.85,
  wing:[703,791],lines:[196,417,577],windows:[742,870,1002]},
 '2320':{span:[638,233,1177,589],eave:305,roof:3.68,door:[855,474,959,579],bay:.76,
  wing:[721,781],lines:[304,407,491],chimney:[638,214,658,1144,1164],windows:[683,747,813,906,998,1063,1125]},
 '2340':{span:[625,152,1159,567],door:[831,386,966,540],bay:.82,
  wing:[669,784],lines:[170,401,422],windows:[726,895,1054]},
 '2339':{span:[918,238,1227,575],door:[1044,410,1139,536],bay:.74,
  wing:[946,1025],lines:[245,426,532],windows:[986,1087,1176]},
 '2343':{span:[680,223,1078,566],door:[841,373,937,527],bay:.69,
  wing:[724,827],lines:[235,279,502],windows:[779,889,995]},
 '2346':{span:[689,263,1086,560],eave:328,roof:3.0,door:[860,494,917,566],bay:.55,
  wing:[781,842],lines:[326,505],chimney:[700,229,718,1058,1075],windows:[742,815,887,961,1035]}
}
// Batch the architecture by source. All sides, soffits and window returns
// carry their own UVs. The camera can pass diagonally across every frontage.
function masonry(map,litSurface=false,level=surfaceLift){
 const points=[],tex=[],light=[],ids=[]
 const W=map.image.width,H=map.image.height
 function quad(a,b,c,d,uv,shade=1){
  const n=points.length/3
  for(const [i,p] of [a,b,c,d].entries()){
   points.push(p[0],p[1]+level(p[0],p[2]),p[2])
   const [u,v]=uv.length===8?[uv[i*2],uv[i*2+1]]:[uv[i===0||i===3?0:2],uv[i<2?1:3]]
   tex.push(u/W,1-v/H)
   const m=Array.isArray(shade)?shade[i]:shade
   light.push(m,m,m)
  }
  ids.push(n,n+2,n+1,n,n+3,n+2)
 }
 function finish(){
  if(!ids.length)return
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geometry.setAttribute('uv',new T.Float32BufferAttribute(tex,2))
  geometry.setAttribute('color',new T.Float32BufferAttribute(light,3))
  geometry.setIndex(ids);geometry.computeVertexNormals()
  const mat=litSurface?lit(map):flat(map)
  mat.side=T.DoubleSide;mat.vertexColors=true
  return object(geometry,mat)
 }
 return {quad,finish}
}
// Project only windows, shutters and stonework that are clear of the central bay.
// Each row gives top, bottom and half-width in the corresponding source image.
const windowRows={
 '2300':[[312,367,19],[409,471,19]],
 '2301':[[368,429,24],[476,548,31]],
 '2310':[[229,284,29],[328,397,30],[455,546,29]],
 '2320':[[337,393,25],[427,481,25],[512,548,14]],
 '2340':[[313,397,38]],
 '2339':[[277,319,28],[348,419,21],[456,515,21]],
 '2343':[[325,401,27],[439,503,28]],
 '2346':[[352,399,27],[422,485,27]]
}
function streetscape(plates,paving,brick){
 let pad=0
 const gardenSide=masonry(plates["south-garden"],false,()=>pad)
 const stone=masonry(paving,true),red=masonry(brick,true)
 function slab(batch,x,y,z,w,h,d,shade=1){
  const L=x-w/2,R=x+w/2,B=z-d/2,F=z+d/2,H=y+h
  const s=batch===red?310:205
  for(const [a,b,c,e,len] of [[L,F,R,F,w],[R,B,L,B,w],[L,B,L,F,d],[R,F,R,B,d]]){
   batch.quad([a,H,b],[c,H,e],[c,y,e],[a,y,b],[0,0,len*s,h*s],shade*.71)
  }
  batch.quad([L,H,B],[R,H,B],[R,H,F],[L,H,F],[0,0,w*s,d*s],shade)
 }
 for(const [addr,x,z,w,depth,h] of active){
  // Keep each floor level and carry its foundation down to the sloping lawn.
  pad=datum(x)+.08
  const foundation=masonry(paving,true,()=>pad)
  slab(foundation,x,-1.65,z-Math.sign(22-z)*depth/2,w-.014,1.65,depth-.014,.77)
  const cfg=elevations[addr],{span:[l,t,r,b],door:[dl,dt,dr,db],wing:[a,c],bay}=cfg
  const d=z<22?1:-1,e=cfg.eave||t,front=masonry(plates[addr],false,()=>pad),q=front.quad
  const X=u=>x+d*w*((u-l)/(r-l)-.5)
  const y=v=>v<e?h+(e-v)*(cfg.roof||.6)/Math.max(1,e-t):h*(b-v)/(b-e)
  const p=(u,v,k=0)=>[X(u),y(v),z+d*k]
  const face=(u,v,U,V,k,shade=1)=>q(p(u,v,k),p(U,v,k),p(U,V,k),p(u,V,k),[u,v,U,V],shade)
  const lift=(u,v,U,V,k,back=0,shade=1)=>{
   face(u,v,U,V,k,shade)
   for(const [i,j] of [[u,1],[U,-1]]){
    q(p(i,v,back),p(i,v,k),p(i,V,k),p(i,V,back),[i+6*j,v,i,v,i,V,i+6*j,V],.61)
   }
   for(const [i,j] of [[v,1],[V,-1]]){
    q(p(u,i,back),p(U,i,back),p(U,i,k),p(u,i,k),[u,i+4*j,U,i],j>0?1:.48)
   }
  }
  face(l,e,r,b,0,[1,1,.83,.83])
  // The museum image includes a passer-by in front of the first ground-floor
  // bay. Use the matching window to the right so no figure is baked into it.
  if(addr==='2320'){
   q(p(686,498,.012),p(779,498,.012),p(779,589,.012),p(686,589,.012),[1000,498,1093,589],.86)
  }
  // Use the garden view for the two facing end walls. Retain the angled
  // roofline of each crop and avoid wrapping front doors around corners.
  const count=Math.max(3,Math.round(depth/4.6))
  for(const side of [l,r]){
   if(addr==='2340'&&side===r||addr==='2346'&&side===l){
    const uv=addr==='2340'?[481,267,601,329,601,460,481,460]:[1303,306,1242,328,1242,443,1303,444]
    gardenSide.quad(p(side,e),p(side,e,-depth),p(side,b,-depth),p(side,b),uv,[.96,.79,.54,.7])
    const ink=side===l?-3:3
    for(const [top,size] of [[e,6],[e+12,3],[b-25,5]]){
     q(p(side+ink,top),p(side+ink,top,-depth),p(side+ink,top+size,-depth),p(side+ink,top+size),[a,e,c,e+size],.76)
    }
    continue
   }
   for(let i=0;i<count;i++){
    const k=-depth*i/count,K=-depth*(i+1)/count,m=side===l?.56:.78
    q(p(side,e,k),p(side,e,K),p(side,b,K),p(side,b,k),[a,e,c,b],[m,m,m*.74,m*.74])
    for(const v of cfg.lines){
     const offset=side===l?-2:2
     q(p(side+offset,v,k),p(side+offset,v,K),p(side+offset,v+4,K),p(side+offset,v+4,k),[a,v,c,v+4],m)
    }
   }
  }
  face(l,e,r,b,-depth,.64)
  const roof=cfg.roof||0
  if(roof){
   const ridge=-Math.min(3,roof*.7)
   q(p(l,t,ridge),p(r,t,ridge),p(r,e,.05),p(l,e,.05),[l,t,r,e])
   for(const side of [l,r])q(p(side,t,ridge),p(side,t,-depth),p(side,e,-depth),p(side,e,.05),[l+15,t,r-15,e-8],.47)
   for(const u of cfg.windows){
    const size=(r-l)/cfg.windows.length*.225
    q(p(u-size,t+18,ridge*.49),p(u+size,t+18,ridge*.49),p(u+size,e-4,-.07),p(u-size,e-4,-.07),[u-size,t+18,u+size,e-4])
   }
   const [i,j,k,I,K]=cfg.chimney
   for(const [u,U] of [[i,k],[I,K]]){
    const back=ridge-.85
    face(u,j,U,e,back)
    for(const f of [u,U])q(p(f,j,back),p(f,j,back-1.03),p(f,e,back-1.03),p(f,e,back),[u,j,U,e],.61)
   }
  }
  q(p(l,t,roof?-Math.min(3,roof*.7):0),p(r,t,roof?-Math.min(3,roof*.7):0),p(r,t,-depth),p(l,t,-depth),[l,t,r,t+20],.5)
  for(const [i,v] of cfg.lines.entries())lift(l,v,r,v+(i?4:8),i?.062:.2)
  for(const [top,bottom,halfWidth] of windowRows[addr]){
   for(const u of cfg.windows){
    if(u-halfWidth<l||u+halfWidth>r||u+halfWidth>dl&&u-halfWidth<dr&&bottom>dt)continue
    // A recessed sash bordered by two thin reveals and a projecting sill.
    for(const j of [-1,1]){
     const edge=u+j*(halfWidth-1.3)
     lift(edge-1.3,top,edge+1.3,bottom,.068)
    }
    lift(u-halfWidth-2,bottom,u+halfWidth+2,bottom+3,.116)
   }
  }
  const threshold=addr==='2300'?1.51:clamp(y(db),.14,1.49)
  const floorY=b-threshold*(b-e)/h
  // An actual recessed entrance, projecting jambs, stone lintel and steps.
  const half=(dr-dl)*.181,cap=dt+(db-dt)*.22
  lift(dl,dt,dr,cap,bay+.10)
  for(const u of [dl,dr-half]){
   lift(u,cap,u+half,floorY,bay)
   lift(u-1,cap,u+half+1,cap+5,bay+.065,bay)
   lift(u-2,floorY-7,u+half+2,floorY,bay+.08,bay)
  }
  q(p(dl+half,cap,.08),p(dr-half,cap,.08),p(dr-half,floorY,.08),p(dl+half,floorY,.08),[dl+half,cap,dr-half,db],.86)
  const stairs=addr==='2300'?9:Math.max(2,Math.round(threshold/.16))
  const rise=threshold
  const run=addr==='2300'?4.86:Math.min(3.65,1.03+stairs*.30)
  const width=Math.min(3.24,Math.max(2.45,Math.abs(X(dr)-X(dl))*.87))
  for(let i=0;i<stairs;i++){
   const length=run-(run-1.36)*i/stairs
   slab(foundation,x,i*rise/stairs-(i?0:.26),z+d*length/2,width,rise/stairs+(i?0:.26),length,.91)
  }
  if(addr==='2300'||addr==='2301'){
   const u=(dl+dr)/2
   for(const sign of [-1,1]){
    for(let j=0;j<10;j++){
     const angle=j*PI/5,A=sign*(dr-dl)*.334+u
     const col=v=>[X(A)+.168*Math.cos(v),z+d*(bay+.166)+.168*Math.sin(v)]
     const [cx,cz]=col(angle),[nx,nz]=col(angle+PI/5)
     q([cx,y(cap),cz],[nx,y(cap),nz],[nx,rise,nz],[cx,rise,cz],[dl+7,cap,dl+14,db-4],.78+.22*Math.sin(angle))
    }
   }
  }
  const hit=new T.Mesh(new T.BoxGeometry(w,h+roof+1,depth+bay),new T.MeshBasicMaterial())
  hit.position.set(x,pad+(h+roof+1)/2,z-d*(depth-bay)/2)
  hit.userData.a=addr;hit.updateMatrixWorld();hits.push(hit)
  front.finish();foundation.finish()
  for(const side of [-1,1]){
   const L=w/2-1.74,xx=x+side*(1.74+L*.5)
   slab(red,xx,-.1,22-d*9.68,L,.53,.33)
   slab(stone,xx,.43,22-d*9.68,L+.02,.092,.395)
   slab(stone,x+side*1.79,-.07,22-d*9.68,.39,.81,.42)
   slab(stone,x+side*1.79,.74,22-d*9.68,.475,.09,.49)
  }
 }
 const wall=gardenSide.finish().material
 // Add fine joints on top of the lower-resolution oblique photo. Project
 // onto the wall in metres so the brick courses stay level at any distance.
 wall.onBeforeCompile=shader=>{
  shader.uniforms.brickDetail={value:brick}
  shader.vertexShader='varying vec2 courses;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n courses=position.zy;')
  shader.fragmentShader='varying vec2 courses; uniform sampler2D brickDetail;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec3 detail=texture2D(brickDetail,courses*vec2(.38,.4)).rgb;
   float mortar=dot(detail,vec3(.38,.5,.12));
   diffuseColor.rgb*=clamp(.56+2.1*mortar,.62,1.35);
  `)
 }
 gardens(plates,slab,stone,red)
 stone.finish();red.finish()
}

// The two gardens stand behind the boundary walls, at a separate depth.
// Keep them fixed even where the half-panorama viewer shares a reverse view.
function gardens(plates,slab,stone,red){
 const north=masonry(plates['north-garden'])
 const garden=(batch,x1,x2,z,height,uv)=>{
  batch.quad([x1,height,z],[x2,height,z],[x2,0,z],[x1,0,z],uv,[1,1,.83,.83])
 }
 for(const side of [-1,1]){
  const ranges=side<0?[[-90,-30],[-12,-9.5],[9.50,25.03],[43.43,46.80],[74.76,75.93],[91.57,116.27],[134.72,144],[162,220]]:[[-90,-30],[-12,1.77],[24.77,89.67],[104.85,105.25],[119.47,144],[162,220]]
  for(const [a,b] of ranges){
   const L=b-a,z=22+9.86*side
   if(a===91.57){
    for(let i=0;i<6;i++){
     const X=a+i*L/5
     for(let j=0;j<5;j++)slab(stone,X,j*.272,z,.495,.267,.51,.86+j*.048)
     slab(stone,X,0,z,.56,.19,.59,.7)
     slab(stone,X,1.353,z,.58,.069,.59,.74)
     slab(stone,X,1.422,z,.65,.081,.66)
     slab(stone,X,1.5,z,.39,.116,.41)
     object(new T.SphereGeometry(.177,16,12),new T.MeshLambertMaterial({color:0xcbbaa5}),X,1.76+surfaceLift(X,z),z)
    }
    // Open pickets let the Wilson garden remain visible while passing the lot.
    const rail=new T.MeshPhongMaterial({color:0x312d27,specular:0x786451,shininess:26})
    const total=Math.ceil(L/.182)
    const bars=new T.InstancedMesh(new T.BoxGeometry(.032,1.27,.032),rail,total)
    const transform=new T.Matrix4()
    for(let k=0;k<total;k++)bars.setMatrixAt(k,transform.makeTranslation(a+k*L/total,.688+surfaceLift(a+k*L/total,z),z))
    const finials=new T.InstancedMesh(new T.OctahedronGeometry(.044),rail,total)
    for(let k=0;k<total;k++)finials.setMatrixAt(k,transform.makeScale(1,2.1,1).setPosition(a+k*L/total,1.345+surfaceLift(a+k*L/total,z),z))
    bars.castShadow=bars.receiveShadow=true;scene.add(bars,finials)
    for(const y of [.17,1.06,1.20]){
     const geo=new T.BoxGeometry(L,.038,.045,24,1,1),v=geo.attributes.position
     for(let j=0;j<v.count;j++)v.setY(j,v.getY(j)+surfaceLift((a+b)/2+v.getX(j),z))
     object(geo,rail,(a+b)/2,y,z)
    }
    slab(stone,(a+b)/2,-.1,z,L,.245,.245)
    continue
   }
   const gate=a===24.77,n=Math.ceil(L/9)
   for(let i=0;i<n;i++){
    const x=a+i*L/n,X=a+(i+1)*L/n
    const uv=gate&&i===Math.floor(n/2)?[667,433,1112,539]:i%2?[739,446,561,531]:[1007,445,1239,531]
    const wallH=gate?2.18:1.58
    slab(red,(X+x)/2,-.05,z,X-x,wallH,.31,.75)
    garden(north,X,x,z-side*.17,wallH,uv)
    slab(stone,(X+x)/2,wallH,z,X-x,.088,.39,.95)
    slab(stone,x,0,z,.46,wallH+.20,.51,.92)
    slab(stone,x,wallH+.2,z,.57,.11,.62)
   }
  }
 }
 // Continue the boundary around the corner, behind the clear sidewalk.
 for(const x of [-30,-12,144,162])for(const side of [-1,1]){
  const start=22+side*9.86
  for(let i=0;i<5;i++){
   const z=start+side*(i*6+3)
   slab(red,x,-.14,z,.32,1.23,6,.81)
   slab(stone,x,1.09,z,.39,.095,6)
   slab(red,x,-.14,z-3*side,.47,1.46,.48,.83)
   slab(stone,x,1.32,z-3*side,.56,.095,.58)
  }
 }
 north.finish()
 // Feather the tops of the distant garden trees into the sky. The foreground
 // stone walls are separate geometry so they always occlude the background.
 const grove=masonry(plates['south-garden'])
 for(const side of [-1,1]){
  for(let i=0;i<6;i++){
   const a=-128+i*65
   for(const [start,end] of [[-128,-29],[-13,145],[161,262]]){
    const l=Math.max(start,a),r=Math.min(end,a+65)
    const u=x=>i%2?1204-(x-a)*586/65:618+(x-a)*586/65
    if(r>l)garden(grove,l,r,22+side*37,15.5,[u(l),240,u(r),519])
   }
  }
 }
 // A nearer treeline inside the boundary leaves the lawn, ironwork and
 // small trees at independent depths for lateral views from the pavement.
 garden(grove,89,119,-4.7,13.7,[612,170,1210,495])
 const fringe=grove.finish()
 fringe.castShadow=false
 const m=fringe.material
 m.transparent=true;m.depthWrite=false;m.forceSinglePass=true
 m.onBeforeCompile=shader=>{
  shader.vertexShader='varying float gardenX;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ngardenX=position.x;')
  shader.fragmentShader='varying float gardenX;\n'+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   diffuseColor.a*=smoothstep(8.,17.,min(abs(gardenX+21.),abs(gardenX-153.)));
   diffuseColor.a *= (1.-smoothstep(.755,.807,vMapUv.y))*(1.-smoothstep(.045,.235,diffuseColor.b-diffuseColor.r));`)
 }
 fringe.renderOrder=-1
}
