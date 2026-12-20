import {landscape} from './campus-art.js'
import * as T from 'three'
import {axis,main,pairX} from './annex-layout.js'
import {lettering} from './annex-materials.js'

const PI=Math.PI
function line(c,color,width,...coords){
 c.beginPath()
 for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
 c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function ring(c,x,y,rx,ry,fill,edge,tilt=0){
 c.beginPath();c.ellipse(x,y,rx,ry,tilt,0,2*PI)
 if(fill){c.fillStyle=fill;c.fill()}
 if(edge){c.lineWidth=3;c.strokeStyle=edge;c.stroke()}
}
// A shared clock face for the two sides of the same cross-wall.
export function clock({add,m},x,y,dir){
 const z=main+dir*.093
 add(new T.CylinderGeometry(.18,.18,.054,36).rotateX(PI/2),0x354c4f,x,y,z)
 add(new T.CircleGeometry(.167,48),m.clock,x,y,z+dir*.029,dir>0?0:PI,0,false)
}
export function staffBoard(ctx,y,i){
 const {print,box}=ctx
 const z=main+.096
 box(pairX,y+1.669,z,1.59,.943,.064,0xa27649)
 print('staff-board'+i,pairX,y+1.669,z+.034,1.53,.882,0,(c,w,h)=>{
  c.fillStyle='#275650';c.fillRect(0,0,w,h)
  lettering(c,i===2?'教 研 园 地':'备 课 交 流',w/2,31,27,'#fff2c9','bold','KaiTi')
  for(let j=0;j<3;j++){
   c.save()
   c.translate(99+158*j,70+j%2*6);c.rotate([-.045,.019,-.037][j])
   c.fillStyle='#103b36';c.fillRect(-65,4,138,199)
   c.fillStyle=['#ffeed0','#f8f9ee','#dbeaea'][j];c.fillRect(-69,0,138,199)
   lettering(c,['集体备课','教研安排','读书分享'][j],0,27,16,'#254248')
   for(let n=0;n<10;n++){
    const v=48+n*14
    line(c,'#779390',2,-54,v,j===1||n%3!==2?54:21,v)
   }
   if(j===1)for(let n=0;n<5;n++)line(c,'#779390',2,-54+n*27,48,-54+n*27,174)
   for(const u of [-50,50])ring(c,u,6,4,4,j===1?'#e6ab33':'#ac4532')
   c.restore()
  }
 },512,296)
 clock(ctx,pairX,y+2.437,1)
}
function waves(c,w,h){
 const sky=c.createLinearGradient(0,0,0,h)
 sky.addColorStop(0,'#b2deec');sky.addColorStop(.5,'#f7efd5');sky.addColorStop(1,'#63a998')
 c.fillStyle=sky;c.fillRect(0,0,w,h)
 ring(c,.81*w,.34*h,h*.12,h*.12,'#f5b253')
 for(let j=0;j<4;j++){
  c.beginPath();c.moveTo(0,h)
  for(let x=0;x<=w;x++){
   const u=x/w
   c.lineTo(x,h*(.59+.109*j-.18*u+.079*Math.sin(u*8+j*2)+.033*Math.sin(u*22+j*1.67)+.012*Math.sin(u*62+j*2.1)))
  }
  c.lineTo(w,h);c.fillStyle=['#83b6af','#529696','#286c71','#154750'][j];c.fill()
 }
 for(let j=0;j<5;j++){
  const x=w*(.55+.041*j),y=h*(.2+.044*Math.sin(2*j)),s=h*.013
  line(c,'#3d6674',2,x-s,y-s,x,y,x+s,y-s)
 }
}
function slide(ctx){
 const map=ctx.canvas(1280,720,(c,w,h)=>{
  waves(c,w,h)
  lettering(c,'南山中学  ·  校园影像',345,137,42,'#306467')
  lettering(c,'那 年 夏 天',352,254,106,'#143b3d','bold','KaiTi')
  line(c,'#c0924d',5,177,343,524,343)
 })
 return new T.MeshBasicMaterial({map})
}
export function display(ctx,i,y){
 const {box,face,m,print}=ctx
 const w=i?3.38:2.96,h=i?1.34:1.665,Y=y+1.843
 box(axis,Y,13.048,w+.14,h+.14,.124,i?0x997f51:0x252c32)
 box(axis,Y,12.979,w+.042,h+.042,.02,0x1a282a)
 const paint=i?ctx.canvas(1024,406,(c,W,H)=>{
  waves(c,W,H)
  lettering(c,'实 事 求 是　 知 行 合 一',W/2,110,54,'#1f4840','bold','KaiTi')
 }):slide(ctx)
 face(axis,Y,12.965,w,h,paint,PI)
 if(i){
  box(axis,y+2.782,12.812,2.35,.056,.105,0x929c95)
  box(axis,y+2.75,12.81,2.28,.028,.081,m.lamp)
 }else{
  for(const t of [-1,1]){
   const x=axis+1.758*t
   box(x,y+2.274,12.926,.259,.537,.26,0x192128)
   for(let j=0;j<2;j++){
    const g=new T.CylinderGeometry(.089,.089,.02,16).rotateX(PI/2)
    ctx.add(g,0x39444b,x,y+2.17+.218*j,12.792)
   }
  }
 }
 const titles=['球场','林荫','校园']
 for(let j=0;j<3;j++){
  const z=[3.694,6.675,10.157][j]
  box(-23.775,y+1.731,z,.059,1.269,.906,0x967045)
  print('poster'+j,-23.741,y+1.731,z,.838,1.201,PI/2,(c,w,h)=>{
   c.fillStyle='#faf3de';c.fillRect(0,0,w,h)
   lettering(c,titles[j],w/2,43,32,'#164e46')
   landscape(c,10,89,w-20,110,j)
   c.fillStyle='#b78b53';c.fillRect(28,72,120,2)
   lettering(c,'校 园 风 光',w/2,225,16,'#357268')
  },176,252)
 }
}
