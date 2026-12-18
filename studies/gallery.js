'use strict';
const photos = {
  "armistice2": {
    "file": "LOC-2016891805.jpg",
    "subject": "S Street on Armistice Day",
    "date": "c. 1922",
    "by": "Harris & Ewing",
    "archive": "Library of Congress",
    "id": "LC-DIG-hec-42559",
    "url": "https://www.loc.gov/item/2016891805/",
    "ratio": 1.291,
    "match": 0,
    "note": "The curved balcony, three arched windows and neighbouring house match 2340. The near path, planter and trees frame the view. People conceal most of the road. The Library dates this series by nearby negatives.",
    "catalogue": "[Armistice Day, Wilson]",
    "scan": "https://tile.loc.gov/storage-services/service/pnp/hec/42500/42559v.jpg"
  },
  "funeral11": {
    "file": "LOC-2016836632.jpg",
    "subject": "The driveway at 2340",
    "date": "6 Feb 1924",
    "by": "National Photo Company",
    "archive": "Library of Congress",
    "id": "LC-DIG-npcc-10359",
    "url": "https://www.loc.gov/item/2016836632/",
    "ratio": 1.25,
    "match": 1,
    "note": "The three arches and balcony match Wilson House. At the funeral, a young curb tree stands to the left of a slim lamp. A narrow strip of rough paving borders the smoother road.",
    "catalogue": "Wilson funeral, 2/6/24",
    "scan": "https://tile.loc.gov/storage-services/service/pnp/npcc/10300/10359v.jpg"
  },
  "hooverLib": {
    "file": "Hoover-31-1928-c88.jpg",
    "subject": "Hoover House from the junction",
    "date": "Date unconfirmed",
    "by": "Hoover Presidential Library",
    "archive": "National Archives",
    "id": "31-1928-c88",
    "url": "https://hoover.archives.gov/galleries/hoover-residences-palo-alto-home",
    "ratio": 1.356,
    "match": 2,
    "note": "The gallery identifies 2300 S Street. Compare the low wall, central stair and lamp. A STOP sign occupies the near corner. The identifier contains 1928, but the caption gives no exposure date. Its presence in 1926 is unresolved.",
    "catalogue": "S Street Home, Washington, DC",
    "scan": "https://hoover.archives.gov/sites/default/files/31-1928-c88.jpg"
  },
  "armistice3": {
    "file": "LOC-2016891806.jpg",
    "subject": "The adjoining façades",
    "date": "c. 1922",
    "by": "Harris & Ewing",
    "archive": "Library of Congress",
    "id": "LC-DIG-hec-42560",
    "url": "https://www.loc.gov/item/2016891806/",
    "ratio": 1.291,
    "match": 0,
    "note": "The two columns and curved iron balcony identify the Wilson entrance. At left the adjacent building has shutters and a different balcony. The year is an estimate from the sequence of negatives.",
    "catalogue": "[Armistice] Day, Wilson",
    "scan": "https://tile.loc.gov/storage-services/service/pnp/hec/42500/42560v.jpg"
  },
  "address0": {
    "file": "LOC-2016823557.jpg",
    "subject": "2340 and the adjoining ground",
    "date": "1920–21",
    "by": "National Photo Company",
    "archive": "Library of Congress",
    "id": "LC-DIG-npcc-29738",
    "url": "https://www.loc.gov/item/2016823557/",
    "ratio": 0.77,
    "match": 1,
    "note": "The catalogue names 2340 S Street. The exposed side wall, tree guard and open strip of ground help interpret the later crowd scenes. This closely resembles the c. 1921 film copy in this gallery. Treat the two as a single viewpoint.",
    "catalogue": "Wilson house, 2340 S [St.], N.W., [Washington, D.C.]",
    "scan": "https://tile.loc.gov/storage-services/service/pnp/npcc/29700/29738v.jpg"
  },
  "funeral9": {
    "file": "LOC-2016836630.jpg",
    "subject": "Motorcars beside the curb",
    "date": "6 Feb 1924",
    "by": "National Photo Company",
    "archive": "Library of Congress",
    "id": "LC-DIG-npcc-10357",
    "url": "https://www.loc.gov/item/2016836630/",
    "ratio": 1.241,
    "match": 1,
    "note": "The same arched window, lamp and hedge continue to the right of the 2340 frontage. The large vehicles belong to the funeral procession. They give scale but say little about ordinary traffic.",
    "catalogue": "Wilson funeral, 2/6/24",
    "scan": "https://tile.loc.gov/storage-services/service/pnp/npcc/10300/10357v.jpg"
  },
  "funeral10": {
    "file": "LOC-2016836631.jpg",
    "subject": "Looking along the drive",
    "date": "6 Feb 1924",
    "by": "National Photo Company",
    "archive": "Library of Congress",
    "id": "LC-DIG-npcc-10358",
    "url": "https://www.loc.gov/item/2016836631/",
    "ratio": 1.246,
    "match": 0,
    "note": "The right-hand portico, planting and brick drive tie this reverse angle to the entrance at 2340. The left-hand lamp, trees and cars show the view along the road. The negative has visible damage.",
    "catalogue": "Wilson funeral, 2/6/24",
    "scan": "https://tile.loc.gov/storage-services/service/pnp/npcc/10300/10358v.jpg"
  },
  "funeral15": {
    "file": "LOC-2016836636.jpg",
    "subject": "Across the road during the funeral",
    "date": "6 Feb 1924",
    "by": "National Photo Company",
    "archive": "Library of Congress",
    "id": "LC-DIG-npcc-10363",
    "url": "https://www.loc.gov/item/2016836636/",
    "ratio": 1.253,
    "match": 6,
    "note": "The lamp, tree and vehicles match the other funeral views. A distant roof and trees show through the crowd. The camera location is inferred from this sequence. The address of the opposite building is unresolved.",
    "catalogue": "Wilson funeral, 2/6/24",
    "scan": "https://tile.loc.gov/storage-services/service/pnp/npcc/10300/10363v.jpg"
  },
  "funeral28": {
    "file": "LOC-2016836639.jpg",
    "subject": "A car at the portico",
    "date": "6 Feb 1924",
    "by": "National Photo Company",
    "archive": "Library of Congress",
    "id": "LC-DIG-npcc-10366",
    "url": "https://www.loc.gov/item/2016836639/",
    "ratio": 1.25,
    "match": 1,
    "note": "The catalogue identifies Calvin Coolidge at the funeral. The column, hedge and driveway are consistent with the Wilson entrance. Look past the car for the sidewalk and spaced trees. The street beyond is out of focus.",
    "catalogue": "Coolidge at Wilson funeral, 2/6/24",
    "scan": "https://tile.loc.gov/storage-services/service/pnp/npcc/10300/10366v.jpg"
  },
  "hoover": {
    "file": "LOC-2016823691.jpg",
    "subject": "Hoover House, front",
    "date": "1920–21",
    "by": "National Photo Company",
    "archive": "Library of Congress",
    "id": "LC-DIG-npcc-29904",
    "url": "https://www.loc.gov/item/2016823691/",
    "ratio": 0.776,
    "match": 7,
    "note": "The camera faces 2300 S Street across the corner. The hydrant, curb and pale entrance columns are visible in the photograph."
  },
  "side": {
    "file": "LOC-2016823692.jpg",
    "subject": "Hoover House, side view",
    "date": "1920–21",
    "by": "National Photo Company",
    "archive": "Library of Congress",
    "id": "LC-DIG-npcc-29905",
    "url": "https://www.loc.gov/item/2016823692/",
    "ratio": 0.78,
    "match": 2,
    "note": "The oblique view records the side veranda, steps and low brick retaining wall. The long street scene extends beyond this frame."
  },
  "early": {
    "file": "LOC-95507870.jpg",
    "subject": "Wilson House, 2340 S Street",
    "date": "c. 1921",
    "by": "National Photo Company",
    "archive": "Library of Congress",
    "id": "LC-USZ62-114313",
    "url": "https://www.loc.gov/item/95507870/",
    "ratio": 0.801,
    "match": 1,
    "note": "Three arched windows, the balcony and a young tree beside the curb are visible. Compare the size of the trees in the imagined streetscape."
  },
  "aerial": {
    "file": "Wilson-aerial.jpg",
    "subject": "Aerial view of the block",
    "date": "c. 1924",
    "by": "U.S. Army Air Service",
    "archive": "Library of Congress",
    "id": "LC-USZ62-113563",
    "url": "https://www.loc.gov/item/95505199/",
    "ratio": 1.24,
    "match": 6,
    "note": "This view of the Wilson neighbourhood shows rooflines, open spaces and the street layout. It provides limited detail about the north-side façades."
  },
  "portrait": {
    "file": "LOC-2016888786.jpg",
    "subject": "Herbert Hoover at 2300 S Street",
    "date": "6 May 1928",
    "by": "Harris & Ewing Collection",
    "archive": "Library of Congress",
    "id": "LC-DIG-hec-34871",
    "url": "https://www.loc.gov/item/2016888786/",
    "ratio": 0.775,
    "match": 7,
    "note": "Hoover posed beside a veranda railing two years after the study date. This portrait gives personal context only."
  },
  "wilson": {
    "file": "Wilson-Front.jpg",
    "subject": "Wilson House, front elevation",
    "date": "1964",
    "by": "Jack E. Boucher",
    "archive": "Historic American Buildings Survey",
    "id": "HABS DC-133-1",
    "url": "https://www.loc.gov/pictures/item/dc0104/",
    "ratio": 0.711,
    "match": 5,
    "note": "The survey photo shows the entrance columns and arched windows decades later. Compare it with the earlier National Photo Company photograph."
  },
  "museum": {
    "file": "Barrett-1973.png",
    "subject": "Myers House and the Textile Museum",
    "date": "1973",
    "by": "William Edmund Barrett",
    "archive": "National Park Service",
    "id": "National Register photograph",
    "url": "https://npgallery.nps.gov/GetAsset/7554e838-0580-41d1-aede-ced68182d965/",
    "ratio": 1.27,
    "match": 4,
    "note": "A reproduction from the National Register file shows the neighbouring buildings and later cars. The photograph dates from 47 years after 1926."
  }
};
const scenes = [
  [
    "street",
    "S Street",
    "Across S Street to Wilson House",
    "The three arches at 2340 place this view on S Street.",
    "The Armistice Day crowd hid much of the road. AI filled in the pavement, car and passers-by and shifted the trees and path. Colours and distances are estimates.",
    [
      "armistice2",
      "armistice3",
      "funeral10",
      "funeral11",
      "address0",
      "aerial"
    ]
  ],
  [
    "front",
    "Driveway",
    "At the curb of 2340 S Street",
    "Look for the curved drive, tree and lamp.",
    "The original shows the 1924 funeral. The winter study imagines a quiet day two years later. The steps, tree position, paving and colours differ from the source.",
    [
      "funeral11",
      "funeral9",
      "funeral28",
      "address0",
      "early",
      "armistice3",
      "wilson"
    ]
  ],
  [
    "walk",
    "Hoover",
    "Approaching Hoover House",
    "Two angles show the veranda and low wall at 2300.",
    "The wider view extends beyond the photographs. The road, vehicle, pedestrian and distant buildings are imagined. AI shifted the entrance stairs and changed some windows.",
    [
      "hooverLib",
      "side",
      "hoover",
      "portrait"
    ]
  ],
  [
    "west",
    "West",
    "Looking west from Hoover House",
    "The walk starts at the portico of 2300 S Street.",
    "The house is visible in period photographs. The long view down the block, the passing pedestrians and the stone wall are imagined.",
    [
      "hoover",
      "side",
      "hooverLib",
      "aerial"
    ]
  ],
  [
    "mid",
    "Museum",
    "Outside the Textile Museum",
    "Myers House and the museum line the south side.",
    "The later photograph helps locate the neighbouring entrances. The terrier, the car and the wet pavement are part of the reconstruction.",
    [
      "museum",
      "armistice3",
      "aerial"
    ]
  ],
  [
    "east",
    "East",
    "East from Wilson House",
    "Look for the three arches above the entrance to 2340 S Street.",
    "The early photograph shows a young tree by the curb. The mature trees, street traffic and uphill view in the colour scene are estimates.",
    [
      "early",
      "wilson",
      "aerial",
      "armistice2",
      "funeral10",
      "funeral11"
    ]
  ],
  [
    "north",
    "North",
    "Across to the north side",
    "The north side is the least certain view.",
    "A distant roof and trees appear in the funeral series. The individual addresses, façades, balconies, garden wall and postal carrier in this wider view remain speculative.",
    [
      "aerial",
      "funeral15",
      "funeral10"
    ]
  ],
  [
    "corner",
    "Corner",
    "The corner at 2300 S Street",
    "The corner study follows the 1920–21 front photograph.",
    "AI estimated the colours and changed details of the roof, railings and trees. Use the slider to compare the two versions.",
    [
      "hoover",
      "hooverLib",
      "side",
      "portrait"
    ]
  ]
];
const files = {
  "west": "01-West-from-Hoover-AI.png",
  "mid": "02-Textile-Museum-AI.png",
  "east": "03-East-from-Wilson-AI.png",
  "north": "04-North-Side-AI.png",
  "corner": "05-Hoover-Corner-1920-21-AI-Colour.png",
  "street": "06-S-Street-Autumn-1926-AI.png",
  "front": "07-Wilson-Driveway-Winter-1926-AI.png",
  "walk": "08-Approach-to-Hoover-1926-AI.png"
};

const basePhoto = {street:'armistice2',front:'funeral11',walk:'hooverLib',corner:'hoover'};
const $ = id => document.getElementById(id);
const ids = Object.keys(photos);
const path = p => 'Sources/' + p.file;
const byline = p => [p.by, p.archive, p.id].join(' · ');
const position = (i, n) => String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
const modes = document.querySelectorAll('[data-mode]');
let current = 0, original = 'hoover', mode = 'pair', enlarged = null;
function text(id, value) { $(id).textContent = value; }
function image(id, url, alt) {
 const element = $(id);
 if (element.getAttribute('src') !== url) element.src = url;
 element.alt = alt;
}
function showPhoto(id) {
 const p = photos[id];
 original = id;
 $('choice').value = id;
 text('date',p.date);
 text('subject',p.subject);
 text('credit',byline(p));
 $('source').href = p.url;
 $('downloadPhoto').href = path(p);
 image('original',path(p),p.subject+' • '+p.date);
 $('originalView').setAttribute('aria-label','Enlarge original photograph of '+p.subject+', '+p.date);
 const right = ({corner:.777,street:1.25,front:1.25})[scenes[current][0]] || 1.5;
 $('display').style.setProperty('--left',p.ratio+'fr');
 $('display').style.setProperty('--right',right+'fr');
 $('display').style.setProperty('--sum',p.ratio+right);
 text('limits',scenes[current][4]);
 if (id==='portrait') text('limits','The portrait records Hoover at home in 1928. The colour study follows a different photograph of the house from 1920–21.');
 if (id==='side' && scenes[current][0]==='corner') text('limits','The side photograph shows the veranda and brick wall from another angle. The slider compares the colour study with the front photograph.');
 if (id==='aerial' && scenes[current][0]!=='north') text('limits','The aerial shows the layout of the block. The people, cars, weather and street-level perspective are reconstructed.');
 text('photoNote',p.note);
 $('photoNote').hidden=mode!=='archive' && !basePhoto[scenes[current][0]];
 if (id==='hooverLib' && scenes[current][0]==='corner') text('limits','The slider compares this study with the 1920–21 front photograph. The Hoover Library view provides a different angle.');
}
function setMode(value) {
 mode=value;
 const view=scenes[current][0];
 const corner = view==='corner';
 $('display').className=mode+(corner?' portrait':'')+(['street','front'].includes(view)?' wide':'');
 for (const button of modes) button.setAttribute('aria-pressed',button.dataset.mode===mode);
 $('selectBox').hidden=mode==='slider'||mode==='colour'||scenes[current][5].length<2;
 if (mode==='slider') {
  const k=scenes[current][0];
  const ref=photos[basePhoto[k]];
  image('prev',ref?path(ref):'../Street-Photos/'+k+'.png',ref?ref.subject+' · '+ref.date:'Earlier AI reconstruction');
  image('next',files[k],scenes[current][2]+' in colour');
  text('beforeLabel',ref?'Original · '+ref.date:'Earlier AI study');
  text('afterLabel',corner?'AI colour study':ref?'AI · 1926 study':'Revised AI study');
  const notes={
    street:'The Armistice Day photograph is on the left. Compare the planter, tree trunks and three arches. The road behind the crowd is an estimate.',
    front:'At left, the funeral on 6 February 1924. The imagined winter view at right shifts the curb tree and changes the steps.',
    walk:'The Hoover Library front view and the wider AI view show different angles. Compare the shutters, curved porch and street edge. The images do not align.',
    corner:'The left side shows the original front photograph. The right shows its AI colour interpretation.'
  };
  text('sliderNote',notes[k]||'Both sides show AI reconstructions. Choose Side by side to see the original photograph.');
  $('frame').style.maxWidth=ref&&!corner?'min(100%, '+(k==='walk'?96:80)+'vh)':'';
  $('frame').style.marginInline='auto';
  $('range').value=50; slide();
 }
 showPhoto(original);
}
function show(index, photoId) {
 current=(index+scenes.length)%scenes.length;
 const [key,short,title,cap,limits,related]=scenes[current];
 const corner=key==='corner';
 const season=['walk','street'].includes(key)?'Autumn':'Winter';
 text('place',corner?'2300 S Street NW  /  1920–21':'S Street NW  /  '+season+' 1926');
 text('title',title); text('caption',cap); text('counter',position(current,scenes.length));
 text('aiTitle',corner?'AI colour study':'AI reconstruction');
 text('aiDate',corner?'After the front photo':'1926 study');
 text('compare',key==='walk'?'Angles':basePhoto[key]?'Photo slider':'Compare edits');
 text('otherMode',corner?'Compare with front photo':key==='walk'?'Compare angles':basePhoto[key]?'Slide over the source photo':'Compare edits');
 image('current',files[key],title+' • AI interpretation');
 $('save').href=files[key]; $('saveAlt').href=files[key];
 original=related.includes(photoId)?photoId:related[0];
 $('choice').replaceChildren();
 for (const id of related) {
  const p=photos[id];
  $('choice').add(new Option(p.subject+' · '+p.date,id));
 }
 Array.from($('strip').children).forEach((b,j)=>b.setAttribute('aria-pressed',j===current));
 setMode(mode);
 setWalkLink();
}
function slide() { $('frame').style.setProperty('--x',$('range').value+'%'); }
function enlarge(id) {
 enlarged=id;
 const p=photos[id], viewer=$('viewer');
 let title,url;
 $('largeSource').hidden=$('browse').hidden=$('match').hidden=!p;
 if (p) {
  title=p.subject;
  url=path(p);
  text('kind','Original photograph  /  '+p.date);
  text('largeBy',byline(p));
  text('largeNote',p.note);
  text('photoCounter',position(ids.indexOf(id),ids.length));
  $('largeSource').href=p.url;
 } else {
  const s=scenes[current];
  title=s[2];url=files[s[0]];
  text('kind',scenes[current][0]==='corner'?'AI colour study':'AI reconstruction');
  text('largeBy',s[3]);text('largeNote',s[4]);
 }
 image('large',url,title);
 text('largeTitle',title);
 $('raw').href=$('saveLarge').href=url;
 if (!viewer.open) viewer.showModal();
 viewer.scrollTop=0;
}
function step(delta) {
 if (!$('viewer').open) show(current+delta);
 else if (enlarged) enlarge(ids[(ids.indexOf(enlarged)+delta+ids.length)%ids.length]);
}
for(const [j,[key,label,title]] of scenes.entries()){
 const b=document.createElement('button'),t=document.createElement('img');
 b.type='button';b.title=title;t.src=files[key];t.alt='';t.decoding='async';
 b.append(t,label);b.onclick=()=>{show(j);if($('study').getBoundingClientRect().top<0)$('study').scrollIntoView()};$('strip').append(b);
}
text('count',ids.length);
for(const id of ids) {
 const p=photos[id],b=document.createElement('button');
 b.className='photo-card';b.type='button';
 const t=document.createElement('img');t.src=path(p);t.alt='';t.loading='lazy';
 const date=document.createElement('span');date.className='eyebrow';date.textContent=p.date;
 const name=document.createElement('b');name.textContent=p.subject;
 const by=document.createElement('small');by.textContent=p.by;
 b.append(t,date,name,by);b.onclick=()=>enlarge(id);$('collection').append(b);
}
for(const button of modes) button.onclick=()=>setMode(button.dataset.mode);
$('choice').onchange=e=>showPhoto(e.target.value);
$('range').oninput=slide;
$('returnPair').onclick=()=>setMode('pair');
$('otherMode').onclick=e=>{e.preventDefault();setMode('slider');$('range').focus({preventScroll:true});$('study').scrollIntoView()};
$('back').onclick=()=>step(-1);$('forward').onclick=()=>step(1);
$('originalView').onclick=()=>enlarge(original);
$('colourView').onclick=()=>enlarge(null);
$('dismiss').onclick=()=>$('viewer').close();
$('viewer').onclick=e=>{
 if(e.target!==$('viewer'))return;
 const r=$('viewer').getBoundingClientRect();
 if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) $('viewer').close();
};
$('prevPhoto').onclick=()=>step(-1);$('nextPhoto').onclick=()=>step(1);
$('match').onclick=()=>{
 const id=enlarged;
 $('viewer').close();mode='pair';
 show(photos[id].match,id);$('study').scrollIntoView();
 $('originalView').focus({preventScroll:true});
};
document.addEventListener('keydown',e=>{
 if(e.target.matches('input, select')||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
});
for (const b of document.querySelectorAll('[data-evidence]')) b.onclick=()=>enlarge(b.dataset.evidence);
const start = new URLSearchParams(location.search).get('view');



const returnTo={street:'2340',front:'2340',walk:'2300',west:'2300',mid:'2320',east:'2340',north:'2339',corner:'2300'};
function setWalkLink() {
 const link=document.getElementById('toWalk');
 link.href='../#'+returnTo[scenes[current][0]];
 if(window!==window.top) link.hidden=true;
}
show(Math.max(0,scenes.findIndex(s=>s[0]===start)));

if(window!==window.top)document.addEventListener('keydown', e=>{if(e.key==='Escape'&&!$('viewer').open) parent.postMessage('close-study',location.origin)});
