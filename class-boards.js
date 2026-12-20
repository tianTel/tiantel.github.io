import * as T from 'three'
import {room} from './room-layout.js'

// The two long teaching surfaces have separate panels and real trays. All writing
// is typeset locally. No classroom photograph is loaded as a map.
export function boards({box,face,pole,add,canvas,finishes}){
 const P=Math.PI,Y=room.floor,steel=finishes.steel,metal=0x657177,wood=0x986936,gold=0xc49a5e
 const type='"KaiTi","STKaiti","FangSong","SimSun",serif',sans='"Microsoft YaHei",sans-serif'
 let seed=949
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 function text(c,t,x,y,size,col,font=type,align='center'){
  c.textAlign=align;c.textBaseline='middle';c.fillStyle=col;c.font='bold '+size+'px '+font;c.fillText(t,x,y)
 }
 function boxAt(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function line(c,xy,color,l=3,fill=false){
  c.beginPath();xy.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y))
  c.lineWidth=l;c.strokeStyle=c.fillStyle=color
  if(fill)c.fill();else c.stroke()
 }
 function circle(c,x,y,r,col){c.beginPath();c.arc(x,y,r,0,2*P);c.fillStyle=col;c.fill()}
 function star(c,x,y,r,col,a=-P/2){
  line(c,Array.from({length:10},(_,i)=>[x+Math.cos(a+i*P/5)*r*(i%2?.395:1),y+Math.sin(a+i*P/5)*r*(i%2?.395:1)]),col,1,true)
 }
 function chalk(c,w,h){
  boxAt(c,0,0,w,h,'#233f42')
  for(let i=0;i<370;i++){
   c.beginPath();c.arc(rand()*w,rand()*h,50+rand()*180,-1.4+rand(),rand()+.35)
   c.strokeStyle=rand()>.5?'#efebe10b':'#11282a0e';c.lineWidth=rand()*24;c.stroke()
  }
 }
 function grain(c,w,h){
  const data=c.getImageData(0,0,w,h),v=data.data
  for(let i=0;i<v.length;i+=4){
   const s=(rand()-.5)*25-(rand()>.96?rand()*65:0)
   for(let j=0;j<3;j++)v[i+j]+=s
  }
  c.putImageData(data,0,0)
 }
 const finish=(name,map,r=.78)=>new T.MeshStandardMaterial({name:'NS_'+name,map,roughness:r,envMapIntensity:.32})
 const print=draw=>finish('Paper',draw)
 // U grows to the right as seen facing each wall.
 function wall(front){
  const dir=front?1:-1,origin=front?room.front:room.back,rot=-dir*P/2
  function block(u,y,d,w,h,t,mat){
   box(origin-dir*d,Y+y,27+u*dir,t,h,w,mat,0,false)
  }
  function poster(u,y,d,w,h,mat){face(origin-dir*d,Y+y,27+u*dir,w,h,mat,rot)}
  function frame(u,y,d,w,h,m,edge=.025){
   for(const s of [-1,1]){
    block(u+s*(w+edge)/2,y,d,edge,h+2*edge,.035,m)
    block(u,y+s*(h+edge)/2,d,w,edge,.035,m)
   }
  }
  return {block,poster,frame,origin,dir,rot}
 }
 const {block:B,poster:F,frame:R}=wall(true)
 const board=finish('Chalk',canvas(2048,576,(c,w,h)=>{
  chalk(c,w,h)
  text(c,'勾股定理',232,105,53,'#f3eee0')
  line(c,[[74,147],[392,145]],'#bddcce')
  text(c,'a² + b² = c²',234,239,49,'#f6e69d')
  text(c,'直角三角形',234,333,39,'#d5e6df')
  text(c,'两条直角边为 a、b',234,405,34,'#d5e6df')
  const t=1600
  line(c,[[t+40,385],[t+40,145],[t+355,385],[t+40,385],[t+40,362],[t+63,362],[t+63,385]],'#f1f3ec',5)
  for(const [s,x,y] of [['a',19,265],['b',186,416],['c',217,230]])text(c,s,t+x,y,39,'#f8e6a3')
  text(c,'c = √(a² + b²)',t+198,492,41,'#e1ebea')
  grain(c,w,h)
 }))
 B(0,1.747,.053,5.98,1.78,.084,0x233334)
 F(0,1.747,.1,5.91,1.716,board)
 R(0,1.747,.103,5.91,1.716,wood,.058)
 for(const u of [-1.52,1.52])B(u,1.747,.112,.033,1.71,.05,gold)
 for(const y of [.9,2.598])B(0,y,.124,5.95,.025,.022,gold)
 B(0,.846,.175,6.055,.045,.213,steel)
 for(let i=0;i<5;i++)B(-1.99+i*.12,.88,.206,.09,.021,.018,[0xfee2a3,0xeff3ed,0xf5a293][i%3])
 B(1.96,.896,.176,.18,.064,.09,0x393c45);B(1.96,.933,.176,.18,.015,.09,0xb77c47)
 const slide=finish('Screen',canvas(1024,640,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#c2e4e6');g.addColorStop(.3,'#fffdf0');g.addColorStop(1,'#e3f2f3')
  c.fillStyle=g;c.fillRect(0,0,w,h)
  text(c,'数 学   /   八 年 级',74,69,27,'#316473',sans,'left')
  text(c,'勾股定理的应用',72,174,63,'#ae3b32',type,'left')
  line(c,[[76,232],[935,232]],'#599199',3)
  ;['如图，直角三角形的两条直角边','分别长 3 cm 和 4 cm。','求斜边的长度。'].forEach((t,i)=>text(c,t,74,307+i*64,34,'#274b59',type,'left'))
  line(c,[[661,485],[661,292],[918,485],[661,485],[661,466],[680,466],[680,485]],'#317987',6)
  text(c,'3',638,394,36,'#244652');text(c,'4',780,515,36,'#244652');text(c,'?',803,348,46,'#b14537')
  boxAt(c,73,560,86,7,'#c15341');boxAt(c,159,560,780,7,'#87babe')
 }))
 slide.emissive.setRGB(.062,.075,.083)
 B(0,1.742,.132,2.93,1.79,.048,0x343d45)
 F(0,1.74,.16,2.74,1.698,slide)
 for(const s of [-1,1]){
  B(s*1.405,1.74,.162,.018,1.67,.02,metal)
  B(s*1.453,1.74,.153,.022,1.79,.044,steel)
  for(let i=0;i<32;i++)B(s*(.532+.008*i),.914,.195,.004,.017,.002,0x505660)
 }
 B(0,2.625,.157,2.93,.023,.04,steel)
 B(0,.911,.175,2.92,.068,.037,0xc3c7c9)
 F(0,.912,.195,.165,.042,print(canvas(248,64,(c,w,h)=>{
  boxAt(c,0,0,w,h,'#c4c8cb');text(c,'seewo',w/2,28,52,'#333d41','Arial')
 })))
 B(1.169,.914,.193,.333,.038,.01,0x323e48)
 for(let k=0;k<5;k++)B(1.061+.04*k,.913,.199,.024,.012,.007,0x969c9e)
 B(1.303,.913,.201,.014,.016,.004,0x58d5ac)
 const motto=print(canvas(2048,198,(c,w,h)=>{
  boxAt(c,0,0,w,h,'#fffbee')
  for(let i=0;i<2;i++){
   const x=i?1190:9
   boxAt(c,x,6,847,186,'#84bbd0');boxAt(c,x+7,12,833,174,'#a5d1dc')
   Array.from(i?'刻苦钻研':'博学精思').forEach((t,j)=>text(c,t,x+j*206+108,103,143,'#bd2b2a',sans))
  }
  boxAt(c,890,9,270,180,'#c72525');star(c,935,54,27,'#ffe36a')
  for(const [u,v] of [[10,2],[12,4],[12,7],[10,9]])star(c,890+9*u,9+9*v,9,'#ffe36a',Math.atan2(5-v,5-u))
 }))
 F(0,2.945,.04,4.46,.432,motto)
 R(0,2.945,.04,4.46,.432,0xb9b1a2,.017)
 B(0,3.204,.19,4.64,.046,.08,metal);B(0,3.177,.194,4.54,.025,.069,finishes.light)
 const notice=print(canvas(256,448,(c,w,h)=>{
  boxAt(c,0,0,w,h,'#e2edf3');c.strokeStyle='#235680';c.lineWidth=6;c.strokeRect(5,5,w-10,h-10)
  text(c,'中学生守则',128,45,33,'#204362',sans)
  ;['爱党爱国爱人民','好学多问肯钻研','勤劳笃行乐奉献','明礼守法讲美德','孝亲尊师善待人','诚实守信有担当','自强自律健身心','珍爱生命保安全','勤俭节约护家园'].forEach((t,i)=>text(c,t,128,99+i*38,24,'#31577a'))
 }))
 for(const s of [-1,1]){
  F(s*3.438,2.013,.032,.641,1.12,notice)
  R(s*3.438,2.013,.029,.641,1.12,metal,.022)
  B(s*2.648,2.955,.153,.318,.464,.252,0x242932)
  for(const [r,dy] of [[.105,-.065],[.046,.106]]){
   add(new T.CylinderGeometry(r,r,.029,20).rotateZ(P/2),0x151c23,6.861,Y+2.95+dy,27+s*2.648,0,0,false)
   add(new T.TorusGeometry(r,.007,5,24),0x4b5051,6.844,Y+2.95+dy,27+s*2.648,-P/2,0,false)
  }
 }
 add(new T.CylinderGeometry(.184,.184,.045,48).rotateZ(P/2),0x53676a,room.front-.046,Y+2.916,27-3.448,0,0,false)
 add(new T.CircleGeometry(.171,48),finishes.clock,room.front-.071,Y+2.916,27-3.448,-P/2,0,false)
 // Cabinet by the sunny window, with a vented face.
 B(4.08,1.018,.34,.843,2.026,.62,0xf0ede1)
 B(4.08,1.542,.656,.716,.461,.027,metal)
 for(let j=0;j<10;j++)B(4.08,1.338+j*.045,.676,.707,.022,.041,0xd3d6cd)
 B(4.08,1.88,.666,.217,.067,.025,0x2e535e)
 for(let j=0;j<12;j++)B(4.08,.154+j*.046,.656,.61,.009,.01,0xabb5b2)

 const {block:D,poster:A,frame:J}=wall(false)
 const mural=finish('Chalk',canvas(2048,768,(c,w,h)=>{
  chalk(c,w,h)
  const pink='#fda99b',ice='#bfe3e4',yellow='#fbdd89',cream='#fff5d5'
  // Chalk hills, summer clouds, an open book and a flying paper aeroplane.
  for(let j=0;j<3;j++){
   const pts=[[0,h]]
   for(let i=0;i<=128;i++){
    let x=i*16
    pts.push([x,530+j*73+Math.sin(x*.012+j*3)*42+Math.sin(x*.033)*13+Math.sin(x*.005)*67+rand()*11])
   }
   line(c,[...pts,[w,h]],['#669d9b','#47827c','#36685f'][j],2,true)
  }
  circle(c,360,518,101,'#f3b578')
  for(let j=0;j<2;j++)for(let i=0;i<5;i++)circle(c,218+j*120+i*38,544+69*j,24+Math.sin(i*.8)*22,'#f2e4bc')
  for(let i=0;i<4;i++){
   const x=817+i*142
   c.save();c.translate(x,255-22*Math.sin(i));c.rotate((i-2)*.081);text(c,'那年夏天'[i],0,0,159,[ice,pink,yellow,cream][i]);c.restore()
  }
  line(c,[[719,366],[960,343],[1280,359],[1366,339]],pink,7)
  text(c,'南 山 中 学    ·    六 月 班 刊',1045,430,39,cream)
  const notes=[['在操场的树荫里','听过一整个夏天的蝉鸣','风从窗前经过','把书翻到了下一页'],['把今天的收获','写在课本的空白处','把明天的愿望','折成一架纸飞机']]
  for(let i=0;i<2;i++){
   const u=i?1710:315
   text(c,i?'心愿角':'校园拾光',u,107,67,i?pink:yellow)
   line(c,[[u-185,159],[u+185,159]],ice,4)
   notes[i].forEach((t,j)=>text(c,t,u,212+j*60,41,cream))
  }
  c.setLineDash([12,12]);c.lineWidth=4;c.strokeStyle=cream;c.beginPath();c.moveTo(844,520);c.bezierCurveTo(1010,704,1690,616,1447,105);c.stroke();c.setLineDash([])
  line(c,[[1310,101],[1500,46],[1440,160],[1391,110]],cream,1,true)
  line(c,[[1391,110],[1500,46],[1401,136]],'#63aaa8',1,true)
  for(let side of [-1,1]){
   const x=1700
   line(c,[[x,563],[x+side*133,517],[x+side*211,532],[x+side*228,677],[x+side*112,650],[x,701]],cream,1,true)
   for(let j=0;j<5;j++)line(c,[[x+side*24,573+j*20],[x+side*124,539+j*20],[x+side*183,553+j*20]],'#86aea7',4)
  }
  for(const [x,y] of [[600,318],[496,660],[1229,514],[1560,66],[646,108],[1335,667],[1940,394],[96,456],[1394,457]])star(c,x,y,19+rand()*13,y%2?pink:yellow)
  grain(c,w,h)
 }))
 D(0,1.799,.044,4.526,1.72,.077,0x2b3a41)
 A(0,1.8,.086,4.46,1.64,mural);J(0,1.8,.082,4.46,1.64,0x89644a,.042)
 D(0,.949,.11,4.56,.048,.127,steel)
 const ribbon=print(canvas(2048,200,(c,w,h)=>{
  boxAt(c,0,0,w,h,'#eceae4')
  for(let i=0;i<6;i++){
   let x=16+i*218+(i>=3?710:0)
   boxAt(c,x,27,203,143,'#b7362b');boxAt(c,x+5,32,193,133,'#efd58b')
   c.lineWidth=2;c.strokeStyle='#bf6534';c.strokeRect(x+14,40,175,116)
   text(c,'奖  状',x+101,70,35,'#b52126');text(c,['文明班级','团体优胜奖','优秀班集体'][i%3],x+101,109,19,'#8e4937')
   circle(c,x+159,133,15,'#c8423988');star(c,x+159,133,8,'#b93537')
  }
  text(c,'笃 行 致 远',1024,81,70,'#913533')
  text(c,'每一步，都算数',1024,154,40,'#475358')
 }))
 A(0,2.967,.019,6.57,.628,ribbon)
 for(let s of [-1,1]){
  const papers=print(canvas(448,592,(c,w,h)=>{
   boxAt(c,0,0,w,h,'#dddace')
   for(let i=0;i<4;i++){
    circle(c,70+i*102,62,44,['#e6a391','#9ec9aa','#ebe195','#a9cedf'][i])
    text(c,(s<0?'学习园地':'班级公告')[i],70+i*102,64,48,'#802e28')
   }
   for(let col=0;col<2;col++)for(let row=0;row<2;row++){
    const x=22+col*207,y=133+row*220
    boxAt(c,x,y,190,205,'#fffcf0');text(c,['课程表','值日表','每周一读','光荣榜'][col+row*2],x+94,y+26,22,'#33596a',sans)
    for(let j=0;j<9;j++)boxAt(c,x+17,y+51+j*16,116+rand()*43,3,'#afaf9c')
    if(!row)for(let j=0;j<=6;j++)boxAt(c,x+16+j*25,y+49,2,130,'#9fa8a2')
    circle(c,x+95,y+4,5,'#c43834')
   }
  }))
  A(s*3.115,1.807,.024,1.365,1.803,papers)
  J(s*3.115,1.807,.027,1.365,1.803,0xabb6a5,.017)
 }
 D(4.16,.543,.2,.844,1.083,.36,0x94a6a8)
 for(let i=0;i<2;i++){
  D(3.956+i*.409,.555,.391,.393,.928,.04,0xb2c2bf)
  D(4.114+i*.09,.63,.431,.026,.16,.034,metal)
 }
}
