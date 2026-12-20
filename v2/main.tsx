import React,{useState,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import {flushSync} from 'react-dom'
export {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'

declare global {
 interface Window {mapss:{toggleMap:()=>void,archive:()=>void,visitWilson:()=>void}}
}
const records=[
 {id:'2016836632',label:'Wilson House',alt:'The funeral procession leaving the Wilson residence, with a young tree and street light at the curb.'},
 {id:'2016836636',label:'Motorcars',alt:'Funeral attendees beside enclosed cars on S Street.'}
]
function TimeLens(){
 const [index,setIndex]=useState(0)
 const dialog=useRef<HTMLDialogElement>(null)
 const photo=records[index]
 function open(){
  window.mapss.archive()
  dialog.current?.showModal()
 }
 return <>
 <header>
  <div className="mast"><small>MAPSS II　 /　1926 reconstruction</small><h1>S Street NW</h1></div>
  <select id="picker" aria-label="Walk to an address">
   <option value="">Explore the block</option>
   <option value="promenade">Walk past Wilson House</option>
   <option value="tree-walk">Walk past Wilson tree</option>
   <option value="east">East turn · Hoover</option><option value="west">West turn · 2346</option>
  </select>
  <button id="mapBtn" onClick={()=>window.mapss.toggleMap()}>Map</button>
  <button className="gold" onClick={open}>1924 archive</button>
  <a href="./#2340" id="toPanorama" className="btn">360°</a>
  <a id="gallery" href="studies/" hidden>Photos</a>
 </header>
 <dialog className="lens" ref={dialog} aria-label="S Street photographic archive">
  <div className="lensHead">
   <div><small>Original photograph　 /　6 February 1924</small><h2>Woodrow Wilson’s funeral</h2></div>
   <button onClick={()=>dialog.current?.close()}>Back to 1926 ×</button>
  </div>
  <div className="plate"><img key={photo.id} src={'studies/Sources/LOC-'+photo.id+'.jpg'} alt={photo.alt}/></div>
  <div className="lensFoot">
   {records.map((r,i)=><button key={r.id} aria-pressed={index===i} onClick={()=>setIndex(i)}>{r.label}</button>)}
   <a href={'https://www.loc.gov/item/'+photo.id+'/'} target="_blank" rel="noreferrer">Library of Congress ↗</a>
  </div>
  <p>National Photo Company · Washington, DC. The 1924 house photograph shows the young curb tree. Its trunk and main forks guided the reconstruction. The height, hidden branches and bark colour are estimates. Jack E. Boucher’s <a href="Wilson-Front.jpg" target="_blank" rel="noreferrer">1964 HABS photograph</a> also informed the upper façade. The 1926 lighting, finishes, side walls and gardens are interpretations.</p>
  <div className="lensFoot">
   <button onClick={()=>{dialog.current?.close();window.mapss.visitWilson()}}>Walk to Wilson House</button>
   <a href="studies/?view=street">More photographs</a>
   <a href="walk.html#2340">Classic Free Walk</a>
  </div>
 </dialog>
 </>
}
flushSync(()=>createRoot(document.getElementById('v2')!).render(<TimeLens/>))
