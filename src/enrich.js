// A continuous sky surrounds the viewer. Mirror the illustrated horizon and blend into the zenith.
function atmosphere(far){
 far.wrapS=T.MirroredRepeatWrapping
 const material=new T.ShaderMaterial({
 uniforms:{distant:{value:far}},side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 direction; void main(){direction=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`uniform sampler2D distant;varying vec3 direction;
 void main(){
  vec3 d=normalize(direction);
  float el=asin(d.y);
  float u=(atan(d.z,d.x)/6.28318530718+.5)*6.;
  float v=clamp(.184+1.205*el,0.,1.);
  vec3 distantCol=texture2D(distant,vec2(u,v)).rgb;
  vec3 skyCol=mix(vec3(.49,.68,.98),vec3(.09,.245,.49),smoothstep(.07,1.36,el));
  vec3 color=mix(distantCol,skyCol,smoothstep(.246,.61,el));
  color=mix(vec3(.664,.631,.56),color,.56+.44*smoothstep(-.02,.085,el));
  float glare=max(0.,dot(d,normalize(vec3(-.63,.57,.5))));
  color+=vec3(1.,.92,.71)*(.48*pow(glare,17.)+2.45*pow(glare,690.));
  gl_FragColor=vec4(color,1.);
  #include <colorspace_fragment>
 }`
 })
 sky=object(new T.SphereGeometry(290,52,32),material,0,0,0,false);sky.renderOrder=-100
}
function detailGround(){
 let canvas=document.createElement('canvas');canvas.width=canvas.height=128
 let g=canvas.getContext('2d'),gradient=g.createRadialGradient(64,64,0,64,64,64)
 gradient.addColorStop(0,'#241708e8');gradient.addColorStop(.46,'#25160988');gradient.addColorStop(1,'#35220d00')
 g.fillStyle=gradient;g.fillRect(0,0,128,128)
 let dark=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,opacity:.87,depthWrite:false})
 let matrices=[],d=new T.Object3D()
 function smudge(x,y,z,w,h){
  d.position.set(x,y,z);d.rotation.set(-PI/2,0,0);d.scale.set(w,h,1);d.updateMatrix();matrices.push(d.matrix.clone())
 }
 for(let [x,z] of vehicles){
  smudge(x,-.081,z,6.3,3.05);smudge(x,-.079,z,5.2,2.32)
  for(let dx of [-1.378,1.372])for(let dz of [-.762,.762])smudge(x+dx,-.075,z+dz,.96,.52)
 }
 for(let [x,z] of trees)smudge(x,.021,z,2.6,2.3)
 for(let s of [-1,1]){
  for(let x=-23;x<162;x+=2){
   smudge(x,-.085,22+4.79*s,5.2,.98)
   smudge(x,.021,22+9.51*s,5.6,1.62)
  }
  for(let x of lamps)smudge(x,.019,22+5.22*s,1.29,1.1)
 }
 let shade=new T.InstancedMesh(new T.PlaneGeometry(),dark,matrices.length)
 matrices.forEach((t,i)=>shade.setMatrixAt(i,t));scene.add(shade)
 // Small clusters of individual fallen leaves sit in the gutter and beyond the curb.
 let leafMat=new T.MeshLambertMaterial({side:T.DoubleSide}),leaves=new T.InstancedMesh(new T.CircleGeometry(1,5),leafMat,2750)
 for(let i=0;i<leaves.count;i++){
  let s=i%2?1:-1,rnd=random(),x=-19+175*random(),verge=i%5<2,dz=verge?7.6+1.02*random():4.58-1.72*rnd**3
  d.position.set(x,(verge?.023:-.078)+random()*.01,22+dz*s);d.rotation.set(PI*.45+random()*.21,0,PI*random());d.scale.set(.023+random()*.03,.019+random()*.016,1);d.updateMatrix();leaves.setMatrixAt(i,d.matrix)
  leaves.setColorAt(i,new T.Color([0x684630,0x896647,0x956236,0xab8551,0x48301d,0x492c19][Math.floor(random()*6)]))
 }
 leaves.receiveShadow=true;scene.add(leaves)
}
function boughTexture(){
 let c=document.createElement('canvas');c.width=c.height=384
 let b=c.getContext('2d');b.lineCap='round'
 function sprig(x,y,a,L,n){
  let u=x+Math.sin(a)*L,v=y-Math.cos(a)*L
  b.beginPath();b.moveTo(x,y);b.quadraticCurveTo((x+u)/2+L*(random()-.5)*.26,(y+v)/2+L*(random()-.5)*.26,u,v)
  b.strokeStyle=n>2?'#433832':'#49362a';b.lineWidth=.6+(.047*n*n);b.stroke()
  if(n<=0)return
  sprig(u,v,a+(random()-.5)*.55,L*(.64+random()*.21),n-1)
  let k=.49+random()*.4
  sprig(x+(u-x)*k,y+(v-y)*k,a+(random()*.6+.32)*(random()>.5?-1:1),L*(.52+random()*.36),n-1)
 }
 for(let index=0;index<5;index++)sprig(192,383,(index-2)*.38,71+random()*32,7)
 let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t
}
function sideSashes(){
 let pane=sample(facades['2301'],533,432,46,104)
 let material=flat(pane,0xc9c7be),sash=new T.PlaneGeometry(1,1)
 for(let [a,x,z,w,depth,h] of active){
  if(a==='2300')continue
  for(let s of [-1,1])for(let factor of [.21,.5,.79])for(let y of [1.1,h*.4,h*.71]){
   let m=object(sash,material,x+s*(w/2+.115),y+h*.092,z+(z<22?-1:1)*factor*depth,false)
   m.scale.set(1.22,h*.184,1);m.rotation.y=s*PI/2
  }
 }
}
