// The lower garden has its own geometry. Keep the sidewalk, steps and
// door approach clear. A local seed keeps the rest of S Street unchanged.
function wilsonGarden(put,stone,base,metal,x,y,z,w){
 const floor=(u,v)=>surfaceLift(x+u,z+v)-y
 let seed=2340
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const positions=[],colors=[],indices=[]
 const tones=[0x45532b,0x394622,0x596231,0x67713e,0x424822,0x726d36,0x5b5a28].map(h=>new T.Color(h))
 function leaf(X,Y,Z,size,shade){
  const a=rnd()*2*PI,b=rnd()-.45,c=Math.cos(a)*size,s=Math.sin(a)*size,l=size*(.14+.19*rnd())
  const tone=tones[Math.floor(rnd()*tones.length)],i=positions.length/3
  positions.push(X-c*.45,Y-b*size*.45,Z-s*.45,X-l*Math.sin(a),Y-l*.23,Z+l*Math.cos(a),
   X+c*.66,Y+b*size*.66,Z+s*.66,X+l*Math.sin(a),Y+l*.24,Z-l*Math.cos(a))
  indices.push(i,i+1,i+2,i,i+2,i+3)
  for(const m of [.53,.82,1.33,1])colors.push(tone.r*m*shade,tone.g*m*shade,tone.b*m*shade)
 }
 const trunk=new T.CylinderGeometry(.48,1,1,6),twig=new T.MeshLambertMaterial({color:0x483524})
 const cone=new T.CylinderGeometry(.036,.065,1,8)
 function shoot(X,Y,Z,a,L,r,n){
  const U=X-Math.sin(a)*L,V=Y+Math.cos(a)*L
  put(twig,(X+U)*.5,(Y+V)*.5,Z,r,L*1.045,r,a,trunk)
  if(!n)return
  shoot(U,V,Z,a*.58+.55*rnd()-.25,L*(.61+.18*rnd()),r*.67,n-1)
  shoot(U,V,Z,a+(rnd()>.5?1:-1)*(.39+rnd()*.47),L*(.52+.26*rnd()),r*.48,n-1)
 }
 for(const s of [-1,1]){
  const start=2.015,step=(w/2-start)/5
  for(let i=0;i<5;i++){
   const X=s*(start+step*(i+.5)),top=floor(X,4.03)+.623
   put(base,X,top-.456,4.03,step-.009,.744,.348)
   put(stone,X,top-.048,4.03,step-.006,.101,.399)
   if(i===2){
    put(metal,X,top-.309,4.209,.49,.307,.022)
    for(let j=-3;j<=3;j++)put(stone,X+j*.061,top-.309,4.229,.016,.284,.028)
   }
  }
  // Shrub silhouettes are individual folded leaves over the dense core.
  for(let k=0;k<16;k++){
   const U=s*(2.32+(k%8)*.73),V=k<8?3.19:1.23,
    rx=.47+rnd()*.36,ry=(k<8?.52:.67)+rnd()*.42,
    Y=floor(U,V)+.54+(k<8?0:.39)
   for(let j=0;j<475;j++){
    const a=rnd()*PI*2,t=rnd()*1.5-.5,rad=Math.sqrt(1-t*t)*(.88+.22*rnd())
    leaf(U+rx*rad*Math.cos(a),Y+t*ry,V+rad*.662*Math.sin(a),.056+.078*rnd(),.56+.51*t+.36*rnd())
   }
  }
  for(let j=0;j<6;j++)shoot(s*(6.1+rnd()*.5),floor(s*6.3,2.36)+.49,2.08+rnd()*.55,rnd()-.5,.82+.48*rnd(),.018+.018*rnd(),5)
  const X=s*(w/2-.55)
  for(let j=0;j<13;j++){
   const height=.55+rnd()**2*8.5
   for(let i=0;i<height*84;i++){
    const t=rnd(),u=X+.235*Math.sin(j+t*6)+(rnd()-.5)*(.89-.42*t)
    leaf(u,t*height,.15+rnd()*.16,.081+.061*rnd(),.76+.72*rnd())
   }
  }
  // Short finials flank the entrance.
  for(const f of [1.76,3.57]){
   put(metal,s*1.84,1.179,f,.68,.225,.68,0,cone)
   put(metal,s*1.84,1.31,f,.096,.044,.096)
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 g.setIndex(indices);g.computeVertexNormals()
 object(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),x,y,z)
}
// Follow the existing longitudinal grade and crossfall, retaining the tree
// strip. The curved approach echoes the photograph rather than a survey.
function wilsonWalkway(paving,mask){
 const geo=new T.PlaneGeometry(15.46,3.59,88,24)
 geo.rotateX(-PI/2)
 const verts=geo.attributes.position
 for(let i=0;i<verts.count;i++){
  const x=83.75+verts.getX(i),z=13.68+verts.getZ(i)
  verts.setXYZ(i,x,surfaceLift(x,z)+.044,z)
 }
 geo.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({map:paving,color:0xc2b2a1,roughness:.94,bumpMap:paving,bumpScale:.007,side:T.DoubleSide})
 mat.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 apron;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
   apron=position.xz-vec2(83.75,12.);
   vMapUv=position.xz*.46;vBumpMapUv=vMapUv;`)
  s.fragmentShader='varying vec2 apron;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float endX=max(0.,abs(apron.x)-4.87);
   float outer=length(vec2(endX,apron.y-3.76));
   if(outer>3.09&&abs(apron.x)>1.68)discard;
   vec2 cell=apron/vec2(.112,.227);
   cell.y+=.5*mod(floor(cell.x),2.);
   float grain=diffuseColor.r-.32;
   vec2 f=abs(fract(cell+.043*grain)-.5);
   vec2 gap=(.5-f)/max(fwidth(apron/vec2(.112,.227)),vec2(.001));
   float seam=smoothstep(.015,.995,min(gap.x,gap.y));
   float light=fract(sin(dot(floor(cell),vec2(61.7,13.2)))*8791.);
   float contact=smoothstep(0.,.52,apron.y-.29);
   float border=smoothstep(.005,.029,abs(outer-2.82));
   diffuseColor.rgb*=.44+.56*contact;
   diffuseColor.rgb*=outer>2.82&&abs(apron.x)>1.69?vec3(1.03,1.11,1.18)*(.49+.51*border):
    vec3(1.,1.03,1.08)*(.4+.54*seam)*(.86+.28*light);
  `)
 }
 filterSun(mat,mask)
 object(geo,mat,0,0,0,false)
}
