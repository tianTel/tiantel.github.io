import * as T from 'three'
import {axis,pairX} from './annex-layout.js'
import {clock,display,staffBoard} from './annex-boards.js'
import {lettering} from './annex-materials.js'
const PI=Math.PI,half=PI/2

export function plant({add,pole,ao,block},x,y,z,h){
 const r=h*.205
 pole(x,y+.17*h,z,r*.72,.34*h,0xb56239,r)
 pole(x,y+.33*h,z,r*1.04,.045*h,0xde8953)
 pole(x,y+.358*h,z,r*.94,.015*h,0x4b392e)
 for(let j=0;j<17;j++){
  const a=j*2.4,d=h*(.185+.015*(j%5)),v=h*(.41+.17*Math.sin(4*j))
  const leaf=new T.SphereGeometry(1,5,4).scale(.065*h,.56*Math.hypot(v,d),.022*h)
  leaf.rotateX(Math.atan2(d,v)).rotateY(a)
  add(leaf,[0x2e603b,0x477533,0x698f3b,0x275943][j%4],x+.54*d*Math.sin(a),y+.35*h+.5*v,z+.54*d*Math.cos(a))
 }
 ao(x,y,z,h*.86,h*.86)
 block(x,z,r*1.7,r*1.7)
}

export function furnish(ctx,i,y){
 if(!i)reading(ctx,y)
 else if(i<3)office(ctx,y,i)
 else meeting(ctx,y,true)
 if(i<2){
  display(ctx,i,y)
  if(i)meeting(ctx,y,false)
  else multimedia(ctx,y)
 }else{
  teachers(ctx,y,i)
  restroom(ctx,y)
 }
}

const dark=0x303e42,paper=0xf0e7ca,enamel=0xe0e3d2
const covers=[0x355776,0x944532,0xc3ab6a,0x6c7660,0x497c7d,0xeadbb4,0xb77b56,0x456569,0x9e6144,0xa8c3b1]

function stack({box},x,y,z,n){
 for(let j=0;j<n;j++){
  const a=.12*Math.sin(2*x+j)
  box(x,y+.01,z,.183,.018,.258,paper,a)
  for(const k of [0,.02])box(x,y+k,z,.193,.002,.263,covers[(n+j)%10],a)
  y+=.021
 }
}
function notebook({box},x,y,z){
 box(x,y+.008,z,.329,.013,.229,0x485746)
 for(const s of [-1,1]){
  box(x+s*.081,y+.018,z,.154,.01,.218,0xfff5dd)
  for(let j=0;j<7;j++)box(x+s*.081,y+.024,z-.085+j*.026,.12,.001,.002,0x9aafa8,0,false)
 }
 box(x-.083,y+.029,z,.011,.011,.17,0x304251,.35)
}
function shelf({box,m,block,ao},x,y,z,w,h,d,n){
 box(x,y+h/2,z,.04,h,w,0x654737)
 for(const t of [-1,1])box(x+d/2,y+h/2,z+t*(w-.032)/2,Math.abs(d),h,.036,m.wood)
 for(let j=0;j<=n;j++)box(x+d/2,y+.062+j*(h-.076)/n,z,Math.abs(d),.029,w,m.wood)
 box(x+d/2,y+.031,z,Math.abs(d)-.04,.062,w-.12,0x583e2c)
 block(x+d/2,z,Math.abs(d),w)
 ao(x+d*.75,y,z,Math.abs(d)*2.5,w*1.24)
}
function books(ctx,x,y,z,num){
 const {box}=ctx
 for(let b=0;b<num;b++){
  const size=.171+.082*(.5+.5*Math.sin(b*23.51+z+y*43))
  const color=covers[Math.floor((b+1)*13.924+y*8)%covers.length]
  const X=x+.012*Math.cos(b*3.42+z*64),Z=z+b*.047
  box(X,y+size/2,Z,.183,size,.045,color)
  box(X+.093,y+.045,Z,.004,.027,.029,0xe6d6af)
  if(b%3)box(X+.093,y+size-.032,Z,.004,.007,.036,0xd6b570)
 }
}
function reading(ctx,y){
 const {box,m,ao,block,print}=ctx
 // Three low oak cases beneath the glazed partition.
 for(let j=0;j<3;j++){
  const z=-2.69+j*1.218
  shelf(ctx,-22.227,y,z,1.202,1.059,.305,3)
  for(let k=0;k<3;k++){
   const h=y+.078+k*.328
   books(ctx,-22.05,h,z-.548,16+(k+j)%3)
   stack(ctx,-22.056,h,z+.404,4+k)
  }
 }
 for(const t of [-1,1]){
  const z=-1.426+t*1.012
  box(-20.35,y+.771,z,.679,.054,2.014,m.wood)
  for(const v of [-1,1])box(-20.35,y+.38,z+v*.92,.57,.744,.055,0x9b603a)
  box(-20.1,y+.61,z,.057,.24,1.82,0x9a643f)
  ao(-20.38,y,z,1.47,2.52);block(-20.35,z,.68,2.014)
  for(const k of [-1,1]){
   const a=z+k*.45
   const x=-20.804
   for(const s of [-1,1])for(const u of [-1,1])box(x+u*.174,y+.226,a+s*.18,.035,.45,.035,dark)
   box(x,y+.45,a,.427,.046,.44,m.wood)
   for(const s of [-1,1])box(x-.189,y+.623,a+s*.18,.031,.383,.03,dark)
   box(x-.19,y+.748,a,.04,.144,.453,0xb47b48)
   block(x,a,.42,.426);ao(x,y,a,.94,.91)
   if(t===k)notebook(ctx,-20.398,y+.8,a)
   else stack(ctx,-20.35,y+.8,a,3+(t>0?1:0))
  }
 }
 plant(ctx,-20.103,y,-4.69,.92)
 box(-19.853,y+1.837,-1.32,.062,1.01,.78,m.wood)
 print('read',-19.895,y+1.837,-1.32,.68,.91,-half,(c,w,h)=>{
  c.fillStyle='#f3e9d5';c.fillRect(0,0,w,h)
  for(let j=0;j<4;j++)lettering(c,'开卷有益'[j],w/2,41+60*j,51,'#334d3e','bold','KaiTi')
  c.fillStyle='#9c3524';c.fillRect(33,222,22,22)
 },208,280)
}



function seat(ctx,x,y,z,dir,cloth=0x314e54,swivel=false){
 // dir is the direction of the seat back in X. Zero faces the screen.
 const {box,pole,rod,ao,block}=ctx
 const dx=dir*.204,dz=dir?0:-.205
 if(swivel){
  pole(x,y+.248,z,.047,.401,dark)
  pole(x,y+.297,z,.036,.212,ctx.m.steel)
  for(let j=0;j<5;j++){
   const X=x+.231*Math.cos(j*PI*.4),Z=z+.231*Math.sin(j*PI*.4)
   rod(x,y+.126,z,X,y+.069,Z,.018,dark)
   pole(X,y+.039,Z,.037,.074,0x222421)
  }
 }else{
  for(const s of [-1,1])for(const t of [-1,1]){
   const X=x+.18*s,Z=z+.174*t
   box(X,y+.22,Z,.032,.432,.032,dark)
   box(X,y+.026,Z,.039,.052,.039,0x1a2827)
  }
 }
 box(x,y+.424,z,.442,.051,.422,dark)
 box(x,y+.461,z,.451,.062,.444,cloth)
 for(const s of [-1,1]){
  const X=x+dx+(dir?0:s*.167),Z=z+dz+(dir?s*.167:0)
  box(X,y+.646,Z,.029,.428,.029,dark)
 }
 const f=dir?half:0
 box(x+dx,y+.788,z+dz,.448,.296,.054,dark,f)
 box(x+dx*.858,y+.795,z+dz*.858,.439,.273,.042,cloth,f)
 ao(x,y,z,.885,.86)
 block(x,z,.457,.466)
}
function mug(ctx,x,y,z){
 ctx.pole(x,y+.055,z,.04,.11,0xe9eadf)
 ctx.pole(x,y+.111,z,.034,.003,0x89522e)
 ctx.add(new T.TorusGeometry(.029,.007,5,10),0xe4eadf,x+.04,y+.064,z)
 ctx.ao(x,y,z,.195,.19)
}
function stationery({box,rod,pole,ao},x,y,z,k){
 pole(x,y+.049,z,.038,.098,k%2?0x477066:0x954f3b,.045)
 pole(x,y+.099,z,.042,.003,0x222f32)
 for(let j=0;j<5;j++){
  const angle=k+j*2.4,s=Math.sin(angle),c=Math.cos(angle)
  rod(x+.021*c,y+.097,z+.021*s,x+.052*c,y+.158+.012*(j%3),z+.052*s,.0055,
      [0x263f61,0xc69546,0x992e2a,0x293739,0x445997][j])
 }
 box(x-.122,y+.012,z,.083,.023,.078,0xd3aa55)
 box(x-.122,y+.025,z,.083,.003,.078,0xf7dc84,.09)
 ao(x,y,z,.193,.2)
}
function monitor(ctx,x,y,z){
 const {box,ao,add}=ctx
 box(x,y+.012,z,.186,.023,.204,dark)
 box(x,y+.12,z,.043,.216,.063,dark)
 box(x,y+.273,z,.044,.32,.523,0x243037)
 box(x-.025,y+.278,z,.008,.292,.504,0x354d59)
 box(x-.03,y+.124,z+.186,.005,.006,.013,0x8abe8e)
 box(x-.236,y+.012,z,.135,.022,.369,0x293333)
 for(let j=0;j<5;j++)for(let k=-7;k<=7;k++){
  if(j===4&&Math.abs(k)<3&&k!==0)continue
  box(x-.19-j*.024,y+.026,z+k*.023,.019,.008,j===4&&k===0?.112:.02,0x4c5551,0,false)
 }
 box(x-.232,y+.003,z-.282,.167,.006,.144,0x384641,0,false)
 add(new T.SphereGeometry(1,12,8).scale(.052,.023,.033),0x23313a,x-.222,y+.019,z-.282)
 box(x-.198,y+.04,z-.282,.012,.005,.005,0x7a8988)
 ao(x,y,z,.399,.334)
 ao(x-.236,y,z,.301,.52)
}
function drawer(ctx,x,y,z){
 const {box,m}=ctx
 box(x,y+.373,z,.514,.683,.367,0xa16c43)
 for(let j=0;j<3;j++){
  box(x-.265,y+.168+j*.211,z,.034,.2,.36,m.wood)
  box(x-.291,y+.217+j*.211,z,.022,.018,.144,m.steel)
 }
}
function computerDesk(ctx,x,y,z,k){
 const {box,m,block,ao}=ctx
 box(x,y+.755,z,.71,.055,1.411,m.wood)
 box(x,y+.719,z,.692,.019,1.401,0x744c2e)
 box(x+.301,y+.487,z,.032,.409,1.368,0xba8659)
 box(x,y+.369,z-.646,.62,.724,.047,m.wood)
 drawer(ctx,x,y,z+.492)
 monitor(ctx,x+.102,y+.783,z-.099)
 stack(ctx,x-.115,y+.784,z+.496,2+k%5)
 ao(x-.115,y+.784,z+.496,.366,.405)
 stationery(ctx,x+.18,y+.783,z+(k%2?.51:-.537),k)
 mug(ctx,x+(k%2?.062:.18),y+.785,z+(k%2?-.55:.54))
 ao(x,y,z,1.7,2.2);block(x,z,.69,1.41)
 // Tuck the chairs under the desks, leaving an aisle past the printer.
 seat(ctx,x-.38-.024*Math.sin(k),y,z-.069,-1,k%3?0x405764:0x534743,true)
}
function files(ctx,x,y,z,w,n){
 const {box,ao,block,m}=ctx
 box(x,y+.933,z,.353,1.86,w,0xb4bdb3)
 for(const t of [-1,1]){
  const Z=z+w*.245*t
  box(x+.18,y+.43,Z,.029,.784,w*.479,enamel)
  box(x+.208,y+.62,Z-t*.102,.026,.132,.022,dark)
  box(x+.19,y+1.33,Z,.013,.909,w*.455,0x54625d)
  for(let j=0;j<2;j++){
   for(let k=-3;k<=3;k++){
    const a=Z+k*.051
    box(x+.202,y+1.046+j*.42,a,.012,.28,.046,[0x416082,0xcab594,0x4a806f,0x987c5b][(k+j+n+3)%4])
    box(x+.21,y+1+j*.42,a,.009,.07,.03,paper)
   }
   box(x+.21,y+.903+j*.42,Z,.02,.023,w*.464,0xc8ccc4)
  }
  box(x+.221,y+1.33,Z,.008,.907,w*.455,m.glass,0,false)
 }
 ao(x+.151,y,z,1.02,w*1.25)
 block(x,z,.435,w)
}
function office(ctx,y,i){
 const {box,ao,block,print,m}=ctx
 computerDesk(ctx,-20.341,y,-2.04,i)
 clock(ctx,-20.331,y+2.186,-1)
 files(ctx,-22.036,y,-2.86,.936,i)
 files(ctx,-22.036,y,-1.9,.936,i+1)
 // Upholstered visitor bench and tea table.
 const leather=i===1?0x503f36:0x355451
 box(-20.385,y+.198,-.249,.61,.343,1.469,0x423630)
 box(-20.141,y+.557,-.249,.17,.649,1.478,leather)
 for(let j=0;j<2;j++){
  const z=-.589+.682*j
  box(-20.44,y+.398,z,.536,.134,.663,leather)
  box(-20.241,y+.641,z,.144,.411,.658,leather)
 }
 for(const t of [-1,1])box(-20.414,y+.39,-.249+t*.752,.604,.447,.113,leather)
 ao(-20.42,y,-.249,1.45,2.06);block(-20.42,-.249,.647,1.63)
 box(-21.284,y+.49,-.225,.363,.04,.839,m.wood)
 for(const t of [-1,1])box(-21.284,y+.235,-.225+t*.339,.309,.48,.035,0x80512e)
 mug(ctx,-21.25,y+.51,-.43)
 stack(ctx,-21.311,y+.51,-.045,2)
 block(-21.284,-.225,.368,.83);ao(-21.284,y,-.225,.76,1.2)
 plant(ctx,-20.234,y,-4.827,1.08)
 box(-19.829,y+1.922,-1.32,.05,.76,1.324,0x70442b)
 print('motto'+i,-19.862,y+1.922,-1.32,1.25,.691,-half,(c,w,h)=>{
  c.fillStyle='#fff1cd';c.fillRect(0,0,w,h)
  lettering(c,i===1?'厚 德 载 物':'知 行 合 一',w/2,h*.53,53,'#253934','bold','KaiTi')
  c.fillStyle='#af4028';c.fillRect(19,110,16,16)
 },328,178)
}
function teachers(ctx,y,i){
 const {box,m,block,ao}=ctx
 staffBoard(ctx,y,i)
 for(let j=0;j<3;j++)computerDesk(ctx,-20.324,y,3.64+j*1.675,i+j)
 for(let j=0;j<3;j++){
  const z=3.547+j*1.046
  if(j===0)files(ctx,-22.036,y,z,.977,i)
  else{
   shelf(ctx,-22.23,y,z,1.03,1.776,.288,5)
   for(let k=0;k<5;k++)books(ctx,-22.067,y+.08+k*.34,z-.45,19)
  }
 }
 // A shared printer on the cabinet by the door.
 const x=-22.044
 box(x,y+.42,6.95,.399,.84,1.418,m.wood)
 box(x,y+.973,6.933,.361,.266,.505,0xc2ccc9)
 box(x,y+1.125,6.933,.368,.053,.516,0x415254)
 box(x+.19,y+1.005,6.933,.04,.085,.381,0x364448)
 stack(ctx,x,y+.845,7.389,5)
 block(x,6.95,.399,1.42);ao(x,y,6.95,.924,1.81)
 plant(ctx,-20.153,y,8.25,.85)
}


function meeting(ctx,y,small){
 const {box,pole,ao,m,block,rod}=ctx
 const x=small?-21.04:axis,z=small?-1.467:7.647,width=small?.782:1.346,d=small?3.3:5.84,n=small?4:7
 box(x,y+.752,z,width,.079,d,m.wood)
 box(x,y+.695,z,width-.066,.043,d-.045,0x593823)
 box(x,y+.796,z,width*.23,.012,d-.13,0x385b55)
 for(const s of [-1,1]){
  box(x,y+.35,z+s*d*.338,width-.205,.698,.108,m.wood)
  box(x+s*width*.126,y+.796,z,.014,.013,d-.13,0xd7b477)
 }
 for(let j=1;j<n;j++)box(x,y+.792,z+d*(j/n-.5),width,.001,.005,0x694725)
 block(x,z,width,d);ao(x,y,z,width*2.31,d*1.23)
 for(let j=0;j<n;j++){
  const a=z+d*((j+.5)/n-.5)
  for(const s of [-1,1]){
   const X=x+s*(width/2+.294)
   if(small&&j===1)continue
   seat(ctx,X,y,a,s,0x523b30)
   if((j+Number(s>0))%3===1)notebook(ctx,x+s*(width/2-.198),y+.795,a)
   if(!small&&j%2===0){
    const k=x+s*.25
    box(k,y+.818,a-.14,.121,.043,.079,dark)
    rod(k,y+.83,a-.14,k+s*.088,y+1.018,a-.14,.008,0x566565)
    rod(k+s*.088,y+1.018,a-.14,k+s*.151,y+1.05,a-.14,.019,dark)
    mug(ctx,x+s*.49,y+.793,a+.192)
   }
  }
 }
 if(small){
  plant(ctx,-20.207,y,-4.737,1.08)
  return
 }
 for(const s of [-1,1])plant(ctx,x+s*1.45,y,12.32,1.36)
 box(x,y+.419,12.572,1.936,.801,.508,m.wood)
 box(x,y+.839,12.572,1.988,.049,.544,0x553822)
 for(let j=-1;j<=1;j++)box(x+j*.651,y+.442,12.297,.627,.684,.045,0x9e693d)
 block(x,12.572,1.96,.55);ao(x,y,12.57,2.828,1.24)
}
function multimedia(ctx,y){
 const {box,ao,block,m}=ctx
 for(let j=0;j<5;j++){
  const z=4.88+j*1.213
  for(const t of [-1,1]){
   const x=axis+t*1.165
   box(x,y+.751,z,1.219,.044,.442,m.wood)
   box(x,y+.571,z+.17,1.163,.331,.051,0x9d6542)
   for(const s of [-1,1]){
    box(x+s*.546,y+.37,z,.043,.745,.35,0x65767a)
    box(x+s*.546,y+.024,z,.065,.046,.413,dark)
    seat(ctx,x+s*.294,y,z-.488,0,0x325a73)
   }
   if((j+t+1)%3===0)notebook(ctx,x+.267,y+.774,z)
   if(j===3&&t===1)stack(ctx,x-.289,y+.774,z,2)
   ao(x,y,z,1.776,1.12);block(x,z,1.207,.45)
  }
 }
 const x=axis+.699
 box(x,y+.508,11.89,.867,1.007,.55,m.wood)
 box(x,y+1.026,11.89,1.023,.062,.646,0x684328)
 for(let j=-7;j<=7;j++)box(x+.054*j,y+.552,11.606,.023,.84,.033,0x875235)
 box(x,y+.073,11.89,.941,.131,.588,dark)
 box(x,y+1.084,11.87,.451,.047,.303,dark)
 box(x,y+1.211,11.719,.451,.256,.028,0x455257)
 block(x,11.89,1.032,.645);ao(x,y,11.89,1.54,1.227)
 plant(ctx,axis-1.517,y,12.56,1.221)
}
function restroom(ctx,y){
 const {box,block,ao,rod,pole,m,face}=ctx
 const tile=0xdce7e4,sea=0x628e88
 // Ceramic lower walls, ventilated partitions and a single open stall.
 for(const x of [-22.223,-19.819]){
  box(x,y+.91,11.86,.042,1.809,2.38,tile)
  for(let j=0;j<6;j++)box(x,y+.165+.301*j,11.86,.052,.003,2.38,0x9faeae)
  box(x,y+1.814,11.86,.061,.049,2.38,sea)
 }
 for(const t of [-1,0,1]){
  const x=pairX+t*1.136
  box(x,y+1.049,12.54,.049,1.843,1.115,sea)
  pole(x,y+.093,12.014,.027,.183,m.steel)
  box(x,y+1.036,11.964,.206,1.891,.065,0x87aca5)
  block(x,12.5,.138,1.171)
 }
 box(pairX,y+2.007,11.95,2.318,.059,.065,m.steel)
 for(const t of [-1,1]){
  const x=pairX+t*.566
  if(t<0){
   box(x,y+1.031,11.967,.921,1.787,.044,sea)
   box(x+.306,y+1.046,11.932,.108,.077,.051,m.steel)
   block(x,11.967,.92,.07)
  }else{
   box(x+.474,y+1.031,12.502,.044,1.787,.881,sea)
   box(x,y+.824,12.973,.435,.373,.182,0xf2f5ee)
   rod(x,y+.697,12.912,x,y+.091,12.912,.031,m.steel)
   box(x,y+.028,12.578,.41,.052,.613,0xf3f4ee)
   box(x,y+.058,12.57,.184,.011,.422,0x8eafad)
   block(x,12.97,.448,.179)
  }
 }
 const x=-21.988,z=11.262
 box(x,y+.802,z,.447,.154,.947,0xfdfbf5)
 box(x,y+.879,z,.276,.013,.531,0x95b5b7)
 box(x,y+.883,z,.217,.014,.464,0xbcd6d3)
 rod(x-.158,y+.889,z,x-.158,y+1.046,z,.018,m.steel)
 rod(x-.158,y+1.043,z,x-.017,y+1.043,z,.018,m.steel)
 pole(x,y+.383,z,.051,.754,0xe3e6db)
 box(x-.175,y+1.542,z,.065,.814,.834,0x809692)
 box(x-.136,y+1.542,z,.019,.76,.776,0xb3ced2)
 block(x,z,.442,.955);ao(x,y,z,.663,1.248)
}

