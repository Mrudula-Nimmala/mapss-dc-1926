const T=THREE,scene=new T.Scene(),cam=new T.PerspectiveCamera(65,1,.055,450),r=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'}),cv=r.domElement
document.body.prepend(cv)
let bytes, off, g
async function loadModel(){
 const response=await fetch('assets/street.glb')
 if(!response.ok)throw new Error('Street model could not be loaded')
 bytes=new Uint8Array(await response.arrayBuffer())
 off=new DataView(bytes.buffer).getUint32(12,true)+20
 g=JSON.parse(new TextDecoder().decode(bytes.slice(20,off)))
}
function array(i){let a=g.accessors[i],b=g.bufferViews[a.bufferView];return new (a.type==='SCALAR'?Uint32Array:Float32Array)(bytes.buffer,off+8+b.byteOffset,b.byteLength/4)}
let seed=12;function random(){seed=1664525*seed+1013904223>>>0;return seed/4294967296}

const records=evidence,active=lots.filter(([a])=>records[a] && !['2315','2325','2344','2347'].includes(a)),PI=Math.PI,clamp=T.MathUtils.clamp

// USGS EPQS, 1 m raster 120515, acquisition 2014-11-06, sampled in metres.
// Approximate alignment from S-Street-Walk3D.html (model x=64, z=22).
// Query lon=-77.0514394-(x-64)/86730, lat=38.9141067, wkid=4326.
// Only the centreline is sampled. Junctions and cross-sections are modelled.
const streetProfile=[[-21,44.604],[0,43.240],[20,41.846],[42,40.384],[64,38.910],
 [86,37.294],[108,35.802],[130,34.230],[153,32.529]]
function streetElevation(x){
 const a=streetProfile
 for(let i=1;i<a.length;i++){
  if(x>a[i][0]&&i<a.length-1)continue
  const [l,y]=a[i-1],[r,Y]=a[i]
  // Ease into the distant scenery beyond the measured section.
  const u=clamp(x,-21,153)
  return y+(Y-y)*(u-l+24*Math.tanh((x-u)/24))/(r-l)
 }
}
function junctionDistance(x){return Math.min(Math.abs(x+21),Math.abs(x-153))}
function datum(x,z=22){
 const side=clamp((12-junctionDistance(x))/4,0,1)
 const outward=Math.max(0,Math.abs(z-22)-4.75)
 const run=outward*outward/(outward+3)
 const slope=x<64?.036:.061*Math.sign(z-22)
 return streetElevation(x)-38.91+side*side*(3-2*side)*slope*28*Math.tanh(run/28)
}
// Signed distance to the rounded curb. Positive is on the pedestrian side.
function curbOffset(x,z){
 const u=8.35-junctionDistance(x),v=9.4-Math.abs(z-22)
 return 4.65-Math.hypot(Math.max(0,u),Math.max(0,v))-Math.min(0,Math.max(u,v))
}
function surfaceLift(x,z){
 const d=curbOffset(x,z)
 // Crown and slight footpath crossfall both drain towards the gutter.
 const t=clamp(-d/4.75,0,1)
 return datum(x,z)+.09*t*(2-t)+.014*clamp(d,0,4.65)
}
function gradeNormal(x,z){
 return new T.Vector3(surfaceLift(x-.5,z)-surfaceLift(x+.5,z),1,
  surfaceLift(x,z-.5)-surfaceLift(x,z+.5)).normalize()
}
