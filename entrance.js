import {signText,bulletin} from './campus-art.js'
import {fence,wallZ} from './west-layout.js'
import {gateZ as gz,gateLevel,laneY} from './gate-layout.js'
import * as T from 'three'
const PI=Math.PI
export function entrance(helpers){
 const {scene,block,shade,canvas,repeat,grain,garden}=helpers
 // The piers, lintel and traffic barriers are measured from the driveway.
 // The flanking walls still meet the original upper terrace at either end.
 const box=(x,y,...rest)=>helpers.box(x,y+gateLevel,...rest)
 const face=(x,y,...rest)=>helpers.face(x,y+gateLevel,...rest)
 const stone=grain('#b8a993',.021),rim=0xd4c9b6,metal=0x647174,silver=0xd8d9d6
 const plaque=canvas(910,240,(c,w,h)=>{
  c.fillStyle='#40584e';c.fillRect(0,0,w,h)
  c.strokeStyle='#ac966b';c.lineWidth=8;c.strokeRect(9,9,w-18,h-18)
  signText(c,'南 山 中 学',w/2,h/2,754,132,'#ffdf94')
 })
 const title=canvas(2048,256,(c,w,h)=>{
   c.fillStyle='#625750';c.fillRect(0,0,w,h)
   c.drawImage(plaque.image,568,0,912,h)
   const g=c.createLinearGradient(0,0,w,0)
   for(const [u,a] of [[0,1],[.28,1],[.305,0],[.696,0],[.721,1],[1,1]])g.addColorStop(u,'rgba(102,91,83,'+a+')')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   const dark=c.createLinearGradient(0,0,0,h)
   dark.addColorStop(0,'#211d1a88');dark.addColorStop(.21,'#372e2700');dark.addColorStop(.92,'#372e2700');dark.addColorStop(1,'#201d1b44')
   c.fillStyle=dark;c.fillRect(0,0,w,h)
 })
 const sign=new T.MeshBasicMaterial({name:'NS_GateSign',map:title,color:0xfff8ee})
 const cladding=canvas(256,256,(c,w,h)=>{
   c.drawImage(stone.image,0,0,w,h)
   const g=c.createLinearGradient(0,0,w,0)
   for(const [u,col] of [[0,'#58463d60'],[.025,'#fff6e920'],[.15,'#fff6e900'],[.92,'#55453c00'],[1,'#433a3540']])g.addColorStop(u,col)
   c.fillStyle=g;c.fillRect(0,0,w,h)
   c.fillStyle='#7b7167';c.fillRect(0,0,256,2);c.fillStyle='#eadfd1';c.fillRect(0,2,256,2)
 })
 const stonework=new T.MeshPhongMaterial({map:repeat(cladding,1,12),specular:0x3c3931,shininess:24})
 const soffit=canvas(1024,256,(c,w,h)=>{
   c.fillStyle='#dacbb4';c.fillRect(0,0,w,h)
   const g=c.createLinearGradient(0,0,0,h)
   for(const [u,v] of [[0,0],[.37,.53],[.5,.68],[.66,.55],[1,.1]])g.addColorStop(u,'rgba(47,37,32,'+v+')')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let x=0;x<w;x+=128){c.fillStyle='#42301c1e';c.fillRect(x,0,1,h)}
 })
 box(0,7.94,gz,14,.93,3.45,repeat(stone,10,1))
 face(0,7.461,gz,13.97,3.42,soffit,0,PI/2)
 box(0,8.43,gz,14.1,.06,3.55,metal)
 box(0,8.487,gz,14.15,.055,3.58,0x41494c)
 for(const s of [-1,1]){
   box(0,7.461,gz+s*1.724,14.04,.065,.053,0x776d64)
   box(0,8.367,gz+s*1.729,14.04,.034,.048,rim)
 }
 box(0,6.27,gz,10.2,1.29,.67,0x95877b)
 face(0,6.27,gz-.343,10.2,1.28,sign,PI)
 for(const y of [5.533,7.012])box(0,y,gz,10.18,.195,.29,0x292e30)
 for(const y of [5.26,7.29]){
   box(0,y,gz,10.22,.365,.72,0xb1a18d)
   box(0,y-.17,gz,10.25,.049,.79,0x8f8170)
 }
 box(0,5.032,gz,9.83,.081,.54,rim)
 for(let x of [-3.8,-.8,.8,3.8])box(x,6.27,gz,.15,2.34,.37,rim)
 const steel=new T.MeshPhongMaterial({color:0xc9d1d5,specular:0xc7ced3,shininess:35})
 const bars=new T.InstancedMesh(new T.BoxGeometry(),steel,17*3+32)
 const wheels=new T.InstancedMesh(new T.CylinderGeometry(.08,.08,.101,10).rotateX(PI/2),new T.MeshLambertMaterial({color:0x272726}),17)
 for(const mesh of [bars,wheels]){
   mesh.position.y=gateLevel
   mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
   mesh.receiveShadow=true;mesh.frustumCulled=false;scene.add(mesh)
 }
 const obj=new T.Object3D(),tint=new T.Color()
 for(let i=0;i<17;i++){
   bars.setColorAt(i*3,tint.setHex(0xffffff))
   bars.setColorAt(i*3+1,tint.setHex(0x555f64))
   bars.setColorAt(i*3+2,tint.setHex(0x879695))
 }
 for(let i=51;i<83;i++)bars.setColorAt(i,tint.setHex(i%2?0xc6cac9:0xf7f7f7))
 let last=-1
 function update(x,z){
  const width=1.49+5.32*T.MathUtils.smoothstep(Math.hypot(x,z-gz),3,8)
  if(last===width)return
  last=width
  const step=width/16
  function segment(i,a,y,b,w,h,d,tilt=0){
   obj.position.set(a,y,gz+b);obj.rotation.z=tilt;obj.scale.set(w,h,d)
   obj.updateMatrix();bars.setMatrixAt(i,obj.matrix)
  }
  for(let i=0;i<17;i++){
   const u=-4.61+i*step
   segment(i*3,u,1.045,0,.072,1.79,.076)
   segment(i*3+1,u,1.947,0,.082,.076,.087)
   segment(i*3+2,u,.206,0,.09,.16,.134)
   if(i<16)for(let d of [-1,1])segment(51+2*i+Number(d>0),u+step/2,1.025,d*.059,.038,Math.hypot(1.35,step),.04,d*Math.atan2(step,1.35))
   wheels.setMatrixAt(i,obj.matrix.makeTranslation(u,.083,gz))
  }
  wheels.instanceMatrix.needsUpdate=bars.instanceMatrix.needsUpdate=true
 }
 update(0,-26)
 for(let s of [-1,1]){
  for(let a of [2.61,5.07]){
   const x=s*a
   box(x,3.74,gz,.76,7.48,1.28,stonework)
   box(x,7.375,gz,.805,.115,1.329,0xa49788)
   for(const d of [-1,1])box(x+.368*d,3.74,gz-.641,.018,7.28,.007,0xd2c2ab,0,false)
   box(x,.065,gz,.8,.13,1.32,0x908171)
   block(x,gz,.78,1.3);shade(x,gz,2.6,3.2,gateLevel+.014)
  }
  // Honour boards set into the metal railings.
  // Keep the gate piers fixed. Splay only the last west bays out to the new corner.
  const line=s<0?fence:[[5.4,gz],[26,gz]]
  for(let i=1;i<line.length;i++){
   const [u,v]=line[i-1],[a,b]=line[i],x=(a+u)/2,z=(b+v)/2
   const len=Math.hypot(a-u,b-v),angle=-Math.atan2(b-v,a-u),count=Math.round(len/.195)
   const base=Math.min(laneY(u),laneY(a))
   helpers.box(x,(.92+base)/2,z,len+.045,.92-base,.3,stone,angle)
   helpers.box(x,.91,z,len+.06,.078,.38,rim,angle)
   for(let j=0;j<count;j++)helpers.box(u+(a-u)*(j+.5)/count,1.99,v+(b-v)*(j+.5)/count,.024,2.28,.026,metal,angle)
   for(const y of [.94,2.85,3.04])helpers.box(x,y,z,len+.035,.042,.043,silver,angle)
   if(line.length>2&&i>1)helpers.box(u,2,v,.065,2.22,.065,metal)
  }
  block(s*(s<0?10.2:15.7),gz,s<0?9.6:20.6,.36)
  const board=bulletin(canvas,s<0?'校园风光':'学习园地')
  helpers.face(s*7,2.05,gz-.12,3,1.65,board,PI)
  helpers.box(s*7,2.05,gz-.072,3.09,1.72,.082,0xa58d62)
  const beds=s<0?[[-10.1,-17.1,9.2],[-25.89,wallZ-1.1,17]]:[[14,-17.1,17]]
  for(const [cx,cz,w] of beds){
   const base=laneY(cx-s*w/2)
   helpers.box(cx,(.42+base)/2,cz,w,.42-base,1.6,rim)
   helpers.box(cx,.397,cz,w+.06,.058,1.665,0xd6cabc)
   helpers.box(cx,base+.067,cz,w+.02,.134,1.636,0x807a72)
   // The short new gate bed is planted with the west addition, after the
   // existing seeded garden, so the rest of the campus keeps its tree shapes.
   if(w===17)garden.hedge(cx,cz,w-.42,1.31,1.09,0x507828,.419)
  }
  for(let j=0;j<3;j++){
   const west=s<0&&j>0
   garden.tree(west?(j===1?-13.74:-21.6):s*(8.9+j*6),west&&j===2?wallZ-1.35:-17.35,6.6+j*.6,.41)
  }
  for(let i=0;i<6;i++){
   const z=-17-i*.82
   helpers.pole(s*2.15,gateLevel+.208,z,.042,.416,0xf0ae26)
   box(s*2.15,.39,z,.079,.08,.83,0xec9e17)
   box(s*2.15,.39,z,.08,.081,.22,0x30312c)
  }
  block(s*2.15,-19,.1,5)
  for(let j=0;j<2;j++){
   const x=s*(2.62+j*.54)
   box(x,.088,-22,.08,.09,2.65,0xf0a226)
   for(let z of [-23.17,-20.83]){
    const leg=new T.BoxGeometry(.078,.96,.081).rotateZ(s*(j?1:-1)*.29)
    helpers.add(leg,0xef9f11,x+s*(j?-.136:.136),.52+gateLevel,z)
   }
  }
  for(let j=0;j<10;j++)box(s*2.89,.983,-23.2+j*.264,.093,.09,.265,j%2?0x2d3031:0xf4a219)
  block(s*2.89,-22,.7,2.69)
  block(s*3.89,gz,1.82,.25)
  box(s*3.87,.61,gz,1.9,.061,.086,0xf1a31e)
 }
 face(5.07,2.72,gz-.655,.61,1.47,canvas(200,480,(c,w,h)=>{
  c.fillStyle='#e7eee4';c.fillRect(0,0,w,h)
  Array.from('文明校园').forEach((ch,i)=>signText(c,ch,100,81+i*105,150,80,'#155865'))
 }),PI)
 // The older gate view shows a pair of paper banners. Use the school
 // fascia's text since individual strokes are indistinct in that view.
 for(const s of [-1,1]){
  const paper=canvas(144,1152,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,0)
   g.addColorStop(0,'#a31c19');g.addColorStop(.45,'#e83f2b');g.addColorStop(1,'#c22316')
   c.fillStyle=g;c.fillRect(0,0,w,h)
   c.strokeStyle='#fdaf50';c.lineWidth=2;c.strokeRect(6,6,w-12,h-12)
   c.textAlign='center';c.fillStyle='#2f1513';c.font='bold 94px KaiTi,serif'
   Array.from(s>0?'厚德载物惟美尚信':'自强不息与时俱进').forEach((t,i)=>c.fillText(t,w/2,136+134*i))
  })
  face(s*2.61,2.62,gz-.65,.47,3.76,paper,PI)
  for(const x of [1.28,3.82]){
   box(x*s,7.44,gz-1.16,.38,.053,.232,0x3a4143)
   box(x*s,7.41,gz-1.16,.303,.011,.166,helpers.finishes.lampAt(x*s,gateLevel+7.37,gz-1.16,.83))
  }
 }
 const info=canvas(384,512,(c,w,h)=>{
  c.fillStyle='#3074a0';c.fillRect(0,0,w,h);c.fillStyle='#e5eeef';c.fillRect(11,68,w-22,h-81)
  c.fillStyle='white';c.textAlign='center';c.font='bold 36px Microsoft YaHei';c.fillText('校 园 公 告',w/2,48)
  c.fillStyle='#265a75';c.font='bold 24px Microsoft YaHei';c.fillText('南山中学',192,117)
  for(let i=0;i<16;i++)c.fillRect(47+(i%4===0?26:0),160+i*16,260+(i%4)*7,4)
  c.fillStyle='#8f3634';c.fillRect(34,446,316,22)
 })
 box(-4.94,1.01,-17.42,1.04,1.375,.088,silver)
 face(-4.94,1.01,-17.469,.99,1.317,info,PI)
 for(const x of [-5.35,-4.53]){
  box(x,.18,-17.42,.052,.34,.05,metal)
  box(x,.043,-17.42,.087,.059,.5,metal)
 }
 block(-4.94,-17.42,1.05,.36)
 shade(-4.94,-17.42,1.71,.9,gateLevel+.012)
 return update
}
