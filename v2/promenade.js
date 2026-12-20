// Use the normal route planner to approach the nearer end of the sidewalk.
// Track the house only until the user drags or steers the camera.
let trackingWilson=false
const treePass=[[74,23.8,81,2.91,16.38],[88,23.8,81,2.91,16.38]]
let treeWalk=false
function walkPastWilson(tree=false){
 stopWalk()
 if(!$('overview').hidden)toggleMap()
 treeWalk=tree
 const [east,west]=tree?treePass:[streetDetails['wilson-east'],streetDetails['wilson-west']]
 const [from,to]=pos.x<(east[0]+west[0])/2?[east,west]:[west,east]
 route=path(from[0],from[1])
 if(!route.length&&Math.hypot(pos.x-from[0],pos.z-from[1])>.4)return
 route.push([to[0],to[1]])
 dir=Math.sign(to[0]-from[0]);goal='promenade';trackingWilson=true
 button()
}
function trackWilson(){
 if(goal!=='promenade'||!trackingWilson)return
 if(treeWalk){
  face(...treePass[0].slice(2))
  return
 }
 const dist=Math.abs(pos.x-83.75)
 // Keep the columns and upper windows together as the viewing angle changes.
 face(83.75,4.28+.091*Math.min(dist,11),8.33)
}
