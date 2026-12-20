import * as T from 'three'
import {room} from './room-layout.js'
import {textbooks} from './textbooks.js'

// The classroom faces +X. From a seated student's perspective +Z is right.
const PI=Math.PI,Y=room.floor
const covers=[0xa6413b,0x2b7b94,0x4a6b9d,0x789245,0x9281ac,0xb87c3b,0x368175,0x35609b]
const serial=i=>[(i%4)*256,Math.floor(i/4)*64,256,64]
const spread=i=>[i*512,952,512,360]
const drawer=[0,1320,380,170],sleeve=[383,1320,58,210],schedule=[448,1320,304,210]
function stamps(canvas,random){
 return canvas(1024,1536,c=>{
  const font='"Microsoft YaHei",sans-serif'
  function cell([x,y,w,h],base,draw){
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,w,h);c.clip()
   c.fillStyle=base;c.fillRect(0,0,w,h)
   c.textAlign='center';c.textBaseline='middle';draw(w,h)
   c.restore()
  }
  function enamel(w,h){
   const g=c.createLinearGradient(0,0,0,h)
   for(const [t,col] of [[0,'#777e77'],[.16,'#acb1a4'],[.93,'#c1c5b6'],[1,'#939e99']])g.addColorStop(t,col)
   c.fillStyle=g;c.fillRect(0,0,w,h)
  }
  function bolt(x,y,r){
   for(const [dy,color] of [[1,'#eef2e9'],[-1,'#606964'],[0,'#343e3d']]){
    c.fillStyle=color;c.beginPath();c.arc(x,y+dy,r,0,2*PI);c.fill()
   }
  }
  for(let i=0;i<48;i++)cell(serial(i),'#bcc1b2',(w,h)=>{
   enamel(w,h)
   c.fillStyle='#9f3830';c.font='bold 31px '+font;c.fillText('南 中',87,36)
   c.font='bold 36px Arial';c.fillText(String(i+1).padStart(2,'0'),161,36)
   for(let k=0;k<120;k++){
    c.fillStyle='#bac0ac94';c.fillRect(52+random()*129,14+random()*38,.7+random()*2,1)
   }
   for(let x of [11,245])for(let y of [15,49])bolt(x,y,2)
  })
  cell(drawer,'#c1c7b9',(w,h)=>{
   enamel(w,h)
   for(let i=0;i<7;i++)for(let j=0;j<2;j++)bolt(45+i*48,87+j*31,6)
   for(let x of [18,w-18])for(let y of [24,h-24])bolt(x,y,4)
   c.fillStyle='#9ca398';c.fillRect(26,50,328,4);c.fillStyle='#e3e6d9';c.fillRect(26,54,328,2)
  })
  cell(sleeve,'#a6aea4',()=>{
   for(let j=0;j<5;j++)bolt(29,28+36*j,6)
   c.fillStyle='#ced3c6';c.fillRect(5,0,3,210)
  })
  for(let i=0;i<2;i++)cell(spread(i),'#fffbee',()=>{
   for(const x of [0,256]){
    c.fillStyle='#42707c';c.font='bold 15px '+font
    c.fillText(i?(x?'勾股定理':'数学笔记'):(x?'写作练习':'六月随笔'),x+128,29)
    c.fillStyle='#bd5c4c';c.fillRect(x+19,47,218,1.8)
    for(let r=0;r<16;r++){
     const y=67+17*r
     c.fillStyle='#8eb1bd';c.fillRect(x+19,y,218,1)
     if(r>9||r%3===2)continue
     c.fillStyle='#435b67b0'
     for(let j=0;j<12+r%3;j++){
      const u=x+27+j*12
      for(let k=0;k<5;k++)c.fillRect(u+random()*7,y-random()*8-2,1.7+random()*3,1.8)
     }
    }
    c.strokeStyle='#35629a';c.lineWidth=2;c.beginPath()
    if(i){
     c.moveTo(x+80,272);c.lineTo(x+80,210);c.lineTo(x+169,272);c.closePath();c.stroke()
     c.font='italic 13px Georgia';c.fillStyle='#35629a';c.fillText('a² + b² = c²',x+125,305)
    }
   }
   const fold=c.createLinearGradient(220,0,292,0)
   fold.addColorStop(0,'#79654b00');fold.addColorStop(.5,'#6a564482');fold.addColorStop(1,'#79654b00')
   c.fillStyle=fold;c.fillRect(220,0,72,360)
  })
  cell(schedule,'#f9f8ee',(w,h)=>{
   c.fillStyle='#436766';c.font='bold 20px '+font;c.fillText('课 程 表',w/2,20)
   c.strokeStyle='#779187';c.lineWidth=1.3;c.font='12px '+font
   const items=['语文','数学','英语','美术','音乐','地理','历史','物理','体育','生物']
   for(let j=0;j<8;j++)for(let i=0;i<6;i++){
    const x=14+i*46,y=37+j*20
    c.strokeRect(x,y,46,20)
    c.fillText(!j?(i?'星期'+'一二三四五'[i-1]:''):!i?j:items[(i*17+j*3)%10],x+23,y+10)
   }
  })
 })
}

function veneer(canvas,random){
 return canvas(512,512,(c,w,h)=>{
  c.fillStyle='#eec156';c.fillRect(0,0,w,h)
  for(let i=0;i<1200;i++){
   const y=random()*h,f=.006+random()*.013,a=2+random()*4
   c.strokeStyle=i%3?'#8f4a1110':'#fff2a923';c.lineWidth=.4+random()*1.2
   c.beginPath()
   for(let x=0;x<=w;x+=8)c.lineTo(x,y+Math.sin(x*f+y*.04)*a+Math.sin(x*.022)*2+random()*.7)
   c.stroke()
  }
  for(let j=0;j<90;j++){
   const x=random()*w,y=random()*h
   c.strokeStyle=j%3?'#7d503228':'#fff6cf73';c.lineWidth=.9
   c.beginPath();c.moveTo(x,y);c.lineTo(x+random()*17,y+random()*9-4);c.stroke()
  }
 })
}

// Three chamfered profiles keep the edge highlights under grazing sunlight.
// Separate face vertices retain a crisp bevel and grain on the cut edges.
function board(depth,width,thick,corner,tone){
 const pos=[],uv=[],color=[],indices=[]
 const d=depth/2,w=width/2,h=thick/2,b=Math.min(.004,thick/4)
 function rim(inset,y){
  const x=d-inset,z=w-inset,r=corner-.55*inset
  return [[x,y,z-r],[x-r,y,z],[-x+r,y,z],[-x,y,z-r],[-x,y,-z+r],[-x+r,y,-z],[x-r,y,-z],[x,y,-z+r]]
 }
 function patch(points,light,side=false){
  const offset=pos.length/3
  points.forEach(([x,y,z],i)=>{
   pos.push(x,y,z);color.push(light*tone,light*tone,light*tone)
   if(side)uv.push(i<2?.05:.95,.55+y*6)
   else uv.push(.5+.47*z/w,.5+.47*x/d)
   if(i>1)indices.push(offset,offset+i-1,offset+i)
  })
 }
 const rings=[rim(b,-h),rim(0,-h+b),rim(0,h-b),rim(b,h)]
 patch(rings[0],.57);patch(rings[3].slice().reverse(),1)
 for(let r=0;r<3;r++)for(let i=0;i<8;i++){
  const j=(i+1)%8
  patch([rings[r][i],rings[r+1][i],rings[r+1][j],rings[r][j]],[.56,.79,1.06][r],true)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.setIndex(indices);g.computeVertexNormals()
 return g
}

export function furniture({box,pole,add,canvas,finishes}){
 const book=textbooks(add,canvas)
 let seed=628
 const rand=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
 const wood=finishes.surface('NS_DeskWood',veneer(canvas,rand),.48,.002)
 wood.vertexColors=true
 const steel=new T.MeshStandardMaterial({name:'NS_DeskSteel',vertexColors:true,metalness:.23,roughness:.46,envMapIntensity:.44})
 const print=new T.MeshStandardMaterial({name:'NS_DeskPrint',map:stamps(canvas,rand),roughness:.71,envMapIntensity:.28})
 const enamel=0xb3b9ad,shadow=0x78847d,shoe=0x40506a
 function bar(x,y,z,a,h,b,color=enamel,tilt=0){
  const g=new T.BoxGeometry(a,h,b).rotateZ(tilt),tint=new T.Color(color)
  const colors=new Float32Array(g.attributes.position.count*3)
  for(let i=0;i<colors.length;i+=3)tint.toArray(colors,i)
  g.setAttribute('color',new T.BufferAttribute(colors,3))
  add(g,steel,x,Y+y,z)
 }
 function part(x,y,z,d,h,w,color,rot=0){box(x,Y+y,z,d,h,w,color,rot)}
 function label(cell,x,y,z,w,h,yaw,flat=false,open=false){
  const [u,v,a,b]=cell
  const g=new T.PlaneGeometry(w,h,open?12:1,1)
  const {uv,position:p}=g.attributes
  for(let i=0;i<uv.count;i++){
   const t=uv.getX(i),s=uv.getY(i)
   if(open)p.setZ(i,.012*Math.sin(2*PI*Math.abs(t-.5)))
   uv.setXY(i,(u+2+t*(a-4))/1024,1-(v+2+(1-s)*(b-4))/1536)
  }
  if(open)g.computeVertexNormals()
  add(g,print,x,Y+y,z,yaw,flat?-PI/2:0,false)
 }

 function desk(x,z,id){
  add(board(.46,.68,.032,.014,.87+.15*rand()),wood,x,Y+.734,z)
  // Deep, open cubby facing the pupil, with stamped steel cheeks.
  bar(x,.544,z,.398,.018,.613,shadow)
  bar(x+.19,.63,z,.018,.171,.614)
  label(serial(id),x+.2,.631,z,.60,.16,PI/2)
  for(const s of [-1,1]){
   const leg=z+.286*s
   bar(x,.632,z+s*.303,.398,.172,.016)
   label(drawer,x,.632,z+s*.312,.382,.168,s>0?0:PI)
   bar(x,.292,leg,.074,.51,.042)
   bar(x,.414,leg,.084,.242,.053,0x919f97)
   label(sleeve,x,.416,leg+s*.0275,.064,.228,s>0?0:PI)
   bar(x,.045,leg,.409,.046,.046)
   for(const e of [-1,1])part(x+e*.188,.036,leg,.052,.072,.055,shoe)
  }
  bar(x+.093,.176,z,.034,.028,.575,shadow)
  // Brace the raised footrest against each telescoping leg.
  for(const s of [-1,1])bar(x+.044,.176,z+s*.28,.103,.028,.027,shadow)
  if(id%3!==0){
   const k=z+(rand()-.5)*.19
   part(x-.036,.574,k,.27,.042,.20,0xc8c2a6)
   book(id%8,x-.044,Y+.595,k,-.022)
  }
 }
 function chair(x,z){
  add(board(.378,.387,.022,.028,.83),wood,x,Y+.436,z)
  add(board(.138,.393,.018,.022,.87).rotateZ(PI/2+.11),wood,x-.193,Y+.675,z)
  for(const s of [-1,1]){
   const leg=z+s*.155
   bar(x,.033,leg,.384,.029,.033)
   for(const e of [-1,1])part(x+e*.181,.024,leg,.041,.048,.041,shoe)
   bar(x+.135,.226,leg,.028,.376,.028,enamel,.12)
   bar(x-.167,.387,leg,.026,.678,.027,enamel,.11)
   bar(x,.411,leg,.342,.027,.03,shadow)
   part(x-.212,.672,leg,.018,.018,.018,0x6e7979)
  }
  bar(x-.15,.221,z,.029,.026,.325,shadow)
 }

 const contact=new T.MeshBasicMaterial({name:'NS_DeskContact',map:canvas(128,128,c=>{
  for(let j=0;j<18;j++){
   c.fillStyle='#2319130b';c.fillRect(j+1,j+1,126-2*j,126-2*j)
  }
 }),transparent:true,depthWrite:false})
 function soft(x,y,z,d,w,angle=0){
  add(new T.PlaneGeometry(d,w),contact,x+.004,Y+y+.0007,z-.008,angle,-PI/2,false)
 }
 function pile(x,y,z,count,baseAngle=0){
  soft(x,y,z,.308,.23)
  const first=Math.floor(rand()*8)
  for(let i=0;i<count;i++){
   const a=baseAngle+(rand()-.5)*.145
   const px=x+(rand()-.5)*.015,pz=z+(rand()-.5)*.01
   y+=book((first+3*i)%8,px,Y+y,pz,a)
  }
 }
 function pair(x,z,first){
  // Left and right as seen from the seat. Leave space for a pen and the desk rim.
  for(const s of [-1,1]){
   const px=x+s*.008,pz=z+s*.106,a=s>0?-.043:.029
   soft(px,.75,pz,.299,.224,a)
   book(first+Number(s>0),px,Y+.75,pz,a)
  }
  const a=.125
  function pen(start,end,radius,col){
   const dx=(start+end)/2
   const g=new T.CylinderGeometry(radius,radius,end-start,10).rotateZ(-PI/2)
   add(g,col,x-.025+dx*Math.cos(a),Y+.756,z+.267-dx*Math.sin(a),a)
  }
  pen(-.073,.046,.005,0x223545)
  pen(-.075,-.071,.0052,0xa2bcc5)
  pen(.046,.079,.006,0x35628b)
  pen(.045,.048,.0062,0xb2bcc0)
  part(x+.03,.762,z+.26,.041,.002,.0025,0x9daab3,a)
 }
 function notebook(x,y,z,i,a){
  soft(x,y,z,.295,.412,a)
  part(x,y+.006,z,.25,.012,.366,0xece7d7,a)
  part(x,y+.001,z,.255,.002,.373,covers[i%8],a)
  label(spread(i%2),x,y+.013,z,.368,.252,a-PI/2,true,true)
  if(i%3!==0){
   const px=x+.167,pz=z+.026
   const pen=i%2?0x335c8a:0x383e48
   const cyl=(x,z,r,h,col)=>add(new T.CylinderGeometry(r,r,h,7),col,x,Y+y+.006,z,.16,PI/2,false)
   cyl(px,pz,.005,.126,pen);cyl(px+.008,pz+.05,.006,.04,0x6682aa)
   cyl(px-.011,pz-.067,.0035,.01,0xc1b9a2)
  }
 }
 function pouch(x,z,i){
  soft(x,.75,z,.094,.222)
  const col=[0x45747b,0x36517a,0xcd8b80,0x657269][i%4]
  part(x,.772,z,.067,.044,.191,col)
  part(x,.79,z,.052,.016,.172,col)
  part(x,.799,z,.007,.003,.163,0x403e3c)
  part(x,.802,z+.058,.013,.003,.028,0xddcbb2)
 }
 const columns=room.centres
 for(let row=0;row<6;row++)columns.forEach((z,col)=>{
  const x=-2.12+row*1.16,id=(5-row)*8+col
  desk(x,z,id)
  chair(x-.48,z)
  if(row===0&&col%2===1)return pair(x,z,[4,2,6,0][(col-1)/2])
  if(row===3&&col===3)return pair(x,z,0)
  const choice=rand(),side=id%3===1?-1:1
  if(choice<.65)pile(x+.052,.75,z+side*.21,1+Math.floor(4*rand()))
  if(choice>.39&&choice<.84)notebook(x-.048,.75,z-side*.11,id,(rand()-.5)*.10)
  if(choice<.31||choice>.90)pouch(x+.109,z-side*.162,id)
 })

 // Pale sage teacher's cabinet, enamel doors, timetable, books and chalk box.
 const x=5.58,z=27,green=0xa9bea6
 bar(x,.058,z,.552,.116,1.55,0x697c72)
 bar(x,.523,z,.603,.827,1.618,green)
 for(let s of [-1,1]){
  bar(x-.307,.519,z+s*.395,.022,.747,.777,0x9cb299)
  bar(x+.304,.515,z+s*.399,.018,.755,.765,0xb0c1aa)
  bar(x+.33,.746,z+s*.053,.033,.115,.015,0x60716e)
  for(let j=0;j<4;j++)part(x-.32,.248+j*.039,z+s*.474,.006,.012,.315,0x71867b)
 }
 bar(x,.94,z,.632,.024,1.663,0x809983)
 add(board(.66,1.7,.038,.013,.9),wood,x,Y+.971,z)
 label(schedule,x-.323,.671,z,.426,.294,-PI/2)
 for(let dx of [-.179,.179])part(x-.324,.816,z+dx,.006,.016,.065,0xe0cfaa)
 pile(x-.051,.99,z+.598,5,PI)
 notebook(x+.036,.99,z-.713,5,PI+.06)
 part(x+.14,1.019,z-.463,.102,.058,.164,0x278882)
 part(x+.14,1.05,z-.463,.108,.013,.171,0xf3ebce)
 pole(x-.081,Y+1.06,z-.456,.046,.14,0x576163,.054)
 for(let i=0;i<7;i++){
  const a=i*PI*2/7
  pole(x-.081+.032*Math.cos(a),Y+1.135+rand()*.022,z-.456+.032*Math.sin(a),.005,.135,covers[i])
 }
}

