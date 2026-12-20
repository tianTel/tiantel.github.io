import * as T from 'three'
import {STAIR_CENTERS,WELL_HALF,stairs} from './stair-layout.js'

// Shared UVs keep the finishes and Chinese lettering intact in the GLB.
const floorTile=[0,0,512,384],green=[512,0,512,384],white=[576,512,448,192]
const tread=[0,384,512,80],riser=[0,464,512,48],paint=[512,384,512,128]
const number=i=>[192*i,512,192,192]
const tileStrip=w=>[512,0,Math.round(w/.198)*512/24,384]
function stairAtlas(canvas){
 return canvas(1024,1024,c=>{
  let seed=2468
  const noise=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  function wash([x,y,w,h],stops,across=false){
   const g=c.createLinearGradient(x,y,across?x+w:x,across?y:y+h)
   for(const [at,tint] of stops)g.addColorStop(at,tint)
   c.fillStyle=g;c.fillRect(x,y,w,h)
  }
  c.fillStyle='#d4d3c7';c.fillRect(0,0,512,512)
  const chips=['#efece1','#bdbeb7','#a5aca7','#919695','#fffcee','#ccc0b5']
  for(let i=0;i<26500;i++){
   c.fillStyle=chips[i%chips.length]
   c.fillRect(noise()*509,noise()*509,.45+noise()*1.65,.5+noise()*1.8)
  }
  c.fillStyle='#797c775e'
  for(let i=1;i<4;i++){
   c.fillRect(i*128,0,1.3,384);c.fillRect(0,i*96,512,1)
  }
  const edges=[[0,'#1b282e68'],[.04,'#20303316'],[.18,'#20303300'],[.82,'#20303300'],[.96,'#20303316'],[1,'#1b282e68']]
  wash(floorTile,edges,true)
  wash(tread,edges,true)
  wash(tread,[[0,'#1729307c'],[.31,'#2435430d'],[.91,'#fff3d723'],[1,'#fffbe79a']])
  wash(riser,[[0,'#14262c98'],[.32,'#24354346'],[.9,'#2435432d'],[1,'#14262c65']])
  wash(paint,[[0,'#b2b8b5'],[.16,'#ebece4'],[.5,'#fffdf1'],[.9,'#e9ede7'],[1,'#b8c4bf']])
  wash(paint,edges,true)
  for(const [x,y,w,h] of [white,green]){
   const tiled=y!==0,dx=w/(tiled?28:24),dy=h/6
   c.fillStyle=tiled?'#a6afb1':'#749895';c.fillRect(x,y,w,h)
   for(let j=0;j<6;j++)for(let i=0;i<w/dx;i++){
    const u=x+dx*i+1,v=y+j*dy+1
    c.fillStyle=tiled?'#e4e6e3':'#b1d3c8'
    c.fillRect(u,v,dx-1.4,dy-1.6)
    c.fillStyle='rgba(255,255,255,'+noise()*.26+')'
    c.fillRect(u,v,dx-1.4,dy-1.6)
    c.fillStyle='#ffffff78';c.fillRect(u,v,dx-2,1)
   }
  }
  wash(green,[[0,'#153f5385'],[.04,'#102c3700'],[.21,'#ffffff38'],[.7,'#ffffff00'],[1,'#1c34475e']])
  wash([768,768,256,128],[[0,'#a4bdc7'],[.25,'#f0fff9'],[.68,'#d6ece8'],[1,'#98bcab']])
  for(let x=769;x<1024;x+=3){
   c.fillStyle='rgba(255,255,255,'+noise()*.55+')';c.fillRect(x,768,1.5,128)
  }
  c.textAlign='center';c.textBaseline='middle'
  const type='"Microsoft YaHei", "Noto Sans CJK SC", sans-serif'
  for(let i=0;i<3;i++){
   const x=192*i
   c.fillStyle='#225270';c.fillRect(x,512,192,192)
   c.fillStyle='#327f98';c.fillRect(x,638,192,66)
   c.fillStyle='#fff';c.font='bold 98px '+type;c.fillText((1+i)+'F',x+96,580)
   c.font='bold 34px '+type;c.fillText('一二三'[i]+' 楼',x+96,671)
   c.strokeStyle='#e7f3f4';c.lineWidth=2;c.strokeRect(x+7,519,178,178)
  }
  function arrow(x,y,s){
   c.save();c.translate(x,y);c.scale(s,s)
   c.strokeStyle='#fff';c.lineWidth=7;c.beginPath()
   c.moveTo(-18,18);c.lineTo(18,-18);c.lineTo(-12,-18);c.moveTo(18,-18);c.lineTo(18,12)
   c.stroke();c.restore()
  }
  c.fillStyle='#225775';c.fillRect(0,704,768,96)
  c.strokeStyle='#83b4c8';c.strokeRect(6,710,756,84)
  c.fillStyle='#fff';c.font='bold 50px '+type;c.fillText('教 学 楼',384,753)
  c.font='bold 41px '+type
  c.fillText('二 楼',143,753);c.fillText('三 楼',625,753)
  arrow(60,752,-1);arrow(708,752,1)
  c.fillStyle='#297361';c.fillRect(0,800,768,96)
  c.fillStyle='#fff';c.font='bold 47px '+type;c.fillText('林 荫 道       ↑       操 场',384,849)
  c.fillStyle='#20546e';c.fillRect(768,704,256,64)
  c.fillStyle='#fff';c.font='bold 33px '+type;c.fillText('二楼走廊  ↑',896,737)
  c.fillStyle='#20546e';c.fillRect(0,896,1024,128)
  c.fillStyle='#fff';c.font='bold 60px '+type
  c.fillText('二楼 · 三楼',208,961);arrow(442,960,1.35)
  c.fillText('一楼',660,961);c.fillText('三楼',876,961)
  arrow(563,960,-1.35);arrow(973,960,1.35)
  c.fillStyle='#86b8c4';c.fillRect(766,920,4,80)
 })
}

export function stairwells({box,pole,add,canvas,finishes}){
 const atlas=finishes.stair(stairAtlas(canvas)),alloy=finishes.steel
 const blue=0x346176,metal=0x94a1a4,stone=0xb7b6af,plaster=0xe2e5df
 const {first,lowLanding,second,landing,third,turn:start,end,innerCount:count}=stairs
 const run=start-end,half=WELL_HALF,lift=third-landing,rise=lift/count,depth=run/count
 const hall=(22+end)/2,span=end-22,mid=(start+end)/2,roof=13.372,back=31.82
 const PI=Math.PI,railOffset=.094
 const trim=(x,y,z,w,h,d,m)=>box(x,y,z,w,h,d,m,0,false)
 function panel(x,y,z,w,h,[u,v,a,b],ry=0,rx=0,slope=0,topSlope=slope){
  const g=new T.PlaneGeometry(w,h)
  const {position:p,uv}=g.attributes
  for(let i=0;i<4;i++){
   p.setY(i,p.getY(i)+p.getX(i)*(p.getY(i)>0?topSlope:slope))
   uv.setXY(i,(u+2+(a-4)*uv.getX(i))/1024,1-(v+2+(b-4)*(1-uv.getY(i)))/1024)
  }
  add(g,atlas,x,y,z,ry,rx,false)
 }
 const paving=(x,y,z,w,d)=>panel(x,y+.005,z,w,d,floorTile,0,-PI/2)
 function runner(x,y0,y1){
  const rail=new T.CylinderGeometry(.035,.035,Math.hypot(run,y1-y0),12)
  rail.rotateX(Math.atan2(-run,y1-y0))
  add(rail,alloy,x,(y0+y1)/2,mid,0,0,false)
 }
 function bend(x,y,z,dir){
  const arc=new T.TorusGeometry(railOffset,.035,9,16,PI)
  add(arc,alloy,x,y+1,z,0,dir*PI/2,false)
 }
 function fixture(x,ceiling,z){
  trim(x,ceiling-.039,z,1.29,.072,.232,0xb0b6b6)
  for(const side of [-1,1]){
   const tube=new T.CylinderGeometry(.029,.029,1.17,10).rotateZ(PI/2)
   add(tube,finishes.light,x,ceiling-.089,z+side*.055,0,0,false)
   trim(x+side*.598,ceiling-.081,z,.042,.069,.194,0xd1d2cf)
  }
 }
 function sideWall(cx,s,y,z,w,ceiling,sloped=false){
  const turn=-s*PI/2,slope=sloped?-lift/run:0
  const side=inset=>cx+s*(half-inset)
  const bottom=sloped&&s<0?-rise:0,kick=sloped?.12+rise:.12
  panel(side(.01),y+.57+bottom/2,z,w,1.14-bottom,tileStrip(w),turn,0,slope)
  panel(side(.008),(ceiling+y+1.14)/2,z,w,ceiling-y-1.14,paint,turn,0,slope,ceiling===roof?0:slope)
  for(const [dy,h,col] of [[1.15,.055,blue],[bottom+kick/2,kick,0x657479]]){
   if(!sloped)trim(side(.021),y+dy,z,.042,h,w,col)
   else{
    const g=new T.PlaneGeometry(w,h),p=g.attributes.position
    for(let i=0;i<4;i++)p.setY(i,p.getY(i)+p.getX(i)*slope)
    add(g,col,side(.026),y+dy,z,turn,0,false)
   }
  }
 }
 function flight(cx,s,level,upper){
  const width=half-.028,x=cx+s*(half-width/2),y1=level+s*lift
  const topMid=(level+y1)/2
  sideWall(cx,s,topMid,mid,run,upper?roof:topMid+third-second-.22,true)
  // The underside is a continuous inclined soffit. Keep it thin above the
  // matching flight one storey below, including at the edge of the hall.
  if(upper)panel(x,topMid-.225,mid,width,Math.hypot(run,lift),paint,0,Math.atan2(run,-s*lift))
  for(let j=0;j<count;j++){
   const top=level+s*rise*(j+1),z=start-depth*(j+.5)
   const g=new T.BoxGeometry(width,1,depth),p=g.attributes.position
   for(let k=0;k<p.count;k++){
    const underside=level+s*(start-z-p.getZ(k))*lift/run-.22
    p.setY(k,p.getY(k)>0?top:underside)
   }
   g.computeVertexNormals()
   add(g,plaster,x,0,z)
   panel(x,top+.005,z,width,depth,tread,s<0?PI:0,-PI/2)
   // Both flights use the same tread convention as schoolFloor. The first
   // drop on the downhill side belongs to the edge of the half-landing.
   const edge=start-depth*j
   panel(x,top-s*rise/2,edge+s*.004,width,rise,riser,s<0?PI:0)
   const nose=top+(s<0?rise:0)
   trim(x,nose+.008,edge-s*.04,width-.09,.006,.038,0x535f62)
   if(j===0||j===count-1)trim(x,nose+.008,edge-s*.078,width-.09,.006,.021,0xe3b452)
  }
  runner(cx+s*(half-.115),level+.94,y1+.94)
  for(let j=0;j<=3;j++)
   trim(cx+s*(half-.066),level+.94+s*lift*j/3,start-run*j/3,.132,.036,.04,metal)
  const center=cx+s*railOffset
  runner(center,level+1,y1+1)
  for(let j=0;j<=2*count;j++){
   const z=start-depth*j/2,top=level+s*rise*j/2+1
   const foot=level+s*rise*Math.min(count,Math.floor(j/2)+1)-.028,h=top-foot
   if(j%6===0||j===2*count)pole(center,top-h/2,z,.026,h,metal)
   else trim(center,top-h/2,z,.019,h,.019,blue)
  }
 }
 // Continue the terrazzo onto the open galleries, with expansion joints.
 for(const floor of [second,third]){
  for(let j=0;j<20;j++){
   const x=(j-9.5)*3.05
   paving(x,floor,20.949,3.05,2.102)
   if(j)trim(x-1.525,floor+.007,20.949,.012,.002,2.102,0x969d99)
  }
  for(const z of [20.008,21.85])trim(0,floor+.007,z,61,.002,.037,0x818e8e)
 }
 for(const cx of STAIR_CENTERS){
  // The ground slab continues below the stairs, but only the negative-X
  // half at the foot of the first flight is tall enough for an entrance.
  paving(cx,first,(end+back)/2,2*half,back-end)
  trim(cx,roof+.033,27,2*half,.066,9.98,plaster)
  const floors=[first,second,third]
  floors.forEach((y,i)=>{
   const ceiling=i===2?roof:floors[i+1]-.22
   if(i)box(cx,y-.11,hall,2*half,.22,span,plaster)
   paving(cx,y,hall,2*half,span)
   panel(cx,ceiling-.005,hall,2*half,span,paint,0,PI/2)
   trim(cx,y+.008,22.08,2*half,.006,.042,metal)
   fixture(cx,ceiling,24.05)
   for(const s of [-1,1]){
    sideWall(cx,s,y,hall,span,ceiling)
    if(i)panel(cx+s*(half-.03),y+1.88,23.1,.59,.59,number(i),-s*PI/2)
   }
  })
  for(const level of [lowLanding,landing]){
   const upper=level===landing,bound=upper?32:back
   const ceiling=upper?roof:landing-.22
   box(cx,level-.11,(start+bound)/2,2*half,.22,bound-start,stone)
   paving(cx,level,(start+bound)/2,2*half,bound-start)
   const front=upper?end:start
   panel(cx,ceiling-.005,(front+back)/2,2*half,back-front,paint,0,PI/2)
   fixture(cx,ceiling,upper?29.55:30.75)
   for(const s of [-1,1]){
    flight(cx,s,level,upper)
    sideWall(cx,s,level,(start+back)/2,back-start,ceiling)
    panel(cx+s*(half-.03),level+1.88,30.93,.59,.59,number((upper?1:0)+(s>0?1:0)),-s*PI/2)
   }
   bend(cx,level,start,1)
  }
  bend(cx,second,end,-1)
  // Under the first return flight only, screen off the low storage void.
  const x=cx+half/2,h=second-first-.22
  box(x,first+h/2,end+.045,half,h,.09,plaster)
  panel(x,first+.57,end-.008,half,1.14,tileStrip(half),PI)
  panel(x,first+(h+1.14)/2,end-.008,half,h-1.14,paint,PI)
  trim(x,first+1.15,end-.023,half,.055,.046,blue)
  trim(x,first+.06,end-.018,half,.12,.036,0x657479)
  panel(x,first+2.12,end-.035,.75,.75,number(0),PI)
  panel(x,first+1.46,end-.035,1.46,.365,[0,896,512,128],PI)
  const partition=new T.BoxGeometry(.09,1,run),p=partition.attributes.position
  const partitionTop=lowLanding+lift/2-.12
  for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)>0?partitionTop-lift*p.getZ(i)/run:first)
  partition.computeVertexNormals()
  add(partition,plaster,cx+.054,0,mid)
  panel(cx+.004,(first+partitionTop)/2,mid,run,partitionTop-first,paint,-PI/2,0,0,-lift/run)
  // At 2F both flights are open. Keep the wayfinding panel above jump height.
  trim(cx,second+2.94,end-.25,1.79,.458,.064,metal)
  panel(cx,second+2.94,end-.288,1.75,.434,[512,896,512,128],PI)
  panel(cx,second+2.94,end-.212,1.75,.434,[768,704,256,64])
  for(const s of [-1,1])trim(cx+s*.64,second+3.23,end-.25,.025,.16,.025,metal)

  // Ribbed glazing above the lower landing, below the garden doorway.
  panel(cx,lowLanding+.57,back-.009,2*half,1.14,tileStrip(2*half),PI)
  trim(cx,lowLanding+1.15,back-.021,2*half,.055,.042,blue)
  trim(cx,lowLanding+.06,back-.021,2*half,.12,.042,0x657479)
  panel(cx,lowLanding+2.22,back-.008,2*half,2.16,paint,PI)
  trim(cx,lowLanding+2.08,back-.041,2.59,1.4,.064,metal)
  panel(cx,lowLanding+2.08,back-.08,2.5,1.31,[768,768,256,128],PI)
  for(let j=-1;j<=1;j++)trim(cx+j*.625,lowLanding+2.08,back-.1,.043,1.33,.058,plaster)
  trim(cx,lowLanding+2.39,back-.116,2.52,.046,.048,plaster)
  trim(cx,lowLanding+1.36,back-.114,2.72,.074,.228,plaster)

  // Rear opening faces the garden. The outside flight meets the sill at z=32.
  const pier=half-1.2
  for(const s of [-1,1]){
   const x=cx+s*(1.2+pier/2)
   box(x,9.92,31.91,pier,7.04,.18,plaster)
   for(let j=0;j<4;j++)panel(x,7.28+j*1.76,32.016,pier,1.76,[576,512,144,192])
   panel(x,landing+.57,31.815,pier,1.14,tileStrip(pier),PI)
   trim(x,landing+1.15,31.801,pier,.055,.036,blue)
   trim(cx+s*1.251,9.605,31.963,.102,2.89,.31,blue)
   trim(cx+s*1.305,9.605,32.088,.016,2.89,.044,metal)
  }
  box(cx,7.28,31.91,2.4,1.76,.18,plaster)
  box(cx,12.245,31.91,2.4,2.39,.18,plaster)
  panel(cx,7.28,32.016,2.4,1.76,[576,512,384,192])
  panel(cx,12.245,32.016,2.4,2.39,white)
  trim(cx,11.102,31.963,2.604,.104,.31,blue)
  trim(cx,11.442,32.053,2.81,.393,.091,metal)
  panel(cx,11.442,32.101,2.78,.348,[0,704,768,96])
  panel(cx,11.406,31.805,2.14,.268,[0,800,768,96],PI)
  // On 3F the opposite half looks down the stair void.
  const guard=new T.CylinderGeometry(.035,.035,half+railOffset,12).rotateZ(PI/2)
  add(guard,alloy,cx-(half-railOffset)/2,third+1,end,0,0,false)
  trim(cx-half/2,third+.125,end,half,.04,.04,blue)
  for(const dx of [.04,half/2,half-.04])pole(cx-dx,third+.5,end,.027,1,metal)
  for(let j=0;j<14;j++)trim(cx-half+(j+.5)*half/14,third+.55,end,.023,.89,.023,blue)
 }
}
