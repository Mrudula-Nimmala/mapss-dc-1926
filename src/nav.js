const pos=cam.position,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
let yaw=1.015,pitch=.165,keys={},current=4,goal=null,route=[],tour=false,look=null,drag=null,dir=1,labels=true,elapsed=0,last=0,moved=0,focus=null
let address=i=>views[i][0],indexOf=a=>views.findIndex(v=>v[0]===a),lot=i=>active.find(l=>l[0]===address(i))
const pins=active.map(([a,x,z])=>{
 let i=indexOf(a),el=document.createElement('button')
 el.textContent=a;el.className='pin';el.title=views[i][2];el.onclick=()=>fileAt(i)
 $('markers').append(el);$('picker').add(new Option(a+' · '+views[i][2],i));return el
})
$('chart').innerHTML='<svg viewBox="0 0 395 140">'+active.map(([a,x,z,w,d])=>{
 let X=351-2.35*x,Y=z<22?94:6,W=Math.max(33,w*2.25)
 return '<g onclick="visit('+indexOf(a)+')"><rect x="'+(X-W/2)+'" y="'+Y+'" width="'+W+'" height="38" rx="3" fill="#e9d8b9"/><text x="'+X+'" y="'+(Y+23)+'" font-size="11" font-weight="bold" text-anchor="middle">'+a+'</text></g>'
}).join('')+'<path d="M0 70H395" stroke="#a39a80" stroke-width="24"/><path d="M0 70H395" stroke="#fef6d750" stroke-dasharray="9,8"/><path id="heading" d="M0 -23L-11 0H11Z" fill="#ffce81"/><circle id="here" fill="#e48642" stroke="white" stroke-width="2" r="6"/></svg>'
function toggleMap(){let e=$('overview');e.hidden=!e.hidden;$('mapBtn').classList.toggle('on',!e.hidden);dirty=true}
function toggleTags(){labels=!labels;$('labels').classList.toggle('on',!labels);dirty=true}
function minimal(){document.body.classList.toggle('minimal');dirty=true}
function closeFile(){$('info').close();dirty=true}
function select(i){
 current=i;$('title').textContent=address(i)+' · '+views[i][2];$('gallery').href='studies/?view='+studyFor(address(i));$('toPanorama').href='./#'+address(i)
 $('action').textContent=i===4?'Records & entry ↗':'House file ↗'
}
function fileAt(i){select(i);compare()}
function help(){
 stopWalk();keys={};$('record').innerHTML='<small>MAPSS · Washington DC</small><h2>Walking S Street</h2><p>Drag anywhere to turn around. Click ahead on the street or sidewalk, hold the arrow buttons, or move with WASD. Shift speeds up walking. Q and E turn in place. Scroll to zoom. Use the compass for a half turn.</p><p>Walk west or east follows the street while you look around. Select a house from the menu or map to approach it. Click a number or a façade to open the historical record. Hoover House includes an interior study. Press Esc to stop or return to the controls.</p><p>Eight exterior reconstructions share one continuous 3D block. Colours, side elevations, trees, parked cars, background and distances are illustrative. A street photo, a later survey or a drawing may inform a façade. Check the source dates before citing any image.</p><button onclick="closeFile();const old=current;current=0;compare();current=old">Block history & sources</button> <a href="S-Street-photo-sources.csv">Source index</a> <a href="S-Street-Walk3D.html">Earlier aerial model</a>'
 $('info').showModal()
}
const lamps=[-20,-8,15,39,62,88,108,131,154,177]
function free(x,z,pad=0){
 if(x< -16||x>144||z<9.38||z>34.02)return false
 if(Math.abs(z-22)>8.99-pad&&!active.some(([,X,Z])=>Math.abs(X-x)<1.36-pad&&(z-22)*(Z-22)>0))return false
 if(trees.some(([X,Z])=>(X-x)**2+(Z-z)**2<(.617+pad)**2))return false
 if(lamps.some(X=>(X-x)**2+(Math.abs(z-22)-5.22)**2<(.49+pad)**2))return false
 if(vehicles.some(([X,Z])=>Math.abs(X-x)<2.47+pad&&Math.abs(Z-z)<1.23+pad))return false
 return true
}
function ground(x,z){
 let d=Math.abs(z-22),h=-.087*(1-clamp((d-4.56)*3,0,1))
 if(d>10)h+=Math.abs(x)<1.52&&z<14?clamp((12.98-z)*.53,0,1.51):clamp((d-11.94)*.53,0,.66)
 return h
}
// Half-metre walkable grid. Direct sight lines let the route cut across open paving.
const width=321,height=50,n=width*height,mask=new Uint8Array(n),coords=id=>[id%width/2-16,Math.floor(id/width)/2+9.5]
for(let i=0;i<n;i++)mask[i]=+free(...coords(i),.115)
function path(x,z){
 let at=(x,z)=>Math.round((x+16)*2)+width*Math.round((z-9.5)*2)
 let start=at(pos.x,pos.z),end=at(x,z),q=new Int32Array(n),prev=new Int32Array(n).fill(-1),tail=1
 q[0]=start;prev[start]=start
 for(let j=0;j<tail;j++){
  let i=q[j];if(i===end)break
  for(let t of [i-1,i+1,i-width,i+width])if(mask[t]&&prev[t]===-1&&Math.abs(i%width-t%width)<2){q[tail++]=t;prev[t]=i}
 }
 if(prev[end]===-1)return []
 let points=[]
 for(let i=end;i!==start;i=prev[i])points.push(coords(i))
 let smooth=[],u=pos.x,v=pos.z
 while(points.length){
  let a=0
  for(;a<points.length-1;a++){
   let [X,Z]=points[a],steps=Math.ceil(Math.hypot(X-u,Z-v)*10),k=1
   for(;k<=steps;k++)if(!free(u+(X-u)*k/steps,v+(Z-v)*k/steps,.08))break
   if(k>steps)break
  }
  ;[u,v]=points[a];smooth.push([u,v]);points.length=a
 }
 return smooth
}
function button(){
 let b=$('drive');b.classList.toggle('running',!!goal);b.textContent=goal?'Stop walk':'Walk '+(dir===1?'west':'east')
}
function stopWalk(){route=[];goal=null;look=null;focus=null;tour=false;button();dirty=true}
function face(x,y,z){look=[Math.atan2(x-pos.x,pos.z-z),Math.atan2(y-pos.y,Math.hypot(x-pos.x,z-pos.z))]}
function turnAround(){stopWalk();dir=-dir;look=[yaw+PI,.065];button()}
function drive(){
 if(goal)return stopWalk()
 if(pos.x>142)dir=-1;if(pos.x< -14)dir=1
 let x=dir===1?143:-15
 route=path(pos.x,22).concat([[x,22]])
 tour=true;goal='walk';look=[dir*PI/2-.21,.085];button()
}
function vantage(i){
 let [a,x,z,w]=lot(i),d=z<22?1:-1
 let Z=z+20.5*d
 for(let dx of [0,-1,1,-2,2,-3,3,-4,4])if(free(x+dx,Z)&&free(Math.round((x+dx)*2)/2,Math.round(Z*2)/2))return [x+dx,Z]
 return [x,22]
}
function visit(i,near=false){
 stopWalk();select(i);if(!$('overview').hidden)toggleMap()
 let [a,X,Z]=lot(i),[x,z]=near?[X,Z<22?12:32]:vantage(i);route=path(x,z);goal='house';focus=i;button()
 if(route.length){let [X,Z]=route[0];face(X,2.5,Z)}
}
function aimAt(i){
 let [a,x,z,,,h]=lot(i),dist=Math.hypot(x-pos.x,z-pos.z)
 face(x,Math.min(h*.47,2.72+dist*.21),z)
}
function step(d){
 const list=active.slice().sort((a,b)=>a[1]-b[1]).map(([a])=>indexOf(a))
 const j=list.indexOf(current)
 visit(list[(j+d+list.length)%list.length])
}
$('picker').onchange=e=>{if(e.target.value)visit(+e.target.value);e.target.value='';e.target.blur()}
function zoom(delta){cam.fov=clamp(cam.fov+delta,32,89);cam.updateProjectionMatrix();dirty=true}
function resize(){r.setPixelRatio(Math.min(devicePixelRatio,1.55,Math.sqrt(2550000/(innerWidth*innerHeight))));r.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();dirty=true}
onresize=resize;resize()
function point(e){
 let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX*2/innerWidth-1,1-e.clientY*2/innerHeight),cam)
 let house=ray.intersectObjects(hits,false)[0]
 let p=ray.ray.intersectPlane(new T.Plane(V(0,1,0),0),V())
 if(house&&(!p||house.distance<pos.distanceTo(p))){fileAt(indexOf(house.object.userData.a));return}
 if(!p)return
 stopWalk()
 let x=clamp(p.x,-15.5,143.5),z=clamp(p.z,10,33.5)
 if(!free(x,z))z=clamp(z,14.8,29.2)
 if(!free(x,z))z=22
 route=path(x,z);if(route.length){goal='click';button()}
}
cv.onpointerdown=e=>{if(drag)return;cv.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,0]}
cv.onpointermove=e=>{
 if(!drag)return
 let dx=e.clientX-drag[0],dy=e.clientY-drag[1]
 drag=[e.clientX,e.clientY,drag[2]+Math.abs(dx)+Math.abs(dy)]
 if(drag[2]>3){look=null;focus=null;yaw-=dx*.0053*cam.fov/65;pitch=clamp(pitch+dy*.0053*cam.fov/65,-1.568,1.568);dirty=true}
}
cv.onpointerup=e=>{if(drag&&drag[2]<5)point(e);drag=null}
cv.onlostpointercapture=()=>drag=null
cv.onwheel=e=>zoom(Math.sign(e.deltaY)*4)
onkeydown=e=>{
 if($('info').open||e.target.tagName==='SELECT')return
 let k=e.key.toLowerCase()
 if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d','q','e'].includes(k)){
  e.preventDefault();stopWalk();keys[k]=true
 }else if(k==='escape'){stopWalk();document.body.classList.remove('minimal')}
 else if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)drive()}
 else if(k==='i')fileAt(current)
 else if(k==='m')toggleMap()
 else if(k==='shift')keys[k]=true
}
onkeyup=e=>keys[e.key.toLowerCase()]=false
onblur=()=>{keys={};drag=null}
document.querySelectorAll('[data-k]').forEach(b=>{
 b.style.touchAction='none';b.onpointerdown=e=>{stopWalk();b.setPointerCapture(e.pointerId);keys[b.dataset.k]=true}
 b.onlostpointercapture=()=>keys[b.dataset.k]=false
 b.onclick=e=>{if(!e.detail){stopWalk();keys[b.dataset.k]=true;setTimeout(()=>keys[b.dataset.k]=false,210)}}
})
function updateUI(){
 $('compass').firstElementChild.style.transform='rotate('+(PI-yaw)+'rad)'
 let xx=351-pos.x*2.35,yy=70-(pos.z-22)*2.2
 $('here').setAttribute('cx',xx);$('here').setAttribute('cy',yy)
 $('heading').setAttribute('transform','translate('+xx+' '+yy+') rotate('+((yaw+PI)*180/PI)+')')
 $('meters').textContent=Math.round(pos.x+16)+' / 160 m'
 let taken=[],near=Infinity,nearest=current
 active.forEach(([a,x,z,w,b,h],i)=>{
  let el=pins[i],d=z<22?1:-1,v=V(x,3.72,z+d*1.92),dist=v.distanceTo(pos)
  v.project(cam)
  let X=innerWidth*(1+v.x)/2,Y=innerHeight*(1-v.y)/2
  let score=dist+Math.min(15,Math.abs(v.x)*5)+(v.z>1||v.z<0?60:0)
  if(score<near){near=score;nearest=indexOf(a)}
  el.hidden=!labels||dist>72||v.z>1||v.z<0||X<31||X>innerWidth-51||Y<(innerWidth<760?144:110)||Y>innerHeight-108||taken.some(([a,b])=>Math.abs(X-a)<61&&Math.abs(Y-b)<37)
  if(!el.hidden){el.style.left=X+'px';el.style.top=Y+'px';taken.push([X,Y])}
 })
 if(!focus&&nearest!==current)select(nearest)
}
function frame(t){
 requestAnimationFrame(frame)
 let dt=Math.min(.08,(t-last)*.001);last=t
 if(!ready||$('info').open)return
 let f=(keys.w||keys.arrowup||0)-(keys.s||keys.arrowdown||0),s=(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0)
 let turn=(keys.e||0)-(keys.q||0),before=pos.clone()
 if(turn){yaw+=turn*dt*1.55;dirty=true}
 if(f||s){
  let step=dt*(keys.shift?6.6:2.7)/Math.hypot(f,s),x=pos.x+step*(Math.sin(yaw)*f+Math.cos(yaw)*s),z=pos.z+step*(-Math.cos(yaw)*f+Math.sin(yaw)*s)
  if(free(x,pos.z))pos.x=x
  if(free(pos.x,z))pos.z=z
  dirty=true
 }else if(goal){
  if(route.length){
   let [x,z]=route[0],len=Math.hypot(x-pos.x,z-pos.z),speed=tour?2.45:goal==='house'?Math.min(13,3+len*.36):4.6
   let k=Math.min(1,speed*dt/(len||1))
   pos.x+=(x-pos.x)*k;pos.z+=(z-pos.z)*k
   if(len<.025||k===1)route.shift()
   if(focus&&route.length===1&&len<14&&!drag){aimAt(focus)}
  }else{
   if(focus)aimAt(focus)
   if(tour)dir=-dir;else if(pos.x>140)dir=-1;else if(pos.x< -12)dir=1
   goal=null;focus=null;tour=false;button()
  }
  dirty=true
 }
 if(look){
  let k=1-Math.exp(-dt*5.3),diff=wrap(look[0]-yaw);yaw+=diff*k;pitch+=(look[1]-pitch)*k
  if(Math.abs(diff)+Math.abs(look[1]-pitch)<.001)look=null
  dirty=true
 }
 if(!dirty)return
 dirty=false;moved+=before.distanceTo(pos)
 pos.y=ground(pos.x,pos.z)+1.67+((f||s||goal)?.021*Math.sin(moved*4.7):0)
 cam.rotation.set(pitch,-yaw,0,'YXZ')
 sky.position.copy(pos)
 r.render(scene,cam);updateUI()
}
async function boot(){
 let i=indexOf(location.hash.slice(1))
 if(i>=4){let [x,z]=vantage(i);pos.set(x,1.67,z);let [,X,Z,,,h]=lot(i);face(X,h*.465,Z);[yaw,pitch]=look;look=null;select(i)}
 else{pos.set(-13.2,1.67,25.6);yaw=cam.aspect<1.5?1.02:.993;pitch=.195;select(4)}
 const modelReady=loadModel()
 const names=['surfaces','elm','horizon','door',...Object.keys(fronts)]
 const mats=await Promise.all(names.map(async k=>{let tx=await load(k);$('bar').value++;if(fronts[k]||k==='door')facades[k]=tx;return tx}))
 await modelReady
 world(...mats);ready=true;dirty=true;r.shadowMap.needsUpdate=true;frame(performance.now());$('loading').hidden=true
 if(i>=4&&new URLSearchParams(location.search).has('steps'))visit(i,true)
}
if(location.protocol==="file:")$('status').textContent="Run python -m http.server 8000 from the project directory and open http://localhost:8000"
else boot().catch(e=>{$('status').textContent='3D loading failed. Check that the local assets are available.';console.error(e)})
