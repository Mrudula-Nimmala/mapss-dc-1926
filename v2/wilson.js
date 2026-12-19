// Wilson House. The 1924 view guides the entrance, sash windows and ironwork.
// The later HABS view and the colour study inform the upper storey.
// The side elevation, measurements and surface finishes are interpretations.
function wilsonFront(x,y,z,w,h,depth,brick,paving){
 const group=new T.Group()
 group.position.set(x,y,z);group.name='2340 · Wilson House';scene.add(group)
 const mats=new Map(),shape=new T.Object3D()
 const cube=new T.BoxGeometry(),shaft=new T.CylinderGeometry(.14,.165,1,24)
 const round=new T.CylinderGeometry(1,1,1,24),disc=round.clone().rotateX(PI/2)
 const bar=new T.TorusGeometry(1,.11,6,20)
 function put(mat,X,Y,Z,W,H,D,angle=0,geo=cube){
  const key=mat.uuid+geo.uuid
  if(!mats.has(key))mats.set(key,[mat,geo,[]])
  shape.position.set(X,Y,Z);shape.rotation.set(0,0,angle);shape.scale.set(W,H,D);shape.updateMatrix()
  mats.get(key)[2].push(shape.matrix.clone())
 }
 const {wall,stone,base}=wilsonMasonry(brick,paving,w,h)
 const paint=(color,roughness=.64,metalness=0)=>new T.MeshStandardMaterial({color,roughness,metalness})
 const metal=paint(0x24201e,.43,.32),copper=paint(0x534634,.55,.27)
 const frame=paint(0xad9c87),recess=paint(0x251f1a),oak=joinery(0x413529,paving)
 const darkWood=joinery(0x231d19,paving),brass=paint(0xa28153,.32,.38)
 const mask=branchShade()
 for(const m of [stone,wall,base,oak,darkWood,frame,brass,metal,copper])filterSun(m,mask)
 const glass=glazing(x,y,z)
 put(wall,0,h/2,-depth/2,w,h,depth)
 put(base,0,.218,.053,w+.08,.436,.106)
 // Projecting mouldings and a shadow gap underneath the parapet.
 for(const [Y,H,D,m] of [
  [4.89,.167,.119,stone],[5.47,.148,.174,stone],[5.545,.044,.202,stone],
  [13.076,.14,.178,stone],[13.19,.088,.242,base],[13.33,.21,.186,base],
  [13.5,.084,.42,stone],[13.588,.097,.46,stone],[13.655,.035,.49,copper],
  [13.88,.407,.182,stone],[14.13,.098,.256,base]
 ]){
  put(m,0,Y,D*.5,w+2*D,H,D)
  for(const s of [-1,1])put(m,s*(w+D)*.5,Y,-depth/2,D,H,depth)
 }
 for(let i=-32;i<=32;i++)put(stone,i*.24,13.34,.26,.135,.216,.16)
 for(const s of [-1,1]){
  const X=s*(w/2-.28)
  for(const Z of [-.82,-depth+.9]){
   put(wall,X,14.51,Z,.54,1.02,1.05)
   put(base,X,15.046,Z,.65,.112,1.15)
  }
  put(copper,X,6.63,.093,.055,13.26,.055,0,round)
  for(let i=0;i<9;i++)put(metal,X,.55+1.5*i,.093,.067,.059,.067,0,round)
  for(let i=0;i<5;i++)put(wall,s*(w/2+.05),6.51,-.17-i*4.71,.11,13.02,.63)
 }
 // Thin angled brick heads instead of thick plaster frames on the sash windows.
 function lintel(X,Y,W){
  for(let i=-8;i<=8;i++)put(wall,X+i*W/16,Y+.148,.031,W/16-.005,.295,.067,-i*.024)
 }
 function sash(X,B,W,H,cols,rows,trim=true){
  const Y=B+H/2
  put(recess,X,Y,.025,W+.113,H+.12,.057)
  put(glass,X,Y,.064,W,H,.012)
  for(const s of [-1,1]){
   put(frame,X+s*(W+.024)/2,Y,.112,.039,H+.061,.134)
   put(frame,X,B+(s+1)*H/2,.117,W,.041,.097)
  }
  for(let i=1;i<cols;i++)put(frame,X+W*(i/cols-.5),Y,.084,.019,H,.024)
  for(let i=1;i<rows;i++)put(frame,X,B+i*H/rows,.093,W,2*i===rows?.057:.019,.043)
  if(trim){
   put(stone,X,B-.049,.124,W+.26,.106,.25)
   put(base,X,B-.114,.089,W+.172,.037,.165)
   lintel(X,B+H+.031,W+.031)
  }
 }
 // Fanlight and individually splayed limestone voussoirs.
 function wedge(a,b,ri,ro){
  const shape=new T.Shape()
  shape.absarc(0,0,ro,a,b,false);shape.absarc(0,0,ri,b,a,true)
  return new T.ExtrudeGeometry(shape,{depth:1,bevelEnabled:false,curveSegments:6})
 }
 const arch=Array.from({length:19},(_,i)=>wedge(PI*i/19+.003,PI*(i+1)/19-.003,.685,1.394))
 const arcTrim=wedge(0,PI,.572,.688)
 const fan=new T.CircleGeometry(.577,36,0,PI)
 function bay(X){
  const B=5.62,H=2.51,Y=B+H
  sash(X,B,1.145,H,3,6,false)
  const pane=new T.Mesh(fan,glass)
  pane.position.set(X,Y,.069);group.add(pane)
  for(let i=1;i<6;i++)put(frame,X+.289*Math.cos(i*PI/6),Y+.289*Math.sin(i*PI/6),.111,.58,.024,.031,i*PI/6)
  put(stone,X,Y,0,1,1,.286,0,arcTrim)
  arch.forEach((geo,i)=>put(stone,X,Y,.001,1,1,i===9?.217:.17+.018*(i%2),0,geo))
  put(stone,X,B-.042,.151,2.91,.1,.34)
  for(const s of [-1,1]){
   sash(X+s*1.095,B,.35,H-.17,1,5,false)
   put(stone,X+s*1.342,Y-H/2,.122,.119,H,.247)
   const u=X+s*.764
   put(stone,u,B+H/2,.226,.89,H-.19,.89,0,shaft)
   put(stone,u,B+.088,.219,.32,.151,.332)
   for(const [dy,R] of [[.13,.155],[H-.18,.15],[H-.124,.19]])put(stone,u,B+dy,.222,R,.074,R,0,round)
   put(stone,X+s*.996,Y-.075,.189,.861,.142,.399)
   put(stone,X+s*.996,Y+.012,.205,.9,.042,.43)
  }
 }
 for(const X of [-4.1,0,4.1])bay(X)
 for(const X of [-5.05,-2.55,0,2.55,5.05])sash(X,10.72,1.11,1.62,3,4)
 for(const s of [-1,1]){
  for(const offset of [3.01,5.08])sash(s*offset,1.77,.913,1.94,3,4)
  put(stone,s*3.84,11.53,.052,.293,.418,.113,0,disc)
  put(base,s*3.84,11.53,.111,.238,.364,.022,0,disc)
 }
 // Panelled oak doors, astragal, glazed transom and narrow brass fittings.
 put(recess,0,2.81,.063,1.98,3.51,.14)
 const knob=new T.SphereGeometry(1,18,12)
 for(const s of [-1,1]){
  put(stone,s*.926,2.78,.179,.126,3.37,.265)
  put(oak,s*.415,2.49,.151,.814,2.73,.088)
  for(const [Y,H] of [[1.71,.77],[2.685,.96],[3.51,.396]]){
   put(recess,s*.415,Y,.201,.622,H,.034)
   put(darkWood,s*.415,Y,.219,.581,H-.04,.023)
   put(oak,s*.415,Y,.231,.512,H-.11,.026)
   for(const j of [-1,1]){
    put(oak,s*.415,Y+j*(H/2-.017),.232,.63,.025,.042)
    put(oak,s*.415+j*.302,Y,.227,.022,H,.041)
    put(darkWood,s*.415+j*.269,Y,.244,.012,H-.11,.015)
   }
  }
  put(brass,s*.092,2.2,.221,.066,.21,.037)
  put(copper,s*.092,2.275,.254,.055,.055,.047,0,disc)
  put(brass,s*.092,2.275,.312,.047,.047,.044,0,knob)
  put(recess,s*.092,2.156,.243,.009,.022,.005)
  for(const Y of [1.45,2.46,3.58])put(copper,s*.806,Y,.23,.015,.13,.015,0,round)
  put(metal,s*.415,1.175,.206,.796,.122,.026)
 }
 put(glass,0,4.112,.155,1.65,.414,.018)
 for(let j=-3;j<=3;j++)for(const s of [-1,1])
  put(metal,j*.223,4.112,.197,.079,.179,.068,s*.71,bar)
 for(const k of [3.886,4.35])put(oak,0,k,.184,1.78,.079,.11)
 // Seven shallow risers and bluestone nosings. Landing meets the door.
 for(let j=0;j<7;j++){
  const run=3.69-j*.335,rise=.16*(j+1)
  put(base,0,rise-.236,run/2,3.32,.368,run)
  put(stone,0,rise-.031,run/2,3.36,.062,run+.06)
  put(metal,0,rise-.069,run+.002,3.317,.008,.005)
 }
 for(const s of [-1,1]){
  put(base,s*1.838,.388,1.86,.344,1.215,3.723)
  put(stone,s*1.838,1.046,1.86,.403,.111,3.775)
  // Paired classical columns and layered capitals.
  for(const off of [1.037,1.62]){
   const X=s*off
   put(stone,X,2.79,1.062,1.04,3.068,1.04,0,shaft)
   for(const [Y,H,R] of [[1.184,.132,.215],[1.278,.071,.209],[1.345,.041,.18],[4.121,.046,.16],[4.21,.094,.192],[4.283,.051,.224]])
    put(stone,X,Y,1.062,R,H,R,0,round)
   put(stone,X,4.331,1.062,.484,.084,.484)
  }
  // Bronze entrance sconces with a frosted glass centre.
  const X=s*2.2
  put(metal,X,3.53,.065,.12,.476,.13)
  put(copper,X,3.4,.169,.055,.054,.35)
  put(frame,X,3.628,.309,.108,.371,.108,0,round)
  for(let j=0;j<6;j++)put(metal,X+.106*Math.sin(j*PI/3),3.628,.309+.106*Math.cos(j*PI/3),.012,.39,.012)
  for(const Y of [3.437,3.832])put(metal,X,Y,.309,.132,.045,.132,0,round)
  put(copper,X,3.9,.309,.078,.092,.078,0,round)
 }
 for(const [Y,H,W,D,m] of [
  [4.403,.075,3.96,1.48,stone],[4.486,.098,4.04,1.53,base],
  [4.689,.308,3.978,1.438,stone],[4.868,.07,4.117,1.54,base],
  [4.977,.155,4.23,1.62,stone],[5.083,.067,4.264,1.64,copper]
 ])put(m,0,Y,D/2,W,H,D)
 // Loop and diamond railing visible in the 1924 funeral photograph.
 for(const Y of [5.16,5.312,5.886,5.987])put(metal,0,Y,1.496,4.08,.037,.047)
 for(let j=-13;j<=13;j++){
  const X=j*.149
  put(metal,X,5.56,1.496,.019,.86,.026)
  if(j===13)break
  put(metal,X+.074,5.23,1.496,.071,.071,.068,0,bar)
  for(const dir of [-1,1]){
   put(metal,X+.074,5.6,1.496,.015,.578,.02,dir*.225)
  }
 }
 for(const s of [-1,1]){
  for(const Y of [5.173,5.984])put(metal,s*1.98,Y,.82,.049,.046,1.41)
  for(let j=0;j<=10;j++)put(metal,s*1.98,5.557,.185+j*.131,.026,.881,.034)
  put(metal,s*1.98,5.574,1.497,.084,1.031,.083)
 }
 wilsonGarden(put,stone,base,metal,x,y,z,w)
 wilsonWalkway(paving,mask)
 for(const [mat,geo,items] of mats.values()){
  const batch=new T.InstancedMesh(geo,mat,items.length)
  items.forEach((m,i)=>batch.setMatrixAt(i,m))
  batch.castShadow=batch.receiveShadow=mat!==glass
  group.add(batch)
 }
}
