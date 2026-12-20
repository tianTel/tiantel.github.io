import * as T from 'three'
import {flowering} from './flowering.js'

const PI=Math.PI
export function forecourt({box,face,add,canvas,finishes,repeat,garden,shade}){
 let seed=110114
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const steel=finishes.steel
 // Pale, flamed granite. Align the sawn joints and grain to actual metres
 // on the treads, retaining walls and narrow coping, including the ends.
 const grain=canvas(768,512,(c,w,h)=>{
  c.fillStyle='#cdc5b4';c.fillRect(0,0,w,h)
  for(let i=0;i<43000;i++){
   const x=rand()*w,y=rand()*h,r=.6+rand()**5*2.7
   c.fillStyle=['#594a3b5c','#865f3938','#2b303948','#fffffa90','#f9ffe8a0'][i%5]
   c.fillRect(x,y,r,r*.74)
  }
  for(let i=0;i<3;i++)for(let j=0;j<6;j++){
   const x=i*256,y=j*h/6
   c.fillStyle='rgba(75,63,46,'+rand()*.055+')';c.fillRect(x,y,256,h/6)
   c.fillStyle='#776f62';c.fillRect(x,y,1.2,h/6);c.fillRect(x,y,256,1.2)
   c.fillStyle='#f6ecda';c.fillRect(x+1.2,y+1.2,1.1,h/6);c.fillRect(x+1.2,y+1.2,254,1)
  }
 })
 const granite=finishes.surface('NS_StoneCourt',repeat(grain,1,1),.89,.004)
 function slab(x,y,z,w,h,d){
  const g=new T.BoxGeometry(w,h,d),{position:p,normal:n,uv}=g.attributes
  for(let i=0;i<p.count;i++){
   const u=Math.abs(n.getX(i))>.5?z+p.getZ(i):x+p.getX(i)
   const v=Math.abs(n.getY(i))>.5?z+p.getZ(i)-8.24:y+p.getY(i)
   uv.setXY(i,(u+5)/3,(v+.006)/1.92)
  }
  add(g,granite,x,y,z)
 }
 function bar(x,y,z,r,h,across=false){
  const g=new T.CylinderGeometry(r,r,h,across?10:8)
  if(across)g.rotateZ(PI/2)
  add(g,steel,x,y,z,0,0,r>=.035)
 }
 function rail(x,z,w,base,height){
  const n=Math.ceil(w/1.92),span=w/n
  for(let i=0;i<n;i++){
   const a=x+span*((i+.5)-n*.5),r=span*.475
   for(const s of [-1,1]){
    bar(a+s*r,base+(height-.05)/2,z,.022,height-.05)
    bar(a+s*r,base+.034,z,.041,.068)
    bar(a+s*.113,base+height*.45,z,.015,height*.50)
    const g=new T.TorusGeometry(.055,.022,6,6,PI/2).rotateZ(s>0?0:PI/2)
    add(g,steel,a+s*(r-.055),base+height-.055,z,0,0,false)
   }
   bar(a,base+height,z,.022,2*r-.11,true)
   for(const f of [.2,.7])bar(a,base+height*f,z,.016,2*r,true)
  }
 }
 const tile=finishes.wall(repeat(canvas(256,256,(c,w,h)=>{
  c.fillStyle='#978c7f';c.fillRect(0,0,w,h)
  for(let j=0;j<h;j+=16)for(let i=0;i<w;i+=16){
   c.fillStyle=((i*j/256)%5)?'#eae2d9':'#e3ded3';c.fillRect(i+1,j+1,15,15)
  }
 }),15,1))
 // Painted sports silhouettes on the exposed part of each terrace wall.
 function athletes(side){
  const map=canvas(1536,176,(c,w,h)=>{
   c.lineCap=c.lineJoin='round'
   for(let k=0;k<4;k++){
    c.save();c.translate(218+368*k,70);c.rotate([.36,-.2,.23,-.47][k])
    c.fillStyle=c.strokeStyle=['#197542','#da9b21','#4596be','#ad4636'][(k+(side>0?2:0))%4]
    c.beginPath();c.arc(0,-43,13,0,7);c.fill()
    const draw=(r,...pts)=>{c.lineWidth=r;c.beginPath();for(const p of pts)c.lineTo(...p);c.stroke()}
    draw(24,[0,-16],[0,23])
    draw(12,[-9,-15],[-31,-6],[-57,k%2?-32:7])
    draw(12,[9,-16],[33,k%2?1:-28],[51,k%2?-15:-53])
    draw(15,[2,20],[32,15+k*5],[55,48])
    draw(15,[-2,20],[-17,61],[-47,77-k*11])
    if(k===1){c.beginPath();c.arc(-58,-51,12,0,7);c.fill()}
    c.restore()
   }
  })
  face(side*16.07,.48,8.246,6.68,.78,new T.MeshLambertMaterial({map,alphaTest:.45}),PI)
 }
 function notice(s){
  const m=s*9
  const text=s<0?'立 德 树 人　培 根 铸 魂':'重 教 兴 学　国 运 兴 昌'
  const scroll=canvas(1536,256,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,h)
   for(const [t,col] of [[0,'#4895b8'],[.4,'#c6e7ef'],[.7,'#f3f8ed'],[1,'#77b8c9']])g.addColorStop(t,col)
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let i=0;i<3;i++){
    c.fillStyle=['#b8dacc','#85c6c0','#53a7b2'][i]
    c.beginPath();c.moveTo(0,h)
    for(let j=0;j<=w;j+=4)c.lineTo(j,h-45+18*i+Math.sin(j*.025+i)*7+Math.sin(j*.006+4*i)*16+rand()*4)
    c.lineTo(w,h);c.fill()
   }
   c.shadowColor='#ffffff';c.shadowBlur=8
   c.font='bold 108px SimSun,serif';c.textAlign='center';c.fillStyle='#c13127'
   if(s>0)c.fillText(text,w/2,154)
   else{
    c.font='bold 68px SimSun,serif'
    c.fillText('树 师 德',w*.25,103);c.fillText('树 新 风',w*.25,194)
    c.fillText('尊 重 知 识',w*.75,103);c.fillText('尊 重 人 才',w*.75,194)
   }
  })
  // The two sides of the freestanding case have different inscriptions.
  const sheets=s>0?scroll:canvas(1536,256,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,127)
   g.addColorStop(0,'#843923');g.addColorStop(.31,'#a94625');g.addColorStop(.98,'#ebc571')
   c.fillStyle=g;c.fillRect(0,0,w,h);c.textAlign='center'
   for(const i of [0,1]){
    const x=384+768*i
    c.fillStyle='#fff7d5';c.font='bold 29px SimSun'
    c.fillText(i?'聪明出于勤奋　天才在于积累':'学习点亮梦想　勤奋铸就成功',x,33)
    c.fillStyle='#94291c';c.fillRect(x-370,44,740,3)
    c.font='bold 39px Microsoft YaHei';c.fillStyle='#fff4b0'
    c.fillText('社 会 主 义 核 心 价 值 观',x,89)
   }
   const labels='富强 民主 文明 和谐 自由 平等 公正 法治 爱国 敬业 诚信 友善'.split(' ')
   for(let i=0;i<12;i++){
    const x=14+i*126+(i>=6?11:0)
    c.fillStyle='#fff9e9';c.fillRect(x,100,116,148)
    c.strokeStyle='#c77543';c.strokeRect(x+4,104,108,140)
    c.fillStyle='#a8452c';c.font='bold 21px SimSun';c.fillText(labels[i],x+58,130)
    for(let j=0;j<8;j++){
     c.fillStyle=j%2?'#8ab6c6':'#c9debe'
     c.fillRect(x+12+j*12,191-10*Math.sin(i+j*1.9),12,15+10*Math.sin(i+j*1.9))
     c.fillStyle='#75674c';c.fillRect(x+13,142+j*4,66+rand()*26,1.42)
    }
    c.fillStyle='#528498';c.fillRect(x+11,209,94,12)
   }
  })
  box(m,1.17,8.12,7.22,1.25,.16,0x435c5e)
  const glass=finishes.glass(sheets)
  glass.envMapIntensity=.38
  face(m,1.17,8.03,7.14,1.19,glass,PI)
  face(m,1.17,8.21,7.14,1.19,s>0?glass:finishes.glass(scroll))
  for(const dx of [-3.58,0,3.58]){
   bar(m+dx,.94,8.12,.058,1.88)
   bar(m+dx,.083,8.12,.098,.158)
   for(const z of [8.013,8.223])box(m+dx,1.17,z,.036,1.24,.035,steel,0,false)
  }
  for(const y of [.56,1.79])box(m,y,8.12,7.33,.055,.247,steel)
  // Folded stainless cap and turned-down lip.
  for(let j=0;j<4;j++)add(new T.BoxGeometry(7.54,.034,.171),steel,m,1.91-.034*(j-1.5)**2,8.12+.16*(j-1.5),0,.39*(j-1.5))
  for(const z of [7.809,8.431])bar(m,1.79,z,.032,7.56,true)
 }
 for(let i=0;i<18;i++){
  const h=.16*(i+1),z=8.24+i*.32
  slab(0,h*.5,z+.16,10,h,.32)
  box(0,h-.023,z,10,.046,.051,0xa59d8d)
  for(const dz of [.052,.079])box(0,h+.001,z+dz,9.89,.002,.01,0x877f6f,0,false)
 }
 for(const s of [-1,1]){
  const w=s>0?15.85:14.55,x=s*(5+w/2)
  for(let j=0;j<2;j++){
   const z=9.7+j*2.86,h=.95+.96*j
   slab(x,h/2,z,w,h,2.88)
   face(x,h-.5,z-1.444,w,.94,tile,PI)
   slab(x,h,z-1.365,w+.036,.092,.182)
   box(x,h-.064,z-1.443,w,.018,.019,0x746c62,0,false)
  }
  for(let i=0;i<6;i++){
   // Continuous inclined granite coping along the eighteen risers.
   const h=.48*i+.45,z=8.72+i*.96
   const cheek=new T.BoxGeometry(.34,h,.96),p=cheek.attributes.position
   for(let k=0;k<p.count;k++)if(p.getY(k)>0)p.setY(k,p.getY(k)+p.getZ(k)*.5)
   cheek.computeVertexNormals()
   add(cheek,granite,s*5.16,h*.5,z)
   const cap=new T.BoxGeometry(.396,.077,Math.hypot(.48,.96)-.003).rotateX(-Math.atan(.5))
   add(cap,granite,s*5.16,h+.028,z)
  }
  slab(x,1.49,13.85,w,3,.31)
  rail(x,13.91,w-.2,2.97,.86)
  rail(x,11.27,w-.33,1.955,.44)
  garden.hedge(x,8.885,w-.80,.54,1.197,0x9eae39,.96)
  garden.hedge(x,11.72,w-.84,.53,2.11,0x79942e,1.92)
  notice(s)
  athletes(s)
 }
 for(const [x,z,col] of [[16.9,5.8,0xb6c53b],[17.35,-2.6,0xb71e4a],[20,2.3,0x769928]])
  garden.hedge(x,z,1.03,.85,.57,col,.034)
 flowering({canvas,add,shade})
 // Emphasise the red pillars and the rolled edge of the orange glazed tiles.
 const glaze=finishes.surface('NS_Cinnabar',canvas(128,256,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,w,0)
  for(const [t,col] of [[0,'#5f2221'],[.07,'#b9564c'],[.33,'#a33830'],[.91,'#933027'],[1,'#6b211b']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<2300;i++){c.fillStyle='#561c1920';c.fillRect(rand()*w,rand()*h,1,rand()*8)}
 }),.49,.002)
 for(const x of [-5.04,-1.68,1.68,5.04]){
  box(x,11.81,18.928,.395,10.53,.021,glaze)
  for(const y of [6.62,16.98])box(x,y,19.16,.482,.113,.565,0x86352e)
 }
 for(const [cx,y,z,w] of [[0,6.41,15.95,12.08],[0,17.24,18.36,11.36],[10.32,16.975,19.14,11.04],[-10.32,16.975,19.14,11.04]]){
  const count=64
  for(let i=0;i<count;i++){
   const t=(i+.5)/count-.5
   const drip=new T.CylinderGeometry(.069,.078,.156,5,1,false,PI/2,PI).rotateX(PI/2)
   add(drip,i%4===0?0xc16532:0xd5793b,cx+w*t,y+.31*(2*t)**14,z+.016,0,0,false)
  }
 }
 const flag=canvas(384,256,(c,w,h)=>{
  c.fillStyle='#db2922';c.fillRect(0,0,w,h);c.fillStyle='#ffdf45'
  for(const [x,y,r] of [[5,5,3],[10,2,1],[12,4,1],[12,7,1],[10,9,1]]){
   c.beginPath()
   const a=x===5?-PI/2:Math.atan2(5-y,5-x)
   for(let i=0;i<10;i++){
    const d=r*(i%2?.382:1),b=a+i*PI/5
    c.lineTo((x+Math.cos(b)*d)*12.8,(y+Math.sin(b)*d)*12.8)
   }
   c.fill()
  }
 })
 bar(0,18.93,20.14,.035,3.20)
 const cloth=new T.PlaneGeometry(1.53,1.02,20,5),p=cloth.attributes.position
 for(let i=0;i<p.count;i++){
  const d=p.getX(i)+.765
  p.setXYZ(i,d,p.getY(i)-.075*d+.055*d*Math.sin(5*d),.115*d*Math.sin(6*d+.3*p.getY(i)))
 }
 cloth.computeVertexNormals()
 add(cloth,new T.MeshLambertMaterial({map:flag,side:T.DoubleSide}),0,19.946,20.14,PI)
}
