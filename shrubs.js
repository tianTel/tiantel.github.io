import * as T from 'three'
import {shrubTextures} from './shrub-textures.js'
import {behindSchool} from './batches.js'

const {sin,cos,sqrt,PI,min,max,abs,ceil,floor}=Math
const tau=PI*2, up=new T.Vector3(0,1,0)
const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const C=hex=>new T.Color(hex)
const mix=(a,b,t)=>a.clone().lerp(b,t)
const lathe=(angle,y,r)=>V(sin(angle)*r,y,cos(angle)*r)
const randomStream=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)

// Vertex colours carry leaf age and occlusion. A single twig has a wood
// centreline, then individually cupped leaves with a shared midrib UV.
class Part {
  xyz=[]; normals=[]; colors=[]; uv=[]; idx=[]
  add(p,n,c,u,v){
    this.xyz.push(p.x,p.y,p.z)
    this.normals.push(n.x,n.y,n.z)
    this.colors.push(min(1,c.r),min(1,c.g),min(1,c.b))
    this.uv.push(u,v)
    return this.xyz.length/3-1
  }
  quad(a,b,c,d){this.idx.push(a,b,d,b,c,d)}
  geometry(){
    const g=new T.BufferGeometry()
    for(const [key,arr,size] of [['position',this.xyz,3],['normal',this.normals,3],['color',this.colors,3],['uv',this.uv,2]])
      g.setAttribute(key,new T.Float32BufferAttribute(arr,size))
    g.setIndex(this.idx)
    g.computeBoundingSphere()
    return g
  }
}

function grow({red,deep,r,width,height,depth,seed}){
  const rnd=randomStream(seed)
  const between=(a,b)=>a+rnd()*(b-a)
  const phase=rnd()*tau
  const stem=new Part(), leaf=new Part(), core=new Part(), spray=new Part()
  const mature=C(red?0x712f41:deep?0x466e34:0x769534)
  const fresh=C(red?0xc55150:deep?0x9abb54:0xcad94d)
  const wood=C(red?0x713d35:0x71603c)
  const leafScale=r?min(1,.54+r*.8):min(1,.64+height*.8)

  function cane(a,b,r0,r1,color,sides=3){
    const axis=b.clone().sub(a).normalize()
    const e=axis.clone().cross(V(.64,.10,.77)).normalize(), f=axis.clone().cross(e)
    const i=stem.xyz.length/3
    for(let j=0;j<sides;j++){
      const t=tau*j/sides,n=e.clone().multiplyScalar(cos(t)).addScaledVector(f,sin(t))
      stem.add(a.clone().addScaledVector(n,r0),n,color,0,0)
      stem.add(b.clone().addScaledVector(n,r1),n,color,1,1)
      const v=i+j*2,k=i+2*((j+1)%sides)
      stem.quad(v,k,k+1,v+1)
    }
  }

  function blade(root,rad,axis,out,l,col){
    const tangent=rad.clone().multiplyScalar(.97).addScaledVector(axis,between(.32,.93)).normalize()
    const side=tangent.clone().cross(axis).normalize().applyAxisAngle(tangent,between(-.68,.68))
    const face=side.clone().cross(tangent).normalize()
    const curl=between(.08,.36), tilt=between(-.065,.065)
    const normal=face.addScaledVector(out,.60).addScaledVector(up,.25).normalize()
    const hw=l*between(.206,red?.346:.285), asym=between(.87,1.16)
    const base=leaf.add(root,normal,col.clone().multiplyScalar(.61),.5,0)
    // Two triangles at the petiole, eight on the lamina and two at the tip.
    // The vertices on the fold also follow the lengthwise curve.
    for(let j=0;j<3;j++){
      const t=[.215,.50,.774][j],w=[red?.77:.63,1,red?.80:.66][j]*hw
      const bend=curl*(.63-1.55*t)
      const mid=root.clone().addScaledVector(tangent,t*l).addScaledVector(normal,l*curl*t*(.63-.78*t))
        .addScaledVector(side,l*tilt*t*t)
      const start=base+1+j*3
      for(let k=-1;k<=1;k++){
        const normalK=normal.clone().addScaledVector(side,-.32*k).addScaledVector(tangent,-bend).normalize()
        const p=mid.clone().addScaledVector(side,k<0?-w*asym:k*w)
          .addScaledVector(normal,k===0?0:w*(k<0?.18:.24))
        leaf.add(p,normalK,col.clone().multiplyScalar((.76+.36*t)*(k===0?1.06:k<0?.94:1)),.5+k*.48,t)
      }
      for(let k=0;k<2;k++){
        const a=start+k
        if(!j)leaf.idx.push(base,a+1,a)
        else leaf.quad(a-3,a-2,a+1,a)
      }
    }
    const tip=root.clone().addScaledVector(tangent,l).addScaledVector(normal,-l*.15*curl).addScaledVector(side,l*tilt)
    const i=leaf.add(tip,normal.clone().addScaledVector(tangent,curl).normalize(),col.clone().multiplyScalar(1.13),.5,1)
    leaf.idx.push(i-3,i-2,i,i-2,i-1,i)
  }
  function sprout(p,n,light,size){
    const a=tau*rnd()
    const axis=n.clone().add(lathe(a,between(.23,.90),between(.20,.75))).normalize()
    const l=between(.102,.173)*size
    const origin=p.clone().addScaledVector(axis,-.77*l).addScaledVector(n,-.042*size)
    const joint=p.clone().addScaledVector(axis,-.285*l).addScaledVector(n,-.006)
    const tip=p.clone().addScaledVector(axis,l*between(.18,.48))
    const tint=wood.clone().multiplyScalar(light)
    cane(origin,joint,.0031*size,.0021*size,tint)
    cane(joint,tip,.0021*size,.00084*size,tint)
    const side=axis.clone().cross(lathe(a+.7,.15,1)).normalize()
    const vigor=rnd(), green=between(.71,1.26)
    const count=red?7:8
    for(let i=0;i<count;i++){
      const t=red?i/6:floor(i/2)/3
      const b=mix(joint,tip,t)
      const spin=red?i*2.61:floor(i/2)*1.58+(i%2)*PI
      const d=side.clone().applyAxisAngle(axis,spin+between(-.28,.28))
      const col=mature.clone().lerp(fresh,(.035+t*t*.965)*vigor**1.72)
      col.multiplyScalar(green*light*(.67+t*.41)*between(.91,1.15))
      const len=between(.049,.073)*size*(1-t**3*.25)*(red?1:.94)
      blade(b,d,axis,n,len,col)
    }
  }
  // Curved, irregular sprays fill the penumbra between the wooden heart
  // and the outside shoots. Rotate in the local tangent plane, never towards
  // the camera. A smaller, shaded under-crown stops backlighting leaks.
  function layer(p,n,light,size){
    const normal=n.clone().add(lathe(tau*rnd(),between(-.55,.55),between(.15,.89))).normalize()
    const u=normal.clone().cross(lathe(tau*rnd(),.2,1)).normalize()
    const v=normal.clone().cross(u)
    const w=between(.131,.181)*size,h=w*between(.80,1.12)
    const col=mature.clone().lerp(fresh,between(.015,.32)).multiplyScalar(light*between(.72,1.43))
    const tile=floor(rnd()*4),v0=red?.5:0
    const cn=p.clone().addScaledVector(n,between(-.066,-.026)*size)
    const i=spray.add(cn,mix(n,normal,.36).normalize(),col,(tile+.5)*.25,v0+.25)
    for(const [s,t] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
      const offset=u.clone().multiplyScalar(s*w).addScaledVector(v,t*h)
      const pos=cn.clone().add(offset).addScaledVector(n,-between(.012,.047)*size)
      const no=mix(n,normal,.43).addScaledVector(offset,1.74).normalize()
      spray.add(pos,no,col,(tile+.5+s*.494)*.25,v0+.25+t*.247)
    }
    for(let j=0;j<4;j++)spray.idx.push(i,i+1+j,i+1+(j+1)%4)
  }

  // Sample the same perturbed surface for all layers. Blue-noise-like
  // stratification prevents bald spots on the crest and vertical edges.
  function surface(sx,sy,point,cover,area,scale=leafScale){
    const cols=max(2,ceil(sx*6)),rows=max(2,ceil(sy*6))
    for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
      const [p,n,s]=point(i/cols,j/rows)
      const idx=core.add(p.clone().addScaledVector(n,-.107*scale),n,mature.clone().multiplyScalar(.68*s),i*sx/cols*1.46,j*sy/rows*1.46)
      if(i&&j)core.quad(idx-cols-2,idx-cols-1,idx,idx-1)
    }
    for(const detail of [false,true]){
      const count=ceil(area*(detail?86:58)/scale**2)
      const width=ceil(sqrt(count*sx/sy)),height=ceil(count/width)
      for(let k=0;k<width*height;k++){
        const [p,n,s]=point((k%width+between(.05,.95))/width,(floor(k/width)+between(.05,.95))/height,true)
        if(cover&&rnd()>cover(n,p))continue
        const q=scale*between(.86,1.16)
        if(detail)sprout(p,n,s,q)
        else layer(p,n,s,q)
      }
    }
  }

  if(r){
    function point(u,v,scatter){
      const a=u*tau
      const h=scatter?2*v-1:sin(PI*(v-.5))
      const n=lathe(a,h,sqrt(max(0,1-h*h)))
      const {x,y,z}=n
      const bumps=.030*sin(7*x-5*z+phase)*cos(6*y+phase)+.021*sin(16*z+11*y+phase)*cos(15*x-6*y)
      const p=n.clone().multiplyScalar(r*(.966+bumps))
      p.x*=1.017;p.y*=.967;p.z*=.975
      return [p,n,.89+.32*h+bumps*2.1]
    }
    surface(r*tau,r*PI,point,n=>n.y<-.80?.27:n.y<-.37?.64:1,4*PI*r*r)
    const root=V(0,-1.08*r,0),joint=V(.038*r,-r*.57,.052*r)
    cane(root,joint,r*.076,r*.060,wood,7)
    for(let i=0;i<9;i++){
      const a=i*2.4+phase
      const mid=lathe(a,r*between(-.49,-.07),r*.40)
      cane(joint,mid,r*.036,r*.014,wood,5)
      for(const s of [-1,1])cane(mid,lathe(a+s*.38,r*between(-.34,.41),.91*r),r*.017,r*.005,wood)
    }
  }else{
    const b=min(.151,depth*.24,height*.51),flank=height-b,top=depth-2*b,arc=b*PI/2
    const span=2*flank+top+2*arc
    function point(u,v){
      const x=(u-.5)*width
      const distance=span*min(v,1-v)
      const a=min(PI/2,max(0,(distance-flank)/b)),s=v<.5?1:-1
      const y=distance<flank?distance:flank+b*sin(a)
      const z=depth/2-b+b*cos(a)-max(0,distance-flank-arc)
      const n=V(0,sin(a),s*cos(a))
      const ripple=.013*sin(9*x+4*z+phase)*cos(9*y+phase)+.01*sin(16*z+13*x+6*y)+.006*sin(29*x+17*y+phase)
      const p=V(x,y,z*s).addScaledVector(n,ripple)
      return [p,n,.53+.55*(y/height)+ripple*2.2]
    }
    surface(width,span,point,null,span*width)
    // Short forked stocks beneath the clipped surface, visible at the rim.
    for(let i=0;i<5;i++){
      const x=width*((i+.5)/5-.5)
      for(const s of [-1,1]){
        const base=V(x,0,s*depth*.23),knee=V(x+.018,height*.39,s*depth*.32)
        cane(base,knee,.014,.0075,wood,5)
        for(const k of [-1,1]){
          cane(knee,V(x+k*.094,height*.81,s*depth*.386),.007,.003,wood,4)
          cane(knee,V(x+k*.086,height*.23,s*(depth*.5-.035)),.006,.0025,wood)
        }
      }
    }
    for(const s of [-1,1]){
      const n=V(s,0,0)
      surface(depth,height,(u,v)=>{
        const z=s*(.5-u)*(depth-2*b*max(0,(v*height-flank)/b)**2*.55)
        return [V(s*(width/2-.033),v*(height-.035),z),n,.54+.45*v]
      },null,height*depth*.64)
    }
  }
  return {Core:core.geometry(),Spray:spray.geometry(),Stem:stem.geometry(),Leaf:leaf.geometry()}
}

function materials(time){
  const {vein,core,spray}=shrubTextures()
  const result={}
  for(const [key,map] of Object.entries({Leaf:vein,Stem:null,Spray:spray,Core:core})){
    const options={name:'NS_Shrub'+key,map,vertexColors:true,side:T.DoubleSide}
    const mat=key==='Leaf'?new T.MeshStandardMaterial({...options,roughness:.55,envMapIntensity:.135}):
      new T.MeshLambertMaterial({...options,alphaTest:key==='Spray'?.36:0})
    if(key==='Leaf'||key==='Spray'){
      mat.onBeforeCompile=shader=>{
        // Lift the thin, backlit tips without making the heart of the bush glow.
        shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight += diffuseColor.rgb * skyFill * (0.082 + 0.096 * pow(max(0., 1.0 - abs(dot(normal, normalize(vViewPosition)))), 2.0));\n#include <opaque_fragment>')
        shader.uniforms.breeze=time
        shader.vertexShader='uniform float breeze;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\n'+
          'vec3 shrubWorld=(instanceMatrix * vec4(position,1.)).xyz;\n'+
          'float gust=sin(dot(shrubWorld.xz,vec2(2.1,1.2))+1.55*breeze)+.38*sin(shrubWorld.z*5.4+3.1*breeze);\n'+
          'transformed.xz+=vec2(.0031,.0017)*gust*'+(key==='Leaf'?'uv.y':'0.43')+';')
      }
    }
    result[key]=mat
  }
  return result
}

export function createShrubs(scene){
  const rnd=randomStream(76052)
  const beds=new Map(), vp=new T.Matrix4(),frustum=new T.Frustum(),time={value:0}
  const labels={Core:'内冠',Spray:'枝叶簇',Stem:'木枝',Leaf:'折面叶'}
  const rotation=new T.Quaternion()
  function place(id,spec,x,y,z,scale,angle,hex){
    if(!beds.has(id))beds.set(id,{spec,items:[],groups:[]})
    const {red,deep}=spec
    const matrix=new T.Matrix4().compose(V(x,y,z),rotation.setFromAxisAngle(up,angle),scale)
    const tint=red?C(0xffefed):C(0xfafaf4)
    const color=C(hex)
    // Tints are small deviations within the requested palette. The dominant
    // hues are baked into each template and are also used by Blender.
    const factor=red?color.r:color.g
    tint.multiplyScalar(.80+min(.17,factor*.54)+.105*rnd())
    if(!red&&!deep)tint.r*=.91+.14*rnd()
    // Sunlit yellow growth on the field border above the older green stock.
    if(hex===0xc1df37)tint.multiply(new T.Color(1.92,1.78,.85))
    const radius=spec.r?spec.r*max(scale.x,scale.y,scale.z)*1.24+.12:
      .5*Math.hypot(spec.width*scale.x,spec.depth*scale.z,spec.height*scale.y)+.22
    const center=V(x,y+(spec.r?0:spec.height*scale.y*.5),z)
    beds.get(id).items.push({matrix,tint,sphere:new T.Sphere(center,radius),near:false})
  }
  function palette(hex){
    const red=(hex>>16)>((hex>>8)&255)
    return {red,deep:!red&&((hex>>8)&255)<132}
  }
  function bush(x,z,r,hex,y,stretch=1){
    const {red,deep}=palette(hex)
    const size=r<.39?.30:r<.74?.60:.86
    const variant=(red?'red':deep?'deep':'lime')+size
    const ratio=r/size
    place(variant,{r:size,red,deep},x,y+1.08*r*stretch,z,
      V(ratio,ratio*stretch*(.985+.038*rnd()),ratio),rnd()*tau,hex)
  }
  function hedge(x,z,w,d,high,hex,base,heading=0,phase=0){
    const {red,deep}=palette(hex)
    const long=w>=d,len=max(w,d),span=min(w,d),rise=max(.07,high-base)
    const count=max(1,Math.round(len/1.67))
    const thin=rise<.32
    const height=thin?.211:.54,depth=thin?.55:span>=1?1.18:.76,width=len<1.2?1:1.67
    for(let j=0;j<count;j++){
      const offset=len*((j+.5)/count-.5)
      const a=heading+(long?0:PI*.5),variant=(j+phase)%2
      const key=['hedge',width,height,depth,red,deep,variant].join('-')
      place(key,{width,height,depth,red,deep},x+cos(a)*offset,base,z-sin(a)*offset,
        V((len/count)/width,rise/height*(.98+.044*rnd()),span/depth),a+(rnd()<.5?0:PI),hex)
    }
  }
  function build(){
    const mats=materials(time)
    let seed=6071
    for(const bed of beds.values()){
      const {spec,items,groups}=bed
      const geometry=grow({...spec,seed:seed+=471})
      for(const detail of [false,true]){
        const meshes=[]
        for(const name of detail?['Stem','Leaf']:['Core','Spray']){
          const mesh=new T.InstancedMesh(geometry[name],mats[name],items.length)
          mesh.userData.shrub=(spec.red?'红叶':spec.deep?'青叶':'金叶')+(spec.r?'球':'篱')+' · '+labels[name]
          mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
          mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(items.length*3),3).setUsage(T.DynamicDrawUsage)
          mesh.frustumCulled=false;mesh.matrixAutoUpdate=false
          mesh.receiveShadow=true
          // The map covers 5 cm per texel. Use the dense underlying sprays
          // for shadows so the baked canopy is independent of close leaf LOD.
          mesh.castShadow=!detail
          scene.add(mesh);meshes.push(mesh)
        }
        groups.push({meshes,count:0,order:[],dirty:false})
      }
    }
  }
  let ready=false
  function update(camera,quality,shadow,t){
    if(!ready){build();ready=true}
    time.value=t
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    const range=quality==='export'?Infinity:quality==='ultra'?13:quality==='high'?9:quality==='low'?3.8:6.3
    for(const {items,groups} of beds.values()){
      for(const group of groups)group.count=0
      for(const item of items){
        const {center:p,radius:r}=item.sphere
        if(!shadow&&(!frustum.intersectsSphere(item.sphere)||behindSchool(camera.position,p.x-r,p.x+r,p.y+r,p.z-r,p.z+r)))continue
        item.near=p.distanceToSquared(camera.position)<(range+r+(item.near?.86:0))**2
        for(let i=0;i<=(item.near?1:0);i++){
          const group=groups[i],slot=group.count++
          if(group.order[slot]!==item){group.order[slot]=item;group.dirty=true}
        }
      }
      for(const group of groups){
        const {order,dirty,count}=group
        for(const mesh of group.meshes){
          mesh.visible=count>0;mesh.count=count
          if(!dirty||!count)continue
          for(let i=0;i<count;i++){
            mesh.setMatrixAt(i,order[i].matrix);mesh.setColorAt(i,order[i].tint)
          }
          mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
        }
        group.dirty=false
      }
    }
  }
  return {bush,hedge,update}
}
