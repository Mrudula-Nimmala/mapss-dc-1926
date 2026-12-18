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
