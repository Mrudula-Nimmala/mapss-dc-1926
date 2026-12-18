// Model x increases west. Angles increase clockwise from the south-facing façades.
// Calibrated by eye on the 1774 x 887 art, in pixels. The street vanishing
// points at left and right delimit a half turn. Labels refer to visible doors.
const plates = {
 '2300': [327,1640,484,{'2300':892,'2310':1490}],
 '2301': [397,1562,544,{'2301':887}],
 '2310': [161,1674,507,{'2300':402,'2310':873,'2320':1330,'2340':1535}],
 '2320': [206,1594,510,{'2310':451,'2320':902,'2340':1341}],
 '2340': [224,1554,492,{'2320':440,'2340':897}],
 '2339': [317,1648,500,{'2343':710,'2339':1088}],
 '2343': [318,1643,486,{'2343':885,'2339':1212}],
 '2346': [407,1456,499,{'2346':888}],
 'north-garden':[310,1568,480,{}],
 'south-garden':[178,1633,476,{'2340':336,'2346':1383}]
}
// Facing south and north, respectively. Adjoining viewpoints share the
// distant side. These are interpreted views, not a surveyed camera path.
const route360 = [
 ['2300','2300','2301'],['2301','2310','2301'],
 ['2310','2310','north-garden'],['2320','2320','north-garden'],
 ['2340','2340','2339'],['2339','south-garden','2339'],
 ['2343','south-garden','2343'],['2346','2346','2343']
]
const loopAngle=a=>((a+180)%360+360)%360-180
const pinAngle=(p,px,side)=>side*180-90+(px-p[0])*180/(p[1]-p[0])
function survey(stop) {
 const [address,...sides]=route360[stop]
 const pins=[]
 sides.forEach((key,side)=>{
  const p=plates[key]
  for(const [id,x] of Object.entries(p[3])) pins.push({id,yaw:pinAngle(p,x,side)})
 })
 return {address,sides,pins,front:pins.find(p=>p.id===address).yaw}
}
const station=a=>route360.findIndex(([n])=>n===a)
const closest=(from,heading)=>Math.max(0,Math.min(route360.length-1,from+heading))
