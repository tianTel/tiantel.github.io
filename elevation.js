import {westHeight} from './west-layout.js'
import {gateHeight,gateTop} from './gate-layout.js'
import profile from './terrain-profile.json'
import {FIELD_Y} from './field-layout.js'

export const {entry, bend, lane, avenue, cliff}=profile
export const LOWER=entry.rows.at(-1)[1]
if(avenue.rows.at(-1)[1]!==FIELD_Y)throw Error('操场与坡顶标高不一致')

// Match the Blender mesh exactly, including the diagonal in each grid cell.
// Rows hold z, then the height at each x. The camera rises as it rounds the bend.
export function surface({x:xs,rows},x,z){
 let i=0,j=0
 while(i+2<xs.length && x>xs[i+1])i++
 while(j+2<rows.length && z>rows[j+1][0])j++
 const a=rows[j],b=rows[j+1]
 const u=Math.max(0,Math.min(1,(x-xs[i])/(xs[i+1]-xs[i])))
 const v=Math.max(0,Math.min(1,(z-a[0])/(b[0]-a[0])))
 return u>=v ? a[i+1]*(1-u)+a[i+2]*(u-v)+b[i+2]*v :
               a[i+1]*(1-v)+b[i+1]*(v-u)+b[i+2]*u
}

export function height(x,z){
 if(x<-19){
  const west=westHeight(x,z)
  if(west!==null)return west
 }
 if(z<gateTop)return gateHeight(x,z)
 if(z<14){
  if(Math.abs(x)<5)return Math.max(0,Math.min(LOWER,(z-8.08)*.49))
  return x>=20.5&&x<=27.5 ? surface(entry,x,z) : 0
 }
 if(x>=41.2)return FIELD_Y
 if(z<20)return surface(bend,x,z)
 if(x>=cliff.maxX)return surface(avenue,x,z)
 if(z<22)return surface(lane,x,z)
 return z>=cliff.crest?FIELD_Y:LOWER
}
