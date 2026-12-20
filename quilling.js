import * as T from 'three'
import {room} from './room-layout.js'

// An interpretation of the framed paper art in the July 2025 workshop.
// Build in millimetres, with u to the right, v up and w towards the visitor.
export function quilling({box,add}){
 const surface=room.floor+.99,X=5.618,Z=27,scale=.001
 const {PI,cos,sin}=Math,turn=2*PI
 const ivory=0xfff4d9,leaf=0x83c54e,jade=0x17937d,blue=0x5ae0db,yellow=0xffce38,pink=0xf45274
 let center=0,flat=false
 function piece(u,v,w,width,h,d,c){
  box(X-w*scale,surface+v*scale,Z+(center+u)*scale,d*scale,h*scale,width*scale,c,0,false)
 }
 const p=[],color=[],uv=[],ix=[]
 function ribbon(points,tint,height=6,width=1.55,offset=.18){
  const c=new T.Color(tint),start=p.length/3
  for(let i=0;i<points.length;i++){
   const [u,v]=points[i],a=points[Math.max(0,i-1)],b=points[Math.min(points.length-1,i+1)]
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
   // Duplicated rim vertices keep the cut edge crisp and the paper sides smooth.
   let edge=0
   for(const [side,h] of [[-1,0],[-1,1],[-1,1],[1,1],[1,1],[1,0]]){
    const U=u-side*sin(angle)*width*.5,V=v+side*cos(angle)*width*.5,W=offset+height*h
    if(flat)p.push(-V*scale,W*scale,U*scale)
    else p.push(-W*scale,V*scale,(U+center)*scale)
    const f=edge===2||edge===3?1.22:(h?.88:.37)
    color.push(c.r*f,c.g*f,c.b*f);uv.push(i/(points.length-1),edge%2)
    edge++
   }
   if(i)for(const e of [0,2,4]){
    const j=start+(i-1)*6+e
    ix.push(j,j+6,j+1,j+1,j+6,j+7)
   }
  }
 }
 const curve=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n))
 function coil(x,y,r,c,n=3,start=0,height=7){
  ribbon(curve(Math.ceil(n*19),t=>{
   const a=start+turn*n*t,d=1.24+(r-1.24)*t
   return [x+d*cos(a),y+d*sin(a)]
  }),c,height,Math.min(1.67,(r-1.24)/n*.75))
 }
 function leafShape(x,y,L,R,a,c,accent){
  for(const k of [1,.64,.3]){
   const points=curve(28,t=>{
    const l=L*(.51-.49*k*cos(turn*t)),r=R*k*sin(turn*t)*(.98+.21*cos(turn*t))
    return [x+l*cos(a)-r*sin(a),y+l*sin(a)+r*cos(a)]
   })
   ribbon(points,k===.64?accent:c,7+(1-k)*3,1.82)
  }
 }
 function flower(x,y,r,n,l,w,petals,inner,rot){
  for(let i=0;i<n;i++){
   const a=rot+turn*i/n
   leafShape(x+r*cos(a),y+r*sin(a),l,w,a,petals[i%petals.length],inner)
  }
  coil(x,y,r-.5,yellow,4,.3,11)
 }
 function surround(shade,ground){
  piece(0,105,-4,210,210,6,0x96734e)
  piece(0,105,-.5,185,185,1,ground)
  for(const s of [-1,1]){
   piece(98*s,105,3,14,210,21,shade)
   piece(0,105+98*s,3,182,14,21,shade)
   piece(96*s,105,14,6,204,2,shade)
   piece(0,105+96*s,14,188,6,2,shade)
   piece(90*s,105,6,2,180,3,0xe9bc79)
   piece(0,105+90*s,6,178,2,3,0xe9bc79)
   piece(84*s,105,0,.6,168,.35,0xc29b67)
   piece(0,105+84*s,0,168,.6,.35,0xc29b67)
  }
  const support=new T.BoxGeometry(.004,.154,.057).rotateZ(.562)
  add(support,0x9e774b,X+.046,surface+.066,Z+center*.001,0,0,false)
 }
 center=-234
 surround(0xf7b8ad,0x20354b)
 ribbon(curve(32,t=>[4-57*t+38*t*t,29+90*t]),jade,6,2.5)
 leafShape(-13,44,62,13,.49,leaf,0xe0e865)
 leafShape(-17,58,55,11,2.71,jade,blue)
 flower(-12,131,13,8,44,10,[blue,0x21c4c1],ivory,.24)
 ribbon(curve(22,t=>[16+48*t-5*t*t,51+55*t]),leaf)
 coil(53,123,13,0xf99c42,3)
 coil(61,93,8,yellow,2)
 coil(-62,174,8,pink,2)
 center=0
 surround(0xe9b674,0x122f3d)
 for(let i=0;i<8;i++){
  const a=(i+.5)*turn/8
  leafShape(51*cos(a),105+51*sin(a),29,7,a,jade,leaf)
  coil(68*cos(a+.22),105+68*sin(a+.22),6,ivory,2)
 }
 flower(0,105,16,12,43,8,[pink,0xff805d,0xee3863],0xffb35a,0)
 for(const s of [-1,1])for(const d of [-1,1])coil(66*s,105+66*d,11,yellow,3,.4)
 center=234
 surround(0x92d7cb,0xfff4d8)
 for(const [size,tint] of [[3.92,0xbc2448],[3.62,pink],[3.32,0xe67b60]]){
  ribbon(curve(92,t=>{
   const a=t*turn
   return [size*16*sin(a)**3,112+size*(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]
  }),tint,7,2)
 }
 for(const s of [-1,1]){
  coil(s*31,129,17,s>0?pink:0xeb7a44,4,s>0?0:PI)
  leafShape(s*3,34,60,8,s>0?.54:PI-.54,jade,leaf)
  leafShape(s*50,64,38,7,s>0?.97:PI-.97,leaf,jade)
  coil(s*66,170,9,0xecaa40,2.5)
 }
 flower(0,93,8,6,20,5,[0xee4063],0xff9a6f,PI/6)
 flat=true
 coil(-111,201,19,0x239999,5,1.21,5)
 coil(-62,206,11,pink,3,.65,5)
 coil(213,237,14,0xffa124,4,.44,5)
 for(let i=0;i<5;i++)ribbon(curve(20,t=>[-25+t*(168+i*8),157+14*i+16*sin(t*4+i*.5)+22*t]),[pink,blue,leaf,ivory,0x7164b0][i],.54,5,.58*i+.16)
 const g=new T.BufferGeometry()
 for(const [k,d,n] of [['position',p,3],['color',color,3],['uv',uv,2]])g.setAttribute(k,new T.Float32BufferAttribute(d,n))
 g.setIndex(ix);g.computeVertexNormals()
 const mat=new T.MeshStandardMaterial({name:'NS_Quilling',vertexColors:true,roughness:.74,side:T.DoubleSide})
 add(g,mat,X,surface,Z,0,0,true)
}
