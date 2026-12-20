import * as T from 'three'

const PI=Math.PI,half=PI/2
export function courtGear({canvas,add,box,face,pole,shade,block,repeat,finishes}){
 const yellow=0xffc928,violet=0x5036aa,white=0xf3f0e4
 const mesh=new T.MeshLambertMaterial({map:repeat(canvas(64,64,c=>{
  c.fillStyle='#191c27';c.fillRect(0,0,5,64);c.fillRect(0,0,64,5)
 }),195,24),transparent:true,opacity:.92,depthWrite:false,side:T.DoubleSide})
 function tube(points,r,m){
  const line=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
  add(new T.TubeGeometry(line,points.length===2?1:16,r,7),m,0,0,0,0,0,false)
 }
 // Keep the collectible on the left court. The other net runs lengthwise
 // in front of the annex, as seen looking down from the school steps.
 for(const right of [true,false]){
  const x=right?-11.45:11.45,angle=right?-half:0
  const point=(a,y,b=0)=>right?[x-b,y,1+a]:[x+a,y,1+b]
  const paint=new T.MeshBasicMaterial({color:0xf7f1dc,transparent:true,opacity:right?.095:.4,depthWrite:false})
  const stripe=(a,b,w,d)=>face(...point(a,.008,b),w,d,paint,angle,-half)
  for(const s of [-1,1]){
   const t=s*3.05,base=t+s*.245
   pole(...point(t,.818),.026,1.536,yellow)
   pole(...point(t,1.593),.029,.033,0x3d3c49)
   box(...point(t,.036),.46,.069,.087,yellow,angle)
   box(...point(base,.214),.336,.34,.35,violet,angle)
   box(...point(base,.39),.348,.02,.36,0x634dc3,angle)
   for(const b of [-1,1]){
    const wheel=base+s*.143
    const disk=(d,r,depth,m)=>add(new T.CylinderGeometry(r,r,depth,16),m,...point(wheel,.068,b*d),angle,half)
    disk(.191,.066,.046,0x272634);disk(.216,.044,.009,white);disk(.222,.017,.01,0x63616b)
    tube([point(t,.76),point(base+s*.154,.392,b*.16)],.013,violet)
   }
   shade(x+(right?0:base),1+(right?base:0),1.07,1.09)
   stripe(t,0,.04,13.4);stripe(t-s*.46,0,.04,13.4)
   for(const a of [1.98,5.94,6.7])stripe(0,s*a,6.1,.04)
   stripe(0,s*4.33,.04,4.72)
  }
  for(const [y,h,sag,mat] of [[1.16,.75,.07,mesh],[1.535,.044,.07,white],[.785,.015,.07,0x24272a]]){
   const g=mat===mesh?new T.PlaneGeometry(6.1,h,36,1):new T.BoxGeometry(6.1,h,.013,36)
   const p=g.attributes.position
   for(let k=0;k<p.count;k++)p.setY(k,p.getY(k)-sag*(1-(p.getX(k)/3.05)**2))
   g.computeVertexNormals();add(g,mat,x,y,1,angle,0,false)
  }
  block(x,1,right?.41:6.99,right?6.99:.41)
 }
 const pv=canvas(192,128,(c,w,h)=>{
  c.fillStyle='#505d79';c.fillRect(0,0,w,h);c.strokeStyle='#c0c5cc'
  for(let i=0;i<w;i+=24)for(let j=0;j<h;j+=32)c.strokeRect(i,j,24,32)
 })
 for(const x of [-1,1])for(const [a,z] of [[9.72,-9.54],[16.04,7.7]]){
  const X=a*x,dir=z>0?-1:1
  const at=(d,y)=>[X,y,z+dir*d]
  pole(X,2.64,z,.078,5.28,white,.04)
  pole(X,.54,z,.084,1.08,0x2151a4,.076)
  tube([at(0,4.45),at(-.23,4.62),at(-.24,4.92),at(-.02,5.09),at(1.08,5.33)],.029,white)
  tube([at(-.25,4.76),at(0,4.76)],.013,white)
  for(const [h,r,m] of [[5.36,.093,0x173f89],[5.301,.067,0x283135],[5.266,.051,0xede3c8]]){
   const k=m===0xede3c8?.64:1
   const bulb=k<1?finishes.lampAt(...at(1.259,h-.066),1.25):m
   add(new T.SphereGeometry(1,16,8).scale(.16*k,r,.373*k),bulb,...at(1.259,h),0,-.16*dir)
  }
  tube([at(0,3.32),at(-.48,3.48)],.028,white)
  add(new T.BoxGeometry(.62,.039,.435),finishes.steel,...at(-.434,3.58),0,.51*dir)
  face(...at(-.422,3.603),.59,.41,pv,0,-half+.51*dir)
 }
}
