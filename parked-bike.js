import * as T from 'three'
import {LOWER} from './elevation.js'

// Small commuter motorcycle parked parallel to the tiled end post.
// Local u runs along the chassis, v across the width of the seat.
export function parkedBike({add,box,block,shade,finishes}){
 const x=-18.96,z=16.18,half=Math.PI/2
 const tyre=0x242428,red=0xa62d2a,rim=0xadb5b6,frame=0x444749,steel=finishes.steel
 const point=(u,y,v=0)=>new T.Vector3(x-v,LOWER+y,z-u)
 const part=(g,m,u,y,v=0)=>add(g,m,...point(u,y,v).toArray(),half)
 const casework=(u,y,v,w,h,d,m)=>box(...point(u,y,v).toArray(),w,h,d,m,half)
 const pipe=(p,q,r,m)=>{
  const a=point(...p),b=point(...q),d=b.clone().sub(a)
  const g=new T.CylinderGeometry(r,r,d.length(),7)
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()))
  add(g,m,...a.lerp(b,.5).toArray())
 }
 for(const s of [-1,1]){
  const u=s*.604
  part(new T.TorusGeometry(.253,.048,9,36),tyre,u,.302)
  part(new T.TorusGeometry(.206,.016,6,32),rim,u,.302)
  part(new T.CylinderGeometry(.078,.078,.14,16).rotateX(half),frame,u,.302)
  for(let i=0;i<10;i++){
   const a=i*Math.PI/5
   pipe([u,.302,0],[u+.208*Math.cos(a),.302+.208*Math.sin(a),0],.009,rim)
  }
  const mudguard=new T.TorusGeometry(.325,.024,7,28,s<0?2.52:1.69).scale(1,1,3.2).rotateZ(s<0?.65:.55)
  part(mudguard,s<0?tyre:red,u,.302)
  pipe([.608,.302,.077*s],[.456,.932,.077*s],.024,steel)
  pipe([-.604,.302,.083*s],[-.49,.693,.13*s],.031,rim)
  pipe([-.604,.302,.09*s],[.179,.291,.085*s],.031,tyre)
  pipe([-.5,.661,.116*s],[.073,.271,.09*s],.028,frame)
  pipe([-.74,.779,.16*s],[-.39,.778,.163*s],.012,steel)
  pipe([.463,.874,0],[.376,1.014,.272*s],.013,steel)
  pipe([.376,1.014,.272*s],[.322,1.018,.346*s],.023,tyre)
  pipe([.391,1.014,.245*s],[.41,1.226,.32*s],.008,steel)
  part(new T.SphereGeometry(1,12,6).scale(.035,.052,.077),frame,.41,1.226,s*.32)
  for(const t of [-1,1])part(new T.SphereGeometry(.042,8,6),0xf08324,t*.67,t>0?.784:.641,.155*s)
 }
 pipe([.442,.83],[.167,.29],.036,tyre)
 casework(-.331,.703,0,.784,.099,.338,tyre)
 part(new T.SphereGeometry(1,22,10).scale(.413,.081,.181),tyre,-.33,.737)
 part(new T.SphereGeometry(1,22,12).scale(.253,.143,.167),red,.176,.732)
 part(new T.SphereGeometry(1,16,10).scale(.227,.139,.162),red,-.194,.575)
 casework(.124,.428,0,.222,.264,.239,frame)
 for(let k=0;k<7;k++)casework(.138,.394+.028*k,0,.246,.012,.262,rim)
 part(new T.CylinderGeometry(.135,.135,.306,14).rotateX(half),rim,0,.341)
 pipe([.13,.314,.12],[-.809,.283,.183],.059,steel)
 pipe([-.179,.31,.043],[-.279,0,.287],.014,frame)
 casework(-.744,.704,0,.076,.102,.276,0xb21b18)
 casework(-.862,.435,0,.046,.254,.209,tyre)
 part(new T.CylinderGeometry(.108,.094,.142,16).rotateZ(half),tyre,.58,.861)
 part(new T.CylinderGeometry(.085,.085,.017,16).rotateZ(half),0xf2e3c1,.657,.861)
 block(x,z,.57,1.844)
 shade(x,z,1.27,2.78,LOWER+.013)
 for(const t of [-1,1])shade(x,z+.604*t,.31,.491,LOWER+.014)
}
