// Separate curb objects from the architecture. Dimensions in model metres.
function wilsonFront(x,y,z,w,h,brick,paving,plate){
 const group=new T.Group()
 group.position.set(x,y,z);scene.add(group)
 const mats=new Map(),shape=new T.Object3D()
 const cube=new T.BoxGeometry(),shaft=new T.CylinderGeometry(.15,.18,1,22)
 function put(mat,X,Y,Z,W,H,D,angle=0,geo=cube){
  const key=mat.uuid+geo.uuid
  if(!mats.has(key))mats.set(key,[mat,geo,[]])
  shape.position.set(X,Y,Z);shape.rotation.set(0,0,angle);shape.scale.set(W,H,D);shape.updateMatrix()
  mats.get(key)[2].push(shape.matrix.clone())
 }
 const plaster=new T.MeshStandardMaterial({color:0xd2b899,map:paving,roughness:.87,bumpMap:paving,bumpScale:.009})
 const metal=new T.MeshStandardMaterial({color:0x292523,metalness:.34,roughness:.52})
 const frame=new T.MeshStandardMaterial({color:0xb4a48a,roughness:.66})
 const oak=new T.MeshStandardMaterial({color:0x36241c})
 const env=plate.clone();env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 const glass=new T.MeshPhongMaterial({color:0x233039,envMap:env,combine:T.MixOperation,reflectivity:.28,shininess:90})
 const wallMap=brick.clone();wallMap.repeat.set(7.8,7.1);wallMap.needsUpdate=true
 const wall=new T.MeshStandardMaterial({map:wallMap,bumpMap:wallMap,bumpScale:.023,color:0xbe8b72,roughness:.87})
 put(wall,0,h/2,-.14,w,h,.28)
 for(const [top,width,reach] of [[.33,.66,.13],[4.98,.16,.18],[5.27,.075,.1],[13.43,.13,.25],[13.66,.23,.41],[14.1,.1,.15]])put(plaster,0,top,reach/2,w+.12,width,reach)
 for(let i=-34;i<=34;i++)put(plaster,i*.225,13.47,.25,.11,.12,.16)
 function windowBay(X,B,W,H,arched=false){
  const mid=B+H/2
  put(metal,X,mid,.042,W+.18,H+.16,.086)
  put(glass,X,mid,.094,W,H,.026)
  for(const sign of [-1,1]){
   put(frame,X+sign*W/2,mid,.13,.08,H+.12,.095)
   put(plaster,X+sign*(W/2+.14),mid,.12,.16,H+.1,.23)
   put(frame,X,B+(sign+1)*H/2,.128,W,.08,.09)
  }
  for(let i=1;i<4;i++)put(frame,X+W*(i/4-.5),mid,.14,i===2?.052:.027,H,.042)
  for(let i=1;i<5;i++)put(frame,X,B+i*H/5,.139,W,.031,.045)
  put(plaster,X,B-.095,.15,W+(B>10?.29:.61),.17,.4)
  if(!arched)return
  const r=W/2
  const fan=new T.Mesh(new T.CircleGeometry(r,40,0,PI),glass)
  fan.position.set(X,B+H,.112);group.add(fan)
  for(let i=0;i<17;i++){
   const a=(i+.5)*PI/17
   put(plaster,X+(r+.211)*Math.cos(a),B+H+(r+.211)*Math.sin(a),.135,.452,.233,.26,a)
   if(i%2)put(frame,X+r*.5*Math.cos(a),B+H+r*.5*Math.sin(a),.15,r,.03,.054,a)
  }
  for(const sign of [-1,1]){
   put(plaster,X+sign*(r+.24),B+H/2,.23,1,H,1,0,shaft)
   for(const k of [B,B+H])put(plaster,X+sign*(r+.24),k,.23,.5,.19,.48)
  }
 }
 for(const X of [-4.75,0,4.75]){
  windowBay(X,5.64,2.36,2.94,true)
  windowBay(X,10.87,1.39,1.58)
  for(const s of [-1,1]){
   windowBay(X+s*1.45,10.87,.74,1.58)
   if(X)windowBay(X+s*.88,1.33,1.02,2.23)
  }
 }
 const brass=new T.MeshStandardMaterial({color:0xb7914e,metalness:.53,roughness:.38})
 const disk=new T.CylinderGeometry(1,1,1,32)
 disk.rotateX(PI/2)
 for(const side of [-1,1])for(const level of [11.28,12.02]){
  put(plaster,side*2.37,level,.05,.31,.31,.13,0,disk)
  put(frame,side*2.37,level,.12,.243,.243,.028,0,disk)
 }
 put(oak,0,2.92,.12,2.25,3.58,.22)
 put(plaster,0,1.24,.63,3.08,.23,1.28)
 put(plaster,0,4.53,.47,3.92,.16,1.1)
 put(plaster,0,5.08,.79,4.72,.12,1.59)
 put(glass,0,4.22,.252,1.94,.42,.032)
 for(let j=-5;j<=5;j++)put(brass,j*.169,4.22,.281,.017,.42,.019)
 for(const s of [-1,1]){
  for(const Y of [1.86,2.72,3.58]){
   put(metal,s*.52,Y,.24,.83,.76,.05)
   put(oak,s*.52,Y,.267,.68,.61,.027)
  }
  put(brass,s*.13,2.54,.31,.056,.28,.066)
  put(metal,s*2.09,3.85,.21,.09,.6,.39)
  put(frame,s*2.09,3.89,.46,.18,.34,.18)
  for(const H of [3.69,4.09])put(metal,s*2.09,H,.46,.26,.07,.26)
  put(plaster,s*1.38,2.96,.81,1.68,3.47,1.68,0,shaft)
  for(const Y of [1.38,4.54])put(plaster,s*1.38,Y,.81,.66,.26,.68)
 }
 put(plaster,0,4.89,.73,4.52,.43,1.59)
 for(const Y of [5.18,5.91,6.02])put(metal,0,Y,1.43,4.27,.043,.055)
 for(let i=-17;i<=17;i++)put(metal,i*.124,5.6,1.43,.026,.86,.035)
 for(const s of [-1,1]){
  put(metal,s*2.1,6.02,.75,.05,.05,1.4)
  for(let j=1;j<=11;j++)put(metal,s*2.1,5.58,j*.123,.03,.88,.03)
 }
 for(const [mat,geo,items] of mats.values()){
  const batch=new T.InstancedMesh(geo,mat,items.length)
  items.forEach((m,i)=>batch.setMatrixAt(i,m))
  batch.castShadow=batch.receiveShadow=true;group.add(batch)
 }
}
