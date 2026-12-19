'use strict'
// Continuous horizontal cylinder. Each half faces the corresponding pavement.
// The small overlap falls on the two road vanishing lines, away from doorways.
const sphere=$('sphere'),ctx=sphere.getContext('2d',{alpha:false}),info=$('info')
const limit=(n,a,b)=>Math.max(a,Math.min(n,b)), cache=new Map()
const records=evidence,indexOf=id=>views.findIndex(v=>v[0]===id)
const nameOf=id=>views[indexOf(id)][2]
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let current=4,keys={},stop=0,view,frame,previous,pan=0,tilt=0,zoom=1,span,ppd
let pending=null,sequence=0,fade=0,from=0,turn=0,turnStart=0,turnEnd=0
let timer,playing=false,direction=1,noticeTimer,raf,previousTick=0
const pointers=new Map()
let drag,pinch,hitboxes=[]
const half=1350, height360=808, horizon=466
function fetchPlate(key){
 if(cache.has(key))return cache.get(key)
 const img=new Image()
 const p=new Promise((ok,fail)=>{
  img.onload=()=>ok(img)
  img.onerror=()=>{cache.delete(key);fail(new Error('Missing panorama '+key))}
  img.src='panoramas/'+key+'.jpg'
 })
 cache.set(key,p)
 return p
}
function cylinder(sides,images){
 const texture=document.createElement('canvas')
 texture.width=2*half;texture.height=height360
 const g=texture.getContext('2d',{alpha:false})
 g.imageSmoothingQuality='high'
 for(let i=0;i<=2;i++){
  const s=i%2,[left,right,line]=plates[sides[s]],img=images[s]
  const scale=half/(right-left),x=i*half,y=(horizon-line)
  const blend=27
  g.save()
  g.beginPath();g.rect(x-blend,0,half+2*blend,height360);g.clip()
  const top=y,bottom=y+img.height
  if(i===0){
   g.drawImage(img,x-left*scale,top,img.width*scale,bottom-top)
  }else{
   // Draw the overlapping sector as a short feathered band. Both
   // sides of the 360° join use the same crop and projection.
   const start=i===2?x:x+blend
   if(i===1){
    g.save();g.beginPath();g.rect(start,0,half,height360);g.clip()
    g.drawImage(img,x-left*scale,top,img.width*scale,bottom-top);g.restore()
   }
   for(let j=-blend;j<(i===2?0:blend);j++){
    const mix=(j+blend)/(2*blend)
    g.globalAlpha=mix*mix*(3-2*mix)
    g.drawImage(img,left+j/scale,0,1/scale,img.height,x+j,top,1,bottom-top)
   }
  }
  g.restore()
 }
 // Complete the other side of the wrap across the texture origin.
 const [,right,line]=plates[sides[1]],w=(right-plates[sides[1]][0])/half
 const y=horizon-line
 for(let j=0;j<27;j++){
  const k=(27-j)/54
  g.globalAlpha=k*k*(3-2*k)
  g.drawImage(images[1],right+j*w,0,w,images[1].height,j,y,1,images[1].height)
 }
 return texture
}
function resize(){
 const d=Math.min(1.65,devicePixelRatio||1)
 sphere.width=Math.round(innerWidth*d);sphere.height=Math.round(innerHeight*d)
 render()
}
function layout(){
 const wide=innerWidth/innerHeight
 span=Math.min(154,104*wide)/zoom
 ppd=innerWidth/span
 const visible=innerHeight/ppd*half/180
 tilt=limit(tilt,visible/2-408,height360-visible/2-408)
}
// Draw the visible longitude interval of a wrapped cylindrical panorama.
// No scene data or external service is needed once this pair is loaded.
function draw(texture,bearing,alpha){
 const w=half*span/180,h=w*innerHeight/innerWidth
 const left=((bearing+90)*half/180-w/2+half*4)%(2*half)
 const n=Math.min(w,half*2-left),y=408+tilt-h/2
 const edge=Math.round(sphere.width*n/w)
 ctx.globalAlpha=alpha
 ctx.drawImage(texture,left,y,n,h,0,0,edge,sphere.height)
 if(edge<sphere.width)ctx.drawImage(texture,0,y,w-n,h,edge,0,sphere.width-edge,sphere.height)
}
function render(){
 if(!frame)return
 layout()
 if(previous)draw(previous,from,1)
 draw(frame,pan,previous?fade:1)
 ctx.globalAlpha=1
 const yFor=p=>innerHeight/2+(p-408-tilt)*ppd*180/half
 const top=innerHeight<=550&&innerWidth<620?102:innerHeight<=520?66:innerWidth<=555?127:90
 const bottom=innerHeight-(innerHeight<=550&&innerWidth<620?120:innerHeight<=520?65:innerWidth<=730?163:117)
 hitboxes=[]
 const shown=[]
 for(const m of view.markers){
  const x=innerWidth/2+loopAngle(m.yaw-pan)*ppd
  let y=m.arrow?yFor(598):yFor(357)
  let hide=!!previous||x<35||x>innerWidth-40||y<top-40||y>bottom+68
  if(!m.arrow&&!hide){
   y=limit(y,top,bottom)
   if(shown.some(z=>Math.abs(z-x)<72))hide=true
   if(!hide){shown.push(x);hitboxes.push({x,y,a:m.id,lo:yFor(196),hi:yFor(558)})}
  }
  if(m.arrow)y=limit(y,top+10,bottom)
  if(x>innerWidth-72&&y>innerHeight*.22&&y<innerHeight*.75)hide=true
  m.b.hidden=hide
  if(!hide){m.b.style.left=x+'px';m.b.style.top=y+'px'}
 }
 $('needle').style.transform='rotate('+(180-pan)+'deg)'
 // Carry the selected bearing into the single-camera 3D walk.
 const elevation=Math.atan((horizon-408-tilt)*Math.PI/half)*180/Math.PI
 $('free').href='walk.html?v=street9&bearing='+loopAngle(pan).toFixed(2)+'&elevation='+elevation.toFixed(2)+'#'+view.address
}
function request(){if(!raf)raf=requestAnimationFrame(tick)}
function tick(t){
 raf=null
 const dt=Math.min(.06,(t-previousTick)/1000);previousTick=t
 if(previous){
  const k=limit((t-turnStart)/570,0,1)
  fade=k*k*(3-2*k)
  if(k>=1)previous=null
 }
 if(turn){
  const k=limit((t-turnStart)/turn,0,1)
  pan=turnEnd+(from-turnEnd)*(1-k)**3
  if(k>=1)turn=0
 }
 const axis=Number(!!(keys.arrowright||keys.d||keys.e))-Number(!!(keys.arrowleft||keys.a||keys.q))
 if(axis)pan=loopAngle(pan+axis*dt*79/zoom)
 render()
 if(axis||previous||turn)request()
}
function tell(s,ms=2000){
 clearTimeout(noticeTimer);$('notice').hidden=!s;$('notice').textContent=s
 if(ms)noticeTimer=setTimeout(()=>$('notice').hidden=true,ms)
}
function focusDirection(angle){
 if(!view)return
 previous=null;from=pan;turnStart=performance.now()
 turnEnd=pan+loopAngle(angle-pan);tilt=0
 turn=reduced.matches?1:560;request()
}
function syncButtons(){
 const target=pending??stop
 $('prev').disabled=target===0
 $('next').disabled=target===route360.length-1
 $('auto').setAttribute('aria-pressed',String(playing))
 $('play').textContent=playing?'Ⅱ':'▶'
 $('startTour').textContent=playing?'Pause tour':direction>0?'Walk west':'Walk east'
}
function showStop(){
 const a=view.address
 current=indexOf(a)
 $('address').textContent=a+' S Street NW'
 $('name').textContent=nameOf(a)
 $('house').setAttribute('aria-label',a+' · '+nameOf(a)+' · House file')
 $('fileLabel').textContent=a==='2300'?'House file & entry ↗':'House file ↗'
 $('count').textContent='0'+(stop+1)+' / 08'
 $('free').href='walk.html?v=street9#'+a
 document.title=a+' S Street NW · 360° | MAPSS'
 if(location.hash!=='#'+a)history.replaceState(null,'','#'+a)
 for(const [i,b] of Array.from($('dots').children).entries()){
  if(i===stop)b.setAttribute('aria-current','step')
  else b.removeAttribute('aria-current')
 }
 $('markers').replaceChildren()
 view.markers=[]
 for(const pin of [...view.pins].sort((a,b)=>Number(b.id===view.address)-Number(a.id===view.address))){
  const b=document.createElement('button')
  b.textContent=pin.id;b.className='pin';b.title=nameOf(pin.id)
  b.onclick=()=>house(pin.id)
  $('markers').append(b);view.markers.push({...pin,b})
 }
 for(const sign of [-1,1]){
  const dest=closest(stop,sign)
  if(stop===dest)continue
  const b=document.createElement('button')
  b.className='arrow';b.title='Walk '+(sign>0?'west':'east')+' to '+route360[dest][0]
  b.setAttribute('aria-label',b.title)
  b.innerHTML='<svg><use href="#i-next"/></svg>'
  b.onclick=()=>move(sign,true)
  $('markers').append(b);view.markers.push({b,arrow:true,yaw:sign*90})
 }
 syncButtons()
}
async function go(i,along=false){
 const token=++sequence,target=survey(i)
 pending=i
 syncButtons()
 if(frame)tell('Moving to '+target.address+'…',0)
 try{
  const imgs=await Promise.all(target.sides.map(fetchPlate))
  if(token!==sequence)return
  const newFrame=cylinder(target.sides,imgs)
  previous=reduced.matches?null:frame;frame=newFrame
  stop=i;view=target
  if(stop===0)direction=1
  if(stop===route360.length-1)direction=-1
  turn=0;from=pan
  // On wide displays show the Hoover portico and the road to the west together.
  const arrival = token===1 && !location.hash && innerWidth/innerHeight>1.2
  const atEnd=stop===0||stop===route360.length-1
  pan=along&&!atEnd?directionOfMove*90:arrival?46:target.front
  zoom=1;tilt=along&&!atEnd?47:0;fade=previous?0:1
  turnStart=performance.now();pending=null
  showStop();tell('');$('loading').hidden=true;render();request()
  const wanted=new Set(target.sides)
  for(const j of [i-1,i+1])if(route360[j])for(const a of route360[j].slice(1))wanted.add(a)
  for(const k of cache.keys())if(!wanted.has(k))cache.delete(k)
  if(!navigator.connection?.saveData)for(const k of wanted)fetchPlate(k).catch(()=>{})
  if(playing){
   if(stop===0||stop===route360.length-1)stopWalk()
   else schedule()
  }
 }catch(e){
  if(token!==sequence)return
  pending=null;stopWalk();console.error(e)
  if(frame)tell('View unavailable. Try again or use Free walk.',4000)
  else $('message').textContent='Unable to open this view. Reload or choose a link below.'
 }
}
let directionOfMove=1
function move(sign,along=false,heading=sign){
 const base=pending??stop,i=closest(base,sign)
 if(i===base){tell('End of the block · Turn around to return');return}
 stopWalk()
 direction=sign;directionOfMove=heading
 // Advance from the requested stop while its images load. The sequence
 // check in go() prevents a slower download from undoing the later click.
 if(i===stop){syncButtons();return}
 go(i,along)
}
function advanceTour(){
 directionOfMove=direction
 go(closest(stop,direction),true)
}
function schedule(){
 clearTimeout(timer)
 timer=setTimeout(()=>{if(playing&&!document.hidden&&!info.open)advanceTour()},2800)
}
function stopWalk(){
 clearTimeout(timer);playing=false
 if(pending!==null&&frame){sequence++;pending=null;tell('')}
 syncButtons()
}
function tour(){
 if(playing)return stopWalk()
 if(!view)return
 // A transition may still be drawing or downloading. Start now in the
 // former case, and let the incoming view schedule the next in the latter.
 playing=true;syncButtons()
 if(pending===null)advanceTour()
}
function choose(i){
 stopWalk()
 if(info.open)closeFile()
 if(i===stop){sequence++;tell('');focusDirection(view.front)}
 else go(i)
}
function closeFile(){info.close()}
function visit(i,near=false){
 const id=views[i][0]
 if(near)location.href='walk.html?v=street9&steps=1#'+id
 else choose(station(id))
}
function dialog(title,html){
 stopWalk();keys={}
 $('record').innerHTML='<small>MAPSS　/　S Street NW</small><h2 id="dialogTitle">'+title+'</h2>'+html
 info.showModal();info.scrollTop=0
}
function house(a){
 if(!view)return
 stopWalk()
 current=indexOf(a);compare()
 $('record').querySelector('h2').id='dialogTitle'
 const study=$('record').querySelector('a[href^="studies/"]')
 study.onclick=e=>{e.preventDefault();openStudy(a)}
}
function openStudy(a){
 stopWalk();keys={}
 info.className='study'
 $('record').innerHTML='<div><small id="dialogTitle">Street photographs　/　'+a+'</small></div><iframe title="Compare street photographs" src="studies/?view='+studyFor(a)+'"></iframe>'
 if(!info.open)info.showModal()
 info.scrollTop=0
}
window.addEventListener('message',e=>{
 if(e.origin===location.origin&&e.source===$('record').querySelector('iframe')?.contentWindow&&e.data==='close-study')closeFile()
})
info.onclose=()=>{info.className='';$('record').replaceChildren();current=indexOf(view.address)}
info.onclick=e=>{if(e.target===info){
 const r=info.getBoundingClientRect()
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeFile()
}}
$('dismiss').onclick=closeFile
function mapView(){
 const blocks=route360.map(([id],i)=>{
  const north=lots.find(l=>l[0]===id)[2]>22
  return '<button data-stop="'+i+'" style="grid-column:'+(8-i)+';grid-row:'+(north?1:3)+'" '+(i===stop?'aria-current="location"':'')+'>'+id+'</button>'
 }).join('')
 const places=route360.map(([id],i)=>'<button data-stop="'+i+'"><b>'+id+'</b>'+nameOf(id)+'</button>').join('')
 dialog('Choose a house','<p>North is up. Choose an address on either side to face its entrance.</p><div id="map">'+blocks+'<div class="road"><span>← WEST</span>S STREET NW<span>EAST →</span></div></div><div class="list">'+places+'</div><p>Diagram of the eight modelled buildings. Gaps and distances are approximate.</p>')
 for(const b of $('record').querySelectorAll('[data-stop]'))b.onclick=()=>choose(+b.dataset.stop)
}
function help(){
 dialog('How to explore','<p><b>360° panoramas</b>　Drag to look around, pinch or scroll to zoom. Tap a house number for the record and the original photograph. Tap the road to take a step along the block. The arrow buttons visit the next or previous house. Walk west or east plays a tour.</p><p><b>Free walk</b>　Switch to the continuous 3D model at this address. Walk to the steps, or use the house file at 2300 to enter the Hoover interior study.</p><p><b>Keyboard</b>　W and S move, A and D turn. The arrow keys also work. Press M for the map, I for the house file, P for photos or Esc to pause.</p><hr><p><b>Research limits</b>　These AI panoramas interpret 1926 from photographs and other evidence of different dates. The same opposite side is reused at some nearby stops. Trees, distances, vehicles, people and joins are illustrative. The north side and 2346 are especially uncertain. The free walk uses a separate 3D reconstruction. No archival street image in this gallery has a confirmed 1926 date.</p><div class="actions"><a class="btn" href="studies/">Original photos</a><a class="btn" href="S-Street-Earth.html">All house studies</a><a class="btn" href="panoramas/Prompts.txt">Panorama prompts</a><a class="btn" href="S-Street-revised-evidence.csv">Research CSV</a></div>')
}
function zoomBy(m){
 zoom=limit(zoom*m,1,2.55);request()
}
$('house').onclick=()=>house(view.address)
$('showMap').onclick=mapView
$('photos').onclick=()=>openStudy(view.address)
$('help').onclick=help
$('prev').onclick=()=>move(-1)
$('next').onclick=()=>move(1)
$('auto').onclick=tour
$('compass').onclick=()=>{
 stopWalk()
 if(stop!==0&&stop!==route360.length-1)direction*=-1
 syncButtons();focusDirection(pan+180)
}
$('center').onclick=()=>{stopWalk();focusDirection(view.front)}
$('plus').onclick=()=>zoomBy(1.22)
$('minus').onclick=()=>zoomBy(1/1.22)
$('clear').onclick=()=>document.body.classList.toggle('minimal')
for(const [i,[a]] of route360.entries()){
 const b=document.createElement('button')
 b.title='Go to '+a+' · '+nameOf(a)
 b.setAttribute('aria-label',b.title);b.onclick=()=>choose(i)
 $('dots').append(b)
}
function tap(x,y){
 const clicked=hitboxes.find(h=>Math.abs(h.x-x)<Math.min(28*ppd,innerWidth*.21)&&y>h.lo&&y<h.hi)
 if(clicked){house(clicked.a);return}
 const angle=loopAngle(pan+(x-innerWidth/2)/ppd)
 if(y>innerHeight*.55||Math.abs(Math.abs(angle)-90)<26){
  const sign=Math.abs(Math.sin(angle*Math.PI/180))<.12?direction:angle>0?1:-1
  move(sign,true)
 }else focusDirection(angle)
}
const distance=()=>{const [p,q]=pointers.values();return Math.max(12,Math.hypot(p.x-q.x,p.y-q.y))}
sphere.onpointerdown=e=>{
 if(!view||e.button!==0)return
 stopWalk();turn=0
 sphere.setPointerCapture(e.pointerId)
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY})
 drag={x:e.clientX,y:e.clientY,moved:pointers.size>1?100:0}
 if(pointers.size===2)pinch=distance()
}
sphere.onpointermove=e=>{
 if(!pointers.has(e.pointerId)||!drag)return
 const p=pointers.get(e.pointerId),dx=e.clientX-p.x,dy=e.clientY-p.y
 p.x=e.clientX;p.y=e.clientY
 if(pointers.size>1){
  const k=distance();zoomBy(k/pinch);pinch=k
 }else{
  drag.moved+=Math.abs(dx)+Math.abs(dy)
  pan=loopAngle(pan-dx/ppd);tilt-=dy*180/(ppd*half);request()
 }
}
function release(e){
 if(!pointers.delete(e.pointerId))return
 if(!pointers.size){
  if(drag&&drag.moved<6&&e.type==='pointerup')tap(e.clientX,e.clientY)
  drag=null
 }
}
sphere.onpointerup=sphere.onpointercancel=sphere.onlostpointercapture=release
sphere.onwheel=e=>{e.preventDefault();zoomBy(Math.exp(-limit(e.deltaY,-150,150)*.0018))}
window.onkeydown=e=>{
 if(!view||info.open||e.ctrlKey||e.altKey||e.metaKey)return
 const k=e.key.toLowerCase()
 if(['arrowleft','arrowright','a','d','q','e'].includes(k)){
  e.preventDefault();stopWalk();turn=0;keys[k]=true;request();return
 }
 if(e.repeat)return
 if(['w','s','arrowup','arrowdown'].includes(k)){
  e.preventDefault()
  let sign=Math.abs(Math.sin(pan*Math.PI/180))<.45?direction:loopAngle(pan)>0?1:-1
  const along=Math.abs(Math.abs(loopAngle(pan))-90)<38
  const back=k==='s'||k==='arrowdown'
  if(!along)sign=1
  move(back?-sign:sign,along,sign)
 }else if(k==='escape'){stopWalk();document.body.classList.remove('minimal')}
 else if(k==='m')mapView()
 else if(k==='p')openStudy(view.address)
 else if(k==='i')house(view.address)
 else if(k==='+'||k==='=')zoomBy(1.2)
 else if(k==='-')zoomBy(1/1.2)
 else if(k===' '&&e.target.tagName!=='BUTTON'){e.preventDefault();tour()}
}
window.onkeyup=e=>keys[e.key.toLowerCase()]=false
window.onblur=()=>{keys={};pointers.clear();drag=null}
document.onvisibilitychange=()=>{if(document.hidden)stopWalk()}
window.onresize=resize
window.onhashchange=()=>{const n=station(location.hash.slice(1));if(n>=0)choose(n)}
resize();go(Math.max(0,station(location.hash.slice(1))))
