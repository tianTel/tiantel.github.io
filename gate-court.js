import * as T from 'three'
import {gateZ,gateLevel,gateTop,gateSteps,gateTreads,laneProfile,laneY,westJoin,eastJoin} from './gate-layout.js'

const PI=Math.PI,half=gateSteps.width/2
const {foot,run,rise}=gateSteps

// Cut the tiled apron and its old backing away above the lowered driveway.
// Preserve world-space UVs at both ends, including the west passage.
export function frontPaving(add,tiles,backing){
 function patch(l,r,a,b,y,m){
  const g=new T.PlaneGeometry(r-l,b-a),uv=g.attributes.uv
  for(let i=0;i<4;i++){
   const x=l+(r-l)*uv.getX(i),z=b-(b-a)*uv.getY(i)
   if(m===tiles)uv.setXY(i,(x+24)/50,(14-z)/30)
   else uv.setXY(i,.5+x/95,.5-z/95)
  }
  add(g,m,(l+r)/2,y,(a+b)/2,0,-PI/2,false)
 }
 patch(-24,26,gateTop,14,0,tiles)
 patch(-24,westJoin,gateZ,gateTop,0,tiles)
 patch(eastJoin,26,foot,gateTop,0,tiles)
 patch(-47.5,47.5,gateTop,47.5,-.06,backing)
 patch(-47.5,47.5,-47.5,-33.65,-.06,backing)
 patch(-47.5,westJoin,-33.65,gateTop,-.06,backing)
 patch(eastJoin,47.5,-33.65,gateTop,-.06,backing)
}

function driveway({add,finishes,repeat,grain,box}){
 const concrete=finishes.surface('NS_Concrete',repeat(grain('#ada89e',.082),1,1),.9,.006)
 concrete.color.setHex(0xaba7a2)
 // Keep the crossfall parallel to the curbs. Beyond the playable street,
 // blend the approach back to the shop fronts.
 function panel(l,r,a,b){
  const g=new T.PlaneGeometry(r-l,b-a).rotateX(-PI/2)
  const {position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
   const x=(l+r)/2+p.getX(i),z=(a+b)/2+p.getZ(i)
   p.setY(i,laneY(x)*T.MathUtils.smoothstep(z,-33.65,-29))
   uv.setXY(i,x/4.8,-z/4.8)
  }
  g.computeVertexNormals()
  add(g,concrete,(l+r)/2,0,(a+b)/2,0,0,false)
 }
 const xs=[-26.5,...laneProfile.map(([x])=>x),26.5]
 for(let i=1;i<xs.length;i++){
  const l=xs[i-1],r=xs[i]
  panel(l,r,-33.65,-29)
  panel(l,r,-29,gateZ)
  if(l>=westJoin)panel(l,Math.min(r,26),gateZ,foot)
 }
 // Recessed joints and slotted drains run across the lower turning area.
 for(const x of [-12,-7,-2.5,2,6.5,11,16.5,22]){
  box(x,laneY(x)+.001,(foot+gateZ)/2,.012,.003,foot-gateZ,0x7a766d,0,false)
 }
 for(const x of [-5.68,5.68,10.22]){
  const z=foot-.54
  box(x,gateLevel+.003,z,.67,.012,.257,0x434844,0,false)
  for(let i=-9;i<=9;i++)box(x+.034*i,gateLevel+.011,z,.016,.008,.239,0x888c88,0,false)
 }
}

export function gateCourt(helpers){
 driveway(helpers)
 const {add,box,face,pole,block,shade,canvas,repeat,finishes,garden}=helpers
 let seed=162932
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const stone=finishes.surface('NS_GateGranite',repeat(canvas(512,512,(c,w,h)=>{
  c.fillStyle='#bfbdb5';c.fillRect(0,0,w,h)
  for(let i=0;i<47500;i++){
   const r=.4+rand()**4*2.45
   c.fillStyle=['#34333575','#73645b52','#fcfaf1a3','#615e5a43','#fffdf4bc'][i%5]
   c.fillRect(rand()*w,rand()*h,r,r*(.5+rand()*.6))
  }
 }),1,1),.84,.004)
 const steel=finishes.steel
 function slab(x,y,z,w,h,d){
  const g=new T.BoxGeometry(w,h,d),{position:p,normal:n,uv}=g.attributes
  for(let i=0;i<p.count;i++){
   const u=Math.abs(n.getX(i))>.5?z+p.getZ(i):x+p.getX(i)
   const v=Math.abs(n.getY(i))>.5?z+p.getZ(i):y+p.getY(i)
   uv.setXY(i,u,v)
  }
  add(g,stone,x,y,z)
 }
 for(const [i,{z,y}] of gateTreads.entries()){
  const mid=z+run/2,d=y-gateLevel
  // Solid dark riser, thick granite tread, narrow joints and paired grooves.
  box(0,y-(d+.048)/2,mid,half*2,d-.048,run,0x8d8b86)
  slab(0,y-.024,mid,half*2,.048,run)
  for(let x=-half+(i%2?.55:1.1);x<half-.01;x+=1.1)
   box(x,y-.023,mid,.005,.047,run,0x666761,0,false)
  for(const dz of [.045,.068])box(0,y+.0006,z+dz,half*2-.025,.0016,.009,0x656967,0,false)
  box(0,y-rise+.009,z-.002,half*2,.018,.006,0x6b6863,0,false)
 }
 function handrail(x){
  function tube(a,b,r){
   const [z,h]=a,[t,k]=b
   const g=new T.CylinderGeometry(r,r,Math.hypot(t-z,k-h)+.004,12).rotateX(Math.atan2(t-z,k-h))
   add(g,steel,x,(h+k)/2,(z+t)/2)
  }
  const head=gateTreads.at(-1).z
  const positions=[[foot-.28,gateLevel],[foot,gateLevel+rise],[head,0],[head+.33,0]]
  for(const [z,y] of [positions[0],[foot+run*2+.04,gateLevel+3*rise],positions[3]]){
   pole(x,y+.435,z,.032,.87,steel)
   pole(x,y+.024,z,.074,.048,steel,.058)
  }
  for(const h of [.38,.86]){
   const pts=positions.map(([z,y])=>[z,y+h])
   for(let j=1;j<pts.length;j++)tube(pts[j-1],pts[j],h>.6?.041:.022)
   for(const [z,y] of pts)add(new T.SphereGeometry(h>.6?.041:.022,10,6),steel,x,y,z)
  }
 }
 for(const side of [-1,1]){
  // Low stone tree wells along the fence. Leave the splayed end of the
  // west walkway clear, including its turn behind the comprehensive building.
  for(const [u,h] of [[6.84,5.3],[13.34,7.87]]){
   const x=side*u,z=gateZ+.84,y=laneY(x)
   const soil=y+.091
   box(x,y-.045,z,1.25,.27,1.14,0x504234,0,false)
   for(const s of [-1,1]){
    slab(x,y+.02,z+s*.57,1.38,.234,.107)
    slab(x+s*.635,y+.02,z,.107,.234,1.035)
   }
   garden.tree(x,z,h,soil)
   block(x,z,1.38,1.25)
  }
  const rx=side*(half-.1)
  handrail(rx)
  block(rx,(foot+gateTop-.31)/2,.09,gateTop-foot+.41)
  const end=side<0?westJoin:eastJoin
  const start=side*half,cx=(start+end)/2,w=Math.abs(end-start),mid=(foot+gateTop)/2
  block(cx,mid-.1,w,gateTop-foot+.2)
  // Raised yellow-green row at court level, low red and green row stepping
  // with the drive. Keep both clear of the paths around the ends.
  const upper=gateTop-.52
  slab(cx,(gateLevel+.13)/2,upper,w,.13-gateLevel,1.04)
  slab(cx,.133,upper,w+.014,.045,1.066)
  box(cx,.159,upper,w-.144,.014,.91,0x534c38,0,false)
  garden.hedge(cx,upper,w-.18,.87,.715,0xa7b938,.161)
  for(let i=0;i<(side===1?5:3);i++){
   const x=side*(half+2.58+3.42*i)
   garden.bush(x,upper,.514,i%2?0x6c8b36:0x56343c,.21)
  }
  const parts=Math.ceil(w/1.5),length=w/parts
  const bed=foot+.28
  for(let i=0;i<parts;i++){
   const x=start+side*(i+.5)*length,y=laneY(x)
   const d=.14+Math.abs(laneY(x-length/2)-laneY(x+length/2))/2
   slab(x,y+.14-d/2,bed,length-.003,d,.98)
   box(x,y+.14,bed,length-.028,.019,.77,0x493e31,0,false)
   garden.sportsHedge(x,bed,length-.025,.78,y+.633,Math.floor(i/3)%2?0x613443:0x486e29,y+.15,0,i)
  }
  shade(rx,foot-.19,.41,.52,gateLevel+.009)
  // Photo reference 162932, with the two plaques facing the lower lane.
  const sign=canvas(512,324,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   g.addColorStop(0,'#a82a25');g.addColorStop(1,'#841619')
   c.fillStyle=g;c.fillRect(0,0,w,h);c.strokeStyle='#efc86b'
   for(const d of [11,22]){
    c.lineWidth=d===11?6:2;c.beginPath();c.roundRect(d,d,w-d*2,h-d*2,21);c.stroke()
   }
   c.fillStyle='#ffdd72';c.font='bold 176px Microsoft YaHei,sans-serif'
   c.textAlign='center';c.fillText(side>0?'和谐':'文明',w/2,226)
  })
  const x=side>0?10.77:-5.73,z=gateTop-1.07,y=.617
  box(x,y,z,1.385,.897,.087,steel)
  face(x,y,z-.046,1.305,.818,sign,PI)
  for(const s of [-1,1])pole(x+s*.696,.5,z,.023,1.18,steel)
 }
}
