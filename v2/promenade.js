// Use the normal route planner to approach the nearer end of the sidewalk.
// Track the house only until the user drags or steers the camera.
let trackingWilson=false
function walkPastWilson(){
 stopWalk()
 if(!$('overview').hidden)toggleMap()
 const east=streetDetails['wilson-east'],west=streetDetails['wilson-west']
 const [from,to]=pos.x<85?[east,west]:[west,east]
 route=path(from[0],from[1])
 if(!route.length&&Math.hypot(pos.x-from[0],pos.z-from[1])>.4)return
 route.push([to[0],to[1]])
 dir=Math.sign(to[0]-from[0]);goal='promenade';trackingWilson=true
 button()
}
function trackWilson(){
 if(goal!=='promenade'||!trackingWilson)return
 const dist=Math.abs(pos.x-83.75)
 // Keep the columns and upper windows together as the viewing angle changes.
 face(83.75,4.28+.091*Math.min(dist,11),8.33)
}
