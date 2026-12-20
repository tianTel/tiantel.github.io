import * as T from 'three'
import {signText} from './campus-art.js'

export function schoolName(add,canvas,base){
 const map=canvas(1536,144,(c,w,h)=>{
  Array.from('教学楼').forEach((ch,i)=>signText(c,ch,(i+.5)*w/3,h/2,121,113,'#ffdb7a'))
 })
 const brass=new T.MeshStandardMaterial({name:'NS_Letters',map,transparent:true,roughness:.31,metalness:.23,emissive:0x6c3812,emissiveIntensity:.28})
 add(new T.PlaneGeometry(10.08,.94),brass,0,base,19.291,Math.PI,0,false)
}

// The covered entrance and the outer school gate are separate structures.
export function portico({box,add,block,shade,canvas,repeat,finishes},Y){
 const steel=finishes.steel
 const b=(x,y,z,w,h,d,m,cast=false)=>box(x,Y+y,z,w,h,d,m,0,cast)
 let seed=347
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const stone=finishes.surface('NS_StonePortico',repeat(canvas(128,512,(c,w,h)=>{
  c.fillStyle='#898988';c.fillRect(0,0,w,h)
  for(let i=0;i<18100;i++){
   c.fillStyle=['#22262b80','#dfdedccc','#77736f70','#fff9e982','#43444899'][i%5]
   const s=.4+rnd()*2.2
   c.fillRect(w*rnd(),h*rnd(),s,s*.71)
  }
  c.fillStyle='#32333777';c.fillRect(0,0,w,1.6);c.fillRect(0,h-1,w,1)
 }),1,2),.46,.002)
 for(const s of [-1,1]){
  for(const [x,z,width,top] of [[4.83,16.86,.435,3.188],[4.83,21.52,.435,3.188],[1.77,16.86,.325,2.617]]){
   const a=x*s
   b(a,top/2,z,width,top,width,stone,true)
   b(a,.058,z,width+.044,.116,width+.044,0x4d5151,true)
   b(a,top-.058,z,width+.025,.107,width+.025,0x585e60)
   for(const d of [-1,1])b(a+d*(width/2-.012),top/2,z-width/2-.002,.011,top-.235,.009,0xafb2b0)
   shade(a,z,1.25,1.25,Y+.017);block(a,z,width+.062,width+.062)
  }
  for(const [r,y,m] of [[.162,3.185,0x313635],[.125,3.173,steel],[.093,3.167,0xebebd8]])
   add(new T.CylinderGeometry(r,r,.016,28),m,s*3.095,Y+y,17.92,0,0,false)
  b(1.72*s,3.06,16.72,.108,.219,.258,0x2c3130,true)
 }
 // Unlit matrix panel with an anodised surround and visible rail seams.
 b(0,2.807,16.765,3.955,.466,.268,0x232728,true)
 const led=new T.MeshStandardMaterial({name:'NS_Matrix',roughness:.52,map:repeat(canvas(64,64,(c,w,h)=>{
  c.fillStyle='#2e2e31';c.fillRect(0,0,w,h)
  for(let u=0;u<w;u+=8)for(let v=0;v<h;v+=8){
   c.fillStyle='#4a4545';c.fillRect(u,v,5,5);c.fillStyle='#615959';c.fillRect(u+1,v,3,1)
  }
 }),48,5)})
 b(0,2.808,16.626,3.876,.388,.016,led)
 for(const d of [-1,1])b(0,2.807+d*.22,16.613,3.945,.022,.024,0x171c20)
 for(let i=-3;i<=3;i++)b(.488*i,2.808,16.616,.004,.389,.005,0x212326)
 // Retractable scissor lattice, in two parallel planes in front of the glazing.
 b(0,1.315,21.886,2.82,2.63,.18,0x26313c,true)
 for(let i=-3;i<=3;i++)b(i*.419,1.31,21.78,.032,2.62,.048,0x526572)
 for(let i=-10;i<=10;i++){
  const x=i*.133
  b(x,1.31,21.677,i%5===0?.039:.021,2.565,.044,steel)
  if(i===10||i%2)continue
  for(const [h,span] of [[.389,.59],[1.28,.84],[2.174,.59]])for(const d of [-1,1]){
   const geo=new T.BoxGeometry(.018,Math.hypot(.266,span),.016).rotateZ(d*Math.atan2(.266,span))
   add(geo,steel,x+.133,Y+h,21.644+d*.009,0,0,false)
  }
  for(const h of [.389,1.28,2.174])
   add(new T.CylinderGeometry(.022,.022,.015,8),0x797e7c,x+.133,Y+h,21.615,0,Math.PI/2,false)
 }
 for(const y of [.045,.795,1.768,2.52])b(0,y,21.64,2.73,.048,.042,steel)
 for(const s of [-1,1]){
  b(s*1.379,1.34,21.772,.077,2.68,.36,0xa6afb1)
  b(s*.055,1.317,21.598,.058,2.51,.037,0xb4bec3)
  b(s*.097,1.055,21.557,.024,.301,.035,steel)
  for(const t of [-1,1])b(s*.079,1.055+t*.136,21.574,.062,.026,.081,steel)
 }
 b(0,2.656,21.82,2.84,.092,.379,0x848b88)
 // Small notices. The text is not legible in the photograph.
 for(const [x,y,w,h,c] of [[1.696,1.84,.517,.452,0x293137],[-1.693,1.449,.444,.308,0xaf3d2b],[-1.679,1.843,.29,.126,0x659763]]){
  b(x,y,21.933,w+.028,h+.028,.10,0x8c8b80)
  b(x,y,21.875,w,h,.02,c)
  if(y<1.8)for(let k=0;k<4;k++)b(x,y+.078-k*.049,21.861,.287,.006,.006,0xe3af62)
 }
}
