// The courtyard is +X. Entering through the glass doors faces -X,
// so the first flight is ahead on the right (-Z), on the far side of the hall.
export const entry=-8.35, axis=-21.8, rear=-24, front=-19.6
export const foot=-10.16, turn=-13.36, steps=10
export const pitch=3.21, rise=pitch/(2*steps), run=(foot-turn)/steps
export const floors=[.14,3.35,6.56,9.77]
export const wing=-5.56, divider=-22.32, endWall=13.18, main=2.64
export const doors=[-4.28,1.34]
export const officeEnd=8.76,washStart=10.56,pairX=-21.05
export const linkEnd=19.9,linkHalf=1.05
export const porchSteps={back:15.9,run:.32,count:3,width:3.23,landing:.34}
export function passageHeight(x,z,low){
 const {back,run,count,width,landing}=porchSteps
 const d=Math.max(0,z-back-landing)
 if(Math.abs(x-axis)>=width/2||z<back||d>=run*count)return null
 return low+(floors[1]-low)*(count-Math.floor(d/run))/count
}
export const rooms=[
 ['阅读角','多媒体室'],
 ['校长办公室','会议室'],
 ['主任办公室','教师办公室','卫生间'],
 ['小会议室','教师办公室','卫生间']
]
export const floorIndex=y=>Math.max(0,Math.min(floors.length-1,Math.round((y-floors[0])/pitch)))
export const inAnnex=(x,z)=>x<front&&x>rear&&z>-15.9&&z<endWall
export const onPorch=(x,z)=>x>=front&&x<-18.46&&Math.abs(z-entry)<=2.6
export function locationInAnnex(x,z,y){
 if(onLink(x,z,y))return '综合楼 '+(floorIndex(y)+1)+'F · 教学楼连廊'
 if(!inAnnex(x,z))return ''
 const i=floorIndex(y)
 if(z<foot)return '综合楼 · 楼梯间'
 const room=z>main&&i>=2?x<divider?'走廊':z<officeEnd?rooms[i][1]:z>washStart?'卫生间':'办公室外过道':
  z>main?rooms[i][1]:z>wing?x>divider?rooms[i][0]:'走廊':'门厅'
 return '综合楼 '+(i+1)+'F · '+room
}

// Only the doorway breaks the original west boundary. Leave the path,
// west steps and raised teaching terrace to the outdoor height function.
export function onLink(x,z,y){
 return y>6&&z>=endWall&&z<20.19&&x>rear-.2&&x<front+.2
}
export function annexZone(x,z,y){
 return x>=rear&&x<-19.07&&z>-16.26&&z<14||onLink(x,z,y)
}
export function linkHeight(i,z){
 const f=Math.max(0,Math.min(1,(z-15.9)/3.73))
 return floors[i]+((i===2?6.4:9.92)-floors[i])*f
}
export function annexFloor(x,z,y=floors[0]){
 if(onLink(x,z,y))return linkHeight(floorIndex(y),z)
 if(onPorch(x,z))return floors[0]
 if(!inAnnex(x,z))return null
 if(z>=foot)return floors[floorIndex(y)]
 // Pick the nearest stacked surface, using the supporting tread even mid-jump.
 const d=Math.min(steps-1,Math.floor((foot-z)/run))*rise
 const offset=z<=turn?pitch/2:x<axis?d+rise:pitch-d
 const i=Math.round((y-floors[0]-offset)/pitch)
 return i<0||i>=floors.length-1?null:floors[i]+offset
}

// Furniture is registered alongside its geometry, separately on each storey.
export function annexCollision(){
 const obstacles=floors.map(()=>[])
 function block(i,x,z,w,d){
  const m=.27
  obstacles[i].push([x-w/2-m,z-d/2-m,x+w/2+m,z+d/2+m])
 }
 function allowed(x,z,y=floors[0],apex){
  const i=floorIndex(y)
  if(onLink(x,z,y)){
   if(z>19.28)return Math.abs(x-axis)<linkHalf-.34
   return x>rear+.48&&x<front-.48&&(z>endWall+.36||x<divider-.35)
  }
  if(x>front-.46){
   return i===0&&Math.abs(z-entry)<.76&&(apex==null||apex<2.62)
  }
  if(x<rear+.48||z< -15.42||z>endWall-.39&&(i<2||x>divider-.35))return false
  const support=annexFloor(x,z,y)
  if(support==null||Math.abs(support-y)>.19)return false
  if(z<foot+.32){
   if(z>turn-.37&&Math.abs(x-axis)<.41)return false
   if(z>turn&&z<foot+.32){
    if(x<axis&&y>floors.at(-1)-.09||x>axis&&y<floors[0]+.09)return false
   }
   if(apex!=null&&apex>support+2.68)return false
  }
  if(z<foot)return true
  if(Math.abs(z-wing)<.36&&x>divider-.35)return false
  if(Math.abs(x-divider)<.35&&z>=wing&&z<main&&!doors.some(d=>Math.abs(z-d)<.43))return false
  if(Math.abs(z-main)<.36&&(x>divider-.35||x<rear+.57))return false
  if(i>=2&&z>main){
   if(Math.abs(x-divider)<.35&&(z<officeEnd+.36||z>washStart-.36))return false
   if(x>divider&&(Math.abs(z-officeEnd)<.36||Math.abs(z-washStart)<.36)&&Math.abs(x-pairX)>.373)return false
  }
  return !obstacles[i].some(([l,a,r,b])=>x>l&&x<r&&z>a&&z<b)
 }
 return {block,allowed}
}
