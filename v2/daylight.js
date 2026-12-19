// One fixed, linear-light view of the opposite side of S Street.
// Reproject it in each pane. Never duplicate a scene render during a walk.
let streetProbe
function glazing(x,y,z){
 const size=Math.min(1536,r.capabilities.maxTextureSize,innerWidth<700?1024:1536)
 const target=new T.WebGLRenderTarget(size,size*3/4,{depthBuffer:true})
 const eye=V(x,y+5.4,z+.39)
 const camera=new T.PerspectiveCamera(139,4/3,1.38,340)
 camera.position.copy(eye);camera.lookAt(x,y+5.4,z+27)
 camera.updateMatrixWorld()
 const project=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
 const shader=new T.ShaderMaterial({
  uniforms:{
   street:{value:target.texture},projection:{value:project}
  },
  vertexShader:`
   varying vec3 pw;
   varying vec2 pane;
   varying vec2 span;
   varying float variant;
   void main(){
    vec4 p=vec4(position,1.);
    #ifdef USE_INSTANCING
     span=vec2(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz));
     variant=fract(sin(instanceMatrix[3].x*7.92+instanceMatrix[3].y*3.4)*3201.);
     p=instanceMatrix*p;
    #else
     span=vec2(1.4,1.4);variant=.27;
    #endif
    pane=uv;
    pw=(modelMatrix*p).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(pw,1.);
   }`,
  fragmentShader:`
   uniform sampler2D street;
   uniform mat4 projection;

   varying vec3 pw;
   varying vec2 pane,span;
   varying float variant;
   void main(){
    // Thin glass with very slight changes in normal between lights.
    vec3 view=normalize(cameraPosition-pw);
    vec2 offset=.0024*sin(9.*pw.xy+sin(11.*pw.yx))+.003*sin(floor(pw.xy*2.9)*9.);
    vec3 ray=reflect(-view,normalize(vec3(offset,1.)));
    float depth=17./max(.1,ray.z);
    vec4 clip=projection*vec4(pw+ray*depth,1.);
    vec2 ref=.5+.5*clip.xy/clip.w;
    vec3 outside=texture2D(street,clamp(ref,vec2(.002),vec2(.998))).rgb;
    float edge=max(abs(ref.x-.5),abs(ref.y-.5));
    outside=mix(outside,vec3(.34,.406,.47),smoothstep(.447,.51,edge));
    // Eye-dependent offset for the fabric and the dark reveal behind the glass.
    vec2 room=pane-.215*view.xy/(max(.2,view.z)*span);
    float shadow=smoothstep(0.,.08,min(min(room.x,1.-room.x),min(room.y,1.-room.y)));
    float depthShade=mix(.22,1.,shadow);
    float pleats=room.x*span.x*64.+sin(room.y*2.+variant*3.)*1.7;
    float weave=.75+.14*sin(pleats)+.095*cos(pleats*2.1);
    float tie=.115+.105*variant+.175*pow(abs(room.y-.43)*1.6,2.);
    float folds=1.-smoothstep(tie-.008,tie+.008,min(room.x,1.-room.x));
    float blind=step(1.-.16*variant,room.y);
    vec3 cloth=vec3(.44,.385,.313)*weave*mix(.32,.92,variant);
    vec3 inside=mix(vec3(.019,.015,.012),cloth,max(blind,folds))*depthShade;
    float fresnel=.095+.29*pow(1.-max(0.,view.z),3.);
    vec3 color=inside+outside*fresnel*vec3(.84,.95,1.);
    gl_FragColor=vec4(color,1.);
    #include <colorspace_fragment>
   }`
 })
 streetProbe=()=>{
  const saved=sky.position.clone()
  const previous=r.getRenderTarget()
  // Avoid sampling a framebuffer while writing it.
  shader.visible=false
  try{
   sky.position.copy(eye)
   r.setRenderTarget(target);r.render(scene,camera)
  }finally{
   r.setRenderTarget(previous);sky.position.copy(saved);shader.visible=true
  }
 }
 return shader
}

function winterLight(){
 // An oblique afternoon study, with cool sky fill and warm ground bounce.
 sun.position.set(119,39,68);sun.target.position.set(75,2,16)
 sun.color.setHex(0xffdeb3);sun.intensity=4.65
 const fill=scene.children.find(obj=>obj.isHemisphereLight)
 fill.color.setHex(0xd9e6ff);fill.groundColor.setHex(0xc6b2a1);fill.intensity=1.67
 // The shadow volume follows the block, not the viewer. No swimming shadows.
 Object.assign(sun.shadow.camera,{left:-86,right:86,top:56,bottom:-56,near:.3,far:176})
 sun.shadow.camera.updateProjectionMatrix()
 sun.shadow.normalBias=.012;sun.shadow.bias=-.000065
 scene.fog=new T.FogExp2(0xccbfaf,.0095)
 r.shadowMap.needsUpdate=true
 streetProbe()
}

// Soft occlusion at wall junctions, independent of the direct shadow map.
function contactField(w,h){
 const c=document.createElement('canvas');c.width=c.height=1024
 const ctx=c.getContext('2d')
 ctx.fillStyle='white';ctx.fillRect(0,0,1024,1024)
 function recess(X,Y,W,H,blur,opacity){
  ctx.shadowColor='rgba(0,0,0,'+opacity+')'
  ctx.shadowBlur=blur*1024/h
  ctx.fillStyle='rgba(0,0,0,.83)'
  ctx.fillRect((.5+(X-W/2)/w)*1024,(1-(Y+H)/h)*1024,W*1024/w,H*1024/h)
 }
 for(const X of [-4.1,0,4.1]){
  recess(X,5.55,2.55,2.59,.48,.64)
  recess(X,5.58,2.69,2.55,.105,.73)
 }
 for(const X of [-5.05,-2.55,0,2.55,5.05])recess(X,10.67,1.12,1.72,.26,.6)
 for(const s of [-1,1])for(const off of [3.01,5.08])recess(s*off,1.75,.94,1.94,.31,.63)
 for(const [Y,H] of [[4.81,.098],[5.43,.102],[13.01,.41]])recess(0,Y,w,H,.31,.64)
 recess(0,1.09,1.67,3.21,.61,.74)
 recess(0,4.38,3.66,.63,.74,.88)
 recess(0,-.77,w,.94,1.26,.9)
 return new T.CanvasTexture(c)
}

// Project finishes in building metres so the stone grain never stretches
// around a narrow sill or changes scale at a corner.
function wilsonMasonry(brick,stone,w,h){
 const ao=contactField(w,h)
 function material(kind,map,color,bump,roughness,scale){
  const m=new T.MeshStandardMaterial({color,map,bumpMap:map,bumpScale:bump,roughness})
  m.customProgramCacheKey=()=>'wilson-'+kind
  m.onBeforeCompile=s=>{
   s.uniforms.occlusion={value:ao}
   s.uniforms.grit={value:stone}
   s.uniforms.sizeM={value:new T.Vector2(w,h)}
   s.vertexShader='varying vec3 localM;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
    localM=(instanceMatrix*vec4(position,1.)).xyz;
    vec3 n=abs(normalize(mat3(instanceMatrix)*normal));
    vec2 plane=n.z>.66?localM.xy:n.x>.66?localM.zy:localM.xz;
    vMapUv=plane*float(${scale.toFixed(4)});
    vBumpMapUv=vMapUv;
   `)
   s.fragmentShader='varying vec3 localM;uniform sampler2D grit,occlusion;uniform vec2 sizeM;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    vec3 p=localM;
    float stain=texture2D(grit,.076*p.xy+.043*p.z).g;
    float dust=texture2D(grit,.372*p.xy+.136*p.z).r;
    float base=smoothstep(-.2,2.8,p.y+.37*stain);
    float oc=1.-.47*(1.-base);
    // Mild run-off and contact along overhangs and behind the portico.
    float under=1.-smoothstep(1.25,2.3,abs(p.x));
    oc*=1.-.64*under*(1.-smoothstep(3.82,4.74,p.y))*(1.-smoothstep(.22,1.18,p.z));
    oc*=.78+.27*stain+.16*dust;
    ${kind==='brick'?`
      float damp=texture2D(grit,p.xy*vec2(.365,.052)).g;
      float cavity=texture2D(occlusion,vec2(.5+p.x/sizeM.x,p.y/sizeM.y)).r;
      oc*=mix(.29+.71*cavity,1.,smoothstep(.01,.14,abs(p.z)));
      oc*=.82+.31*damp;
      diffuseColor.rgb*=mix(vec3(.83,.83,.83),vec3(1.2,1.08,.99),stain);
    `:`
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.6,.1))),.42);
      diffuseColor.rgb*=.89+.22*stain;
    `}
    diffuseColor.rgb*=oc;
   `)
  }
  return m
 }
 return {
  wall:material('brick',brick,0xcebfb4,.016,.9,.65),
  stone:material('stone',stone,0xf4ecde,.008,.82,.84),
  base:material('base',stone,0xc3c2bd,.011,.91,.73)
 }
}
// A penumbra layer for the fine branches lost below the resolution of the
// street-wide shadow map. Coordinates are in the sun's projection, never
// screen space. The modelled trees continue to cast the main sharp shadows.
function branchShade(){
 const c=document.createElement('canvas')
 c.width=c.height=1536
 const g=c.getContext('2d')
 g.fillStyle='#fff';g.fillRect(0,0,1536,1536)
 g.setTransform(64,0,0,-64,768,1024)
 g.lineCap='round'
 let state=1926
 const rnd=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 function fork(x,y,a,l,r,n){
  const X=x+Math.sin(a)*l,Y=y+Math.cos(a)*l
  const m=(x+X)/2+l*(rnd()-.5)*.31,k=(y+Y)/2+l*(rnd()-.5)*.25
  g.strokeStyle='rgba(0,0,0,'+Math.min(.91,.28+.124*n)+')'
  g.lineWidth=r
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(m,k,X,Y);g.stroke()
  if(n>0){
   fork(X,Y,a+(rnd()-.5)*.62,l*(.51+rnd()*.37),r*.69,n-1)
   fork(X,Y,a+(rnd()>.5?1:-1)*(.39+.67*rnd()),l*(.57+.2*rnd()),r*.53,n-1)
   if(n>2)fork((x+2*m+X)/4,(y+2*k+Y)/4,a+(rnd()>.5?1:-1)*.91,l*.52,r*.42,n-2)
  }
 }
 for(const [x,y,a] of [[-11,3,.94],[10,-5,-.52],[8,-4,-.98],[10,9,-.88],[-8,-4,.42],[-5,15,2.09]]){
  fork(x,y,a,3.67,.26,8)
  fork(x,y,a-.47,2.83,.15,7)
 }
 const out=document.createElement('canvas')
 out.width=out.height=c.width
 const ctx=out.getContext('2d')
 ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height)
 ctx.filter='blur(3.2px)';ctx.drawImage(c,0,0)
 ctx.filter='none';ctx.globalAlpha=.19;ctx.drawImage(c,0,0)
 return new T.CanvasTexture(out)
}
function filterSun(material,mask){
 const configure=material.onBeforeCompile
 const key=material.customProgramCacheKey()
 material.customProgramCacheKey=()=>key+'-winter'
 material.onBeforeCompile=function(shader,renderer){
  configure.call(this,shader,renderer)
  shader.uniforms.branchMask={value:mask}
  shader.vertexShader='varying vec2 branchUV;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec4 worldPoint=vec4(transformed,1.);
   #ifdef USE_INSTANCING
    worldPoint=instanceMatrix*worldPoint;
   #endif
   vec3 rayPoint=(modelMatrix*worldPoint).xyz-vec3(83.75,0.,8.33);
   branchUV=vec2(.5,.33333)+(rayPoint.xy-rayPoint.z*vec2(44.,37.)/52.)/24.;`)
  shader.fragmentShader='uniform sampler2D branchMask;varying vec2 branchUV;\n'+shader.fragmentShader.replace('#include <aomap_fragment>',`#include <aomap_fragment>
   vec2 branchBorder=min(branchUV,vec2(1.)-branchUV);
   float falloff=smoothstep(0.,.07,min(branchBorder.x,branchBorder.y));
   float foliageShade=falloff*(1.-texture2D(branchMask,branchUV).r);
   reflectedLight.directDiffuse*=1.-foliageShade*.97;
   reflectedLight.directSpecular*=1.-foliageShade*.97;
   reflectedLight.indirectDiffuse*=vec3(1.)-foliageShade*vec3(.18,.12,.04);
  `)
 }
}
// Quarter-sawn wood, with grain following the stiles. Darker edges at the
// top of the door and behind the column pair approximate sky occlusion.
function joinery(color,grit){
 const m=new T.MeshStandardMaterial({color,roughness:.55})
 m.onBeforeCompile=shader=>{
  shader.uniforms.grit={value:grit}
  shader.vertexShader='varying vec3 woodPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   woodPoint=(instanceMatrix*vec4(position,1.)).xyz;`)
  shader.fragmentShader='varying vec3 woodPoint;uniform sampler2D grit;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   vec2 p=woodPoint.xy;
   float knots=texture2D(grit,p*vec2(.86,.22)).r;
   float grain=texture2D(grit,p*vec2(1.7,.058)).g;
   float ripple=sin(447.*p.x+3.*sin(p.y*1.62+p.x*48.)+knots*4.2);
   diffuseColor.rgb*=(.58+.54*grain+.21*knots+.097*ripple)*(1.-smoothstep(2.35,4.6,p.y)*.61);
   diffuseColor.rgb*=1.-.39*smoothstep(.53,.97,abs(p.x));
  `)
 }
 return m
}
