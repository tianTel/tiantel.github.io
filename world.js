import {streetFacade,windowPane,signText} from './campus-art.js'
import {westAccess} from './west-layout.js'
import {westCampus} from './west.js'
import {sports} from './sports.js'
import {APRON_X,south,placeSports} from './field-layout.js'
import {height,cliff,LOWER} from './elevation.js'
import {yard} from './yard.js'
import {classroom} from './classroom.js'
import {annex} from './annex.js'
import {annexZone,annexFloor,onPorch,entry,passageHeight} from './annex-layout.js'
import {teaching} from './teaching.js'
import {schoolFloor,clearsStairCeiling} from './stair-layout.js'
import {stairwells} from './stairwells.js'
import {entrance} from './entrance.js'
import {frontPaving,gateCourt} from './gate-court.js'
import {gateLevel,gateZ,laneY} from './gate-layout.js'
import {grounds,terrain} from './grounds.js'
import * as T from 'three'
import {createBatches,makeFlags,staticVisibility} from './batches.js'
import {createFinishes} from './finishes.js'
import {createGarden} from './garden.js'
import {createGrass} from './summer-turf.js'
import {courtGear} from './court-gear.js'

const PI=Math.PI
function canvas(w,h,draw){
 const c=document.createElement('canvas');c.width=w;c.height=h
 draw(c.getContext('2d'),w,h)
 const tex=new T.CanvasTexture(c); tex.colorSpace=T.SRGBColorSpace; tex.anisotropy=8
 return tex
}
function repeat(map,x,y){map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(x,y);return map}
let seed=78612
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function weather(c,w,h,n){
 for(let s=4;s<=256;s*=2){
  const f=document.createElement('canvas');f.width=f.height=s
  const d=f.getContext('2d'),img=d.createImageData(s,s),a=img.data
  for(let i=0;i<s;i++)for(let j=0;j<s;j++){
   const k=(i+s*j)*4
   a[k]=a[k+1]=a[k+2]=rand()<.5?0:255
   a[k+3]=rand()*n*255
  }
  d.putImageData(img,0,0)
  c.drawImage(f,0,0,w,h)
 }
 const a=c.getImageData(0,0,w,h)
 for(let i=0;i<a.data.length;i+=4){let v=(rand()-.5)*28;for(let j=0;j<3;j++)a.data[i+j]+=v}
 c.putImageData(a,0,0)
}
// Repeating 40 cm moulded pavers. Keep joints and coloured inserts
// aligned across the courtyard and the west passage.
function groundTexture(){
 return canvas(1536,1536,(c,w,h)=>{
  c.fillStyle='#424a46';c.fillRect(0,0,w,h)
  for(let j=0;j<24;j++)for(let i=0;i<24;i++){
   const a=i%12,b=j%12,dx=Math.abs(a-6),dy=Math.abs(b-6)
   const d=Math.min(Math.max(dx,dy),Math.max(6-dx,6-dy))
   c.save();c.translate(i*64,j*64)
   c.fillStyle=d>1?['#899f94','#93a99a','#819b91','#94ada2'][(rand()*4)|0]:
     (dx<=1)===(d===1)?'#c5877e':'#dab283'
   c.fillRect(1,1,62,62)
   c.fillStyle='rgba(20,37,32,'+rand()*.17+')';c.fillRect(1,1,62,62)
   c.strokeStyle='#deede570';c.lineWidth=1.1;c.strokeRect(2,2,60,60)
   const path=new Path2D()
   for(const r of [8,18,25]){path.moveTo(32+r,32);path.arc(32,32,r,0,2*PI)}
   for(const x of [4,48])for(const y of [4,48])path.rect(x,y,12,12)
   for(const q of [23,41])for(const r of [1,63]){
    const k=r===1?16:48
    path.moveTo(q,r);path.lineTo(q,k);path.moveTo(r,q);path.lineTo(k,q)
   }
   c.translate(.6,.9);c.lineWidth=1.55;c.strokeStyle='#f1f4d980';c.stroke(path)
   c.translate(-.6,-.9);c.lineWidth=1.36;c.strokeStyle='#273937aa';c.stroke(path)
   c.fillStyle='#272f3035';c.beginPath();c.arc(32,32,7,0,2*PI);c.fill()
   c.restore()
  }
  weather(c,w,h,.09)
  // Eroded aggregate and tiny pits, without changing the shared plant seed.
  let state=573
  const noise=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  for(let i=0;i<137000;i++){
   c.fillStyle=i%3?'#e5e4cb47':'#192a2b48'
   const size=.5+noise()**3*3.2
   c.fillRect(noise()*w,noise()*h,size,size*.76)
  }
 })
}
function ridges(scene){
 for(let k=0;k<3;k++){
  const g=new T.BufferGeometry(),v=[],ix=[]
  for(let i=0;i<=320;i++){
   let a=2*PI*i/320,r=165-k*10,x=40+r*Math.sin(a),z=16+r*Math.cos(a),y=27-3*k+2.4*Math.sin(7*a+k)+1.2*Math.sin(15*a)+rand()*1.7
   v.push(x,-24,z,x,y,z);if(i)ix.push(2*i-2,2*i-1,2*i,2*i,2*i-1,2*i+1)
  }
  g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(ix)
  scene.add(new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide,color:[0x6a8ea3,0x476b79,0x365858][k]})))
 }
}
export function world(scene,aerial){
 const time={value:0}
 ridges(scene)
 scene.fog=new T.FogExp2(0xc2e1ff,.006)
 scene.add(new T.HemisphereLight(0xcde5ff,0xffe6c9,1.48))
 const sun=new T.DirectionalLight(0xffe3bd,3.46)
 sun.target.position.set(30,0,45);scene.add(sun.target);sun.position.set(92,64,-53);sun.castShadow=true
 Object.assign(sun.shadow.camera,{left:-123,right:123,top:120,bottom:-120,near:.5,far:355})
 sun.shadow.camera.updateProjectionMatrix();sun.shadow.mapSize.set(4096,4096);sun.shadow.bias=-.000067;sun.shadow.normalBias=.026;sun.shadow.radius=2.1
 scene.add(sun)
 const solid=[],flags=[]
 const {box,add,face,pole,material,finish}=createBatches(scene)
 const block=(x,z,w,d)=>solid.push([x-w/2,z-d/2,x+w/2,z+d/2])
 const unlit=map=>new T.MeshBasicMaterial({map})
 const grain=(color,n=.04)=>canvas(512,512,(c,w,h)=>{c.fillStyle=color;c.fillRect(0,0,w,h);weather(c,w,h,n)})
 const granite=grain('#c9c2af'),chalk=grain('#e4d7bf'),iron=0x3b494b,white=0xf8f2e9
 const ao=new T.MeshBasicMaterial({map:canvas(128,128,c=>{
   let g=c.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#201810a0');g.addColorStop(.55,'#29201152');g.addColorStop(1,'#29201100');c.fillStyle=g;c.fillRect(0,0,128,128)
 }),transparent:true,depthWrite:false})
 const shade=(x,z,w,d,y=.014)=>face(x,y,z,w,d,ao,0,-PI/2)
 const finishes=createFinishes(scene,canvas)
 const plazaTiles=finishes.surface('NS_CourtPaving',repeat(groundTexture(),50/9.6,30/9.6),.88,.0041)
 frontPaving(add,plazaTiles,repeat(grain('#989289'),10,10))
 // Fragments of the school frontage, with their actual rooflines.
 function elevation(x0,x1,z,points,bot=512){
  const px=.027,top=Math.min(...points.map(p=>p[1]))
  const tex=canvas(x1-x0,bot-top,c=>{
   c.translate(-x0,-top);c.beginPath();c.moveTo(x0,bot)
   for(let [x,y] of points)c.lineTo(x,y)
   c.lineTo(x1,bot);c.closePath();c.clip();streetFacade(c,x0,x1,top,bot)
  })
  face(((x0+x1)*.5-1095)*px,(512-(bot+top)/2)*px,z,(x1-x0)*px,(bot-top)*px,new T.MeshBasicMaterial({map:tex,alphaTest:.45}))
 }
 elevation(0,839,-33.6,[[0,295],[150,295],[136,3],[295,2],[294,48],[420,48],[501,86],[505,200],[511,133],[825,135],[825,197],[839,197]])
 elevation(825,1054,-35.95,[[825,45],[1041,49],[1054,76]],241)
 elevation(1315,2190,-33.6,[[1315,224],[1336,224],[1336,144],[1396,115],[1397,80],[1421,80],[1421,108],[1706,117],[1706,169],[1802,166],[1803,221],[1843,215],[1843,178],[1987,173],[1987,149],[2190,154]])
 const storefront=unlit(windowPane(canvas)),sideShop=unlit(windowPane(canvas,1))
 box(0,3.31,-37.7,15,6.62,3,chalk)
 for(let i=-2;i<=2;i++){
  face(i*2.92,1.56,-36.14,2.76,3.12,i%2?sideShop:storefront)
  box(i*2.92+1.45,1.67,-36.1,.22,3.34,.38,granite)
  box(i*2.92,3.11,-35.95,2.92,.09,.68,0x658571)
 }
 const banner=canvas(1536,84,(c,w,h)=>{
  c.fillStyle='#a53736';c.fillRect(0,0,w,h)
  c.fillStyle='#f6ebcc';c.textAlign='center';c.font='bold 44px Microsoft YaHei'
  c.fillText('走 进 校 园　 心 怀 梦 想　　 走 出 校 园　 一 路 阳 光',w/2,58)
 })
 face(0,3.57,-36.12,14.6,.71,banner)
 box(0,6.56,-36.2,15,.24,1.3,0x947965)
 box(0,.03,-34.9,15,.06,2.36,granite)
 face(0,gateLevel+.012,-19.49,13.98,1.16,repeat(grain('#85807b'),10,1),0,-PI/2)
 // Set the sign and flag line above the open glass doors.
 const trim=0xe6cba6
 for(let y of [13.13,13.37])box(-19.53,y,0,.82,.19,32.3,trim)
 box(-19.93,13.73,0,.35,.64,31.8,chalk)
 box(-18.62,4.31,entry,2.3,1.36,8.57,trim)
 face(-17.46,4.31,entry,8.56,1.36,canvas(1536,244,(c,w,h)=>{
  c.fillStyle='#dfc9ab';c.fillRect(0,0,w,h)
  signText(c,'综　合　楼',w/2,h/2,1030,162,'#513522')
 }),PI/2)
 box(-18.62,3.6,entry,2.39,.09,8.69,granite)
 box(-19.1,.07,entry,1.27,.14,5.2,granite)
 for(let i=-2;i<=2;i++){
  let z=entry-i*1.52
  pole(-17.73,6.18,z,.033,2.46,0xd2d4d1)
  flags.push({matrix:new T.Matrix4().makeRotationY(1.17).setPosition(-17.73,7.35,z),color:[0xffca15,0xda3031,0xee2526,0xd92737,0x2691cb][i+2]})
 }
 const garden=createGarden(scene)
 function planter(x,z,w,d,h){
  box(x,.117,z,w,.234,d,granite);garden.hedge(x,z,w-.23,d-.23,h,0x83a733,.232)
  block(x,z,w,d);shade(x,z,w*1.35+.95,d*1.33+.92)
 }
 for(let s of [-1,1]){
  if(s<0)planter(17.4*s,1.5,1.58,12.4,.75)
  if(s<0)for(let z of [-2,2,6])garden.bush(17.42*s,z,.87,z===2?0x516e24:0x593038)
  if(s<0)for(const [x,z,h] of [[-17.49,6.25,7.56],[-17.32,-1.91,6.6]]){
   garden.tree(x,z,h);block(x,z,.6,.6);shade(x,z,3.5,3.5)
  }
  for(let [x,z] of [[9.72,-9.54],[16.04,7.7]]){
   x*=s
   block(x,z,.25,.25)
  }
  // Park benches.
  for(let z of (s>0?[]:[-4.5,6.36])){
   const x=s*15.9
   for(let b of [-1,1]){
    box(x,.224,z+b*.83,.48,.45,.092,iron)
    box(x+s*.22,.63,z+b*.83,.06,.74,.059,iron)
   }
   for(let i=-1;i<=1;i++){
    box(x+i*.176,.474,z,.16,.075,2.22,0xb47a4e)
    box(x+s*.186,.785+i*.135,z,.069,.122,2.22,0xaf7042)
   }
   shade(x,z,1.39,3.1);block(x,z,.54,2.22)
  }
 }
 const helpers={finishes,scene,aerial,time,box,face,pole,add,block,shade,canvas,repeat,grain,material,garden,flags}
 courtGear(helpers)
 const updateGate=entrance(helpers)
 gateCourt(helpers)
 garden.finish();yard(helpers);garden.finish();grounds(helpers);garden.finish()
 teaching(helpers);stairwells(helpers);sports(placeSports(helpers));garden.finish();terrain(helpers)
 garden.finish()
 // Bulletin boards.
 for(const x of [-10.54,10.54]){
  const bulletin=canvas(960,307,(c,w,h)=>{
   const sport=x>0
   c.fillStyle=sport?'#bbdfdc':'#fbdbcb';c.fillRect(0,0,w,h)
   c.fillStyle=sport?'#ffbd54':'#f4754b';c.beginPath();c.arc(771,132,90,0,2*PI);c.fill()
   for(let j=0;j<3;j++){
    c.fillStyle=['#6da998','#307169','#13565c'][j]
    c.beginPath();c.moveTo(0,h)
    for(let i=0;i<=w;i+=4)c.lineTo(i,248-70*(i/w)**4+26*j+19*Math.cos(i*.018+j)+9*Math.sin(i*.023+j))
    c.lineTo(w,h);c.fill()
   }
   c.fillStyle='#1a4445';c.font='bold 66px Microsoft YaHei';c.fillText(sport?'每天运动一小时':'读万卷书  行万里路',49,174)
   c.font='bold 28px Microsoft YaHei';c.fillText('校 园 风 采    /    '+(sport?'阳 光 体 育':'书 香 校 园'),53,79)
  })
  const base=laneY(x)
  box(x,base+1.56,-15.53,3.4,1.16,.15,iron)
  face(x,base+1.56,-15.44,3.3,1.056,bulletin)
  box(x,base+2.18,-15.53,3.63,.11,.53,granite)
  for(let s of [-1,1]){
   const a=x+s*1.47,h=base+1.22-laneY(a)
   pole(a,laneY(a)+h/2,-15.53,.055,h,iron)
  }
  block(x,-15.53,3.4,.15)
 }
 block(33,60.5,1.9,14.6)
 // The west assemblies own their solid meshes. Their contact shadows
 // still go through shade() and must enter the final shared batch.
 westCampus({...helpers,plazaTiles})
 const building=annex(helpers)
 finish();makeFlags(scene,flags,time)
 garden.finish()
 const roomDetail=classroom(helpers)
 finishes.apply()
 const visibility=staticVisibility(scene)
 const lawn=window.CAMPUS_PBR?.files?.tufts&&createGrass(scene,time)
 function allowed(x,z,reference,eyeTop){
  if(annexZone(x,z,reference))return building.allowed(x,z,reference,eyeTop)
  // The front openings are cut out of the building's rectangular ground blocker.
  const inWell=reference>=2.65 && Math.abs(x)<30.7 && z>21.36 && z<32
  if(inWell||reference>=5.9 && Math.abs(x)<30.7 && z>=19.6 && z<cliff.crest+.34){
   const floor=schoolFloor(x,z,reference)
   return floor!==null&&Math.abs(floor-reference)<.21&&(eyeTop==null||clearsStairCeiling(z,floor,eyeTop))
  }
  if(x*x+z*z<4.91**2)return false
  const inGate=z>=-29&&z<=gateZ+.46&&Math.abs(x)<5.32
  const plaza=x>=-19.07&&x<=26.1&&z>=gateZ+.4&&z<=8.1&&!(x>20.35&&z>5.95)
  const parking=x>=25.95&&x<=64.53&&z>=-17.43&&z<=5.95
  const stairs=Math.abs(x)<4.64&&z>8&&z<=14.43
  const ramp=x>=20.96&&x<=27.04&&z>=5.6&&z<=14.45
  // The lane stays at classroom level. The rock face separates it from the lawn.
  const corridor=x>=-34.39&&x<=cliff.maxX-.34&&z>=14.32&&z<=cliff.foot-.31
  const bend=x>=31.62&&x<=40.62&&z>=14.56&&z<=19.64
  const treeSlope=x>=34.3&&x<=39.3&&z>=19.55&&z<=40.34
  const lawn=x>=-34.39&&x<=cliff.maxX-.34&&z>=cliff.crest+.34&&z<=67.26
  const summit=x>=31.86&&x<=APRON_X+.5&&z>=40.32&&z<=67.26
  const field=x>=APRON_X+.32&&x<APRON_X+49.64&&z>=south+.36&&z<=south+99.64
  const west=westAccess(x,z)
  if(!(west??(inGate||plaza||parking||stairs||ramp||corridor||bend||treeSlope||lawn||summit||field)))return false
  return !solid.some(([a,b,c,d])=>x>a-.31&&x<c+.31&&z>b-.31&&z<d+.31)
 }
 return {allowed,useTrees:garden.useTrees,fixtures:finishes.fixtures,height:(x,z,reference)=>
   ((annexZone(x,z,reference)||onPorch(x,z))?annexFloor(x,z,reference):null)??passageHeight(x,z,LOWER)??schoolFloor(x,z,reference)??height(x,z),
  animate(t,camera,quality,shadows,size=quality==='low'?1024:quality==='high'?4096:2048,reflected=false){
   time.value=t
   if(sun.shadow.mapSize.x!==size){
    sun.shadow.mapSize.set(size,size)
     sun.shadow.normalBias=size>=8192?.014:.026
     sun.shadow.bias=size>=8192?-.000032:-.000067
    sun.shadow.map?.dispose();sun.shadow.map=null
    shadows.needsUpdate=true
   }
   const {x,z}=camera.position
   updateGate(x,z)
   roomDetail(camera.position,shadows.needsUpdate)
   visibility(camera,shadows.needsUpdate||reflected)
   building.detail(camera.position,shadows.needsUpdate)
   garden.update(camera,quality,shadows.needsUpdate||reflected,t)
   lawn?.(camera,quality)
  }}
}
