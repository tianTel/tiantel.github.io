import {room,classroomFloor} from './room-layout.js'
import profile from './terrain-profile.json' with {type:'json'}

export const stairs=profile.stairs
export const {centers:STAIR_CENTERS,wellHalf:WELL_HALF}=stairs
const {width,foot,head,count,landing,turn,end,innerCount,first,lowLanding,second,third}=stairs
const turf=profile.avenue.rows.at(-1)[1]
const margin=.30
// Allow for the base of the exterior rail posts and the lawn collision margin.
const rearClearance=width/2-.04-.074-.31
const tread=(z,from,to,n)=>Math.min(1,Math.max(0,Math.ceil((from-z)*n/(from-to)-1e-7)/n))

// Check swept head clearance before entering a lower opening on a running jump.
// The small margin covers the near plane even when the camera is pitched.
export function clearsStairCeiling(z,floor,eyeTop){
 if(Math.abs(z-(end-.25))<.21&&Math.abs(floor-second)<.1&&eyeTop>second+2.58)return false
 if(z<=end+.21&&floor<landing&&eyeTop>(floor<lowLanding?second:third)-.22-.13)return false
 // A jump down a lower flight can meet the underside of the one directly above it.
 if(z>end+.21&&z<turn+.2&&floor<=second&&eyeTop>floor+(second-first)-.53)return false
 if(z>=turn&&floor<=lowLanding&&eyeTop>landing-.35)return false
 if(z>31.62&&z<32.32&&eyeTop>11.05-.13)return false
 return true
}

// The same X/Z can be the lane, an open stair, or either of two galleries.
// Use the last *supporting* surface, never the current height of a jump.
export function schoolFloor(x,z,reference){
 if(reference==null||reference<first-.21||z>profile.cliff.crest+.34||z<20.19||Math.abs(x)>30.05)return null
 const storey=reference<lowLanding?first:reference<landing?second:third
 if(z<=21.36)return storey===first?null:storey
 if(x>=room.back&&x<=room.front)return classroomFloor(x,z,reference)
 const center=STAIR_CENTERS.find(c=>Math.abs(x-c)<WELL_HALF-margin)
 if(center===undefined)return null
 const offset=x-center,d=Math.abs(offset)
 if(z>=32){
  if(reference<turf-.21||d>rearClearance)return null
  return turf+(landing-turf)*tread(z,foot,head,count)
 }
 if(z>=turn){
  const lower=reference<second
  if(lower&&z>31.82-margin)return null
  if(z>32-margin&&d>rearClearance)return null
  if(z<turn+margin&&d<.36)return null
  return lower?lowLanding:landing
 }
 if(z>end){
  if(d<.36)return null
  // On 2F both sides are open: -X ascends to 3F, +X descends to 1F.
  const sign=Math.sign(offset)
  const mid=reference<second+sign*(second-first)*.25?lowLanding:landing
  return mid+sign*(second-first)*.5*tread(z,turn,end,innerCount)
 }
 if(z>end-margin && (d<.36||storey===first&&offset>0||storey===third&&offset<0))return null
 return storey
}
