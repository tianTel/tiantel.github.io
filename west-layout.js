import profile from './terrain-profile.json' with {type:'json'}

// Coordinates shared by the cut in the lawn, stone courses, collision and map.
export const {steps,path,fence,shelter}=profile.west
const low=profile.stairs.first, high=profile.field.level
export const cutX=steps.x+steps.width/2+steps.cheek
export const pathLeft=path.x-path.width/2, pathRight=path.x+path.width/2
export const wallZ=fence.at(-1)[1]
export const courses=Array.from({length:steps.count},(_,i)=>{
 const middle=steps.count/2
 const z=steps.foot+steps.run*i+(i>=middle?steps.landing-steps.run:0)
 const depth=i===middle-1?steps.landing:steps.run
 return {z,depth,y:low+(high-low)*(i+1)/steps.count}
})
export const head=courses.at(-1).z
// The ramp eases into the podium at both ends. Each span is a plane.
export const grades=[[path.start,0],[path.start+2,.14],[path.end-2,low-.14],[path.end,low]]
export function pathY(z){
 for(let i=1;i<grades.length;i++){
  const [a,h]=grades[i-1],[b,k]=grades[i]
  if(z<=b)return h+(k-h)*Math.max(0,(z-a)/(b-a))
 }
 return low
}
export function westHeight(x,z){
 if(z>=steps.foot && z<=head && Math.abs(x-steps.x)<steps.width/2){
  for(let i=courses.length-1;i>=0;i--)if(z>=courses[i].z)return courses[i].y
 }
 if(x>=pathLeft&&x<=pathRight&&z<path.end)return pathY(z)
 return null
}
export function fenceZ(x){
 for(let i=1;i<fence.length;i++){
  const [a,p]=fence[i-1],[b,q]=fence[i]
  if(x>=b)return p+(q-p)*Math.max(0,(x-a)/(b-a))
 }
 return wallZ
}
// null keeps the usual campus boundaries. Only the new stair can cross the cliff.
// The narrowest openings include room for the player's radius and the rail tubes.
export function westAccess(x,z){
 if(x>=-14.9)return null
 if(z>=steps.foot-.32 && z<=head+.38 && x<cutX+.31)
  return Math.abs(x-steps.x)<=steps.width/2-.44
 if(z>=path.end+.33)return null
 if(z>=path.end)return x>=pathLeft+.38&&x<=pathRight-.37||null
 if(x<pathLeft+.38)return false
 if(z<=-16.26)return z>=fenceZ(x)+.52
 if(x>=-19.07)return z>=fenceZ(x)+.52&&z<=8.1
 if(x<=pathRight-.37)return z>=fenceZ(x)+.52
 return false
}
