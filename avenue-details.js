import * as T from 'three'
import {height} from './elevation.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Coordinates follow the original GLB kerbs and 78 railing intervals.
export function avenueDetails(scene,branches){
 const {sin,cos,PI}=Math
 let seed=3925
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296)
 const grade=z=>height(36.8,z)
 const pos=[],rgb=[],idx=[],metal=[]
 function vertex(x,y,z,col,light=1){
  pos.push(x,y,z)
  rgb.push(col.r*light,col.g*light,col.b*light)
  return pos.length/3-1
 }
 const V=(...p)=>new T.Vector3(...p)
 const color=c=>new T.Color(c)
 function strip(x,z,w,d,h,c){
  const start=pos.length/3
  for(const s of [-1,1])for(const t of [-1,1]){
   const a=z+s*d*.5
   vertex(x+t*w*.5,grade(a)+h,a,color(c),s<0?.96:1)
  }
  idx.push(start,start+2,start+1,start+1,start+2,start+3)
 }
 // Align with the pre-existing longitudinal drain. The narrow pitch-black
 // openings have a second recessed edge, visible at a raking angle.
 const cross=30.82
 strip(36.8,cross,5.6,.378,.011,0x494038)
 for(let i=0;i<14;i++){
  const x=34.2+i*.4
  strip(x,cross,.393,.36,.013,i%3?0xa39989:0x938d80)
  strip(x,cross-.172,.379,.009,.014,0xc9bca8)
  for(const side of [-1,1])for(let k=0;k<4;k++){
   const z=cross+side*(.033+k*.038),u=x+.082*side
   strip(u,z,.141,.021,.015,0x5a5044)
   strip(u,z-.004,.13,.011,.016,0x322f29)
  }
 }
 for(let i=0;i<13;i++)for(const offset of [-.055,.055]){
  const z=20+(i+.5)*20/13+offset
  const path=[[-.122,1.039],[0,1.107],[.122,1.039],[0,.979]].map(([u,y])=>V(32.644,grade(z+u)+y,z+u))
  metal.push(new T.TubeGeometry(new T.CatmullRomCurve3(path,true,'catmullrom',.08),12,.011,5,true))
 }
 const rail=new T.Mesh(mergeGeometries(metal),new T.MeshStandardMaterial({metalness:.67,roughness:.34,color:0x83918d}))
 rail.name='树荫坡 · 菱花栏杆';scene.add(rail)
 // Fallen leaves cluster against the kerbs, with ridges and lifted tips.
 for(let i=0;i<940;i++){
  const z=20.4+rand()*19.4
  if(Math.abs(z-cross)<.2)continue
  const x=36.8+(i%2?1:-1)*(2.782-2.78*rand()**3.7)
  const a=rand()*PI,l=.022+.043*rand(),w=l*(.25+.29*rand())
  const c=color([0xc99645,0x795637,0x947e56,0xbba377,0xdaba55,0x8f6a41][i%6])
  const p=(u,v,h,k)=>{
   const b=z+u*sin(a)+v*cos(a)
   return vertex(x+u*cos(a)-v*sin(a),grade(b)+h,b,c,k)
  }
  const root=p(-l,0,.009,.66),lft=p(0,w,.006,.82),tip=p(l,0,.012+rand()*.016,.94)
  const rgt=p(0,-w,.007,.71),mid=p(.006,0,.016,1.17)
  idx.push(root,lft,mid,mid,lft,tip,tip,rgt,mid,mid,rgt,root)
 }
 // Long flexible strap leaves arc out over the coping. Their folds and
 // tips are built into the mesh instead of using a straight alpha card.
 for(const s of [-1,1])for(let i=0;i<62;i++){
  const z=20.34+i*.317+.14*rand(),x=36.8+s*(3.01+.134*rand())
  const y=grade(z)+.111
  for(let j=0;j<11;j++){
   const a=rand()*PI*2,h=.24+.27*rand(),reach=.22+rand()*.34
   const c=color([0x427044,0x5e924d,0x487b48,0x62a05e][j%4])
   const width=.018+.019*rand()
   for(let k=0;k<=7;k++){
    const t=k/7,r=reach*t**1.48,b=a+.23*t,w=width*(1-.97*t**5)
    const level=y+h*(1.15*sin(2.73*t)+.015*t)
    for(const edge of [-1,0,1]){
     const p=vertex(x+cos(b)*r-edge*w*sin(b),level-(edge?.009:0),z+sin(b)*r+edge*w*cos(b),c,(.32+t*.76)*(edge?.92:1.24))
     if(k&&edge>-1)idx.push(p-4,p-1,p,p-4,p,p-3)
    }
   }
  }
 }
 // Grow the pendant shoots from actual branch vertices at the underside
 // of the crown, following the road grade and leaving the walk clear.
 if(branches){
  branches.updateWorldMatrix(true,false)
  const p=branches.geometry.attributes.position,origins=[],v=V()
  for(let i=0;i<p.count;i+=5){
   v.fromBufferAttribute(p,i).applyMatrix4(branches.matrixWorld)
   const h=v.y-grade(v.z)
   if(v.z<20.5||v.z>39.6||h<3.1||h>4.53||Math.abs(v.x-36.8)>2.67)continue
   if(origins.every(q=>q.distanceToSquared(v)>.36))origins.push(v.clone())
  }
  for(const base of origins)for(let j=0;j<4;j++){
   const a=rand()*2*PI,r=.36+rand()*.61,drop=Math.min(base.y-grade(base.z)-2.32,.63+rand()*1.02)
   const twig=color(0x746943)
   let previous
   for(let k=0;k<=12;k++){
    const t=k/12,b=a+sin(t*4)*.4
    const x=base.x+cos(b)*r*t**.81,y=base.y-drop*t**1.6,z=base.z+sin(b)*r*t**.81
    const p=vertex(x-.006,y,z,twig);vertex(x+.006,y,z+.008,twig)
    if(k)idx.push(previous,p,p+1,previous,p+1,previous+1)
    previous=p
    if(k<2)continue
    const dir=b+(k%2?1:-1)*1.31,size=.118+rand()*.115,wide=size*(.18+rand()*.1)
    const c=color([0x52843b,0x79aa58,0x417541,0x5a944a][k%4])
    for(let l=0;l<=4;l++)for(const s of [-1,0,1]){
     const f=l/4,w=s*wide*sin(f*PI)**.76,d=f*size*.57
     const q=vertex(x+d*cos(dir)-w*sin(dir),y-size*f**1.46-.31*Math.abs(w),z+d*sin(dir)+w*cos(dir),c,(s?.88:1.1)*(.74+.22*t))
     if(l&&s>-1)idx.push(q-4,q-1,q,q-4,q,q-3)
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
 g.setIndex(idx);g.computeVertexNormals()
 const trim=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 trim.name='树荫坡 · 路沟、沿阶草与垂枝';trim.receiveShadow=true
 scene.add(trim)
 return [trim,rail]
}
