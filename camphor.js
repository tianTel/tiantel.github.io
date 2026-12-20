import * as T from 'three'
import {front,rear} from './annex-layout.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {behindSchool} from './batches.js'

// campus.py exports the trunks, proxy branches and curled sprays in the
// same tree order. Take the three matching slices without copying the GLB.
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const up=V(0,1,0),tau=2*Math.PI
function slice(src,id,origin){
  const g=new T.BufferGeometry(),nv=src.attributes.position.count/19,ni=src.index.count/19
  const start=id*nv
  if(!Number.isInteger(nv)||!Number.isInteger(ni))throw Error('Unexpected tree layout')
  for(const [name,a] of Object.entries(src.attributes)){
    const n=name==='uv'?2:3,attr=new T.BufferAttribute(new Float32Array(n*nv),n)
    for(let i=0;i<nv;i++){
      attr.setXY(i,a.getX(start+i),a.getY(start+i))
      if(n===3)attr.setZ(i,a.getZ(start+i))
    }
    g.setAttribute(name,attr)
  }
  const faces=src.index.array.slice(id*ni,(id+1)*ni)
  for(let i=0;i<ni;i++){
    const k=faces[i]-start
    if(k<0||k>=nv)throw Error('Detached tree section')
    faces[i]=k
  }
  g.setIndex(new T.BufferAttribute(faces,1))
  if(!origin){
    origin=cap(g,0,18)
    origin.y+=.176
  }
  g.translate(-origin.x,-origin.y,-origin.z)
  return {g,origin}
}
function cap(geo,offset,sides){
  const ix=geo.index.array,ids=new Set(ix.subarray(offset,offset+3*(sides-2))),center=V()
  if(ids.size!==sides)throw Error('Missing branch cap')
  for(const k of ids)center.add(V().fromBufferAttribute(geo.attributes.position,k))
  return center.divideScalar(ids.size)
}

class Surface {
  points=[]; normals=[]; colors=[]; uv=[]; index=[]
  vertex(p,n,c,u,v){
    this.points.push(p.x,p.y,p.z);this.normals.push(n.x,n.y,n.z)
    this.colors.push(c.r,c.g,c.b);this.uv.push(u,v)
  }
  quad(i,stride){this.index.push(i,i+1,i+stride,i+stride,i+1,i+stride+1)}
  mesh(){
    const g=new T.BufferGeometry()
    for(const [name,data,size] of [['position',this.points,3],['normal',this.normals,3],['color',this.colors,3],['uv',this.uv,2]])
      g.setAttribute(name,new T.Float32BufferAttribute(data,size))
    g.setIndex(this.index)
    return g
  }
}

function newGrowth(trunk,seed){
  const rnd=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
  const wood=new Surface(),leaf=new Surface()
  const vec=(a,y=0)=>V(Math.cos(a),y,Math.sin(a))
  function taper(path,radii,segments=5){
    let side=V(1,0,0),distance=0
    const tone=new T.Color(0xd6c4a6).multiplyScalar(.66+rnd()*.27)
    for(let j=0;j<path.length;j++){
      const p=path[j],t=path[Math.min(path.length-1,j+1)].clone().sub(path[Math.max(0,j-1)]).normalize()
      side.addScaledVector(t,-side.dot(t)).normalize()
      const b=t.clone().cross(side)
      if(j)distance+=p.distanceTo(path[j-1])
      const first=wood.points.length/3
      for(let k=0;k<=segments;k++){
        const a=k*tau/segments,n=side.clone().multiplyScalar(Math.cos(a)).addScaledVector(b,Math.sin(a))
        wood.vertex(p.clone().addScaledVector(n,radii[j]),n,tone,k/segments*.38,distance)
        if(j&&k<segments)wood.quad(first-segments-1+k,segments+1)
      }
    }
  }
  // Follow the existing buttresses out into the shallow surface roots.
  for(let k=0;k<6;k++){
    const angle=tau*(k+rnd()*.6)/6,dir=vec(angle),size=.63+rnd()*.41
    const mid=vec(angle+.14).multiplyScalar(size*.57).setY(.042)
    taper([dir.clone().multiplyScalar(.1).setY(.43),dir.clone().multiplyScalar(.26).setY(.13),mid,
      vec(angle-.11).multiplyScalar(size*.79).setY(.016),vec(angle+.075).multiplyScalar(size).setY(-.035)],
      [.106,.12,.057,.029,.012],8)
    taper([mid,vec(angle+.45).multiplyScalar(size*.71).setY(.023),vec(angle+.59).multiplyScalar(size*.93).setY(-.025)],[.036,.021,.006])
  }
  function blade(p,a,tint,pendent=false){
    const heading=vec(a,rnd()*.94-(pendent?.84:.51)).normalize(),side=heading.clone().cross(up).normalize()
    const normal=side.clone().cross(heading),length=(.117+rnd()*.124)*(pendent?.79:1),bank=(rnd()-.5)*1.46
    const width=length*(.37+.29*rnd()),tile=Math.floor(rnd()*4)
    const first=leaf.points.length/3
    for(let k=0;k<=2;k++)for(let j=0;j<3;j++){
      const v=k*.5,h=j-1
      const point=p.clone().addScaledVector(heading,v*length).addScaledVector(side,width*h*.5)
        .addScaledVector(normal,length*(.09*Math.sin(Math.PI*v)-.081*v*v-.061*h*h)+h*bank*width*.42)
      const n=normal.clone().addScaledVector(side,.41*h-bank*.65).addScaledVector(heading,v*.4).normalize()
      leaf.vertex(point,n,tint.clone().multiplyScalar(.79+v*.45),(tile+.011+j*.489)/4,.003+v*.492)
      if(k<2&&j<2)leaf.quad(first+3*k+j,3)
    }
  }
  // Use the actual tube ends, including the two asymmetric sub-forks on
  // every bough. The cap ranges follow tube() in campus.py, not vertex IDs.
  let cursor=0
  const lowForks=[]
  function next(sides,rings){
    cursor+=6*(sides*rings-2)
    return cap(trunk,cursor-3*(sides-2),sides)
  }
  next(18,28)
  for(let i=0;i<5;i++)next(10,5)
  for(let j=0;j<7;j++){
    const tips=[next(10,9),next(5,2)]
    for(let side=0;side<2;side++){
      // The beginning of the secondary branch is on the underside of
      // the existing scaffold. Use it as the attachment of a drooping spray.
      const joint=cap(trunk,cursor,10)
      if(side===0)lowForks.push(joint)
      tips.push(next(10,5),next(5,2))
    }
    for(const start of tips){
      const angle=Math.atan2(start.z,start.x)+(rnd()-.5)*1.63
      const node=start.clone().addScaledVector(vec(angle,.27),.24)
      const end=node.clone().addScaledVector(vec(angle-.32,rnd()-.84),.36+rnd()*.22)
      taper([start,node,end],[.018,.012,.002])
      for(let s of [-1,1]){
        const a=angle+s*(.66+rnd()*.47)
        const p=node.clone().lerp(end,.12+rnd()*.47)
        const tip=p.clone().addScaledVector(vec(a,rnd()-.83),.29+rnd()*.21)
        taper([p,tip],[.008,.0018],4)
        const tone=new T.Color([0x6e913d,0x5b862d,0x86af42,0x97b84d,0x60863b][Math.floor(rnd()*5)])
        for(let k=0;k<9;k++)blade(p.clone().lerp(tip,k/8),a+(k%2?-1:1)*(.46+rnd()*.88),tone)
        blade(tip,a,tone)
      }
    }
  }
  if(cursor!==trunk.index.count)throw Error('Branch count changed')
  // Small fans spring from alternating lower forks, below the large leaves
  // of the original crown. Their tips turn back up towards the light.
  for(const [j,joint] of lowForks.entries()){
    if(joint.y<2.59||rnd()<.16)continue
    const a=Math.atan2(joint.z,joint.x)+(j%2?.61:-.61)
    const reach=.67+rnd()*.62
    const end=joint.clone().addScaledVector(vec(a,-.32-rnd()*.24),reach)
    const elbow=joint.clone().lerp(end,.56).addScaledVector(vec(a+1.57,.69),.14)
    taper([joint,elbow,end],[.034,.017,.004],7)
    for(let k=0;k<5;k++){
      const angle=a+(k%2?-1:1)*(.26+rnd()*.99)
      const base=elbow.clone().lerp(end,k*.24)
      const stem=base.clone().addScaledVector(vec(angle,-.27-rnd()*.36),.22+rnd()*.13)
      const tip=stem.clone().addScaledVector(vec(angle+.19,rnd()*.53-.14),.21+rnd()*.13)
      taper([base,stem,tip],[.008,.005,.0014],4)
      const color=new T.Color([0x91b540,0x84a938,0xa4bc44,0x6b9638,0x618743][Math.floor(rnd()*5)])
      for(let n=0;n<11;n++){
        const p=n<5?base.clone().lerp(stem,(n+1)/5):stem.clone().lerp(tip,(n-4)/6)
        blade(p,angle+(n%2?-1:1)*(.64+rnd()*.64),color.clone().multiplyScalar(.74+.064*n),true)
      }
      blade(tip,angle,color,true)
    }
  }
  return [mergeGeometries([trunk,wood.mesh()]),leaf.mesh()]
}

export function camphors(scene,trees,{branches,crown,proxy},clock){
  const group=[],frustum=new T.Frustum(),vp=new T.Matrix4()
  const blades=new T.MeshLambertMaterial({name:'NS_AvenueLeaf',vertexColors:true,side:T.DoubleSide,alphaTest:.33})
  blades.onBeforeCompile=s=>{
    s.uniforms.foliageTime=clock
    s.vertexShader='uniform float foliageTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      vec3 tipWorld=(instanceMatrix*vec4(position,1.)).xyz;
      float w=dot(tipWorld.xz,vec2(.87,.42))+foliageTime*1.65;
      transformed.xz+=vec2(1.,.43)*(.009*sin(w)+uv.y*.034*sin(2.3*w+position.y));`)
    s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',`
      float glow=pow(max(0.,dot(normalize(-vViewPosition),mat3(viewMatrix)*uSolar)),3.);
      float scatter=.5+.5*dot(normal,mat3(viewMatrix)*uSolar);
      outgoingLight+=diffuseColor.rgb*skyFill*(vec3(.14,.22,.11)+glow*vec3(.70,.55,.23)+(.29-.25*scatter)*vec3(.93,.84,.35));
      #include <opaque_fragment>`)
  }
  const ids=[0,2,4,6,8,10,13,17]
  const variants=ids.map((id,i)=>{
    const {g,origin}=slice(branches.geometry,id)
    const top=slice(crown.geometry,id,origin).g,distant=slice(proxy.geometry,id,origin).g
    const [timber,fine]=newGrowth(g,9119+id*937)
    top.computeBoundingBox()
    const height=top.boundingBox.max.y
    const instances=trees.filter((t,j)=>(j+t.variant*3)%ids.length===i)
    for(const tree of instances){
      const factor=7/height
      tree.matrix.scale(V(factor*1.04,factor,factor*1.04))
      // Keep the crowns next to the annex out of the rooms. Fit the
      // across-wall extent only, with enough clearance for leaf sway.
      const {x,z}=tree.sphere.center
      if(z>-19&&z<16&&x>rear-6&&x<front+5){
       const side=x>front?-1:1
       const limit=(side<0?x-front:rear-x)-.19
       const e=tree.matrix.elements
       let reach=0
       for(const geo of [timber,top,fine,distant]){
        const p=geo.attributes.position
        for(let k=0;k<p.count;k++)reach=Math.max(reach,side*(p.getX(k)*e[0]+p.getZ(k)*e[8]))
       }
       if(limit>0&&reach>limit){
        e[0]*=limit/reach;e[8]*=limit/reach
       }
      }
      tree.sphere.radius*=1.24
    }
    function batch(geo,material,role,cast){
      const m=new T.InstancedMesh(geo,material,instances.length)
      m.name='樟树 · '+role+' '+id
      m.castShadow=cast;m.receiveShadow=true;m.frustumCulled=false;m.matrixAutoUpdate=false
      m.instanceMatrix.setUsage(T.DynamicDrawUsage)
      m.instanceColor=new T.InstancedBufferAttribute(new Float32Array(instances.length*3),3).setUsage(T.DynamicDrawUsage)
      scene.add(m)
      const part={m,items:[],count:0,dirty:true}
      group.push(part)
      return part
    }
    return {instances,bark:batch(timber,branches.material,'曲干',true),far:batch(distant,proxy.material,'远枝',true),
      crown:batch(top,crown.material,'树冠',true),tips:batch(fine,blades,'叶梢',false)}
  })
  const enqueue=(part,t)=>{
    if(part.items[part.count]!==t){part.items[part.count]=t;part.dirty=true}
    part.count++
  }
  return (camera,quality,keepAll)=>{
    const [woodRange,leafRange]=quality==='ultra'?[84,32]:quality==='high'?[64,21]:quality==='low'?[19,6]:[39,12]
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const part of group)part.count=0
    for(const batch of variants)for(const t of batch.instances){
      const {center:p,radius:r}=t.sphere
      if(!keepAll&&(!frustum.intersectsSphere(t.sphere)||behindSchool(camera.position,p.x-r,p.x+r,p.y+r,p.z-r,p.z+r)))continue
      const d=p.distanceTo(camera.position)
      t.near=d<woodRange+(t.near?3:0)
      t.fine=d<leafRange+(t.fine?1.5:0)
      enqueue(batch.crown,t)
      enqueue(t.near?batch.bark:batch.far,t)
      if(t.fine&&blades.map)enqueue(batch.tips,t)
    }
    for(const part of group){
      const {m,count,items}=part
      m.visible=count>0;m.count=count
      if(!count||!part.dirty)continue
      for(let i=0;i<count;i++){m.setMatrixAt(i,items[i].matrix);m.setColorAt(i,items[i].color)}
      m.instanceMatrix.needsUpdate=m.instanceColor.needsUpdate=true;part.dirty=false
    }
  }
}
