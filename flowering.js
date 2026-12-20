import * as T from 'three'

export const lawnFlowers=[[16.9,5.8,3.45,1.37],[17.35,-2.6,3.23,1.25],[20,2.3,3.81,1.49]]

// Flowering trees seen either side of the teaching block and on the small
// lawn by the side path. Each twig grows from a branch in world space.
export function flowering({canvas,add,shade}){
 let seed=671206
 const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const range=(a,b)=>a+(b-a)*random()
 const {cos,sin,PI}=Math,tau=2*PI
 const V=(x,y,z)=>new T.Vector3(x,y,z)
 const atlas=canvas(1024,512,c=>{
  function bloom(x,y,r,angle){
   c.save();c.translate(x,y);c.rotate(angle)
   c.scale(r,r*range(.7,1))
   c.fillStyle='#8c1941'
   c.beginPath();c.arc(0,0,.71,0,tau);c.fill()
   for(let i=0;i<5;i++){
    c.rotate(tau/5)
    const g=c.createLinearGradient(0,0,0,-1)
    g.addColorStop(0,'#941136')
    g.addColorStop(.63,['#fa6b9c','#da2654','#ef4868'][Math.floor(random()*3)])
    g.addColorStop(1,'#ffacbd')
    c.fillStyle=g
    c.beginPath();c.moveTo(-.05,.09)
    c.bezierCurveTo(.85,-.47,.35,-1.24,0,-.87)
    c.bezierCurveTo(-.42,-1.23,-.72,-.42,-.05,.09);c.fill()
    c.fillStyle='#ffe6aa';c.beginPath();c.arc(.04,-.29,.052,0,tau);c.fill()
   }
   c.fillStyle='#edbb48';c.beginPath();c.arc(0,0,.115,0,tau);c.fill();c.restore()
  }
  for(let i=0;i<8;i++){
   c.save();c.translate(i%4*256+128,i<4?256:512)
   for(const s of [-1,1,0]){
    const dx=s*range(46,75)+range(-14,14),dy=s?range(112,191):224
    c.strokeStyle='#6a423a';c.lineWidth=s?2.3:3.6
    c.beginPath();c.moveTo(0,0);c.lineTo(0,-.2*dy);c.lineTo(dx*.65,-.63*dy);c.lineTo(dx,-dy);c.stroke()
    for(let j=0;j<6;j++){
     const f=j/7+.12,x=dx*f,y=-dy*f
     c.save();c.translate(x,y);c.rotate((j%2?1:-1)*range(.38,1.23)+s*.38)
     c.fillStyle=j%3?'#74883f':'#c5ce6b'
     c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(14,-13,0,-39);c.quadraticCurveTo(-13,-8,0,0);c.fill();c.restore()
     if(j===0||random()>.8)continue
     bloom(x+range(-8,8),y,range(7,17),f*tau)
    }
    for(let j=0;j<=i%4+1;j++){
     bloom(dx+range(-12,12),-dy+range(-6,16),range(11,20),random()*tau)
    }
   }
   c.restore()
  }
 })
 const flowers=new T.MeshStandardMaterial({name:'NS_Blossom',map:atlas,vertexColors:true,side:T.DoubleSide,
  roughness:.77,alphaTest:.38,emissiveMap:atlas,emissive:0x774c50,emissiveIntensity:.62})
 const bark=new T.MeshStandardMaterial({name:'NS_Twigs',vertexColors:true,roughness:.88})
 function group(material){
  const p=[],n=[],v=[],uv=[],indices=[]
  function point(pos,normal,col,u,w){
   p.push(pos.x,pos.y,pos.z);n.push(normal.x,normal.y,normal.z)
   v.push(col.r,col.g,col.b);uv.push(u,w)
  }
  function quad(a,b,c,d){indices.push(a,b,d,b,c,d)}
  function finish(){
   const geometry=new T.BufferGeometry()
   for(const [key,data,size] of [['position',p,3],['normal',n,3],['color',v,3],['uv',uv,2]])
    geometry.setAttribute(key,new T.Float32BufferAttribute(data,size))
   geometry.setIndex(indices);add(geometry,material,0,0,0)
  }
  return {point,quad,finish,index:()=>p.length/3}
 }
 const buds=group(flowers),limbs=group(bark)
 function branch(a,b,r1,r2,col=0x705040){
  const axis=b.clone().sub(a).normalize(),r=axis.clone().cross(V(.98,.08,.17)).normalize(),t=axis.clone().cross(r)
  const start=limbs.index(),sides=r1>.04?8:4
  for(let i=0;i<sides;i++){
   const theta=i*tau/sides
   const normal=r.clone().multiplyScalar(cos(theta)).addScaledVector(t,sin(theta))
   const tone=new T.Color(col).multiplyScalar(range(.71,1.14))
   limbs.point(a.clone().addScaledVector(normal,r1),normal,tone,0,0)
   limbs.point(b.clone().addScaledVector(normal,r2),normal,tone,1,1)
   const j=start+2*i,k=start+2*((i+1)%sides)
   limbs.quad(j,k,k+1,j+1)
  }
 }
 function spray(from,dir,len,angle){
  const side=dir.clone().cross(V(sin(angle),.01,cos(angle))).normalize()
  const tip=from.clone().addScaledVector(dir,len),i=buds.index()
  const k=Math.floor(random()*8),u=(k%4)/4,v=(k<4?.5:0)
  const normal=side.clone().cross(dir)
  const color=new T.Color(random()>.5?0xffdfd3:0xffdae5).multiplyScalar(range(.83,1.40))
  for(let s of [-1,1])buds.point(from.clone().addScaledVector(side,s*len*.42),normal,color,u+(s===1?.25:0),v)
  for(let s of [1,-1])buds.point(tip.clone().addScaledVector(side,s*len*.42),normal,color,u+(s===1?.25:0),v+.5)
  buds.quad(i,i+1,i+2,i+3)
 }
 function grow(x,z,y,h,reach){
  const base=V(x,y,z),trunk=V(x+range(-.05,.05),y+.15*h,z+range(-.05,.05))
  const fork=V(x+range(-.14,.14),y+.29*h,z+range(-.12,.12))
  shade(x,z,1.38,1.39,y+.013)
  branch(base,trunk,.024*h,.018*h,0xd1c6b7)
  branch(trunk,fork,.018*h,.014*h)
  const phase=random()*tau
  for(let i=0;i<7;i++){
   const a=i*2.4+phase,spread=reach*(i===6?.14:range(.63,.97))
   const point=(angle,height,r)=>V(x+cos(angle)*r,y+h*height,z+sin(angle)*r*.79)
   const knot=point(a+.12,range(.41,.52),spread*.46)
   const high=i===6?.91:range(.59,.87)
   const tip=point(a,high,spread)
   branch(fork,knot,.009*h,.006*h)
   branch(knot,tip,.006*h,.002*h)
   for(let j=0;j<4;j++){
    const t=range(.17,.27)+.22*j,start=knot.clone().lerp(tip,t)
    const end=point(a+(j%2?1:-1)*range(.14,.55),.6*(1-t)+t*high+range(.016,.115),spread*(t*.53+.61))
    branch(start,end,.00355*h,.001*h)
    const axis=end.clone().sub(start).normalize()
    for(let k=0;k<4;k++){
     const th=range(0,tau)
     const dir=axis.clone().add(V(cos(th)*.68,.65,sin(th)*.68)).normalize()
     spray(start.clone().lerp(end,.23+k*.25),dir,range(.36,.60),range(0,tau))
    }
   }
  }
 }
 // Keep the lower set on the same three planting points as the lawn colliders.
 for(const [x,z,h,spread] of lawnFlowers)grow(x,z,.036,h,spread)
 for(const [x,z,h] of [[-17.81,12.36,4.96],[-13.93,12.55,4.65],[-9.44,12.40,4.9],[11.23,12.6,4.56],[15.63,12.5,4.96],[18.69,12.64,4.48]]){
  grow(x,z,1.916,h,1.49)
 }
 limbs.finish();buds.finish()
}
