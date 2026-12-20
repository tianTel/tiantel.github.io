import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {shelter} from './west-layout.js'
import {LOWER as floor} from './elevation.js'

const PI=Math.PI
const {x,z,width,depth}=shelter
const left=x-width/2,right=x+width/2,front=z+depth/2,back=z-depth/2

export function cycleShelter({scene,box,pole,face,rod,block,shade,canvas,finishes,grain,repeat}){
 const paint=new T.MeshStandardMaterial({name:'NS_Shelter',color:0x447071,roughness:.44,metalness:.4,envMapIntensity:.64})
 const edge=0x92b5b5,steel=0x617a7c
 const pad=finishes.stone(repeat(grain('#b9b6aa',.09),2,1))
 box(x,floor-.029,z,width+.25,.081,depth+.22,pad)
 for(const s of [-1,1])box(x+s*width/2,floor+.061,z,.11,.111,depth,0x9b998f)
 const top=dz=>floor+2.78+.475*(1-(dz/(depth/2))**2)
 const skin=new T.MeshStandardMaterial({name:'NS_Canopy',metalness:.22,roughness:.51,envMapIntensity:.63,
  map:repeat(canvas(128,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,w,0)
   for(const [a,col] of [[0,'#7da49e'],[.075,'#bad8d1'],[.14,'#447674'],[.26,'#427576'],[.39,'#599495'],[.81,'#579095'],[.95,'#6ea4a3'],[1,'#7da49e']])g.addColorStop(a,col)
   c.fillStyle=g;c.fillRect(0,0,w,h)
   for(let i=0;i<28;i++){
    c.fillStyle=i%2?'#d7f0de0d':'#15353409'
    c.fillRect(i*17%127,(18*i)%512-50,i%3+1,240)
   }
  }),48,1),side:T.DoubleSide})
 const roof=new T.PlaneGeometry(width+.17,depth,1,24)
 const p=roof.attributes.position
 for(let i=0;i<p.count;i++){
  const u=p.getX(i),v=-p.getY(i)
  p.setXYZ(i,u,top(v)-floor,v)
 }
 roof.computeVertexNormals()
 const canopy=new T.Mesh(roof,skin)
 canopy.position.set(x,floor,z);canopy.updateMatrix();canopy.matrixAutoUpdate=false
 canopy.castShadow=canopy.receiveShadow=true
 canopy.userData.west='车棚弧顶'
 scene.add(canopy)
 for(let j=0;j<=3;j++){
  const u=left+.085+j*(width-.17)/3
  for(const v of [back+.18,front-.14]){
   box(u,floor+1.375,v,.094,2.75,.105,paint)
   box(u,floor+.136,v,.189,.25,.196,0x94968e)
   box(u,floor+.27,v,.147,.038,.153,steel)
   block(u,v,.19,.2)
   const s=j===3?-1:1
   for(const dir of j===1||j===2?[-1,1]:[s]){
    rod([u,floor+2.18,v],[u+.46*dir,floor+2.686,v],.055,paint,true)
   }
   rod([u,floor+2.09,v],[u,floor+2.928,v+(v<z?.61:-.61)],.059,paint,true)
  }
  const dz=depth/16
  for(let i=0;i<16;i++){
   const a=dz*i-depth/2,b=a+dz
   rod([u,top(a)-.064,z+a],[u,top(b)-.064,z+b],.112,paint,true)
  }
  if(j===0||j===3){
   box(u,floor+2.67,z,.1,.12,depth-.12,paint)
   for(let k=-3;k<=3;k++){
    const a=z+k*.4,b=a+.2,h=top(k*.4)-.082
    for(const side of [-1,1])rod([u,h,a],[u,floor+2.69,b+(side<0?-.4:0)],.037,edge,true)
   }
  }
 }
 for(let j=-4;j<=4;j++){
  const dz=depth*j/8
  box(x,top(dz)-.05,z+dz,width+.12,j%4?.063:.173,.055,j%4?steel:paint)
  if(!j||Math.abs(j)===4)box(x,top(dz)+.014,z+dz,width+.19,.041,.082,edge)
 }
 for(const v of [back+.18,front-.14])box(x,floor+2.69,v,width,.115,.114,paint)
 // Drain gutter and downpipe. The clear side of the rack faces the school.
 box(x,floor+2.697,back-.034,width+.13,.108,.123,0x9daba8)
 pole(left+.18,floor+1.36,back-.04,.052,2.72,0xa3b7b6)
 for(let i=0;i<3;i++)box(left+.18,floor+.25+i*1.1,back+.029,.122,.034,.18,paint)
 const label=canvas(800,164,(c,w,h)=>{
  c.fillStyle='#205d5d';c.fillRect(0,0,w,h)
  c.strokeStyle='#deecdc';c.lineWidth=3;c.strokeRect(9,9,w-18,h-18)
  c.lineWidth=7;c.lineJoin='round';c.lineCap='round'
  for(const a of [69,164]){c.beginPath();c.arc(a,100,32,0,PI*2);c.stroke()}
  c.beginPath();c.moveTo(69,100);c.lineTo(98,61);c.lineTo(145,61);c.lineTo(110,100);c.closePath()
  c.moveTo(111,100);c.lineTo(92,47);c.moveTo(78,47);c.lineTo(102,47)
  c.moveTo(164,100);c.lineTo(138,39);c.lineTo(158,39);c.stroke()
  c.font='bold 95px "Microsoft YaHei", sans-serif';c.fillStyle='#fffae8'
  c.textBaseline='middle';c.textAlign='center';c.fillText('自 行 车 棚',493,88)
 })
 box(x,floor+2.689,front+.062,1.59,.338,.083,0xe3e4da)
 face(x,floor+2.689,front+.105,1.561,.32,label)
 // Racks, alternating spaces, and the actual bikes share the same local axes.
 const paintwork=[0x206d73,0x9f3d35,0x293f5e,0x6d9790,0xdab269,0x87474e,0x4e6c93,0x224e45,0xc3c7bc]
 const detailed=!!window.CAMPUS_PBR?.files?.alloy
 const coat={vertexColors:true,side:T.DoubleSide}
 const enamel=detailed?[
   new T.MeshPhysicalMaterial({...coat,name:'NS_BikePaint',roughness:.51,metalness:.21,clearcoat:.78,clearcoatRoughness:.18,envMapIntensity:.82}),
   new T.MeshStandardMaterial({...coat,name:'NS_BikeAlloy',roughness:.62,metalness:.91,envMapIntensity:1.27}),
   new T.MeshStandardMaterial({...coat,name:'NS_BikeRubber',roughness:1,envMapIntensity:.38}),
   new T.MeshPhysicalMaterial({...coat,name:'NS_BikeLeather',roughness:.91,clearcoat:.11,clearcoatRoughness:.59,envMapIntensity:.53})
 ]:new T.MeshStandardMaterial({name:'NS_Cycles',vertexColors:true,metalness:.28,roughness:.43,envMapIntensity:.71})
 const stalls=[]
 for(let j=0;j<9;j++){
  const u=x+(j-4)*.719,v=z-.137+.12*Math.sin(4*j)
  const yaw=.405+.07*Math.sin(2*j),scale=1-.027*(j%3)
  const dx=Math.sin(yaw),dz=Math.cos(yaw)
  stalls.push({u,v,yaw,scale})
  // Angle the fork of each stand around the rear wheel.
  const anchor=(t,h,d)=>[u+dx*t+dz*d,floor+h,v+dz*t-dx*d]
  for(const d of [-.067,.067]){
   const bottom=anchor(-.77*scale,.042,d),apex=anchor(-.58*scale,.321,d),tip=anchor(-.31*scale,.042,d)
   rod(bottom,apex,.014,finishes.steel)
   rod(apex,tip,.014,finishes.steel)
   rod(bottom,tip,.026,steel,true)
  }
  if(j<8)box(u+.3595,floor+.014,front-.396,.027,.006,.645,0xe5dec4)
 }
 box(x-.135,floor+.027,back+.95,width-.21,.03,.084,steel)
 for(const i of [0,1,3,4,5,7,8]){
  const bike=new T.Mesh(bicycle(i,paintwork[i],detailed),enamel)
  const {u,v,yaw,scale}=stalls[i]
  bike.position.set(u,floor+.012,v)
  bike.rotation.y=yaw
  bike.scale.setScalar(scale)
  bike.updateMatrix();bike.matrixAutoUpdate=false
  bike.castShadow=bike.receiveShadow=true
  bike.userData.west='自行车 '+(i+1)
  scene.add(bike)
  shade(u,v,1.22,2.65,floor+.021)
  for(const d of [-1,1]){
   const run=d*scale*.522
   const wx=u+Math.sin(yaw)*run,wz=v+Math.cos(yaw)*run
   shade(wx,wz,.37,.64,floor+.022)
   if(detailed)shade(wx,wz,.135,.305,floor+.016)
  }
 }
 // Reserve space for the handlebars as well as the wheels.
 for(const [a,b] of [[0,1],[3,5],[7,8]]){
  const lo=x+(a-4)*.719,hi=x+(b-4)*.719
  block((lo+hi)/2,z-.11,hi-lo+1.03,2.18)
 }
 block(x,back+.6,width,1.19)
}

function bicycle(i,frame,detailed){
 const parts=[],ink=0x252827,alloy=0xc6c9c1,steel=0x757f7d,saddle=i%3?0x302821:0x6a4331
 const sections=[[],[],[],[]]
 const put=(g,color,x=0,y=0,z=0,kind=color===ink?2:color===saddle?3:color===steel||color===alloy?1:0)=>{
  const attr=new Float32Array(g.attributes.position.count*3)
  const c=new T.Color(color)
  if(detailed)c.multiplyScalar([1.36,1.21,1.19,1.42][kind])
  for(let j=0;j<attr.length;j+=3)c.toArray(attr,j)
  g.setAttribute('color',new T.BufferAttribute(attr,3))
  const target=detailed?sections[kind]:parts
  target.push(g.translate(x,y,z))
 }
 const tube=(a,b,r,col,n=6)=>{
  const v=new T.Vector3(...b).sub(new T.Vector3(...a))
  const g=new T.CylinderGeometry(r,r,v.length()+.001,detailed&&r>.01?14:n,1,true)
  if(detailed){
    const uv=g.attributes.uv
    for(let t=0;t<uv.count;t++)uv.setXY(t,uv.getX(t)*Math.max(.26,2*PI*r/.31),uv.getY(t)*v.length()/.31)
  }
  g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
  put(g,col,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
 }
 const bar=(points,r,col,n)=>points.slice(1).forEach((p,j)=>tube(points[j],p,r,col,n))
 const ell=(x,y,z,w,h,d,col)=>put(new T.SphereGeometry(1,detailed?22:10,detailed?12:6).scale(w,h,d),col,x,y,z)
 const hub=.334,span=.522,rear=[0,hub,-span],axle=[0,.289,-.066]
 const seat=[0,.75,-.201],fork=[0,.675,.367],stem=[0,.84,.311]
 // Rolled rims, tyres, alternating crossed spokes and painted mudguards.
 for(const s of [-1,1]){
  const z=s*span
  const tyre=new T.TorusGeometry(.31,.024,detailed?18:7,detailed?128:32)
  if(detailed){
    const {position,normal,uv}=tyre.attributes
    for(let k=0;k<position.count;k++){
      const u=uv.getX(k),v=uv.getY(k),a=Math.min(v,1-v)
      const ridge=a<.177&&Math.cos(PI*2*(48*u+a*4.5))>.04?.0017:0
      for(let axis=0;axis<3;axis++)position.array[k*3+axis]+=normal.array[k*3+axis]*ridge
      uv.setXY(k,u*12,v)
    }
    tyre.computeVertexNormals()
    for(const side of [-1,1])put(new T.TorusGeometry(.302,.0018,5,64).rotateY(PI/2),0xbcb399,side*.0228,hub,z,2)
    for(const sign of [-1,1]){
      const a=(.53+i*.6)*s
      const reflector=new T.BoxGeometry(.008,.015,.073).rotateX(a)
      put(reflector,0xffac37,.002,hub+sign*.208*Math.cos(a),z+sign*.208*Math.sin(a))
    }
    tube([0,hub-.289,z],[0,hub-.253,z],.005,steel)
  }
  put(tyre.rotateY(PI/2),ink,0,hub,z)
  put(new T.TorusGeometry(.287,.012,detailed?9:5,detailed?64:28).rotateY(PI/2),alloy,0,hub,z)
  tube([-.059,hub,z],[.059,hub,z],.028,steel,9)
  const spokes=detailed?28:18
  for(let j=0;j<spokes;j++){
   const a=j*PI*2/spokes
   tube([j%2?.034:-.034,hub,z],[0,hub+.29*Math.cos(a),z+.29*Math.sin(a)],.002,alloy,3)
  }
  if(detailed){
   // A shallow, rolled sheet with a lip on each side. The front wheel
   // stays exposed ahead of the fork and the rear has a longer splash tail.
   const guard=new T.PlaneGeometry(1,1,10,56)
   const {position,uv}=guard.attributes
   const start=s>0?-1.82:-2.02,arc=s>0?2.68:3.22
   for(let j=0;j<position.count;j++){
    const t=(uv.getX(j)-.5)*2.58,a=start+uv.getY(j)*arc
    const r=.326+.032*Math.cos(t)
    position.setXYZ(j,.032*Math.sin(t),r*Math.cos(a),r*Math.sin(a))
    uv.setXY(j,uv.getX(j)*.24,uv.getY(j)*3.7)
   }
   guard.computeVertexNormals()
   put(guard,i%2?steel:frame,0,hub,z)
   for(const side of [-1,1]){
    const edgePoints=Array.from({length:41},(_,i)=>{
     const a=start+i/40*arc
     return new T.Vector3(.0305*side,hub+.335*Math.cos(a),z+.335*Math.sin(a))
    })
    put(new T.TubeGeometry(new T.CatmullRomCurve3(edgePoints),40,.0023,5,false),alloy)
    tube([.039*side,hub,z],[.031*side,hub+.115,z-.315],.004,steel)
    ell(side*.059,hub,z,.01,.012,.012,alloy)
   }
   if(s>0){
    // Light, bracket and fork crown below the basket.
    tube([0,.69,.399],[0,.714,.587],.008,steel)
    tube([0,.714,.577],[0,.714,.623],.028,steel,18)
    ell(0,.714,.623,.026,.026,.007,0xfff2ce)
   }
  }else{
   const fender=new T.CylinderGeometry(.354,.354,.056,20,1,true,-1.22+(s<0?-.54:.38),2.61).rotateZ(-PI/2)
   fender.rotateX(-PI/2)
   put(fender,i%2?steel:frame,0,hub,z)
   for(const k of [-1,1])tube([.038*k,hub,z],[.025*k,hub+.13,z+.324*s],.005,steel)
  }
 }
 for(const s of [-1,1]){
  const p=[s*.046,hub,-span]
  tube(p,seat,.012,frame);tube(p,axle,.013,frame)
  bar([[s*.044,hub,span],[s*.036,.436,.45],fork],.016,frame)
 }
 tube(axle,[0,.792,-.21],.023,frame,9)
 tube(axle,fork,.025,frame,9);tube(fork,stem,.026,frame,9)
 tube([0,.782,-.21],[0,.872,-.234],.018,alloy)
 if(i%3===0)tube(seat,stem,.019,frame)
 else bar([[0,.563,-.15],[0,.482,.032],[0,.63,.249],stem],.018,frame)
 if(detailed){
   const seatTop=new T.SphereGeometry(1,32,18),p=seatTop.attributes.position
   for(let k=0;k<p.count;k++){
     const z=p.getZ(k),x=p.getX(k)
     const neck=.049+.074*(1-T.MathUtils.smoothstep(z,-.52,.54))
     p.setXYZ(k,x*neck,p.getY(k)*.036+.014*z*z-.008*(1-x*x),z*.153)
   }
   seatTop.computeVertexNormals()
   put(seatTop,saddle,0,.889,-.203)
   for(const s of [-1,1])bar([[s*.024,.851,-.103],[s*.038,.826,-.22],[s*.056,.86,-.29]],.006,alloy)
 }else{
   ell(0,.886,-.249,.1,.042,.094,saddle);ell(0,.874,-.158,.054,.026,.096,saddle)
 }
 // Chainring, chain guard, pedals, rear rack and kickstand.
 put(new T.TorusGeometry(.09,.011,5,18).rotateY(PI/2),alloy,.06,.289,-.066)
 tube([-.088,.289,-.066],[.088,.289,-.066],.03,steel)
 for(const s of [-1,1]){
  tube([.056,.289+.09*s,-.066],[.056,hub+.04*s,-span],s===1?.014:.005,steel)
  tube([.08*s,.289,-.066],[.08*s,.289-.114*s,-.066+.079*s],.011,alloy)
  put(new T.BoxGeometry(.1,.023,.063),ink,.117*s,.289-.114*s,-.066+.079*s)
  tube([.042*s,hub,-span],[.079*s,.731,-.666],.009,steel)
  bar([[.04*s,.682,-.202],[.079*s,.731,-.33],[.079*s,.731,-.735]],.01,steel)
 }
 for(let j=0;j<5;j++)tube([-.079,.731,-.734+j*.099],[.079,.731,-.734+j*.099],.009,steel)
 put(new T.BoxGeometry(.084,.044,.036),0xbe3124,0,.693,-.753)
 tube([-.04,.32,-.251],[-.216,.01,-.4],.011,steel)
 // Swept handlebars with brake levers, bell and grips.
 const H=1.034+.028*(i%3)
 bar([stem,[0,H-.06,.273],[0,H,.34]],.016,alloy)
 for(const s of [-1,1]){
  bar([[0,H,.34],[s*.155,H+.024,.333],[s*.263,H+.036,.237]],.015,alloy)
  tube([s*.192,H+.028,.301],[s*.287,H+.036,.221],.021,saddle,9)
  if(detailed){
   ell(s*.287,H+.036,.221,.021,.021,.02,saddle)
   tube([s*.19,H+.028,.303],[s*.2,H+.029,.294],.0225,alloy)
  }
  tube([s*.155,H+.026,.339],[s*.271,H+.007,.322],.008,steel)
  bar([[s*.169,H,.338],[s*.128,.908,.435],[s*.047,.691,.388]],.004,ink,4)
 }
 ell(-.139,H+.048,.333,.025,.023,.026,alloy)
 if(i%3!==0){
  for(let j=0;j<4;j++){
   const u=j/3,h=.752+.203*u,w=.142+.044*u,d=.094+.027*u
   bar([[-w,h,.55-d],[w,h,.55-d],[w,h,.55+d],[-w,h,.55+d],[-w,h,.55-d]],j===3?.008:.004,ink,5)
  }
  for(let j=-3;j<=3;j++)for(const s of [-1,1]){
   tube([j*.047,.752,.55+s*.094],[j*.062,.955,.55+s*.121],.004,ink,4)
   tube([s*.142,.752,.55+j*.031],[s*.186,.955,.55+j*.04],.004,ink,4)
  }
  put(new T.BoxGeometry(.284,.015,.189),ink,0,.751,.55)
  tube([0,.755,.56],[0,.696,.378],.014,steel)
 }
  // Share a material pass across the spokes and sections of tubing.
 return detailed?mergeGeometries(sections.map(group=>mergeGeometries(group)),true):mergeGeometries(parts)
}
