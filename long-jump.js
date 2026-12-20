import * as T from 'three'
import {makeSand} from './sand-material.js'
import {fieldX,FIELD_Y as Y,APRON_X,pit,sandEdge,parallels,highBars} from './field-layout.js'

// Both sides of the cut use exactly the same outline. The straight ends on
// sand. The adjoining exercise bay narrows to leave the curved lanes clear.
const rows=Array.from({length:105},(_,i)=>{
 const z=pit.near+(pit.far-pit.near)*i/104
 return [sandEdge(z),z]
})
const outline=[[pit.back,pit.near],...rows,[pit.back,pit.far]]

export function trackBed(){
 const left=APRON_X,right=fieldX(128)
 const shape=new T.Shape([[left,18],[right,18],[right,68],[left,68]].map(([x,z])=>new T.Vector2(x,-z)))
 shape.holes.push(new T.Path(outline.map(([x,z])=>new T.Vector2(fieldX(x),-z))))
 const g=new T.ShapeGeometry(shape)
 const {uv,position:p}=g.attributes
 for(let i=0;i<p.count;i++)uv.setXY(i,(p.getX(i)-left)/(right-left),(p.getY(i)+68)/50)
 return g.rotateX(-Math.PI/2)
}

export function longJump({canvas,add,box,block,shade}){
 const sand=makeSand(canvas)
 const columns=42
 const mesh=new T.PlaneGeometry(1,1,columns,rows.length-1)
 const {position:p,uv}=mesh.attributes
 const colors=[]
 for(let i=0;i<p.count;i++){
  const [edge,z]=rows[Math.floor(i/(columns+1))], x=pit.back+(edge-pit.back)*uv.getX(i)
  const margin=Math.min(edge-x,x-pit.back,pit.far-z,z-pit.near)
  // Centimetre relief with a shallow scuff in the landing zone.
  const wave=Math.sin(x*3.11-z*1.6)+.52*Math.sin(z*4.71+x*3.83)+.31*Math.sin(14.1*x+8.2*z)
  const r=((x-pit.end+3.14)/.68)**2+((z-27.1)/.39)**2
  const ridges=Math.sin(23*z+2.65*Math.cos(x*1.63)+wave*.35)
  const comb=Math.max(0,Math.sin(z*3.5+x*1.86)+.3)*ridges
  const push=Math.exp(-2.7*(r-1.22)**2)
  const h=.008*wave+.024*push-.022*Math.exp(-2*r)+.004*comb
  const light=.99+.057*wave-.36*Math.exp(-margin*7)-.27*Math.exp(-1.5*r)+.085*push+.067*comb
  colors.push(light*1.04,light*.98,light*.86)
  p.setXYZ(i,fieldX(x),Math.max(-.042,-.009+h*Math.min(1,margin*5)),z)
  uv.setXY(i,(x-pit.back)/5,(pit.far-z)/5)
 }
 mesh.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 mesh.computeVertexNormals()
 sand.vertexColors=true
 add(mesh,sand,0,Y,0,0,0,false)
 // Rounded edge of the pit follows the bend. The entry lip stays flush.
 for(let i=0;i<outline.length;i++){
  const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length]
  const len=Math.hypot(u-x,v-z), entry=x===pit.end&&u===pit.end&&v<=29.5
  const rise=entry ? .009 : .033
  box(fieldX((x+u)/2),Y+rise-.044,(z+v)/2,len+.004,.088,entry ? .075 : .12,
      entry?0x70524a:0xcac3b0,-Math.atan2(v-z,u-x))
 }
 // The pale takeoff strip is inlaid just upstream of the sand.
 box(fieldX(pit.end+1.24),Y+.006,27.2,.274,.008,4.50,0x614141,0,false)
 box(fieldX(pit.end+1.26),Y+.011,27.2,.197,.005,4.45,0xeee7d4,0,false)

 // Coloured steel, with foot plates, sockets and silver fasteners. The bar
 // centre lines run across the photo, as seen looking back along the lane.
 const steel=new T.MeshStandardMaterial({name:'NS_ExerciseMetal',vertexColors:true,
  roughness:.39,metalness:.32,envMapIntensity:.57})
 const blue=0x1c7bb0,red=0xc13b3a,yellow=0xf9b838,cap=0xd2dad8,iron=0x525e65
 const color=new T.Color()
 function tube(x,h,z,r,length,tint,across=false){
  const g=new T.CylinderGeometry(r,r,length,12),n=g.attributes.position.count
  const a=new Float32Array(n*3)
  color.setHex(tint)
  for(let i=0;i<n;i++)color.toArray(a,i*3)
  g.setAttribute('color',new T.Float32BufferAttribute(a,3))
  add(g,steel,fieldX(x),Y+h,z,0,across?Math.PI/2:0)
 }
 function post(x,z,h,paint){
  tube(x,(h-.055)/2,z,.048,h+.055,paint)
  tube(x,h+.007,z,.052,.018,cap)
  tube(x,.016,z,.106,.044,iron)
  tube(x,.11,z,.057,.154,paint)
  tube(x,.182,z,.059,.014,cap)
  for(const s of [-1,1])tube(x+s*.082,.044,z,.012,.014,cap)
  shade(fieldX(x),z,.84,.78,Y+.021)
 }
 const {x,posts}=highBars
 for(const [i,z] of posts.entries()){
  post(x,z,2.55,blue)
  if(i){
   const h=2.40-.19*(i-1),start=posts[i-1]
   tube(x,h,(start+z)/2,.023,z-start,iron,true)
   for(const end of [start,z])tube(x,h,end,.054,.083,blue)
  }
 }
 block(fieldX(x),(posts[0]+posts.at(-1))/2,.125,posts.at(-1)-posts[0]+.12)
 for(const [cx,z1,z2,h] of parallels){
  for(const side of [-1,1]){
   const px=cx+side*.34
   for(const z of [z1,z2]){
    post(px,z,h,red)
    tube(px,h-.082,z,.054,.031,iron)
   }
   tube(px,h,(z1+z2)/2,.034,z2-z1+.16,yellow,true)
  }
  block(fieldX(cx),(z1+z2)/2,.80,z2-z1+.16)
 }
}
