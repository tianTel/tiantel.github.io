import profile from './terrain-profile.json' with {type:'json'}

// Keep lane and planting measurements in their original drawing frame (u,v).
// In the campus +X points to the left from the gate, +Z towards the hills.
export const {edge:APRON_X, origin:FIELD_X, level:FIELD_Y, straightEnd}=profile.field
export const fieldOffset=FIELD_X-32
export const fieldX=u=>u+fieldOffset
export const south=profile.field.south,access=profile.field.access
export const frameX=APRON_X+68,frameZ=south-APRON_X+fieldOffset
export const fieldXZ=(u,v)=>[frameX-v,frameZ+u]
export const fieldXYZ=(u,y,v)=>[frameX-v,y,frameZ+u]
export const fromField=(x,z)=>[z-frameZ,frameX-x]
// Tree wells and the near grass use the same centres, including the stagger.
export const groveRows=[47.6,55.5,63.7]
export const groveX=(j,z)=>-29+j*5.21+Math.sin(j*z)*.64
export const fieldView=(title,u,v,yaw,pitch)=>[title,...fieldXZ(u,v),yaw-Math.PI/2,pitch]
export const pit={back:APRON_X+1-fieldOffset, end:straightEnd, near:24.9, far:37.9}
export const sandEdge=z=>Math.min(pit.end,51-Math.sqrt(18.75**2-(43-z)**2))
export const highBars={x:30.1,posts:[30.12,31.90,33.68,35.46,37.24]}
// Centre, start, end and grip height of each pair.
export const parallels=[[32.95,30.61,33.20,1.65],[32.27,34.27,36.88,1.18]]
export const pitView=fieldView('跳远沙坑',41.4,27.32,1.915,-.196)

// All dimensions below use the same local X axis as the painted oval.
// The green belt follows the outer white line with a short grass verge.
export const oval={left:51,right:109,z:43,inner:13.5,outer:18.1}
export const beltRadius=oval.outer+.94
export const entranceHalf=2.05
const {PI,asin,cos,sin}=Math
const entryAngle=dz=>Math.acos((access+dz-frameZ-oval.left)/beltRadius)
export const walkEnd=fieldXZ(0,oval.z+beltRadius*sin(entryAngle(0)))[0]+.76
const sandArc=asin((oval.z-pit.far-.65)/beltRadius)
function straight(x1,x2,z){
  return {length:x2-x1,at:t=>[x1+(x2-x1)*t,z,0]}
}
function bend(x,a,b){
  return {length:(b-a)*beltRadius,at:t=>{
    const theta=a+(b-a)*t
    return [x+beltRadius*cos(theta),oval.z+beltRadius*sin(theta),theta+PI/2]
  }}
}
// Leave the stage steps clear and stop at the sand instead of crossing the runway.
export const trackBeds=[
  straight(pit.back-.24,75.72,oval.z-beltRadius),
  straight(84.28,oval.right,oval.z-beltRadius),
  bend(oval.right,-PI/2,PI/2),
  straight(oval.left,oval.right,oval.z+beltRadius),
  bend(oval.left,PI/2,entryAngle(entranceHalf)),
  bend(oval.left,entryAngle(-entranceHalf),PI+sandArc)
]
export const trackView=fieldView('弯道绿篱',54,33,Math.atan2(4.85,-13),-.018)

// Rotate the entire sports site once, before batching so the game's visibility,
// shadows, Blender export, interactive markers and collision grid all agree.
export function placeSports(world){
  const tx=frameX,tz=south-APRON_X,rot=-Math.PI/2
  const point=fn=>(x,z,...rest)=>fn(tx-z,tz+x,...rest)
  const area=fn=>(x,z,w,d,...rest)=>fn(tx-z,tz+x,d,w,...rest)
  const {garden:g}=world
  return {...world,
    add:(geo,m,x,y,z,r=0,...rest)=>world.add(geo,m,tx-z,y,tz+x,r+rot,...rest),
    box:(x,y,z,w,h,d,m,r=0,...rest)=>world.box(tx-z,y,tz+x,w,h,d,m,r+rot,...rest),
    face:(x,y,z,w,h,m,r=0,...rest)=>world.face(tx-z,y,tz+x,w,h,m,r+rot,...rest),
    pole:(x,y,z,...rest)=>world.pole(tx-z,y,tz+x,...rest),
    block:area(world.block),shade:area(world.shade),
    garden:{sportsBush:point(g.sportsBush),fieldBush:point(g.fieldBush),bush:point(g.bush),
      sportsHedge:(x,z,w,d,y,c,b,r,i)=>g.sportsHedge(tx-z,tz+x,w,d,y,c,b,r+rot,i)}
  }
}

