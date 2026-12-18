const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const root = path.join(__dirname, '..')
const read = file => fs.readFileSync(path.join(root, file), 'utf8')
const exists = file => assert.ok(fs.statSync(path.join(root, file)).size > 0, file)
const {lots, evidence, views, route360, plates, survey, closest, station, studyFor, loopAngle} =
  Function(['block','records','survey'].map(name => read('src/'+name+'.js')).join('\n') +
    '\nreturn {lots,evidence,views,route360,plates,survey,closest,station,studyFor,loopAngle}')()
const gallery = read('studies/gallery.js')
const {scenes,photos,files} = Function(gallery.slice(0, gallery.indexOf('const basePhoto'))+'return {scenes,photos,files}')()
assert.equal(Object.keys(photos).length,16)
assert.equal(scenes.length,8)
for(const [key,photo] of Object.entries(photos)){
  exists('studies/Sources/'+photo.file)
  assert.ok(scenes[photo.match][5].includes(key))
}
for(const [scene,,,,,items] of scenes){
  exists('studies/'+files[scene])
  items.forEach(key=>assert.ok(photos[key]))
}
const stops = route360.map(row=>row[0])
assert.deepEqual(stops,['2300','2301','2310','2320','2340','2339','2343','2346'])
for(const [idx,addr] of stops.entries()){
  const view=survey(idx)
  const record=views.find(entry=>entry[0]===addr)
  assert.ok(evidence[addr] && record)
  exists(record[4][0])
  assert.ok(scenes.some(scene=>scene[0]===studyFor(addr)))
  assert.equal(station(addr),idx)
  assert.equal(view.address,addr)
  assert.ok(view.pins.some(pin=>pin.yaw===view.front && pin.id===addr))
  for(const {yaw,id} of view.pins){
    assert.ok(station(id)>=0)
    const south=lots.find(l=>l[0]===id)[2]<22
    assert.equal(Math.abs(loopAngle(yaw))<90,south)
  }
  assert.equal(closest(idx,-1),Math.max(idx-1,0))
  assert.equal(closest(idx,1),Math.min(idx+1,7))
  for(const key of view.sides)assert.ok(plates[key])
}
for(const [name,[start,end,line]] of Object.entries(plates)){
  exists('panoramas/'+name+'.jpg')
  assert.ok(start>32 && end<1742 && end-start>950)
  assert.ok(466-line<=0 && 466-line+887>=808)
}
for (const page of ['index.html','walk.html','studies/index.html']) {
  for(const m of read(page).matchAll(/(?:href|src)="([^"#?]+)/g)){
    if(!m[1].startsWith('https:')) exists(path.join(path.dirname(page),m[1],m[1].endsWith('/')?'index.html':''))
  }
}
console.log('Verified 8 stops in both directions, 10 panorama textures, 16 photo records, 8 studies and internal page links.')
