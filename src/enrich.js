// A continuous sky surrounds the viewer. Mirror the illustrated horizon and blend into the zenith.
function atmosphere(far,plates){
 far.wrapS=T.MirroredRepeatWrapping
 const material=new T.ShaderMaterial({
 uniforms:{distant:{value:far},garden:{value:plates["north-garden"]},west:{value:plates["2340"]}},side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 direction; void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D distant,garden,west;varying vec3 direction;
 void main(){
  vec3 d=normalize(direction);
  float el=asin(d.y);
  float u=(atan(d.z,d.x)/6.28318530718+.5)*6.;
  float v=clamp(.184+1.205*el,0.,1.);
  vec3 distantCol=texture2D(distant,vec2(u,v)).rgb;
  vec3 skyCol=mix(vec3(.59,.73,.98),vec3(.16,.33,.60),smoothstep(.07,1.36,el));
  vec3 color=mix(distantCol,skyCol,smoothstep(.246,.61,el));
  color=mix(vec3(.664,.631,.56),color,.56+.44*smoothstep(-.02,.085,el));
  // Reproject the edge of the panorama into the distant tree line.
  float phase=abs(2.*fract(u*.8333333)-1.);
  vec3 canopy=texture2D(garden,vec2(.337+.194*phase,.532+el*.84)).rgb;
  float horizon=smoothstep(-.025,.06,el)*(1.-smoothstep(.17,.435,el));
  color=mix(color,canopy,horizon*.91);
  float lane=atan(d.z,abs(d.x));
  float road=1.-smoothstep(.06,.26,abs(lane));
  vec2 imageUV=vec2(d.x>0.?.876:.126,.44)+vec2(lane*.32,el*.64);
  vec3 beyond=texture2D(west,imageUV).rgb;
  color=mix(color,beyond,road*.63*(1.-smoothstep(.09,.38,abs(el))));
  float glare=max(0.,dot(d,normalize(vec3(-.63,.57,.5))));
  color+=vec3(1.,.92,.71)*(.26*pow(glare,17.)+2.45*pow(glare,690.));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`
 })
 sky=object(new T.SphereGeometry(290,52,32),material,0,0,0,false);sky.renderOrder=-100
}
function detailGround(){
 // Slender ribs, finial and bronze bands around the original lamp globes.
 const bronze=new T.MeshPhongMaterial({color:0x6d5a42,shininess:26})
 const parts=[],anchor=new T.Object3D()
 function trim(x,y,z,radius,length,tilt=0,rotation=0){
  anchor.position.set(x,y+surfaceLift(x,z),z);anchor.scale.set(radius,length,radius)
  anchor.rotation.set(0,rotation,tilt,'YXZ');anchor.updateMatrix();parts.push(anchor.matrix.clone())
 }
 for(const x of lamps)for(const s of [-1,1]){
  const z=22+s*5.22
  for(const [y,r,h] of [[.26,.2,.052],[.89,.136,.048],[3.57,.102,.06],[3.77,.203,.05],[4.02,.259,.024],[4.24,.157,.056],[4.43,.044,.092]])trim(x,y,z,r,h)
  for(let i=0;i<6;i++){
   const a=PI*i/3
   for(const [y,r,h,k] of [[3.895,.222,.22,-.241],[4.128,.191,.247,.475]])trim(x+r*Math.cos(a),y,z-r*Math.sin(a),.012,h,k,a)
  }
 }
 const lanterns=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,12),bronze,parts.length)
 parts.forEach((m,i)=>lanterns.setMatrixAt(i,m))
 scene.add(lanterns)
 let canvas=document.createElement('canvas');canvas.width=canvas.height=128
 let g=canvas.getContext('2d'),gradient=g.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'#140e0bef');gradient.addColorStop(.46,'#160f11a9');gradient.addColorStop(1,'#35220d00')
 g.fillStyle=gradient;g.fillRect(0,0,128,128)
 const contact=new T.CanvasTexture(canvas)
 contact.colorSpace=T.SRGBColorSpace
 let dark=new T.MeshBasicMaterial({map:contact,transparent:true,opacity:.97,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2})
 let matrices=[],d=new T.Object3D()
 function smudge(x,y,z,w,h){
  d.position.set(x,y+surfaceLift(x,z),z);d.quaternion.setFromUnitVectors(V(0,1,0),gradeNormal(x,z));d.rotateX(-PI/2);d.scale.set(w,h,1);d.updateMatrix();matrices.push(d.matrix.clone())
 }
 for(let [x,z] of vehicles){
  smudge(x,-.081,z,7,3.45);smudge(x,-.079,z,5.5,2.59)
  for(let dx of [-1.378,1.372])for(let dz of [-.762,.762])smudge(x+dx,-.075,z+dz,.96,.52)
 }
 for(let [x,z] of trees){
  smudge(x,.021,z,1.95,1.34)
  smudge(x,.023,z,1.17,1.05)
 }
 // Cluster dry blades in the planting strip. Leave bare earth beside roots
 // and a worn crossing on each approach to a house.
 const grassPts=[],tones=[]
 for(let i=0;i<13500;i++){
  const side=i%2?1:-1,x=-12.65+random()*157.3,z=22+side*(5.1+random()*1.38)
  if(trees.some(([a,b])=>Math.hypot(a-x,b-z)<.51)||active.some(([,a,b])=>side*(b-22)>0&&Math.abs(a-x)<1.16))continue
  const height=.023+random()**3*.092
  const hue=new T.Color([0x998049,0x665329,0xa08b53,0x736539,0xb19968][Math.floor(random()*5)])
  for(let j=0;j<5;j++){
   const a=x+random()*.12,b=z+random()*.053,h=height*(.48+random()*.6)
   const floor=surfaceLift(a,b)+.014
   grassPts.push(a,floor,b,a+.009,floor,b+.007,a+(random()-.5)*h,floor+h,b+(random()-.5)*h)
   for(const k of [.42,.51,1.12])tones.push(hue.r*k,hue.g*k,hue.b*k)
  }
 }
 const tufts=new T.BufferGeometry()
 tufts.setAttribute('position',new T.Float32BufferAttribute(grassPts,3))
 tufts.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 tufts.computeVertexNormals()
 object(tufts,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}),0,0,0,false)
 for(let s of [-1,1]){
  for(let x=-12;x<145;x+=2){
   smudge(x,-.085,22+4.79*s,4.1,.55)
   smudge(x,.021,22+9.51*s,4.6,.83)
  }
  for(let x of lamps)smudge(x,.019,22+5.22*s,1.29,1.1)
 }
 let shade=new T.InstancedMesh(new T.PlaneGeometry(),dark,matrices.length)
 matrices.forEach((t,i)=>shade.setMatrixAt(i,t));scene.add(shade)
 // Small clusters of individual fallen leaves sit in the gutter and beyond the curb.
 let leafMat=new T.MeshLambertMaterial({side:T.DoubleSide}),leaves=new T.InstancedMesh(new T.CircleGeometry(1,5),leafMat,9800)
 for(let i=0;i<leaves.count;i++){
  let s=i%2?1:-1,rnd=random(),x=-12.65+157.3*random(),verge=i%5<2,dz=verge?5.12+1.25*random():4.75-2.75*rnd**6
  d.position.set(x,surfaceLift(x,22+dz*s)+(verge?.023:-.078)+random()*.01,22+dz*s);d.rotation.set(PI*.45+random()*.21,0,PI*random());d.scale.set(.031+random()*.035,.022+random()*.021,1);d.updateMatrix();leaves.setMatrixAt(i,d.matrix)
  leaves.setColorAt(i,new T.Color([0xcc813d,0xba7640,0xac6b3a,0xe6a266,0x815532,0x714128][Math.floor(random()*6)]))
 }
 leaves.receiveShadow=true;scene.add(leaves)
}
// Irregular branches from the existing panoramas between the modelled limbs.
// A blue-sky matte preserves fine twigs. Nothing rotates to face the camera.
function crowns(sprays,plates){
 // Attach a photographed cluster of fine branches to scattered tips.
 // Only use upper twigs, otherwise sections of trunk appear in midair.
 const mat=new T.MeshBasicMaterial({map:sample(plates['2339'],1254,171,224,132),side:T.DoubleSide,transparent:true,depthWrite:false,forceSinglePass:true})
 mat.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 edge=vMapUv*2.-1.;
   float fade=1.-smoothstep(.63,1.,length(edge));
   vec3 photo=diffuseColor.rgb;
   float twig=1.-smoothstep(.052,.267,photo.b-photo.r);
   diffuseColor.a*=fade*twig*.51;
   if(diffuseColor.a<.04)discard;
   diffuseColor.rgb=mix(vec3(.055,.031,.019),min(photo,vec3(.16,.097,.056)),twig*twig);
  `)
 }
 const mesh=new T.InstancedMesh(new T.PlaneGeometry(1.38,1),mat,Math.floor(sprays.length/9))
 for(let i=0;i<mesh.count;i++)mesh.setMatrixAt(i,sprays[9*i])
 scene.add(mesh)
}
function boughTexture(){
 let c=document.createElement('canvas');c.width=c.height=384
 let b=c.getContext('2d');b.lineCap='round'
 function sprig(x,y,a,L,n){
  let u=x+Math.sin(a)*L,v=y-Math.cos(a)*L
  b.beginPath();b.moveTo(x,y);b.quadraticCurveTo((x+u)/2+L*(random()-.5)*.26,(y+v)/2+L*(random()-.5)*.26,u,v)
  b.strokeStyle=n>2?'#433832':'#49362a';b.lineWidth=.52+(.042*n*n);b.stroke()
  if(n===1&&random()<.06){
   b.fillStyle=random()<.65?'#92491e':'#ab6b29';b.beginPath();b.ellipse(u,v,2.1,3.8,a,0,2*Math.PI);b.fill()
  }
  if(n<=0)return
  sprig(u,v,a+(random()-.5)*.55,L*(.64+random()*.21),n-1)
  let k=.49+random()*.4
  sprig(x+(u-x)*k,y+(v-y)*k,a+(random()*.6+.32)*(random()>.5?-1:1),L*(.52+random()*.36),n-1)
 }
 for(let index=0;index<5;index++)sprig(192,383,(index-2)*.38,71+random()*32,7)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
