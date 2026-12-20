import * as T from 'three'
import {room,seats} from './room-layout.js'
import {createBatches} from './batches.js'
import {furniture} from './class-furniture.js'
import {boards} from './class-boards.js'
import {quilling} from './quilling.js'

const P=Math.PI, {floor:Y,front,back}=room, length=front-back, mid=(front+back)/2
const enamel=0xe8e7dd, trim=0xc2c8c7, teal=0x537679
// Tile UVs cover the complete floor. Add a short baked contact footprint
// around each object independent of the moving camera and shadow quality.
function porcelain(canvas){
 return canvas(1800,1536,(c,w,h)=>{
  let seed=762
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  c.fillStyle='#988977';c.fillRect(0,0,w,h)
  for(let i=0;i<19;i++)for(let j=0;j<16;j++){
   const x=i*96,y=j*96
   const t=Math.floor(rnd()*7)
   c.fillStyle='rgb('+(218+t)+','+(208+t)+','+(191+t)+')'
   c.fillRect(x+.7,y+.7,95,95)
   c.fillStyle='#fff6df93';c.fillRect(x+1,y+1,94,1);c.fillRect(x+1,y+1,1,94)
  }
  const img=c.getImageData(0,0,w,h)
  for(let i=0;i<w*h*4;i+=4){
   const n=(rnd()-.5)*9
   for(let j=0;j<3;j++)img.data[i+j]+=n
  }
  c.putImageData(img,0,0)
  function shadow(x,z,a,b,opacity){
   c.save();c.translate((x-back)*160,(z-22.2)*160);c.scale(a*160,b*160)
   const g=c.createRadialGradient(0,0,0,0,0,1)
   g.addColorStop(0,'rgba(54,40,30,'+opacity+')');g.addColorStop(.62,'rgba(57,41,29,'+opacity*.48+')');g.addColorStop(1,'#30231a00')
   c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
  }
  for(const {x,z} of seats){
   shadow(x-.22,z,.84,.66,.39);shadow(x-.49,z,.38,.36,.27)
   for(const d of [-1,1]){
    shadow(x,z+d*.295,.31,.085,.52)
    for(const s of [-1,1])shadow(x-.48+s*.169,z+d*.177,.09,.082,.46)
   }
  }
  shadow(5.58,27,.86,1.47,.51);shadow(5.6,27,.56,1.18,.44)
  shadow(6.83,31.06,.75,.92,.48);shadow(-3.85,22.84,.7,.8,.44)
 })
}

function architecture({box,pole,face,add,canvas,repeat,finishes}){
 const steel=finishes.steel
 const B=(x,h,z,w,a,b,m,cast=true)=>box(x,Y+h,z,w,a,b,m,0,cast)
 const F=(x,h,z,w,a,m,rot=0)=>face(x,Y+h,z,w,a,m,rot)
 const walls=canvas(512,512,(c,w,h)=>{
  c.fillStyle='#edeae0';c.fillRect(0,0,w,h)
  const image=c.getImageData(0,0,w,h),a=image.data
  let seed=12
  for(let i=0;i<a.length;i+=4){
   seed=Math.imul(seed,1664525)+1013904223>>>0
   const n=seed%111===0?-22:seed%13-6
   for(let j=0;j<3;j++)a[i+j]+=n
  }
  c.putImageData(image,0,0)
 })
 const lime=finishes.surface('NS_Lime',repeat(walls,2,1),.96,.008)
 const external=finishes.wall(repeat(canvas(384,384,(c,w,h)=>{
  c.fillStyle='#afb9bb';c.fillRect(0,0,w,h)
  for(let i=0;i<w;i+=10)for(let j=0;j<h;j+=32){
   c.fillStyle=(i+j)%30?'#e6e8e7':'#e5e9eb';c.fillRect(i+1,j+1,9.3,30.7)
  }
 }),4,1))
 const floor=finishes.surface('NS_Porcelain',porcelain(canvas),.46,.0024)
 face(mid,Y+.005,27,length,9.6,floor,0,-P/2)
 // The adjacent mass stops at the finished wall; a narrow reveal avoids
 // coincident surfaces and keeps daylight out of the floors above and below.
 B(mid,3.41,27,length,.22,9.61,enamel)
 B(mid,-.105,27,length,.21,9.60,0xa7a7a4)
 for(const x of [back+.004,front-.004]){
  B(x,1.65,27,.009,3.30,9.6,lime)
  B(x,.073,27,.058,.146,9.60,0x773a2b)
  B(x,3.248,27,.066,.103,9.60,0xd8d7d1)
 }
 const sill=.86,top=2.91, doorHeight=2.61
 const glass=new T.MeshStandardMaterial({name:'NS_ClearPane',transparent:true,opacity:.115,
  color:0xadd3db,roughness:.09,metalness:.3,side:T.DoubleSide,depthWrite:false})
 const shade=finishes.surface('NS_Linen',canvas(256,256,(c,w,h)=>{
  c.fillStyle='#a4b5b2';c.fillRect(0,0,w,h)
  for(let i=0;i<256;i+=4){
   c.fillStyle='#445e6018';c.fillRect(i,0,1,h);c.fillStyle='#f6f7ea44';c.fillRect(0,i,w,1)
  }
  const g=c.createLinearGradient(0,0,w,0)
  for(const [u,col] of [[0,'#37362444'],[.12,'#fff9e230'],[.36,'#343b4610'],[.85,'#fff6da38'],[1,'#29374533']])g.addColorStop(u,col)
  c.fillStyle=g;c.fillRect(0,0,w,h)
 }),.92,.005)
 const sign=new T.MeshBasicMaterial({name:'NS_ClassSign',map:canvas(512,152,(c,w,h)=>{
  c.fillStyle='#1c566a';c.fillRect(0,0,w,h);c.strokeStyle='#b5d1cb';c.lineWidth=4;c.strokeRect(9,9,w-18,h-18)
  c.fillStyle='#f2f3e6';c.font='bold 81px "Microsoft YaHei",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('八年级教室',w/2,h/2)
 })})
 for(const side of [-1,1]){
  const corridor=side<0,wall=corridor?22.1:31.9,rot=corridor?P:0
  const items=corridor?[...room.doors.map(x=>[x,1.46,true]),...room.windowCenters.map(x=>[x,1.95,false])]:
        [-2.62,.1,2.82,5.54].map(x=>[x,2.23,false])
  function strip(a,b,base,h){
   const x=(a+b)/2,w=b-a
   if(w<.001)return
   B(x,base+h/2,wall,w,h,.2,lime)
   F(x,base+h/2,wall+side*.116,w,h,external,rot)
   if(!base)B(x,.068,wall-side*.112,w,.136,.03,0x814633,false)
  }
  let cursor=back,idx=0
  for(const [x,w,isDoor] of items.sort((a,b)=>a[0]-b[0])){
   const left=x-w/2,right=x+w/2,lo=isDoor?0:sill,hi=isDoor?doorHeight:top,h=hi-lo
   strip(cursor,left,0,3.31)
   strip(left,right,hi,3.31-hi)
   if(lo)strip(left,right,0,lo)
   cursor=right
   for(const s of [-1,1]){
    B(x+s*(w/2-.032),lo+h*.5,wall,.064,h,.16,trim)
    B(x+s*(w/2-.019),lo+h*.5,wall-side*.099,.017,h,.028,enamel,false)
   }
   B(x,hi-.026,wall,w-.1,.052,.174,trim)
   if(isDoor){
    // Open leaf folds against the wall on the hinge side.
    const s=x<0?1:-1,leaf=x+s*1.392
    B(leaf,1.245,22.27,1.302,2.467,.07,0x7b969d,false)
    B(leaf,1.74,22.313,.988,.627,.032,0x506c77,false)
    B(leaf,1.74,22.334,.912,.546,.015,0x96b4b9,false)
    B(leaf,.12,22.313,1.22,.18,.018,steel,false)
    B(leaf+s*.50,1.025,22.345,.09,.18,.055,steel,false)
    B(leaf+s*.445,1.053,22.386,.19,.028,.047,steel,false)
    B(x,2.793,21.925,1.196,.336,.126,0x253c44,false)
    F(x,2.793,21.855,1.17,.318,sign,P)
    B(x,.008,22.08,w,.012,.218,steel,false)
    continue
   }
   B(x,lo+.026,wall,w,.052,.155,trim)
   B(x,lo-.036,wall,w+.154,.072,.398,0xe9e7de)
   B(x,hi-.445,wall,w,.042,.117,trim)
   for(const off of [-.25,0,.25])B(x+off*w,(lo+hi)/2,wall,.035,h-.09,.11,enamel)
   F(x,(lo+hi)/2,wall,w-.124,h-.10,glass,rot)
   for(let i=1;i<14;i++)B(left+w*i/14,(lo+hi)/2,wall+side*.109,.016,h,.024,0x9ca9a7,false)
   for(const a of [lo+.05,lo+.962,hi-.05])B(x,a,wall+side*.128,w,.023,.024,0x8a9694,false)
   // Fabric shades hang at slightly different heights like the reference.
   const drop=corridor?[.47,.09,.76][idx]:[.14,.31,.085,1.96][idx]
   const z=wall-side*.207
   B(x,hi+.065,z,w+.16,.081,.089,0xa7aca5,false)
   B(x,hi-drop/2,z,w+.034,drop,.016,shade)
   B(x,hi-drop,z,w+.072,.029,.036,metalTrim,false)
   pole(right-.031,Y+hi-.47,z-side*.033,.004,.94,0x7c8478)
   idx++
  }
  strip(cursor,front,0,3.31)
 }
}
const metalTrim=0x717b7c

function ceiling({finishes,box,add,pole}){
 const mount=0xa6afb2,light=finishes.light
 for(const x of [-1.12,3.55])box(x,Y+3.223,27,.17,.153,9.58,0xdfdfd7)
 for(const z of [23.68,27,30.32])for(const x of [-2.28,1.3,4.87]){
  box(x,Y+3.178,z,1.266,.071,.243,0xc1c6c3,0,false)
  for(const s of [-1,1]){
   box(x+.52*s,Y+3.26,z,.034,.09,.036,mount,0,false)
   add(new T.CylinderGeometry(.026,.026,1.19,10).rotateZ(P/2),light,x,Y+3.122,z+s*.065,0,0,false)
  }
 }
 // Low-profile ceiling fans have a central mount and concentric wire guards.
 for(const x of [-.75,3.99])for(const z of [25.43,28.57]){
  const y=Y+2.895
  pole(x,y+.254,z,.023,.31,mount)
  pole(x,y+.106,z,.121,.17,0x879ba1,.085)
  for(const [r,off] of [[.429,.03],[.4,-.007],[.31,-.036],[.206,-.057],[.09,-.069]])
   add(new T.TorusGeometry(r,.006,4,40),mount,x,y+off,z,0,P/2,false)
  for(let k=0;k<20;k++){
   const a=k*P/10
   add(new T.CylinderGeometry(.003,.003,.426,4).rotateZ(-1.31),
      mount,x+.209*Math.cos(a),y-.021,z-.209*Math.sin(a),a,0,false)
  }
  for(let k=0;k<3;k++){
   const angle=k*P*2/3+x
   add(new T.SphereGeometry(1,12,6).scale(.197,.012,.075).rotateX(.25),0x72939c,x+.179*Math.cos(angle),y+.042,z-.179*Math.sin(angle),angle,0,false)
  }
  pole(x,y-.059,z,.071,.045,0xe9ebde)
 }
}

export function classroom(helpers){
 const groups=[]
 function section(name,build){
  const group=new T.Group()
  group.userData.roomSection=name;group.name=name
  helpers.scene.add(group)
  const batch=createBatches(group)
  build({...helpers,...batch});batch.finish()
  groups.push(group)
 }
 section('门窗与地面',architecture)
 section('灯扇',ceiling)
 section('黑板与班刊',boards)
 section('课桌椅与讲台',furniture)
 section('衍纸花框',quilling)
 return (p,shadow)=>{
  const near=Math.abs(p.x-mid)<38&&Math.abs(p.z-27)<42
  for(let i=1;i<groups.length;i++)groups[i].visible=shadow||near
 }
}
