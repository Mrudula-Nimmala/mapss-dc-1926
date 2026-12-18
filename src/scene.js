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

const records=evidence,fronts={"2300": ["Hoover-Views/01-Prototype.png", 290, 301, 1236, 774], "2310": ["Street-Photos/myers.png", 162, 84, 1378, 933], "2320": ["Street-Photos/museum.png", 20, 278, 1516, 917], "2340": ["Street-Photos/wilson.png", 270, 55, 1280, 900], "2301": ["Street-Photos/mearns.png", 154, 349, 1384, 902], "2339": ["Street-Photos/hagner.png", 263, 38, 1284, 967], "2343": ["Street-Photos/aleshire.png", 184, 85, 1361, 953], "2346": ["Street-Photos/waggaman.png", 302, 288, 1229, 881]},active=lots.filter(([a])=>fronts[a]),PI=Math.PI,clamp=T.MathUtils.clamp
