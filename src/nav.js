const pos=cam.position,wrap=a=>Math.atan2(Math.sin(a),Math.cos(a))
let yaw=1.015,pitch=.165,keys={},current=4,goal=null,route=[],tour=false,look=null,drag=null,dir=1,labels=true,last=0,velocity=0,focus=null
const paces=[{label:'Stroll',speed:1.48},{label:'Walk',speed:2.45},{label:'Brisk',speed:4.15}]
let pace=1
function changePace(){
 pace=(pace+1)%paces.length
 $('pace').textContent='Speed · '+paces[pace].label
 dirty=true
 $('pace').title='Change walking speed'
}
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
$('gradeLine').setAttribute('points',streetProfile.map(([x,y])=>[369-(x+21)*343/174,12+(44.604-y)*3.85].join(',')).join(' '))
function toggleMap(){let e=$('overview');e.hidden=!e.hidden;$('mapBtn').classList.toggle('on',!e.hidden);dirty=true}
function toggleTags(){labels=!labels;$('labels').classList.toggle('on',!labels);dirty=true}
function minimal(){document.body.classList.toggle('minimal');dirty=true}
function closeFile(){$('info').close();dirty=true}
function select(i){
 current=i
 const sorted=active.slice().sort((a,b)=>a[1]-b[1])
 $('previousHouse').disabled=address(i)===sorted[0][0]
 $('nextHouse').disabled=address(i)===sorted.at(-1)[0]
 $('title').textContent=address(i)+' · '+views[i][2];$('gallery').href='studies/?view='+studyFor(address(i));$('toPanorama').href='./#'+address(i)
 $('action').textContent=i===4?'Records & entry ↗':'House file ↗'
}
function fileAt(i){select(i);compare()}
function help(){
 stopWalk();keys={};$('record').innerHTML='<small>MAPSS · Washington DC</small><h2>Walking S Street</h2><p>Drag anywhere to turn around. Click ahead on the street or sidewalk, tap an arrow to move 1.5 metres or hold it for continuous movement. WASD and the arrow keys also work. Choose a speed with the pace button. Shift speeds up keyboard walking. Q and E turn in place. Scroll to zoom. Use the compass for a half turn.</p><p>Walk west and Walk east follow the street while you look around. Press Stop walk to pause, or choose the opposite direction to reverse. Select a house from the menu or map to approach it. Click a number or a façade to open the historical record. Hoover House includes an interior study. Press Esc to stop or return to the controls.</p><p>Ten AI panorama images supply the 3D fronts, gardens, road and horizon along this continuous block. Side walls and landscaping are approximations. The panoramas are interpretations of the archival evidence. Colours, side elevations, trees, parked cars, background and distances are illustrative. A street photo, a later survey or a drawing may inform a façade. Check the source dates before citing any image.</p><button onclick="closeFile();const old=current;current=0;compare();current=old">Block history & sources</button> <a href="S-Street-photo-sources.csv">Source index</a> <a href="S-Street-Walk3D.html">Earlier aerial model</a>'
 $('record').insertAdjacentHTML('beforeend',`<h3>Street slope</h3>
 <p>Nine modern <a href="https://apps.nationalmap.gov/epqs/">USGS elevation samples</a> along the approximate street axis show a 12.1 m fall from east to west over 174 m. The 1 m terrain data were acquired in 2014. The profile in Map shows this estimate with vertical exaggeration. The walk itself uses the actual height differences.</p>
 <p>The 1926 grade is unverified. Road crown, cross streets, driveway approaches, drain placements, utility covers and foundation heights are interpretations.</p>
 <h3>Winter trees and motorcars</h3>
 <p>Open the address menu and choose a street detail to walk up to it. Compare the thin curb tree at Wilson House with the <a href="studies/Sources/LOC-2016836632.jpg" target="_blank">February 1924 photograph</a>. A <a href="studies/Sources/LOC-2016836636.jpg" target="_blank">second funeral view</a> shows enclosed cars on the street. Both photographs are from the National Photo Company collection at the Library of Congress.</p>
 <p>The <a href="https://blogs.loc.gov/picturethis/2015/04/pictures-to-go-capital-cars/" target="_blank">Library of Congress motorcar collection</a> provides wider Washington context. The four parked cars are period studies. Their models, owners, colours and parking positions in 1926 are unknown. The tree at Wilson House is an estimate. Other trees and their species are illustrative.</p>
 <h3>Reading the street</h3>
 <p>The <a href="Hoover-Views/LOC-2016823691.jpg">Hoover corner photograph</a> (<a href="https://www.loc.gov/item/2016823691/">National Photo Company, 1920–21</a>) shows a narrow raised curb, a planted strip and a clear walk behind it. The model extends that arrangement along the block.</p>
 <p>Two 1926 Washington views informed the tree silhouettes and shade. <a href="https://hdl.loc.gov/loc.pnp/stereo.1s06002">Keystone View Company</a> shows branching over a path by the Washington Monument. <a href="https://www.loc.gov/pictures/item/2016888117/">Harris &amp; Ewing</a> shows tree rows on Pennsylvania Avenue during a Klan march. Neither shows S Street. Tree sizes, paving, corner radii and the short cross streets at either end are illustrative. Select a turn in the address menu, then click down a side street to explore.</p>`)
 $('info').showModal()
}
const lamps=[-8,15,39,62,88,108,131,177]
// Interpret the tree just east of the Wilson steps. Keep all trunks on soil.
for(const tree of trees){
 if(tree[1]<22&&tree[0]===77)tree[0]=81
 tree[0]=Math.max(-12.02,Math.min(144,tree[0]))
 tree[1]=22+Math.sign(tree[1]-22)*5.62
}
function free(x,z,pad=0){
 if(x< -24||x>156||z<3||z>41)return false
 const cross=Math.min(Math.abs(x+21),Math.abs(x-153))
 if(cross<7.85-pad&&Math.abs(z-22)>8.99-pad)return true
 if(Math.abs(z-22)>8.99-pad&&!active.some(([,X,Z])=>Math.abs(X-x)<1.36-pad&&(z-22)*(Z-22)>0))return false
 if(trees.some(([X,Z])=>(X-x)**2+(Z-z)**2<(.617+pad)**2))return false
 if(lamps.some(X=>(X-x)**2+(Math.abs(z-22)-5.22)**2<(.49+pad)**2))return false
 if(vehicles.some(([X,Z])=>Math.abs(X-x)<2.47+pad&&Math.abs(Z-z)<1.23+pad))return false
 return true
}
function ground(x,z){
 const d=Math.abs(z-22),lift=surfaceLift(x,z)
 let h=-.09+.119*clamp(.5+curbOffset(x,z)*3,0,1)
 if(d>10&&junctionDistance(x)>8.35)h+=Math.abs(x)<1.52&&z<14?clamp((12.98-z)*.53,0,1.51):clamp((d-11.94)*.53,0,.66)
 return lift+h
}
// March only inside the walkable bounds, then bisect the first terrain hit.
// A horizontal plane misses uphill clicks and overshoots the downhill curb.
function groundHit(ray){
 const p=V()
 let last=0
 for(let t=.15;t<200;t+=.24){
  ray.at(t,p)
  if(p.x< -24||p.x>156||p.z<3||p.z>41)return null
  if(p.y<=ground(p.x,p.z)){
   for(let i=0;i<10;i++){
    const mid=(last+t)/2
    ray.at(mid,p)
    if(p.y>ground(p.x,p.z))last=mid;else t=mid
   }
   return ray.at(t,p)
  }
  last=t
 }
 return null
}
// Half-metre walkable grid. Direct sight lines let the route cut across open paving.
const width=361,height=77,n=width*height,mask=new Uint8Array(n),coords=id=>[id%width/2-24,Math.floor(id/width)/2+3]
for(let i=0;i<n;i++)mask[i]=+free(...coords(i),.115)
function path(x,z){
 let at=(x,z)=>Math.round((x+24)*2)+width*Math.round((z-3)*2)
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
 for(const [id,sign,label] of [['drive',1,'Walk west'],['east',-1,'Walk east']]){
  const b=$(id),running=!!goal&&dir===sign
  b.classList.toggle('running',running)
  b.classList.toggle('gold',dir===sign)
  b.textContent=running?'Stop walk':label
  b.setAttribute('aria-pressed',String(running))
  b.disabled=!running&&(sign>0?pos.x>=143.99:pos.x<=-15.99)
 }
}
function stopWalk(){
 resetInput();velocity=0;route=[];goal=null;look=null;focus=null;tour=false;button();dirty=true
}
function face(x,y,z){look=[Math.atan2(x-pos.x,pos.z-z),Math.atan2(y+datum(x,z)-pos.y,Math.hypot(x-pos.x,z-pos.z))]}
function turnAround(){stopWalk();dir=-dir;look=[yaw+PI,.065];button()}
function drive(sign=dir){
 if(goal&&dir===sign)return stopWalk()
 stopWalk()
 dir=sign
 if(pos.x>=143.99)dir=-1
 if(pos.x<=-15.99)dir=1
 const x=dir===1?144:-16
 // Join the clear centre lane diagonally and move down the street from the first frame.
 const join=pos.x+Math.sign(x-pos.x)*Math.min(Math.abs(x-pos.x),Math.abs(pos.z-22)*1.6)
 route=Math.abs(pos.z-22)<.01?[]:path(join,22)
 if(!route.length&&Math.abs(pos.z-22)>.01)route=path(pos.x,22)
 route.push([x,22])
 tour=true;goal='walk';look=[dir*PI/2-.105,.038-dir*.068];button()
}
function vantage(i){
 let [a,x,z,w]=lot(i),d=z<22?1:-1
 // Keep the museum entry view on the street side of the near lamp.
 let Z=z+(a==='2320'?17.85:20.5)*d
 for(let dx of [0,-1,1,-2,2,-3,3,-4,4])if(free(x+dx,Z)&&free(Math.round((x+dx)*2)/2,Math.round(Z*2)/2))return [x+dx,Z]
 return [x,22]
}
function visit(i,near=false){
 keys={};stopWalk();select(i);if(!$('overview').hidden)toggleMap()
 let [a,X,Z]=lot(i),[x,z]=near?[X,Z<22?12:32]:vantage(i);route=path(x,z);goal='house';focus=i;button()
 if(Math.abs(x-pos.x)>.5)dir=x>pos.x?1:-1
 button()
 if(route.length){const [X,Z]=route.find(([x,z])=>Math.hypot(pos.x-x,pos.z-z)>3)||route[route.length-1];face(X,1.96,Z)}
}
function aimAt(i){
 let [a,x,z,,,h]=lot(i),dist=Math.hypot(x-pos.x,z-pos.z)
 face(x,Math.min(h*.47,2.72+dist*.21),z)
}
function step(d){
 const list=active.slice().sort((a,b)=>a[1]-b[1]).map(([a])=>indexOf(a))
 const j=list.indexOf(current)
 if(list[j+d]!==undefined)visit(list[j+d])
}
$('picker').onchange=e=>{const v=e.target.value
 if(v==='east'||v==='west'){
  stopWalk()
  const x=v==='east'?-21:153
  dir=x>pos.x?1:-1
  route=path(x,22);goal='corner';button()
  if(route.length)face(x,1.54,22)
 }else if(Object.hasOwn(streetDetails,v))detailView(v);else if(v)visit(+v);
 e.target.value='';e.target.blur()}
// Keep the sightlines reachable from the centre lane while leaving the curb clear.
const streetDetails={
 trees:[83.75,24.6,81,3.86,16.38,'Wilson House · curb tree'],
 sedan:[25.7,22.9,21.5,1.12,18.65,'Sedan · east end'],
 coupe:[42.8,21.2,47,1.16,25.36,'Coupé · midblock'],
 touring:[76.5,23.7,74,1.04,18.65,'Open touring car'],
 coach:[116.8,21.2,121,1.13,25.36,'Town car · west end']
}
const detailsMenu=document.createElement('optgroup')
detailsMenu.label='Street details · studies'
for(const [id,spot] of Object.entries(streetDetails))detailsMenu.append(new Option(spot[5],id))
$('picker').append(detailsMenu)
function detailView(id,instant=false){
 const [x,z,X,Y,Z]=streetDetails[id]
 if(instant){
  pos.set(x,ground(x,z)+1.67,z);face(X,Y,Z);[yaw,pitch]=look;look=null;dir=x>64?-1:1
 }else{
  stopWalk();if(!$('overview').hidden)toggleMap()
  route=path(x,z);goal=id;dir=x>pos.x?1:-1;button()
  if(route.length)face(x,1.45,z)
 }
}
function zoom(delta){cam.fov=clamp(cam.fov+delta,32,89);cam.updateProjectionMatrix();dirty=true}
let fullScale=1,renderScale=1,slowFrames=0,previousRender=0
function resize(){
 fullScale=Math.min(devicePixelRatio,1.5,Math.sqrt(1850000/(innerWidth*innerHeight)))
 renderScale=fullScale;slowFrames=0
 r.setPixelRatio(fullScale);r.setSize(innerWidth,innerHeight)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();dirty=true
}
// Lower only the drawing buffer on slower devices. Keep camera, CSS layout,
// hit testing and all loaded surface maps stable across quality changes.
function adaptResolution(t,moving){
 const elapsed=t-previousRender
 previousRender=t
 if(moving&&elapsed<400&&elapsed>40)slowFrames++
 else slowFrames=Math.max(0,slowFrames-1)
 let next=renderScale
 if(slowFrames>=8){
  next=Math.max(.58*fullScale,renderScale*.80)
  slowFrames=0
 }
 if(!moving){next=fullScale;slowFrames=0}
 if(next!==renderScale){r.setPixelRatio(next);renderScale=next}
}
onresize=resize;resize()
function point(e){
 let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(e.clientX*2/innerWidth-1,1-e.clientY*2/innerHeight),cam)
 let house=ray.intersectObjects(hits,false)[0]
 let p=groundHit(ray.ray)
 if(house&&(!p||house.distance<pos.distanceTo(p))){fileAt(indexOf(house.object.userData.a));return}
 if(!p)return
 stopWalk()
 let x=clamp(p.x,-24,156),z=clamp(p.z,3,41)
 if(!free(x,z))z=clamp(z,14.8,29.2)
 if(!free(x,z))z=22
 route=path(x,z)
 if(route.length){if(Math.abs(x-pos.x)>.5)dir=x>pos.x?1:-1;goal='click';button()}
 else feedback='Choose a clear point on the road'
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
// A tap is measured in metres. Holding the same key simply continues walking.
// Pointer and keyboard releases share one code path, including a click between frames.
const strides={w:[1,0,'Forward'],s:[-1,0,'Back'],a:[0,-1,'Left'],d:[0,1,'Right']}
const keyboard={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'}
const arrows=Array.from(document.querySelectorAll('[data-k]'))
const tapLength=1.5
let pulse=null,feedback='',blocked=false
function resetInput(){
 keys={};pulse=null;feedback='';blocked=false
 for(const b of arrows)b.classList.remove('pressed')
}
function inputKey(k,source){
 if(!ready||$('info').open)return
 if(goal||look)stopWalk()
 const old=pulse&&pulse.key===k?pulse.left:0
 keys[k]=source
 pulse={key:k,left:Math.min(tapLength*4,old+tapLength),down:performance.now()}
 feedback='';blocked=false;dirty=true
}
function releaseKey(k,source,cancel=false){
 if(keys[k]!==source)return
 delete keys[k]
 if(pulse?.key===k&&(cancel||performance.now()-pulse.down>260))pulse=null
 if(!Object.keys(strides).some(key=>keys[key])&&!pulse)velocity=0
 dirty=true
}
function walkInput(dt){
 let f=+!!keys.w-!!keys.s,s=+!!keys.d-!!keys.a
 if(!f&&!s&&pulse&&!keys[pulse.key])[f,s]=strides[pulse.key]
 const len=Math.hypot(f,s)
 for(const b of arrows)b.classList.toggle('pressed',!!(keys[b.dataset.k]||pulse?.key===b.dataset.k))
 if(!len){if(!blocked&&feedback!=='Choose a clear point on the road'&&feedback){feedback='';dirty=true}return false}
 const speed=keys.shift?5.5:paces[pace].speed
 velocity=travelSpeed(Math.max(velocity,Math.min(speed,1.65)),speed,dt)
 const held=Object.keys(strides).some(key=>keys[key])
 const step=Math.min(velocity*dt,!held&&pulse?pulse.left:Infinity)/len
 const ox=pos.x,oz=pos.z
 const x=ox+step*(Math.sin(yaw)*f+Math.cos(yaw)*s)
 const z=oz+step*(-Math.cos(yaw)*f+Math.sin(yaw)*s)
 if(free(x,oz))pos.x=x
 if(free(pos.x,z))pos.z=z
 const distance=Math.hypot(pos.x-ox,pos.z-oz)
 blocked=dt>0&&distance<step*.1
 if(pulse){
  pulse.left-=distance
  if(blocked||pulse.left<.0001)pulse=null
 }
 feedback=blocked?'Path blocked · turn or step sideways':(f?(f>0?'Forward':'Back'):(s>0?'Right':'Left'))
 dirty=true
 return true
}
onkeydown=e=>{
 if($('info').open||e.target.tagName==='SELECT'||e.ctrlKey||e.metaKey||e.altKey)return
 const key=e.key.toLowerCase(),k=keyboard[key]||key
 if(strides[k]){
  e.preventDefault()
  if(!e.repeat)inputKey(k,key)
 }else if(k==='q'||k==='e'){
  e.preventDefault();if(!e.repeat){if(look||goal)stopWalk();keys[k]=true}
 }else if(k==='escape'){stopWalk();document.body.classList.remove('minimal')}
 else if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();if(!e.repeat)drive()}
 else if(k==='i'&&!e.repeat)fileAt(current)
 else if(k==='m'&&!e.repeat)toggleMap()
 else if(k==='shift')keys.shift=true
}
onkeyup=e=>{
 const key=e.key.toLowerCase(),k=keyboard[key]||key
 if(strides[k])releaseKey(k,key)
 else delete keys[k]
}
onblur=()=>{resetInput();drag=null;dirty=true}
document.addEventListener('visibilitychange',()=>{last=performance.now();if(document.hidden){stopWalk();drag=null}})
for(const b of arrows){
 const key=b.dataset.k
 b.onpointerdown=e=>{
  if(e.button!==0)return
  b.setPointerCapture(e.pointerId)
  inputKey(key,e.pointerId)
 }
 b.onpointerup=e=>releaseKey(key,e.pointerId)
 b.onpointercancel=b.onlostpointercapture=e=>releaseKey(key,e.pointerId,true)
 b.onclick=e=>{if(!e.detail){inputKey(key,'activate');releaseKey(key,'activate')}}
}
function updateUI(){
 $('compass').firstElementChild.style.transform='rotate('+(PI-yaw)+'rad)'
 let xx=clamp(351-pos.x*2.35,7,388),yy=70-(pos.z-22)*2.2
 $('here').setAttribute('cx',xx);$('here').setAttribute('cy',yy)
 $('heading').setAttribute('transform','translate('+xx+' '+yy+') rotate('+((yaw+PI)*180/PI)+')')
 const hill=(datum(pos.x+Math.sin(yaw),pos.z-Math.cos(yaw))-datum(pos.x-Math.sin(yaw),pos.z+Math.cos(yaw)))*50
 $('grade').textContent=Math.abs(hill)<.5?'Across slope':(hill>0?'↗ Uphill ':'↘ Downhill ')+Math.abs(hill).toFixed(1)+'%'
 $('gradePoint').setAttribute('cx',String(369-clamp((pos.x+21)/174,0,1)*343))
 $('gradePoint').setAttribute('cy',String(12+(44.604-streetElevation(pos.x))*3.85))
 const metres=pos.x< -16?'East turn':pos.x>144?'West turn':(pos.x+16).toFixed(1)+' / 160 m'
 $('meters').textContent=metres
 const label=streetDetails[goal]?.[5]|| (goal==='corner'?'Walking to the turn':goal==='walk'?'Walking '+(dir===1?'west':'east'):goal==='house'&&focus!==null?'To '+address(focus):goal?'Walking':feedback||'Tap an arrow or hold to walk')
 $('motion').textContent=label
 $('distance').textContent=metres
 $('track').style.width=clamp((pos.x+16)*.625,0,100)+'%'
 if(!goal&&pos.x>=143.99)dir=-1
 if(!goal&&pos.x<=-15.99)dir=1
 const west=$('drive'),east=$('east')
 if(west.disabled!==(!goal&&pos.x>=143.99)||east.disabled!==(!goal&&pos.x<=-15.99))button()
 let taken=[],near=Infinity,nearest=current
 active.forEach(([a,x,z,w,b,h],i)=>{
  let el=pins[i],d=z<22?1:-1,v=V(x,3.8+datum(x),z+d*1.92),dist=v.distanceTo(pos)
  v.project(cam)
  let X=innerWidth*(1+v.x)/2,Y=innerHeight*(1-v.y)/2
  const across=Math.abs(wrap(Math.atan2(x-pos.x,pos.z-(z+d*1.92))-yaw))
  const score=dist+across*12+(v.z>1||v.z<0?50:0)-(address(current)===a?2:0)
  if(score<near){near=score;nearest=indexOf(a)}
  el.hidden=!labels||dist>72||v.z>1||v.z<0||X<31||X>innerWidth-51||Y<(innerWidth<760?144:110)||Y>innerHeight-(innerWidth<=820?182:124)||taken.some(([a,b])=>Math.abs(X-a)<61&&Math.abs(Y-b)<37)
  if(!el.hidden){el.style.left=X+'px';el.style.top=Y+'px';taken.push([X,Y])}
 })
 if(focus===null&&nearest!==current)select(nearest)
}
// Bound both linear and angular displacement, including the first frame after
// the tab was hidden. There is no snap to a stop or camera change on arrival.
function smoothAngle(delta,dt){
 return clamp(delta*(1-Math.exp(-dt*3.35)),-1.34*dt,1.34*dt)
}
function travelSpeed(previous,target,dt){
 return previous+clamp(target-previous,-4.6*dt,3.4*dt)
}
function followPath(dt){
 while(route.length&&Math.hypot(route[0][0]-pos.x,route[0][1]-pos.z)<.001)route.shift()
 if(!route.length){
  if(goal==='corner')look=[pos.x<0?.88:-.88,-.16]
  if(Object.hasOwn(streetDetails,goal))face(...streetDetails[goal].slice(2,5))
  if(focus!==null)aimAt(focus)
  if(tour)dir=-dir;else if(pos.x>140)dir=-1;else if(pos.x< -12)dir=1
  goal=null;focus=null;tour=false;velocity=0;button()
  return
 }
 const [x,z]=route[0],len=Math.hypot(x-pos.x,z-pos.z)
 const activePace=paces[pace].speed
 const cruise=goal==='house'?Math.min(4.9,activePace*1.53):activePace
 const target=route.length===1?Math.min(cruise,Math.sqrt(5*len)):cruise
 velocity=travelSpeed(velocity,target,dt)
 const k=Math.min(1,velocity*dt/len)
 pos.x+=(x-pos.x)*k;pos.z+=(z-pos.z)*k
 if(focus!==null&&route.length===1&&len<10&&!drag)aimAt(focus)
 if(k===1)route.shift()
}
function frame(t){
 requestAnimationFrame(frame)
 const dt=clamp((t-last)*.001,0,.05)
 last=t
 if(!ready||$('info').open||document.hidden)return
 const turn=(keys.e||0)-(keys.q||0)
 if(turn){yaw+=turn*dt*1.4;dirty=true}
 const manual=walkInput(dt)
 if(!manual){
  if(goal){followPath(dt);dirty=true}
  else velocity=0
 }
 if(look){
  const diff=wrap(look[0]-yaw)
  yaw+=smoothAngle(diff,dt);pitch+=smoothAngle(look[1]-pitch,dt)
  if(Math.abs(diff)+Math.abs(look[1]-pitch)<.0005)look=null
  dirty=true
 }
 if(!dirty&&(renderScale===fullScale||drag))return
 adaptResolution(t,!!(goal||look||manual||turn||drag))
 dirty=false
 const eye=ground(pos.x,pos.z)+1.67
 pos.y+=(eye-pos.y)*(1-Math.exp(-dt*14))
 if(Math.abs(eye-pos.y)>.0005)dirty=true
 cam.rotation.set(pitch,-yaw,0,'YXZ')
 sky.position.copy(pos)
 r.render(scene,cam);updateUI()
}
async function boot(){
 let i=indexOf(location.hash.slice(1))
 if(i>=4){let [x,z]=vantage(i);pos.set(x,ground(x,z)+1.67,z);let [,X,Z,,,h]=lot(i);face(X,h*.465,Z);[yaw,pitch]=look;look=null;select(i)}
 else{pos.set(-13.2,1.67,25.6);yaw=cam.aspect<1.5?1.02:.993;pitch=.1;select(4)}
 const entry=new URLSearchParams(location.search)
 if(entry.has('bearing')&&Number.isFinite(+entry.get('bearing'))){
  yaw=wrap(+entry.get('bearing')*PI/180)
  pitch=clamp((+entry.get('elevation')||0)*PI/180,-.92,.92)
  if(Math.abs(Math.sin(yaw))>.5)dir=Math.sin(yaw)>0?1:-1
  // Looking along S Street from a shared link should clear the row of curbside lamps.
  if(i>=4&&Math.abs(Math.sin(yaw))>.87)pos.z=22
 }
 if(['east','west'].includes(entry.get('corner'))){
  const east=entry.get('corner')==='east'
  pos.set(east?-21:153,1.58,22);yaw=east?.88:-.88;pitch=-.16
  dir=east?1:-1
 }
 if(Object.hasOwn(streetDetails,entry.get("detail")))detailView(entry.get("detail"),true)
 if(pos.x>120)dir=-1
 pos.y=ground(pos.x,pos.z)+1.67
 button()
 const modelReady=loadModel()
 const names=['surfaces','elm','horizon',...Object.keys(elevations),'north-garden','south-garden']
 const mats=await Promise.all(names.map(async k=>{let tx=await load(k);$('bar').value++;return tx}))
 await modelReady
 const photoSet=Object.fromEntries(names.slice(3).map((key,i)=>[key,mats[i+3]]))
 world(mats[0],mats[1],mats[2],photoSet)
 ready=true;dirty=true;r.shadowMap.needsUpdate=true;frame(performance.now());$('loading').hidden=true
 if(i>=4&&new URLSearchParams(location.search).has('steps'))visit(i,true)
}
if(location.protocol==="file:")$('status').textContent="Run python -m http.server 8000 from the project directory and open http://localhost:8000"
else boot().catch(e=>{$('status').textContent='3D loading failed. Check that the local assets are available.';console.error(e)})
