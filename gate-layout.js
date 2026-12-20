// From outside the gate, +Z is straight ahead and +X is on the left.
// Dimensions of the short flight are estimated from the gate and court photos.
export const gateZ=-16
export const gateSteps={width:8.8,foot:-10.6,count:5,rise:.14,run:.36}
export const gateLevel=-Number((gateSteps.count*gateSteps.rise).toFixed(3))
export const gateTop=gateSteps.foot+gateSteps.count*gateSteps.run
export const gateTreads=Array.from({length:gateSteps.count},(_,i)=>({
 z:gateSteps.foot+i*gateSteps.run,y:(i+1-gateSteps.count)*gateSteps.rise
}))
// A level turning area, then a gentle grade to the dormitory lane on the
// left and the comprehensive-building passage on the right.
export const laneProfile=[[-15,0],[-7,gateLevel],[11,gateLevel],[22,0]]
export const westJoin=laneProfile[0][0],eastJoin=laneProfile.at(-1)[0]
export const laneZ=-12.8
// Wait until the player can turn immediately without hitting a pier or tree.
export const turnZ=laneZ-1.15
export function laneY(x){
 for(let i=1;i<laneProfile.length;i++){
  const [a,h]=laneProfile[i-1],[b,k]=laneProfile[i]
  if(x<=b)return h+(k-h)*Math.max(0,(x-a)/(b-a))
 }
 return 0
}
export function gateHeight(x,z){
 if(z<gateSteps.foot)return laneY(x)
 if(Math.abs(x)<=gateSteps.width/2){
  for(let i=gateTreads.length-1;i>=0;i--)if(z>=gateTreads[i].z)return gateTreads[i].y
 }
 return 0
}
export function onGateSteps(x,z){
 return Math.abs(x)<=gateSteps.width/2&&z>=gateSteps.foot-.36&&z<=gateTop
}
