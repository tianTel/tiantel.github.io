// Walk coordinates in metres. Students face +X; -Z is the open gallery.
export const room={back:-4.10,front:7.15,floor:6.40,ceiling:9.70,doors:[-3.14,5.96],
  windowCenters:[-1.03,1.41,3.85],centres:[23.48,24.22,25.53,26.27,27.73,28.47,29.78,30.52]}
export const seats=Array.from({length:6},(_,i)=>-2.12+i*1.16).flatMap(x=>room.centres.map(z=>({x,z})))
const seatsAndChairs=seats.map(({x,z})=>[x-.71,x+.23,z-.34,z+.34])
const fixtures=[...seatsAndChairs,[5.25,5.91,26.15,27.85],[6.48,7.15,30.63,31.55],
 [-4.10,-3.69,22.39,23.31],[6.91,7.15,24.1,29.9]]
export function classroomFloor(x,z,reference){
 if(Math.abs(reference-room.floor)>.02||x<room.back+.24||x>room.front-.24||z>31.5)return null
 // Leave room for shoulders and the steel window grilles entering the classroom.
 if(z<22.55&&!room.doors.some(c=>Math.abs(c-x)<.475))return null
 for(const [lo,hi,a,b] of fixtures){
  const dx=Math.max(lo-x,0,x-hi),dz=Math.max(a-z,0,z-b)
  if(dx*dx+dz*dz<.225**2)return null
 }
 return room.floor
}
