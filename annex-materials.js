import * as T from 'three'

// Shared sheets keep all of the different door plaques, exhibits and signs
// in one draw per batch. Leave a gutter around each rectangle for mipmaps.
export function annexMaterials({canvas,grain,repeat,finishes}){
 let seed=498
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const tile=canvas(512,512,(c,w,h)=>{
  c.drawImage(grain('#ead6c1',.024).image,0,0)
  for(let j=0;j<32;j++)for(let i=0;i<32;i++){
   const x=i*16,y=j*16
   c.fillStyle=random()<.5?'#775d4110':'#fff9df18';c.fillRect(x,y,16,16)
   c.fillStyle='#62544ad4';c.fillRect(x,y,16,1.22);c.fillRect(x,y,1.22,16)
   c.fillStyle='#fffae791';c.fillRect(x,y+1.3,16,1);c.fillRect(x+1.3,y,1,16)
  }
 })
 const floor=canvas(768,768,(c,w,h)=>{
  c.drawImage(grain('#d2cec0',.033).image,0,0,w,h)
  for(let i=0;i<52000;i++){
   const s=.3+random()**2*2.1
   c.fillStyle=['#6e63585c','#fff8d98f','#3b41474a','#faf3ec8a'][i%4]
   c.fillRect(random()*w,random()*h,s,s*.8)
  }
  for(let p=0;p<w;p+=192){
   c.fillStyle='#615c56aa';c.fillRect(p,0,1.8,h);c.fillRect(0,p,w,1.8)
   c.fillStyle='#fffcdbb2';c.fillRect(p+2,0,1,h);c.fillRect(0,p+2,w,1)
  }
 })
 const stone=finishes.stair(repeat(floor,1,1))
 const brick=finishes.wall(repeat(tile,1,1))
 const oak=canvas(512,512,(c,w,h)=>{
  c.drawImage(grain('#bd8751',.055).image,0,0)
  for(let i=0;i<490;i++){
   c.strokeStyle=i%2?'#6f33172a':'#f7cd8c54'
   const y=random()*h
   c.beginPath()
   for(let j=0;j<=w;j+=8)c.lineTo(j,y+2*Math.sin(j*.024+.04*y)+.38*random())
   c.stroke()
  }
 })
 const wood=finishes.surface('NS_AnnexOak',oak,.59,.002)
 const glass=new T.MeshStandardMaterial({name:'NS_AnnexGlass',color:0x92c4c5,roughness:.21,
    metalness:.08,envMapIntensity:.63,transparent:true,opacity:.16,side:T.DoubleSide,depthWrite:false})
 const shadow=new T.MeshBasicMaterial({map:canvas(96,96,c=>{
  const g=c.createRadialGradient(48,48,0,48,48,48)
  g.addColorStop(0,'#190f0b9c');g.addColorStop(.54,'#2c1f1259');g.addColorStop(1,'#21160d00')
  c.fillStyle=g;c.fillRect(0,0,96,96)
 }),transparent:true,depthWrite:false})
 let x=4,y=4,row=0
 const atlas=canvas(2048,2048,()=>{})
 const c=atlas.image.getContext('2d'),cache=new Map()
 const ink=new T.MeshLambertMaterial({map:atlas,alphaTest:.4})
 function print(add,key,X,Y,Z,w,h,ry,draw,W=320,H=128){
  if(!cache.has(key)){
   if(x+W>2044){x=4;y+=row+8;row=0}
   if(y+H>2044)throw Error('综合楼展板图集空间不足')
   c.save();c.translate(x,y);c.beginPath();c.rect(0,0,W,H);c.clip()
   draw(c,W,H);c.restore()
   cache.set(key,[x,y,W,H]);x+=W+8;row=Math.max(row,H)
  }
  const [u,v,a,b]=cache.get(key)
  const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
  for(let j=0;j<4;j++)uv.setXY(j,(u+1+uv.getX(j)*(a-2))/2048,1-(v+1+(1-uv.getY(j))*(b-2))/2048)
  add(g,ink,X,Y,Z,ry,0,false)
 }
 const vent=canvas(256,256,c=>{
  c.fillStyle='#e4dcca';c.fillRect(0,0,256,256)
  c.fillStyle='#534f47';c.beginPath();c.arc(128,128,120,0,7);c.fill()
  c.strokeStyle='#d7d1c0';c.lineWidth=3
  for(let r=8;r<124;r+=6){c.beginPath();c.arc(128,128,r,0,7);c.stroke()}
  for(let j=0;j<10;j++){
   c.beginPath();c.moveTo(128,128);c.lineTo(128+120*Math.sin(j*.6283),128+120*Math.cos(j*.6283));c.stroke()
  }
 })
 return {glass,vent,print,shadow,wood,brick,stone,steel:finishes.steel,lamp:finishes.light,clock:finishes.clock}
}

export function lettering(c,str,x,y,size,color,style='bold',family='Microsoft YaHei'){
 c.font=style+' '+size+'px "'+family+'",sans-serif'
 c.fillStyle=color;c.textAlign='center';c.textBaseline='middle';c.fillText(str,x,y)
}
