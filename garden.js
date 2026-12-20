import {createShrubs} from './shrubs.js'
import {camphors} from './camphor.js'
import {scans} from './scans.js'
import * as THREE from 'three'
import {behindSchool} from './batches.js'

// The formal planting is batched per area. Trees share detailed and distant
// models with per-instance transforms, tint and a lightweight vertex breeze.
export function createGarden(scene) {
  const shrubs=createShrubs(scene)
  let seed = 17229
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
  const between = (a,b) => a + (b-a)*rand()
  const {sin, cos, sqrt, PI, max, min, abs, floor} = Math, tau = PI*2
  const V = (x=0,y=0,z=0) => new THREE.Vector3(x,y,z)
  const up = V(0,1,0)
  const radial = (a,y=0,r=1) => V(sin(a)*r,y,cos(a)*r)
  const tint = (hex,v=1) => new THREE.Color(hex).multiplyScalar(v)
  const mix = (a,b,v) => a.clone().lerp(b,v)

  function texture(w,h,draw,repeat=false) {
    const canvas = document.createElement('canvas')
    canvas.width=w
    canvas.height=h
    draw(canvas.getContext('2d'),w,h)
    const map = new THREE.CanvasTexture(canvas)
    map.colorSpace = THREE.SRGBColorSpace
    map.anisotropy = 4
    if (repeat) map.wrapS = map.wrapT = THREE.RepeatWrapping
    return map
  }

  // Small, two-tone lanceolate leaves with a sunlit ridge.
  function leaf(c,x,y,angle,len,w,shade) {
    c.save()
    c.translate(x,y)
    c.rotate(angle)
    c.scale(len,w)
    c.beginPath()
    c.moveTo(0,0)
    c.bezierCurveTo(.24,-.7,.53,-.58,1,-.09)
    c.bezierCurveTo(.58,.53,.34,.68,0,0)
    c.fillStyle = 'rgb('+shade+','+(shade*.99)+','+(shade*between(.78,1))+')'
    c.fill()
    c.beginPath()
    c.moveTo(0,0)
    c.bezierCurveTo(.24,-.7,.53,-.58,1,-.09)
    c.quadraticCurveTo(.61,-.21,0,0)
    c.fillStyle = rand()>.25?'rgba(255,255,229,.21)':'rgba(35,23,20,.2)'
    c.fill()
    c.restore()
  }
  const twigs = texture(1024,512,c => {
    for(let k=0;k<8;k++){
      c.save()
      c.translate((k%4)*256+128,k<4?128:384)
      const size = k<4 ? 1 : .77
      for(let j=0;j<8;j++){
        const a=tau*(j+rand())/8, length=between(56,81)
        c.save()
        c.rotate(a)
        c.lineWidth = 2.1
        c.strokeStyle = '#928567'
        c.beginPath()
        c.moveTo(0,0)
        c.quadraticCurveTo(length*.5,-6,length,0)
        c.stroke()
        for(let m=0;m<7;m++){
          const q=m/6, dir=(m%2?1:-1)
          const l=between(29,42)*size
          leaf(c,q*length,-sin(q*PI)*3,dir*between(.57,1.44),l,l*between(.34,.63),between(114,214)+q*32)
        }
        c.restore()
      }
      for(let i=0;i<15;i++){
        const a=rand()*tau, r=rand()*40, l=between(25,40)*size
        leaf(c,cos(a)*r,sin(a)*r,a+between(-1,1),l,l*.55,between(162,239))
      }
      c.restore()
    }
  })
  const understory = texture(512,512,(c,w,h)=>{
    c.fillStyle = '#463e35'
    c.fillRect(0,0,w,h)
    for(let i=0;i<4300;i++){
      const x=rand()*w, y=rand()*h, a=rand()*tau
      const l=between(11,29), b=l*between(.35,.72), s=between(63,200)
      for(const u of [x,x+(x>w/2?-w:w)]) for(const v of [y,y+(y>h/2?-h:h)]) {
        if(u>=-30&&u<w+30&&v>=-30&&v<h+30) leaf(c,u,v,a,l,b,s)
      }
    }
  },true)
  const grain = texture(256,256,(c,w,h)=>{
    const img=c.createImageData(w,h)
    for(let i=0;i<w*h;i++){
      const s=between(173,255)-rand()**16*75
      img.data.set([s,s,s,255],i*4)
    }
    c.putImageData(img,0,0)
  },true)
  const fade = texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64)
    g.addColorStop(0,'rgba(23,19,14,.76)')
    g.addColorStop(.76,'rgba(23,19,14,.60)')
    g.addColorStop(.88,'rgba(23,19,14,.36)')
    g.addColorStop(1,'rgba(23,19,14,0)')
    c.fillStyle=g
    c.fillRect(0,0,128,128)
  })
  class Batch {
    pos=[]; nor=[]; uv=[]; rgb=[]; index=[]
    point(p,n,u,v,c) {
      this.pos.push(p.x,p.y,p.z)
      this.nor.push(n.x,n.y,n.z)
      this.uv.push(u,v)
      this.rgb.push(c.r,c.g,c.b)
    }
    grid(cols,rows,sample) {
      const first=this.pos.length/3
      for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
        this.point(...sample(i/cols,j/rows,i,j))
        if(i<cols&&j<rows){
          const a=first+j*(cols+1)+i,b=a+1,d=a+cols+1
          this.index.push(a,b,d,b,d+1,d)
        }
      }
    }
    geometry(){
      if(!this.index.length)return
      const geo=new THREE.BufferGeometry()
      for(const [name,arr,width] of [['position',this.pos,3],['normal',this.nor,3],['uv',this.uv,2],['color',this.rgb,3]]){
        geo.setAttribute(name,new THREE.Float32BufferAttribute(arr,width))
        arr.length=0
      }
      geo.setIndex(this.index)
      this.index=[]
      return geo
    }
    add(map,options={},decal=false){
      const geo=this.geometry()
      if(!geo)return
      const Material = decal ? THREE.MeshBasicMaterial : THREE.MeshLambertMaterial
      const mesh=new THREE.Mesh(geo,new Material({map,vertexColors:true,side:THREE.DoubleSide,...options}))
      mesh.receiveShadow=mesh.castShadow=!decal
      mesh.matrixAutoUpdate=false;scene.add(mesh)
    }
  }
  const bases=new Batch(), shadows=new Batch()
  const shoots=new Batch(),solids=new Batch()
  function shadow(x,z,r,d=r,base=0) {
    shadows.grid(1,1,(u,v)=>[V(x+(2*u-1)*r,base+.013,z+(1-2*v)*d),up,u,v,tint(0xffffff)])
  }

  // Textured cutouts are oriented along different normals, so the viewer
  // sees volume even when circling a shrub or looking up through a canopy.
  function shoot(p,n,width,hex,light=1,big=false){
    const face=n.clone().add(V(rand()-.5,rand()-.5,rand()-.5).multiplyScalar(big?1.55:1.2)).normalize()
    const a=rand()*tau, right=face.clone().cross(radial(a,.18)).normalize().multiplyScalar(width*.5)
    const axis=face.clone().cross(right).multiplyScalar(between(.86,1.16))
    const k=floor(rand()*4), base=big?.5:0
    const color=tint(hex,light*between(.7,1.27))
    const normal=mix(n,face,.43).normalize()
    shoots.grid(1,1,(u,v)=>[
      p.clone().addScaledVector(right,2*u-1).addScaledVector(axis,2*v-1),
      normal,(k+u)/4,base+v/2,color
    ])
  }
  function limb(a,b,r,s,sides=7,color=0x8b7154){
    const axis=b.clone().sub(a), l=axis.length()
    axis.normalize()
    const dx=axis.clone().cross(V(.946,.08,.29)).normalize(),dz=dx.clone().cross(axis)
    const shade=between(.86,1.1)
    solids.grid(sides,1,(u,v)=>{
      const theta=u*tau, n=dx.clone().multiplyScalar(sin(theta)).addScaledVector(dz,cos(theta))
      const radius=(r+(s-r)*v)*(1+.06*sin(5*theta+v)+.035*cos(3*theta-2*v))
      const p=mix(a,b,v).addScaledVector(n,radius)
      return [p,n,u,l*v*.39,tint(color,(.8+.2*v)*shade*between(.68,1.17))]
    })
  }

  // Keep the seed stream of the original planting plan, including the trees
  // interleaved with the beds. New geometry has its own independent seeds.
  function skip(n){ for(let i=0;i<n;i++)rand() }
  function bush(x,z,r,hex=0x86ac4c,y=0,flowers=false){
    if(y===0)shadow(x,z,1.42*r)
    shrubs.bush(x,z,r,hex,y)
    skip(17+13*8+11*Math.ceil(4*PI*r*r*25))
    const mid=V(x,y+r*1.08,z)
    const sphere=(u,v)=>radial(u*tau,2*v-1,sqrt(max(0,1-(2*v-1)**2)))
    if(flowers) {
      for(let i=0;i<28;i++){
        const n=sphere((i*.618)%1,between(.23,.94))
        const center=mid.clone().addScaledVector(n,r*between(1.02,1.09))
        limb(mid.clone().addScaledVector(n,r*.82),center,.017,.012,4,0x599031)
        const dx=n.clone().cross(up).normalize(), dy=n.clone().cross(dx)
        const scale=between(.046,.081)
        const petal=rand()<.75?0xff2340:0xff593a
        solids.grid(15,2,(u,v)=>{
          const angle=u*tau, lobes=cos(angle*5)
          const side=dx.clone().multiplyScalar(cos(angle)).addScaledVector(dy,sin(angle))
          const p=center.clone().addScaledVector(side,scale*(.84+.16*lobes)*v).addScaledVector(n,(v*.65+.16*lobes)*scale*v)
          const normal=n.clone().addScaledVector(side,-.64).normalize()
          return [p,normal,u,v,tint(petal,.42+v*1.9)]
        })
        limb(center,center.clone().addScaledVector(n,scale*1.41),.007,.005,4,0xffd451)
      }
    }
  }

  const trees=[],windTime={value:0}
  // Fork height, maximum reach, terminal height and summer foliage tint.
  // Local dimensions below are in metres for a seven metre tree.
  const habits=[
    [1.91,1.94,5.23,0x628e40],
    [2.32,1.49,5.86,0x538649],
    [1.71,1.76,5.56,0x75973e],
    [2.16,2.03,5.39,0x5b8939]
  ]
  function tree(x,z,h=5,base=0){
    shadow(x,z,h*.129,h*.115,base)
    const size=h/7,spread=between(.88,1.14)*size
    const matrix=new THREE.Matrix4().makeRotationY(rand()*tau)
      .scale(V(spread,size,spread)).setPosition(x,base,z)
    trees.push({matrix,sphere:new THREE.Sphere(V(x,base+h*.5,z),h*.76),
      variant:floor(rand()*habits.length),color:tint([0xe3f6df,0xfff5d3,0xd7f3f4,0xfff7cc][floor(rand()*4)],between(.96,1.23)),near:false})
  }

  // Build the branch junctions only once. Both levels of detail draw their
  // crowns around exactly these points, independent of the leaf sample count.
  function skeleton(variant){
    const [fork,reach,height,hex]=habits[variant]
    const phase=rand()*tau, leaning=between(.16,.32)
    const spine=[V(0,-.075,0),V(0,.085,0),radial(phase,.37,.034),
      radial(phase+.65,fork*.51,leaning*.46),radial(phase,fork*.81,leaning*.85)]
    const branches=[],roots=[],clouds=[],sprays=[]
    for(let i=0;i<6;i++){
      const a=phase+tau*i/6+between(-.24,.24)
      roots.push([spine[2],radial(a,.119,between(.148,.205)),radial(a+.14,.035,between(.26,.36)),
        radial(a+between(-.18,.43),-.038,between(.43,.62))])
    }
    for(let i=0;i<6;i++){
      const a=phase+i*2.4+between(-.28,.28), axis=a+between(-.46,.46)
      const pivot=radial(phase+.31*i,fork+.358*i+between(-.08,.08),leaning+.091*sin(i*1.6))
      spine.push(pivot)
      const end=radial(axis,height+between(-1.22,-.54)+.125*i,reach*between(.85,1.09)-.085*i)
      const knee=mix(pivot,end,.33).add(radial(a,between(-.19,.17),between(.05,.24)))
      const elbow=mix(knee,end,.53).add(radial(a+PI/2,between(-.18,.14),between(-.25,.25)))
      branches.push([pivot,knee,elbow,end])
      clouds.push([end,between(.83,1.03),.96])
      for(const side of [-1,1]){
        const start=side<0?knee:elbow
        const bearing=a+side*between(.73,1.46)
        const tip=mix(start,end,.61).add(radial(bearing,between(-.34,.43),between(.56,.96)))
        const joint=mix(start,tip,.52).add(radial(a,-.12,.14))
        sprays.push([start,joint,tip])
        clouds.push([tip,between(.64,.86),between(.64,.95)])
      }
    }
    const leader=radial(phase+2,height,.47)
    spine.push(mix(spine.at(-1),leader,.52).add(radial(phase,.05,.19)),leader)
    clouds.push([leader,1.04,1.04],[spine.at(-2),1.01,.79])
    return {spine,branches,roots,clouds,sprays,hex}
  }

  // Transport the radial frame along the branch. The bark seam stays on one
  // side, while the V coordinate follows the actual length of the centreline.
  function stem(path,radii,sides,steps,fluted=false){
    const curve=new THREE.CatmullRomCurve3(path)
    let dx=V(.97,0,.24).normalize(),last,arc=0
    const offset=rand(),grain=rand()*tau
    const rings=[]
    for(let j=0;j<=steps;j++){
      const t=j/steps,p=curve.getPoint(t),axis=curve.getTangent(t)
      if(last)arc+=p.distanceTo(last)
      last=p
      dx=dx.clone().addScaledVector(axis,-dx.dot(axis)).normalize()
      const dz=dx.clone().cross(axis)
      const f=t*(radii.length-1),k=min(floor(f),radii.length-2)
      const r=THREE.MathUtils.lerp(radii[k],radii[k+1],f-k)
      rings.push({p,dx,dz,arc,r})
    }
    solids.grid(sides,steps,(u,v,i,j)=>{
      const {p,dx,dz,arc,r}=rings[j],a=tau*u
      const n=dx.clone().multiplyScalar(sin(a)).addScaledVector(dz,cos(a))
      const lobe=sin(a*5+grain+.28*arc)
      const root=fluted?max(0,1-p.y*2):0
      const radius=r*(1+(.046+.108*root)*lobe+.032*cos(3*a-arc))
      const light=(.90+.064*lobe+.045*cos(2*a+grain))*(.64+.36*min(1,max(0,p.y*2)))
      return [p.clone().addScaledVector(n,radius),n,u+offset,arc*.90+offset,tint(0xe3e4e8,light)]
    })
  }

  // A few true folded leaves on each exposed twig catch the grazing light.
  // They occupy the lower row of the tree-only atlas, outside shrub UVs.
  function leavesOnTwig(a,b,hex){
    const phase=rand()*tau
    for(let i=0;i<8;i++){
      const base=mix(a,b,(i+.5)/8),angle=phase+2.4*i
      const axis=radial(angle,between(-.45,.54)).normalize()
      const width=axis.clone().cross(up).normalize(),normal=width.clone().cross(axis)
      const size=between(.137,.208),tile=i%4
      shoots.grid(2,1,(u,v)=>{
        const ridge=u===.5
        const p=base.clone().addScaledVector(axis,v*size).addScaledVector(width,(u-.5)*size*.58)
          .addScaledVector(normal,(ridge?.043:-.057)*size)
        const n=normal.clone().addScaledVector(width,(u-.5)*.74).normalize()
        return [p,n,(tile+u)/4,v/2,tint(hex,.85+v*.44)]
      })
    }
  }
  function grow(model,far){
    const {spine,branches,roots,clouds,sprays,hex}=model
    stem(spine,[.269,.215,.182,.161,.152,.146,.131,.117,.108,.091,.079,.044,.012],
      far?6:14,far?7:18,true)
    if(!far)for(const path of roots)stem(path,[.090,.081,.046,.011],6,3)
    for(const path of branches)stem(path,[.092,.069,.043,.009],far?5:8,far?2:6)
    if(!far)for(const path of sprays){
      stem(path,[.041,.024,.006],5,3)
      const p=path[1],q=mix(p,path[2],.57).add(radial(rand()*tau,-.235,.33))
      stem([p,q],[.016,.004],4,1)
      leavesOnTwig(p,q,hex)
    }
    for(const [center,r,depth] of clouds){
      const count=far?8:41
      for(let k=0;k<count;k++){
        const q=between(-1,1),dir=radial(rand()*tau,q,sqrt(1-q*q))
        const p=center.clone().addScaledVector(V(dir.x,q*depth,dir.z),r*between(.28,1))
        const normal=mix(dir,p.clone().sub(V(0,4.32,0)).normalize(),.56).normalize()
        const size=(.52+.56*r)*between(.73,1.17)
        const light=.99+normal.y*.29+.135*(p.y-4.36)
        shoot(p,normal,size*(far?2.08:1),hex,light,true)
      }
    }
  }

  function hedge(x,z,width,depth,height,hex=0x83a733,base=.063) {
    const w=width/2,d=depth/2
    const span=max(.05,height-base)
    const long=width>depth
    const count=Math.ceil(max(width,depth)/min(width,depth))
    for(let i=0;i<count;i++) {
      const f=(i+.5)/count-.5
      shadow(x+(long?width*f:0),z+(long?0:depth*f),w*1.46/(long?count:1),d*1.46/(long?1:count))
    }
    shrubs.hedge(x,z,width,depth,height,hex,base)
    skip(11*(ceilCount(width,depth)+2*ceilCount(width,span)+2*ceilCount(depth,span)))
  }
  const ceilCount=(a,b)=>Math.ceil(a*b*29)

  // Low concrete coping around the pinwheel of clipped, contrasting foliage.
  shadow(0,0,5.21)
  const stone=[[4.60,-.01,.58],[4.60,.025,.85],[4.60,.226,1.13],[4.581,.252,1.16],[4.36,.252,.66]]
  solids.grid(160,stone.length-1,(u,v,i,j)=>{
    const [r,y,s]=stone[j], a=u*tau
    return [radial(a,y,r),radial(a,j===4?1:0,j===4?0:1),u*27,y,tint(0xeee5cf,s*between(.85,1.08))]
  })
  const green=0x679932
  const sectors=[0x994158,0xccdb48,0xa85062,0xabcf52]
  function pattern(a,r) {
    const sector=Math.round(a/(PI/2))
    const distance=r*abs(sin(a-sector*(PI/2)))
    return r>4.025 || r<.96 || distance>r*.71-.27 ? green : sectors[sector%4]
  }
  function crown(r,a){
    return .756+.053*(4.48-r)+.016*cos(13*a+r*3)+.019*sin(r*10+cos(a*9))
  }
  bases.grid(152,30,(u,v)=>{
    const a=u*tau,r=4.48*(1-v),p=radial(a,crown(r,a)+between(-.023,.023),r)
    return [p,up,p.x,p.z,tint(pattern(a,r),.85)]
  })
  bases.grid(152,1,(u,v)=>{
    const a=u*tau,h=.237+(crown(4.48,a)-.237)*v
    return [radial(a,h,4.48),radial(a),u*28,v*.55,tint(green,.35+.45*v)]
  })
  for(let i=0;i<2930;i++){
    const a=rand()*tau,r=sqrt(rand())*4.49
    const p=radial(a,crown(r,a)+between(.005,.064),r)
    const n=radial(a,.96,r>4.4?.49:.05).normalize()
    shoot(p,n,between(.24,.42),pattern(a,r),between(.96,1.24))
  }
  for(let i=0;i<706;i++){
    const a=rand()*tau,v=rand()
    const p=radial(a,.294+(crown(4.48,a)-.294)*v,between(4.481,4.528))
    shoot(p,radial(a,.21).normalize(),between(.24,.36),green,.53+.44*v)
  }
  bush(0,0,.91,0x487f29,.61,true)

  function sportsBush(x,z,y,r,col){
    shrubs.bush(x,z,r,col,y-1.08*r*.86,.86)
    skip(72*11)
  }
  function finish() {
    shoots.add(twigs,{alphaTest:.43})
    bases.add(understory)
    solids.add(grain)
    shadows.add(fade,{transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2},true)
  }
  const frustum=new THREE.Frustum(),vp=new THREE.Matrix4()
  const groups=[]
  function prepare(){
    const timber=scans.bark
    const atlas=texture(1024,512,c=>{
      c.drawImage(twigs.image,0,0,1024,256,0,0,1024,256)
      for(let i=0;i<4;i++){
        c.save()
        c.translate(128+i*256,508)
        const span=103+i*8
        c.beginPath()
        c.moveTo(0,0)
        c.bezierCurveTo(-span*.77,-28,-span,-102,0,-243)
        c.bezierCurveTo(span,-136,span*.80,-77,0,0)
        const g=c.createLinearGradient(-span,0,span,-30)
        g.addColorStop(0,'#a2ad7f');g.addColorStop(.5,'#c9d49c');g.addColorStop(1,'#f7fad5')
        c.fillStyle=g;c.fill();c.clip()
        c.strokeStyle='#eeefb3';c.lineWidth=4
        c.beginPath();c.moveTo(0,0);c.lineTo(0,-243);c.stroke()
        c.strokeStyle='#f3f6c288';c.lineWidth=1.9
        for(const s of [-1,1])for(let j=1;j<8;j++){
          const h=-23*j+4*s
          c.beginPath();c.moveTo(0,h);c.quadraticCurveTo(51*s,h-20,77*s,h-58);c.stroke()
        }
        c.restore()
      }
    })
    // Preserve the silhouette of small, filtered leaf clusters at distance.
    const leaves=new THREE.MeshLambertMaterial({name:'NS_AvenueLeaf',map:atlas,vertexColors:true,alphaTest:.33,side:THREE.DoubleSide})
    leaves.onBeforeCompile=s=>{
      s.uniforms.gardenTime=windTime
      s.fragmentShader=s.fragmentShader.replace('#include <opaque_fragment>',
     'outgoingLight+=diffuseColor.rgb*skyFill*vec3(.11,.14,.064);\n#include <opaque_fragment>')
      s.vertexShader='uniform float gardenTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 worldLeaf=(instanceMatrix*vec4(position,1.0)).xyz;
        float wave=dot(worldLeaf.xz,vec2(.83,.42))+gardenTime*1.65;
        float sway=sin(wave)*.038+sin(wave*1.78+position.y*4.0)*.017;
        transformed.xz+=vec2(sway,.4*sway)*smoothstep(2.0,6.0,position.y);`)
    }
    for(let variant=0;variant<habits.length;variant++){
      const count=trees.filter(t=>t.variant===variant).length
      seed=55447+variant*3629
      const model=skeleton(variant)
      for(const far of [false,true]){
        grow(model,far)
        const pair=[new THREE.InstancedMesh(solids.geometry(),timber,count),new THREE.InstancedMesh(shoots.geometry(),leaves,count)]
        for(const mesh of pair){
          mesh.frustumCulled=false
          mesh.matrixAutoUpdate=false
          mesh.receiveShadow=mesh.castShadow=true
          mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
          mesh.instanceColor=new THREE.InstancedBufferAttribute(new Float32Array(count*3),3).setUsage(THREE.DynamicDrawUsage)
          scene.add(mesh)
        }
        groups.push({pair,items:[],count:0,changed:true})
      }
    }
  }
  // The renderer caches shadow-caster instance buffers until the next
  // render pass. Keep the same ordering for that pass so compaction cannot
  // hide the front row (or leave bare stems) on a quality change.
  let afterShadow=false,sharedTrees
  function useTrees(parts){
    sharedTrees=camphors(scene,trees,parts,windTime)
  }
  function update(camera,quality,shadow,t){
    const keepAll=shadow||afterShadow
    afterShadow=shadow
    shrubs.update(camera,quality,keepAll,t)
    windTime.value=t
    if(sharedTrees)return sharedTrees(camera,quality,keepAll)
    if(!groups.length)prepare()
    frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    // A saved Blender scene has no runtime LOD. Keep full detail at every camera.
    const range=quality==='export'?Infinity:quality==='high'?52:quality==='low'?14:29
    for(const group of groups)group.count=0
    for(const tree of trees){
      if(!keepAll){
        if(!frustum.intersectsSphere(tree.sphere))continue
        const {center:p,radius:r}=tree.sphere
        if(behindSchool(camera.position,p.x-r,p.x+r,p.y+r,p.z-r,p.z+r))continue
      }
      const limit=range+(tree.near?2:0)
      tree.near=tree.sphere.center.distanceToSquared(camera.position)<limit*limit
      const group=groups[2*tree.variant+Number(!tree.near)]
      if(group.items[group.count]!==tree){
        group.items[group.count]=tree;group.changed=true
      }
      group.count++
    }
    for(const group of groups){
      const {pair,items,count,changed}=group
      for(const mesh of pair){
        mesh.visible=count>0;mesh.count=count
        if(!count||!changed)continue
        for(let i=0;i<count;i++){
          mesh.setMatrixAt(i,items[i].matrix);mesh.setColorAt(i,items[i].color)
        }
        mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true
      }
      group.changed=false
    }
  }
  return {tree,bush,hedge,sportsBush,sportsHedge:shrubs.hedge,fieldBush:shrubs.bush,finish,update,useTrees}
}
