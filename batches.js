import * as T from 'three'
import {STAIR_CENTERS,WELL_HALF} from './stair-layout.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Group by area so that a view down the running track can skip the schoolyard.
function zone(x,z) {
 if(z<14)return x<25?0:1
 if(x<33)return z<32?2:3
 return x<80?4:5
}
export function createBatches(scene){
 const textures=new Map(), materials=new Map(), colors=new Map(), boxes=new Map()
 const solid=new T.MeshLambertMaterial()
 const colored=new T.MeshLambertMaterial({vertexColors:true})
 function material(m){
   if(m.isMaterial)return m
   if(!materials.has(m))materials.set(m,new T.MeshLambertMaterial(m.isTexture?{map:m}:{color:m}))
   return materials.get(m)
 }
 const scale=new T.Vector3(),tint=new T.Color()
 function add(geo,m,x,y,z,ry=0,rx=0,cast=true){
   geo.rotateX(rx).rotateY(ry).translate(x,y,z)
   if(typeof m==='number'){
     const color=new Float32Array(geo.attributes.position.count*3)
     tint.setHex(m)
     for(let i=0;i<color.length;i+=3)tint.toArray(color,i)
     geo.setAttribute('color',new T.BufferAttribute(color,3))
     const key=zone(x,z)*2+Number(cast)
     if(!colors.has(key))colors.set(key,[])
     colors.get(key).push(geo)
   }else{
     const mat=material(m)
     if(!textures.has(mat))textures.set(mat,[[],[]])
     textures.get(mat)[+cast].push(geo)
   }
 }
 function box(x,y,z,w,h,d,m,ry=0,cast=true){
   if(typeof m!=='number')return add(new T.BoxGeometry(w,h,d),m,x,y,z,ry,0,cast)
   const key=zone(x,z)*2+Number(cast)
   if(!boxes.has(key))boxes.set(key,[])
   const matrix=new T.Matrix4().makeRotationY(ry).scale(scale.set(w,h,d)).setPosition(x,y,z)
   boxes.get(key).push([matrix,m])
 }
 function pole(x,y,z,r,h,m,top=r){
   add(new T.CylinderGeometry(top,r,h,r<.05?6:r<.1?8:12),m,x,y,z)
 }
 const face=(x,y,z,w,h,m,ry=0,rx=0)=>add(new T.PlaneGeometry(w,h),m,x,y,z,ry,rx,false)
 function put(mesh,cast){
   mesh.matrixAutoUpdate=false
   mesh.castShadow=cast;mesh.receiveShadow=true
   scene.add(mesh)
 }
 function finish(){
   const unit=new T.BoxGeometry()
   for(const [key,items] of boxes){
     const mesh=new T.InstancedMesh(unit,solid,items.length)
     items.forEach(([matrix,m],i)=>{
       mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,tint.setHex(m))
     })
     put(mesh,!!(key&1))
   }
   for(const [key,items] of colors)put(new T.Mesh(mergeGeometries(items),colored),!!(key&1))
   for(const [mat,sets] of textures)sets.forEach((items,i)=>{
     if(items.length)put(new T.Mesh(items.length===1?items[0]:mergeGeometries(items),mat),!!i)
   })
   boxes.clear();colors.clear();textures.clear();materials.clear()
 }
 return {material,box,pole,face,add,finish}
}

// One geometry and one time uniform for the flags at both school buildings.
export function makeFlags(scene,flags,time){
 const geo=new T.PlaneGeometry(1.04,.67,18,6).translate(.52,-.335,0)
 const mat=new T.MeshLambertMaterial({side:T.DoubleSide})
 const phases=new Float32Array(flags.length)
 geo.setAttribute('phase',new T.InstancedBufferAttribute(phases,1))
 mat.onBeforeCompile=shader=>{
   shader.uniforms.summerTime=time
   shader.vertexShader='uniform float summerTime; attribute float phase;\n'+shader.vertexShader
    .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
      float u=uv.x, wind=u*8.0+uv.y*1.28-summerTime*4.6+phase;
      float sway=0.17*cos(1.9*summerTime+phase)+0.084*sin(wind);
      objectNormal=normalize(vec3(-sway-0.672*u*cos(wind),-0.16*u*cos(wind),1.0));`)
    .replace('#include <begin_vertex>',`#include <begin_vertex>
      transformed.z+=u*sway;
      transformed.y+=u*(0.06*sin(wind*1.13)-0.215*u);
      transformed.x-=u*(0.045+0.23*sway*sway);`)
 }
 const mesh=new T.InstancedMesh(geo,mat,flags.length)
 flags.forEach(({matrix,color},i)=>{
   mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color));phases[i]=i*.83
 })
 scene.add(mesh)
}

// The three-storey core spans x ±30.5, z 22..32. Only reject
// objects whose ENTIRE bounding box projects inside the solid portion.
// Test both depth extremes so a corner peeking past the facade survives.
export function behindSchool(eye,minX,maxX,maxY,minZ,maxZ){
 const wall=eye.z<22.21&&minZ>22.21?22.21:eye.z>32&&maxZ<32?32:null
 if(wall===null)return false
 const a=(wall-eye.z)/(minZ-eye.z),b=(wall-eye.z)/(maxZ-eye.z)
 function inside(r){
   return eye.x+(minX-eye.x)*r>-30.44&&eye.x+(maxX-eye.x)*r<30.44&&
     eye.y+(maxY-eye.y)*r<13.39
 }
 if(!inside(a)||!inside(b))return false
 // Do not hide the opposite courtyard or the staircase through either opening.
 if(wall===32&&Math.max(eye.y+(maxY-eye.y)*a,eye.y+(maxY-eye.y)*b)<6.36)return true
 const left=eye.x+Math.min((minX-eye.x)*a,(minX-eye.x)*b)
 const right=eye.x+Math.max((maxX-eye.x)*a,(maxX-eye.x)*b)
 return !STAIR_CENTERS.some(c=>left<c+WELL_HALF&&right>c-WELL_HALF)
}

export function staticVisibility(scene){
 const meshes=[]
 for(const mesh of scene.children){
   if(!mesh.isMesh||mesh.matrixAutoUpdate)continue
   const data=mesh.isInstancedMesh?mesh:mesh.geometry
   data.computeBoundingBox()
   // A parked bicycle and canopy retain local coordinates for Blender.
   // Use world bounds for both frustum and school occlusion tests.
   mesh.updateWorldMatrix(true,false)
   meshes.push({mesh,box:data.boundingBox.clone().applyMatrix4(mesh.matrixWorld)})
 }
 const planes=new T.Frustum(),vp=new T.Matrix4(),previous=new T.Matrix4()
 let wasShadow=true
 return (camera,shadow)=>{
   vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
   if(!shadow&&!wasShadow&&previous.equals(vp))return
   wasShadow=shadow;previous.copy(vp)
   planes.setFromProjectionMatrix(vp)
   for(const {mesh,box} of meshes){
     const {min,max}=box
     mesh.visible=shadow||(planes.intersectsBox(box)&&!behindSchool(camera.position,min.x,max.x,max.y,min.z,max.z))
   }
 }
}
