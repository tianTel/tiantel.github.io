import {bulletin} from './campus-art.js'
import {portico,schoolName} from './portico.js'
import {scans} from './scans.js'
import * as T from 'three'
import {room} from './room-layout.js'
import {STAIR_CENTERS,WELL_HALF,stairs} from './stair-layout.js'
import {axis,linkHalf} from './annex-layout.js'

// The court is at -Z. In the frontal photograph the left wing is at +X.
export function teaching({box,face,pole,add,block,shade,canvas,repeat,flags,finishes}){
 const Y=2.88, H=3.52, PI=Math.PI
 const wall=0xe1e6e8, ivory=0xf5f7f5, sill=0xa7b3ba, steel=0x788b94
 const eave=0x90482b, post=0xa45654, frame=0xd1dbdd, dark=0x324552
 const B=(x,y,z,w,h,d,m,cast=true)=>box(x,Y+y,z,w,h,d,m,0,cast)
 // Map each face of a beam in metres. Continuous UVs keep stains the same
 // size on thin fascia, soffits, pillars and parapets.
 function plaster(x,y,z,w,h,d){
  const geo=new T.BoxGeometry(w,h,d)
  const {position:p,normal:n,uv}=geo.attributes
  for(let k=0;k<p.count;k++){
   const X=x+p.getX(k),a=y+p.getY(k),Z=z+p.getZ(k)
   const nx=n.getX(k),ny=n.getY(k),nz=n.getZ(k)
   uv.setXY(k,(nx?-nx*Z:ny?X:nz*X)/3,(ny?-ny*Z:a)/3)
  }
  add(geo,scans.concrete,x,Y+y,z)
 }
 const F=(x,y,z,w,h,m,angle=PI)=>face(x,Y+y,z,w,h,m,angle)
 const masonry=canvas(384,448,(c,w,h)=>{
  c.fillStyle='#afbac3';c.fillRect(0,0,w,h)
  for(let j=0;j<h;j+=32)for(let i=0;i<w;i+=8){
   c.fillStyle=['#e5ebef','#edf0ed','#e9eced'][(j/32+i/8*5)%3]
   c.fillRect(i+.5,j+1,7.5,30.8)
  }
  for(let y=0;y<h;y+=128){
   c.fillStyle='#697c86';c.fillRect(0,y,w,2)
   c.fillStyle='#fff';c.fillRect(0,y+2,w,1)
  }
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#16283e77');g.addColorStop(.28,'#22385126')
  g.addColorStop(.89,'#18283406');g.addColorStop(1,'#2d343d3d')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 const courses=finishes.wall(repeat(masonry,20,1))
 const rear=finishes.wall(repeat(masonry.clone(),10,1))
 const side=finishes.wall(repeat(masonry.clone(),3,1))

 const details=new T.MeshBasicMaterial({map:bulletin(canvas,'校园风采')})
 function atlasPanel(mat,index,cols,rows,x,y,z,w,h,angle=PI){
  const geo=new T.PlaneGeometry(w,h), uv=geo.attributes.uv
  for(let j=0;j<uv.count;j++)uv.setXY(j,(index%cols+.008+.984*uv.getX(j))/cols,
   (rows-1-Math.floor(index/cols)+.008+.984*uv.getY(j))/rows)
  add(geo,mat,x,Y+y,z,angle,0,false)
 }

 // Alternate glazing, shaded jambs and thin bars at a higher texel density
 // than the oblique reference allows. Share the atlas across the rear facade.
 const glazing=finishes.glass(canvas(1024,512,c=>{
  for(let i=0;i<8;i++){
   c.save();c.translate(i%4*256,i<4?0:256)
   const tall=i>=4
   const g=c.createLinearGradient(14,0,91,253)
   g.addColorStop(0,'#162635');g.addColorStop(.24,tall?'#345371':'#38434a')
   g.addColorStop(.78,['#53728a','#3b5967','#4a5c6f','#465155'][i%4]);g.addColorStop(1,'#243944')
   c.fillStyle=g;c.fillRect(0,0,256,256)
   c.fillStyle='#afc4b562'
   const curtain=[.18,.56,0,.94][i%4]
   for(let x=9;x<curtain*244;x+=5){
    c.globalAlpha=.75+.25*Math.sin(x*.26);c.fillRect(x,65,5,181)
   }
   c.globalAlpha=1
   const shade=c.createLinearGradient(0,0,0,58)
   shade.addColorStop(0,'#172134b0');shade.addColorStop(1,'#182e3600')
   c.fillStyle=shade;c.fillRect(0,0,256,58)
   c.strokeStyle='#d4dee0';c.lineWidth=7;c.strokeRect(4,4,248,248)
   c.fillStyle='#c9d2d4'
   for(const x of [64,128,192])c.fillRect(x-2,0,4,256)
   c.fillRect(0,58,256,5)
   if(!tall){
    c.fillStyle='#30394880';for(let x=10;x<250;x+=14)c.fillRect(x+2,7,3,241)
    c.fillStyle='#c1c9cc';for(let x=10;x<250;x+=14)c.fillRect(x,7,2,241)
    c.fillRect(0,161,256,2)
   }
   c.restore()
  }
 }))
 const airFan=canvas(320,200,(c,w,h)=>{
  c.fillStyle='#dfe0da';c.fillRect(0,0,w,h)
  c.fillStyle='#677277';c.beginPath();c.arc(108,100,84,0,Math.PI*2);c.fill()
  c.strokeStyle='#d6d8d2';c.lineWidth=3
  for(let i=10;i<88;i+=6){c.beginPath();c.arc(108,100,i,0,Math.PI*2);c.stroke()}
  c.fillStyle='#bebdb8';c.fillRect(106,16,5,168);c.fillRect(24,98,168,5);c.fillRect(214,0,2,h)
  c.fillStyle='#608aa2';c.fillRect(238,31,58,17)
 })
 // Glass stays behind the metalwork. The folds, soft daylight and shadows
 // at the reveals are baked once, leaving the specular response to the sky.
 const frontGlass=finishes.glass(canvas(1024,1024,c=>{
  for(let i=0;i<4;i++){
   c.save();c.translate(i%2*512,Math.floor(i/2)*512)
   c.beginPath();c.rect(0,0,512,512);c.clip()
   const sky=c.createLinearGradient(0,0,70,512)
   sky.addColorStop(0,'#1b303d');sky.addColorStop(.38,'#58788a')
   sky.addColorStop(.65,'#435f6a');sky.addColorStop(1,'#233942')
   c.fillStyle=sky;c.fillRect(0,0,512,512)
   c.fillStyle='#152f3e85';c.fillRect(0,142,512,19);c.fillRect(0,415,512,54)
   for(const x of [73,312,422])c.fillRect(x+i*17,115,9,352)
   const split=[24,97,182,10][i]
   for(let k=0;k<512;k++){
    if(k>split&&k<[409,454,308,512][i])continue
    const v=119+23*Math.sin(k*.23)+10*Math.sin(k*.48)+5*Math.cos(k*.04)
    c.fillStyle='rgb('+v+','+(v+22)+','+(v+17)+')'
    c.fillRect(k,109,1,361+4*Math.sin(k*.26))
   }
   const sheen=c.createLinearGradient(0,130,485,245)
   for(const [t,color] of [[0,'#abd5f831'],[.32,'#ccebf811'],[.33,'#ccebf829'],[.59,'#ccebf81f'],[.6,'#d7ecf701'],[1,'#93bada24']])
    sheen.addColorStop(t,color)
   c.fillStyle=sheen;c.fillRect(0,0,512,512)
   for(const [x,y,u,v] of [[0,0,0,94],[0,113,0,171],[0,0,44,0],[512,0,471,0],[0,512,0,462]]){
    const g=c.createLinearGradient(x,y,u,v)
    g.addColorStop(0,'#0b1a28dd');g.addColorStop(1,'#0b192500')
    c.fillStyle=g;c.fillRect(0,y===113?113:0,512,512)
   }
   c.restore()
  }
 }))
 glazing.name=frontGlass.name='NS_ClassWindow'
 const paint=new T.MeshStandardMaterial({metalness:.21,roughness:.42,map:canvas(256,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w*.3,h)
  for(const [t,color] of [[0,'#345371'],[.36,'#749ab4'],[.82,'#6289a5'],[1,'#4f6e87']])g.addColorStop(t,color)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(const y of [19,276]){
   c.strokeStyle='#344e6488';c.lineWidth=5;c.strokeRect(24,y,208,215)
   c.strokeStyle='#c9e3ed70';c.lineWidth=2;c.strokeRect(27,y+3,208,215)
  }
  c.strokeStyle='#233a50a0';c.lineWidth=8;c.strokeRect(0,0,w,h)
 })})
 const plaque=new T.MeshBasicMaterial({map:canvas(256,108,(c,w,h)=>{
  c.fillStyle='#236e99';c.fillRect(0,0,w,h)
  c.fillStyle='#60b2ca';c.fillRect(0,h-13,w,13)
  c.fillStyle='#f4fafc';c.font='bold 60px "Microsoft YaHei", sans-serif'
  c.textAlign='center';c.textBaseline='middle';c.fillText('教 室',w/2,49)
 })})
 function classroom(x,y,w,h,door,index){
  const base=y-h/2,top=y+h/2,inner=w-.124
  const part=(dx,dy,z,a,b,d,m)=>B(x+dx,base+dy,z,a,b,d,m,false)
  // The tiled recess is 20 cm deep. Rubber seals and sliding sashes are
  // stepped forward from the glazing plane, clear of the external grille.
  part(0,h/2,22.17,w,h,.053,dark)
  for(const s of [-1,1])part(s*(w/2-.031),h/2,22.1,.062,h,.13,frame)
  for(const edge of [.029,h-.029])part(0,edge,22.1,inner,.058,.13,frame)
  const transom=door ? .405 : h*.22
  part(0,h-transom,22.074,inner,.058,.107,frame)
  if(!door){
   atlasPanel(frontGlass,index,2,2,x,y,22.137,inner-.012,h-.124)
   for(const s of [-1,1])part(s*inner*.25,h/2,22.103,.037,h-.116,.066,frame)
   part(0,h/2,22.084,.05,h-.116,.081,ivory)
   if(y<H){
    const bars=Math.round(w/.14)
    for(let k=1;k<bars;k++)part(w*(k/bars-.5),h/2,21.962,.018,h,.022,0xa5b0b4)
    for(const dy of [.026,h*.45,h*.51,h-.026])part(0,dy,21.943,w,.026,.026,steel)
    for(const s of [-1,1])part(s*(w/2-.015),h/2,21.982,.03,h,.111,steel)
   }else{
    part(0,h*.47,22.025,inner,.032,.043,ivory)
    part(.044,h*.51,21.998,.027,.16,.028,steel)
   }
   part(0,-.034,21.984,w+.15,.068,.432,sill)
   part(0,-.013,21.772,w+.13,.018,.016,ivory)
   return
  }
  atlasPanel(frontGlass,3,2,2,x,top-transom/2-.013,22.137,inner-.015,transom-.094)
  const leaf=h-transom-.102
  part(0,.061+leaf/2,22.111,inner-.017,leaf,.06,paint)
  part(0,1.614,22.067,inner*.66,.668,.047,dark)
  atlasPanel(frontGlass,3,2,2,x,base+1.614,22.039,inner*.63,.62)
  part(0,1.614,22.026,.03,.62,.028,steel)
  part(0,.153,22.073,inner-.025,.175,.025,finishes.steel)
  part(-inner*.409,.995,22.062,.077,.245,.046,finishes.steel)
  part(-inner*.409,1.036,22.004,.03,.03,.087,dark)
  part(-inner*.34,1.036,21.951,.163,.032,.035,finishes.steel)
  part(-inner*.409,.927,22.032,.016,.032,.016,dark)
  for(const a of [.27,1.78])part(inner*.488,a,22.064,.026,.122,.045,finishes.steel)
  part(w/2+.282,2.27,21.948,.406,.185,.081,steel)
  F(x+w/2+.282,base+2.27,21.903,.387,.165,plaque)
 }
 // All three levels share the same two stair openings. Only the ground
 // storey has a continuous rear wall behind the first return landing.
 const floorHeight=3*H
 const limits=[-30.5,...STAIR_CENTERS.flatMap(c=>[c-WELL_HALF,c+WELL_HALF]),30.5].sort((a,b)=>a-b)
 const bays=[]
 for(let i=0;i<limits.length;i+=2){
  const a=limits[i], b=limits[i+1]
  bays.push([a,b])
  if(a<room.back&&b>room.front){
   // Hollow out the entire 2F classroom bay, keeping both neighbouring rooms.
   for(const [l,r] of [[a,room.back],[room.front,b]])B((l+r)/2,floorHeight/2,27.1,r-l,floorHeight,9.8,wall)
   for(const y of [H/2,2.5*H])B((room.back+room.front)/2,y,27.1,room.front-room.back,H,9.8,wall)
  }else B((a+b)/2,floorHeight/2,27.1,b-a,floorHeight,9.8,wall)
 }
 for(const c of STAIR_CENTERS)B(c,H/2,31.91,2*WELL_HALF,H,.18,wall)
 B(0,floorHeight+H/2,27.1,30.5,H,9.8,wall)
 B(0,.115,32.06,61,.23,.14,sill)
 const outsideRoom=bays.flatMap(([a,b])=>a<room.back&&b>room.front?[[a,room.back],[room.front,b]]:[[a,b]])
 // Keep the tile courses aligned with the original 61 m facade. A plane
 // facing the courtyard has its local +X pointing toward world -X.
 function tiledBay(a,b,y,front,lo=0,hi=H,z=front?21.985:32.014){
  const geo=new T.PlaneGeometry(b-a,hi-lo),uv=geo.attributes.uv
  const offset=front?30.5-b:30.5+a
  for(let i=0;i<uv.count;i++)uv.setXY(i,(offset+(b-a)*uv.getX(i))/61,(lo+(hi-lo)*uv.getY(i))/H)
  add(geo,front?courses:rear,(a+b)/2,Y+y+(lo+hi)/2,z,front?PI:0,0,false)
 }
 // Build the outer 20 cm of the facade around each recessed opening. The
 // base course ends at each door jamb, including both new 1F stair portals.
 function frontBay(a,b,y,openings){
  function strip(l,r,lo=0,hi=H){
   if(r<=l||hi<=lo)return
   B((l+r)/2,y+(lo+hi)/2,22.1,r-l,hi-lo,.2,wall)
   tiledBay(l,r,y,true,lo,hi)
   if(!y&&!lo)B((l+r)/2,.1,21.88,r-l,.2,.25,sill,false)
  }
  let edge=a
  for(const [x,w,lo,hi,variant] of openings){
   if(x<=a||x>=b)continue
   const l=x-w/2,r=x+w/2
   strip(edge,l)
   strip(l,r,0,lo)
   strip(l,r,hi,H)
   classroom(x,y+(lo+hi)/2,w,hi-lo,!lo,variant)
   edge=r
  }
  strip(edge,b)
 }
 for(let level=0;level<4;level++){
  const y=level*H, count=level===3?10:20, span=count*3.05
  const openings=level?[]:[[-5.88,1.23,.69,2.61,1],[-3.136,2.143,.685,2.589,2],[3.136,2.143,.685,2.589,2]]
  if(level===1||level===2){
   for(const [a,b] of (level===1?outsideRoom:bays))tiledBay(a,b,y,false)
   for(const c of STAIR_CENTERS)for(const s of [-1,1]){
    B(c+s*(WELL_HALF+.085),y+H/2,21.938,.17,H,.14,ivory)
   }
  }else tiledBay(-span/2,span/2,y,false)
  for(let s of [-1,1]){
   F(s*(span/2+.012),y+H/2,27,10,H,side,s*PI/2)
   for(let z of [24.6,28.55]){
    const outer=span/2
    atlasPanel(frontGlass,(level+(z>26?1:0))%4,2,2,s*(outer+.036),y+1.78,z,1.42,1.87,s*PI/2)
    for(const v of [-1,1]){
     B(s*(outer+.078),y+1.78,z+v*.728,.11,1.95,.066,frame,false)
     B(s*(outer+.078),y+1.78+v*.946,z,.11,.063,1.43,frame,false)
    }
    for(let k=-5;k<=5;k++)B(s*(outer+.146),y+1.78,z+k*.127,.022,1.86,.019,steel,false)
    for(const b of [1.38,2.28])B(s*(outer+.165),y+b,z,.021,.032,1.46,ivory,false)
    B(s*(outer+.072),y+1.78,z,.064,1.86,.048,frame,false)
    B(s*(span/2+.11),y+.83,z,.23,.075,1.56,sill,false)
   }
  }
  for(let i=0;i<count;i++){
   const x=(i-(count-1)/2)*3.05
   if(level===1&&x>room.back-1.32&&x<room.front+1.32)continue
   const inWell=level<3&&STAIR_CENTERS.some(c=>Math.abs(x-c)<WELL_HALF+1.31)
   if(!inWell&&(level||Math.abs(x)>9)){
    const door=(i+(count===10?1:0))%3===0
    openings.push(door?[x,1.19,0,2.61,3]:[x,1.86,.77,2.7,(i+level)%4])
   }
   if(level&&inWell)continue
   const tall=level===3||level===2&&Math.abs(x)<15.25
   const w=tall?2.42:1.68, h=tall?2.14:1.78
   B(x,y+1.86,32.05,w+.11,h+.105,.12,frame,false)
   atlasPanel(glazing,(tall?4:0)+((i*3+Math.floor(i/4)+level)%4),4,2,x,y+1.86,32.123,w,h,0)
   for(const s of [-1,1])B(x+s*(w*.5+.02),y+1.86,32.117,.054,h+.12,.096,ivory,false)
   if(!tall){
    // Stand the protective grille off the glass so that bars cast real shadows.
    for(let k=-6;k<=6;k++)B(x+k*.127,y+1.86,32.211,.017,h,.021,0xbfc9c8,false)
    for(const b of [1.07,1.79,2.65])B(x,y+b,32.219,w,.025,.023,frame,false)
   }
   B(x,y+1.85-h/2,32.15,w+.18,.085,.32,ivory,false)
   B(x,y+1.86,32.149,.046,h,.042,frame,false)
   B(x,y+2.35,32.149,w,.046,.042,frame,false)
   if(level>0&&((i+level)%3===0||level===3&&i%2===0)){
    B(x+.12,y+.46,32.29,.86,.55,.45,ivory)
    F(x+.12,y+.46,32.528,.853,.54,airFan,0)
    for(const s of [-1,1]){
     const bx=x+.12+s*.31
     B(bx,y+.143,32.31,.041,.062,.58,steel,false)
     B(bx,y+.316,32.048,.049,.49,.06,steel,false)
     B(bx,y+.173,32.402,.082,.034,.077,dark,false)
    }
    // Recessed fan hub, ventilation slots, service cover and insulated lines.
    for(let k=0;k<9;k++)B(x+.556,y+.278+k*.044,32.29,.019,.012,.276,steel,false)
    for(const radius of [.093,.177,.223])
     add(new T.TorusGeometry(radius,.005,4,24),frame,x-.019,Y+y+.46,32.545,0,0,false)
    add(new T.CylinderGeometry(.054,.054,.035,16),sill,x-.019,Y+y+.46,32.547,0,PI/2,false)
    const pipe=new T.CatmullRomCurve3([[.54,.3,.29],[.66,.3,.29],[.7,.59,.25],[.7,.68,.02]].map(([a,b,d])=>new T.Vector3(a,b,d)))
    add(new T.TubeGeometry(pipe,10,.026,6),ivory,x,Y+y,32,0,0,false)
   }
  }
  openings.sort((a,b)=>a[0]-b[0])
  for(const [a,b] of level===3?[[-span/2,span/2]]:level===1?outsideRoom:bays)frontBay(a,b,y,openings)
  for(let s of [-1,1]){
   for(let i=1;i<=(level===3?1:2);i++){
    // Shift the drainpipe beside the stair door for its entire height.
    const x=s*(i*12.2-.04)
    const obstructs=STAIR_CENTERS.some(c=>Math.abs(x-c)<WELL_HALF+.074)
    const axis=obstructs?x-s*3.05:x
    pole(axis,Y+y+H/2,32.17,.074,H,frame)
    for(const b of [.27,2.48]){
     pole(axis,Y+y+b,32.17,.085,.051,steel)
     B(axis,y+b,32.07,.081,.073,.14,steel,false)
    }
    pole(axis,Y+y+.14,32.17,.082,.128,ivory)
   }
  }
 }
 // Match the deep teal stair trim. A single sign texture is legible from
 // the court, with a stepped pictogram and an upward direction arrow.
 const stairSign=new T.MeshBasicMaterial({map:canvas(1024,128,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  g.addColorStop(0,'#164154');g.addColorStop(.4,'#1e5f70');g.addColorStop(1,'#16485b')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  c.strokeStyle='#89b6bd';c.lineWidth=2;c.strokeRect(7,7,w-14,h-14)
  c.fillStyle='#f6ffff';c.strokeStyle='#f6ffff';c.lineWidth=8
  c.beginPath();c.moveTo(176,101)
  for(let i=0;i<4;i++){c.lineTo(176+21*(i+1),101-16*i);c.lineTo(176+21*(i+1),85-16*i)}
  c.lineTo(276,37);c.stroke()
  c.beginPath();c.moveTo(180,74);c.lineTo(227,27);c.lineTo(195,27)
  c.moveTo(227,27);c.lineTo(227,59);c.stroke()
  c.textAlign='center';c.textBaseline='middle'
  c.font='bold 72px "Microsoft YaHei", sans-serif';c.fillText('楼 梯',408,67)
  c.fillStyle='#99c3c8';c.fillRect(540,29,3,70)
  c.fillStyle='#fff';c.font='bold 79px Arial, sans-serif';c.fillText('2F / 3F',719,67)
 })})
 for(const cx of STAIR_CENTERS){
  const span=2*WELL_HALF
  for(const s of [-1,1]){
   const x=cx+s*(WELL_HALF+.128)
   B(x,1.602,21.865,.256,3.204,.27,ivory)
   tiledBay(x-.123,x+.123,0,true,.19,3.195,21.721)
   B(x,.095,21.844,.256,.19,.31,steel,false)
   B(cx+s*(WELL_HALF+.023),1.42,21.716,.046,2.46,.068,finishes.steel,false)
   B(cx+s*(WELL_HALF+.054),1.42,21.708,.016,2.46,.038,0x265366,false)
  }
  // All fittings are above the 2.65 m opening or outside its clear width.
  B(cx,3.18,21.885,span,.165,.23,ivory,false)
  B(cx,2.9,21.823,span+.12,.49,.35,0x203f4b)
  F(cx,2.9,21.639,span+.086,.467,stairSign)
  B(cx,2.664,21.677,span+.13,.028,.081,finishes.steel,false)
  for(const s of [-1,1])B(cx+s*1.02,2.656,21.815,1.68,.012,.099,finishes.light,false)
 }

 portico({box,add,block,shade,canvas,repeat,finishes},Y)
 const rules=canvas(512,256,(c,w,h)=>{
  c.fillStyle='#e8f2e5';c.fillRect(0,0,w,h)
  c.strokeStyle='#428279';c.lineWidth=8;c.strokeRect(4,4,w-8,h-8)
  c.fillStyle='#24545a';c.textAlign='center';c.font='bold 45px KaiTi,serif'
  c.fillText('在家做个好孩子',w/2,99);c.fillText('在校做个好学生',w/2,177)
  c.fillStyle='#4f9e992b'
  for(let i=0;i<16;i++){c.beginPath();c.arc(i*37,h,26+16*Math.sin(i),0,7);c.fill()}
 })
 B(-12.07,2.324,21.943,1.436,.743,.09,steel)
 F(-12.07,2.324,21.892,1.38,.69,rules)
 // Anchor the case to the inside return wall. The old facade at this
 // location was removed when the through stair was opened.
 {
  const wallX=Math.min(...STAIR_CENTERS)+WELL_HALF-.01,z=(22+stairs.end)/2
  B(wallX-.04,1.78,z,.084,1.05,2.72,dark,false)
  F(wallX-.086,1.78,z,2.64,.97,details,-PI/2)
  for(const s of [-1,1]){
   B(wallX-.091,1.78,z+s*2.72/6,.016,.98,.02,frame,false)
   B(wallX-.081,1.78+s*.509,z,.026,.021,2.71,finishes.steel,false)
  }
 }
 {
  const x=7.385,w=4.19,h=1.54
  B(x,1.55,21.91,w,h,.17,dark)
  F(x,1.55,21.81,w-.08,h-.08,details)
  for(const a of [-1,1])B(x+a*w/6,1.55,21.793,.023,h-.06,.022,frame,false)
 }

 // The projecting slabs each have a tiled parapet and thin tubular rails.
 const motto=[
  ['自强不息与时俱进','厚德载物惟美尚信'],
  ['实事求是知行合一','上善若水和谐共进'],
  ['勤磨砺求卓越','长智慧向未来']
 ]
 function fascia(text,length){
  const width=Math.round(96*length)
  return new T.MeshBasicMaterial({map:canvas(width,112,(c,w,h)=>{
   c.fillStyle='#b7c2cb';c.fillRect(0,0,w,h)
   for(let j=0;j<h;j+=28){
    c.fillStyle='#d0d8df';c.fillRect(0,j+1,w,27)
   }
   c.fillStyle='#7e8994';c.fillRect(0,h-3,w,3);c.fillRect(0,1,w,2)
   c.textAlign='center';c.textBaseline='middle'
   c.font='bold 70px SimSun, serif'
   for(let i=0;i<text.length;i++){
    const x=(i+.5)*w/text.length
    c.fillStyle='#dce3e8';c.fillRect(x-39,12,78,78)
    c.strokeStyle='#98a4ad';c.lineWidth=1.5;c.strokeRect(x-39,12,78,78)
    c.fillStyle='#a03a39'
    c.fillText(text[i],x,58)
   }
  })})
 }
 for(let j=0;j<3;j++){
  const y=H*(j+1)
  plaster(0,y-.13,20.8225,61.36,.26,2.355)
  for(let i=-5;i<5;i++)B((i+.5)*6.066,y-.296,20.72,1.105,.062,.164,finishes.light,false)
  for(const z of [19.68,19.77])B(0,y-.265,z,61.36,.021,.024,0x778188,false)
  B(0,y-.238,21.85,60.91,.19,.24,0x8e9aa4,false)
  B(0,y-.275,19.81,61.36,.054,.37,sill,false)
  for(let i=-10;i<=10;i++)B(i*3.033,y-.31,20.935,.165,.21,2.13,wall,false)
  for(let s of [-1,1]){
   const right=s<0, x=s*(j===2?10.25:15.0), len=j===2?10.3:19.8
   const words=motto[j][+right]
   const link=right&&j<2
   const spans=link?[[-30.7,axis-linkHalf],[axis+linkHalf,-5.12]]:[[s*17.91-12.79,s*17.91+12.79]]
   for(const [a,b] of spans){
    const mid=(a+b)/2,d=b-a
    plaster(mid,y+.315,19.78,d,1.015,.225)
    for(let n=0;n<3;n++)B(mid,y-.096+n*.301,19.659,d,.017,.016,sill,false)
    B(mid,y+.84,19.78,d,.055,.29,steel,false)
    if(j<2){
     B(mid,y+1.04,19.78,d,.041,.041,frame,false)
     const count=Math.ceil(d/1.2)
     for(let k=0;k<=count;k++)B(a+.06+k*(d-.12)/count,y+.95,19.78,.03,.2,.03,frame,false)
    }
   }
   const signLength=link?15.22:len
   F(link?-12.91:x,y+.315,19.627,signLength,1.018,fascia(words,signLength))
   B(s*30.56,y+.31,20.95,.22,1.02,2.56,ivory)
  }
  plaster(0,y+.316,19.56,10.27,1.02,.44)
  if(j===1){
   F(0,y+.316,19.332,10.17,1.02,fascia('',10.17))
   schoolName(add,canvas,Y+y+.319)
  }
 }
 B(0,3*H+.125,27.27,61.37,.25,10.79,ivory)
 B(0,3*H+.41,32.35,61.37,.39,.19,frame,false)
 plaster(0,4*H-.09,25.78,31.7,.26,13.2)
 const screen=new T.MeshLambertMaterial({map:repeat(canvas(256,256,(c,w,h)=>{
  c.fillStyle='#e5eef2'
  for(let i=0;i<w;i+=16)c.fillRect(i,0,4,h)
  for(let i=0;i<h;i+=86)c.fillRect(0,i,w,5)
 }),18,1),side:T.DoubleSide,alphaTest:.41})
 F(0,3*H+2.07,19.724,30.56,2.36,screen)
 for(let i=-6;i<=6;i++)B(i*2.54,3*H+2.07,19.79,.065,2.39,.075,ivory,false)
 for(let x of [-5.04,-1.68,1.68,5.04]){
  B(x,8.93,19.185,.415,10.54,.452,post)
  for(const k of [3.94,7.05,10.57,13.94]){
   B(x,k,19.185,.488,.135,.513,0x833636)
   B(x,k+.081,19.185,.461,.035,.49,0xc58058,false)
  }
  B(x,8.93,18.95,.29,10.54,.035,0x8d4548,false)
 }

 // Terracotta barrel tiles and swept, raised tips along both rooflines.
 const terracotta=repeat(canvas(256,128,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,32,0)
  for(const [u,v] of [[0,'#8a3e21'],[.26,'#cb6027'],[.41,'#ffa34f'],[.6,'#ec8839'],[.82,'#a34620'],[1,'#85371b']])g.addColorStop(u,v)
  for(let i=0;i<w;i+=32){c.save();c.translate(i,0);c.fillStyle=g;c.fillRect(0,0,32,h);c.restore()}
  c.fillStyle='#6430174a';for(let y=0;y<h;y+=32)c.fillRect(0,y,w,1)
 }),8,1)
 const roofMat=new T.MeshStandardMaterial({name:'NS_Roof',map:terracotta,roughness:.34,side:T.DoubleSide,envMapIntensity:.55})
 terracotta.repeat.set(1,1)
 const underTile=new T.MeshStandardMaterial({color:0x99502f,side:T.DoubleSide,roughness:.71})
 function roof(cx,y,z,w,dir){
  const count=Math.round(w/.194), cols=count*8, rows=15
  const g=new T.PlaneGeometry(w,1,cols,rows),{position:p,uv}=g.attributes
  for(let i=0;i<p.count;i++){
   const col=i%(cols+1),row=Math.floor(i/(cols+1)),u=col/cols*2-1
   // Pairs of rings along the pitch form the overlapping lips of five courses.
   const v=(Math.floor(row/3)+[0,.55,.969][row%3])/5
   const end=Math.abs(u)**14
   const rib=Math.pow(.5-.5*Math.cos(col*PI/4),1.65)
   const depth=1.06*v**1.36+end*(.31-.11*v)+.064*rib+[.015,.007,0][row%3]
   p.setXYZ(i,dir*u*(w/2-v*.62),depth,dir*v*1.46)
   uv.setXY(i,col/64,v*1.25)
  }
  g.computeVertexNormals()
  add(g,roofMat,cx,Y+y,z)
  for(let k=0;k<count;k++){
   const u=(k+.5)/count*2-1, xx=cx+u*w*.5, yy=Y+y+.016+.31*Math.abs(u)**14
   add(new T.CylinderGeometry(.063,.063,.145,10),0xb75324,xx,yy,z+dir*.04,0,PI/2,false)
   add(new T.CylinderGeometry(.039,.039,.016,8),0xe98538,xx,yy,z-dir*.034,0,PI/2,false)
  }
  const crest=[]
  for(let i=0;i<=40;i++){
   const u=i/20-1
   crest.push(new T.Vector3(u*(w/2-.51),1.14+.24*u**14,dir*1.44))
  }
  add(new T.TubeGeometry(new T.CatmullRomCurve3(crest),48,.091,10),0xaa4d23,cx,Y+y,z)
  B(cx,y+1.013,z+dir*1.457,w-1.05,.084,.059,eave)
  B(cx,y-.058,z+dir*.18,w-.65,.135,.31,ivory)
  // Close both swept verges and the ridge underneath the lowest tile valleys.
  // A rectangular filler would poke through the shallow lower third.
  for(const side of [-1,1,0]){
   const web=new T.PlaneGeometry(1,1,40,1),points=web.attributes.position
   for(let i=0;i<points.count;i++){
    const t=(i%41)/40,v=side?t:1,u=side||2*t-1
    const top=1.06*v**1.36+Math.abs(u)**14*(.31-.11*v)
    points.setXYZ(i,u*(w/2-v*.62-.018),i<41?top-.009:-.025,dir*v*1.46)
   }
   web.computeVertexNormals()
   add(web,underTile,cx,Y+y,z)
  }
  for(let s of [-1,1]){
   B(cx+s*(w/2-.57),y+1.15,z+dir*1.425,.1,.2,.15,eave)
  }
 }
 for(let s of [-1,1]){
  roof(s*10.32,4*H+.015,19.14,11.04,1)
  roof(s*10.32,4*H+.015,32.39,11.04,-1)
 }
 roof(0,4*H+.28,18.36,11.36,1)
 roof(0,4*H+.28,32.6,11.36,-1)
 B(0,4*H+.06,25.52,10.97,.31,14.13,wall)
 B(0,4*H+.39,25.78,30.36,.6,10.17,0x8b736b)

 // Roof tanks visible from the court, with rolled stainless bands.
 const tank=new T.MeshPhongMaterial({color:0x9faeb7,specular:0x7b919d,shininess:46})
 for(const x of [12.35,9.1,6.95]){
  const z=22.1
  B(x,14.83,z,1.28,.15,1.28,steel)
  add(new T.CylinderGeometry(.565,.565,1.71,28),tank,x,Y+15.76,z)
  for(let k=0;k<=6;k++)pole(x,Y+14.94+.275*k,z,.581,.038,finishes.steel)
  pole(x,Y+16.66,z,.58,.1,tank,.34)
  pole(x,Y+16.74,z,.21,.066,steel)
  pole(x+.63,Y+15.52,z,.027,1.46,ivory)
  B(x+.57,16.24,z,.17,.054,.054,ivory)
 }
 plaster(0,3.36,19.06,11.58,.31,6.11)
 for(let k=-8;k<=8;k++){
  B(k*.643,3.13,16.412,.111,.16,.793,ivory)
  B(k*.643,3.129,16.011,.092,.115,.015,sill,false)
 }
 B(0,3.102,16.846,10.14,.29,.54,steel)
 // Stop the raised entrance canopy at the parapet, clear of the 2F walk.
 B(0,3.53,18.7025,10.83,.28,2.155,wall)
 roof(0,3.53,15.95,12.08,1)
 for(let s of [-1,1]){
  for(let i=0;i<3;i++){
   const x=s*(5.9+.6*i),z=15.35,h=5.75+(i===1?.36:0)
   pole(x,Y+h*.5,z,.045,h,frame,.033)
   pole(x,Y+.24,z,.081,.48,steel)
   block(x,z,.16,.16)
   flags.push({matrix:new T.Matrix4().makeRotationY(1.13).setPosition(x,Y+h-.095,z),color:(s>0?[0xe32440,0xf3d324,0xed469f]:[0x3391c7,0xdb2535,0xf5d53a])[i]})
  }
 }
}
