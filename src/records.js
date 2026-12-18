const aerial=['Street-Photos/Wilson-aerial.jpg','c. 1924 · Wilson House and surroundings','https://www.loc.gov/item/95505199/','Library of Congress · LC-USZ62-113563']
const barrett=['Street-Photos/Barrett-1973.png','1973 · Myers House at left and museum at right','https://npgallery.nps.gov/GetAsset/7554e838-0580-41d1-aede-ced68182d965/','William Edmund Barrett for NCPC · National Register']
const numbering='The National Register uses 2310 and 2320 for this pair. The university history uses 2320 and 2330. The 1973 view is decades later and details may have changed.'
const views=[
['west','West','From the Hoover end','west',aerial,[[2300,23,50],[2310,44,52],[2320,56,57],[2340,65,61]]],
['mid','Museum','Outside the Textile Museum','mid',barrett,[[2310,13,48],[2320,57,52],[2340,87,52]]],
['east','East','Looking east from Wilson House','east',aerial,[[2340,84,48],[2320,58,53],[2310,46,58]]],
['north','North','Across to the north side','north',aerial,[[2343,28,48],[2339,56,53],[2301,90,58]]],
['2300','2300','Hoover House','Hoover-Views/01-Prototype.png',['Hoover-Views/LOC-2016823691.jpg','1920–21 · Hoover residence','https://www.loc.gov/item/2016823691/','National Photo Company · Library of Congress'],null,'The main entrance and portico follow the period photograph. Colours, landscaping and interior views are interpretations.','west'],
['2310','2310','Myers House','myers',barrett,null,numbering,'mid'],
['2320','2320','The Textile Museum','museum',barrett,null,numbering,'mid'],
['2340','2340','Wilson House','wilson',['studies/Sources/LOC-2016836632.jpg','6 February 1924 · The Wilson funeral','https://www.loc.gov/item/2016836632/','National Photo Company · Library of Congress'],null,'The three arches and balcony match the early photographs. The 1924 funeral image shows the curb tree, lamp and drive. The upper façade also draws on a 1964 survey.','east'],
['2346','2346','Waggaman & Ray study','waggaman',['Street-Photos/Rear-1918.jpg','1918 · Rear elevation drawing','https://www.loc.gov/item/2018662918/','Waggaman & Ray · Library of Congress'],null,'The blueprint shows the rear. The imagined front, including the shutters, doorway and light finish, is speculative.','east','https://findingaids.loc.gov/repositories/31/archival_objects/6197151'],
['2343','2343','Aleshire House','aleshire',aerial,null,'The balcony doors and reliefs draw on a later description. Identification of individual façades in the aerial is tentative.','north','https://chanceries.org/research/properties/pakistan-residence-93952be0fa/'],
['2339','2339','Hagner residence study','hagner',aerial,null,'The 1919 design catalogue and the block image provide context. The doorway, window arrangement and finishes are conjectural.','north','https://findingaids.loc.gov/repositories/31/archival_objects/6197453'],
['2301','2301','Mearns House','mearns',aerial,null,'The dormers and raised entrance draw on a later architectural description. The aerial gives context only. The details of the 1926 frontage remain uncertain.','north','https://chanceries.org/research/properties/china-residence-1923cd6ca0/']]
const src=v=>v[3].includes('/')?v[3]:'Street-Photos/'+v[3]+'.png'
const link=(u,t)=>'<a target="_blank" rel="noopener" href="'+u+'">'+t+' ↗</a>'
const studyFor=a=>({'2300':'walk','2310':'mid','2320':'mid','2340':'street','2346':'east'}[a]||'north')
function compare(){stopWalk();keys={};
 const v=views[current],[f,label,u,credit]=v[4],e=records[v[0]]
 $('record').innerHTML='<small>MAPSS　/　'+(e?v[0]+' S Street NW':'2300 block')+'</small><h2>'+v[2]+'</h2><div class="grid"><div><a target="_blank" href="'+f+'"><img alt="'+label+'" src="'+f+'"></a><b>'+label+'</b><br>'+link(u,credit)+'</div><div><a target="_blank" href="'+src(v)+'"><img alt="AI interpretation" src="'+src(v)+'"></a><b>1926 study · AI reconstruction</b><br>Colour and street details are interpretive.</div></div><p>'+(v[6]||'These street views combine separate studies. The people, cars, weather and spacing are illustrative. The street photographs and drawings in the archive have their own dates. Select an address to see its sources.')+'</p>'+
 (e?'<hr><small>'+e[3]+'</small><h2>'+e[0]+'</h2><p>'+e[1]+'</p><p>'+e[2]+'</p>'+link(e[4],'Historical record')+(e[5]?'　'+link(e[5],'Additional record'):'')+(v[8]?'　'+link(v[8],'Architectural reference'):''):'<hr><b>Later buildings left out of the 3D walk</b>'+['2315','2325','2344','2347'].map(k=>'<p>'+link(records[k][4],k)+'　'+records[k][1]+'</p>').join(''))+'<hr>'+link(aerial[2],'Block aerial, c. 1924')+'　'+link('Street-Photos/Prompts.txt','Generation notes')+'　'+link('S-Street-photo-sources.csv','Source index')
 if(e){
$('record').insertAdjacentHTML('afterbegin','<div class=actions><button onclick="closeFile();visit(current)">View from street</button> <button onclick="closeFile();visit(current,true)">Walk to steps</button> <a class="btn" href="studies/?view='+studyFor(v[0])+'">Photo studies</a> '+(v[0]==='2300'?'<a class="btn" href="Hoover-Earth.html#enter">Enter Hoover House ↗</a>':'')+'</div>')
}
$('info').showModal();$('info').scrollTop=0
}
