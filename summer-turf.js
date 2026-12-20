import * as T from 'three'
import {APRON_X,FIELD_Y,frameX,frameZ,fromField,oval,pit,sandEdge,walkEnd,groveRows,groveX} from './field-layout.js'
import {STAIR_CENTERS,stairs} from './stair-layout.js'
import {cutX,head} from './west-layout.js'

// Preserve all the markings in the survey layout. The grain and tangent
// frame are in metres, independent of the scale of the underlying canvas.
export function turfMaterials(scene){
  const materials=[],uniforms={sward:{value:null},rubberGrain:{value:null},rubberN:{value:null},rubberORM:{value:null}}
  scene.traverse(mesh=>{
    const src=mesh.material
    if(!mesh.isMesh||!src)return
    const field=src.name==='NS_TrackLayout'
    if(!field&&src.map?.name!=='NS_LawnLayout')return
    const m=new T.MeshStandardMaterial({name:field?'NS_SportsTurf':'NS_SummerLawn',map:src.map,roughness:1,
      envMapIntensity:.21,aoMapIntensity:.52,normalScale:new T.Vector2(.58,.58)})
    mesh.material=m
    materials.push(m)
    m.customProgramCacheKey=()=>field?'sport-turf':'garden-turf'
    m.onBeforeCompile=s=>{
      Object.assign(s.uniforms,uniforms)
      s.vertexShader=s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>
        vNormalMapUv=vec2(position.x,-position.z)/2.51;
        vRoughnessMapUv=vNormalMapUv;
        vAoMapUv=vNormalMapUv;`)
      s.fragmentShader='uniform sampler2D sward,rubberGrain,rubberN,rubberORM;\n'+s.fragmentShader
        .replace('#include <map_fragment>',`#include <map_fragment>
          vec2 ground=vNormalMapUv;
          vec2 localXZ=ground*vec2(2.51,-2.51);
          vec2 laneUV=ground*1.255;
          float track=0.;
          ${field?`
            vec2 lane=vec2(localXZ.y-${frameZ.toFixed(2)},${frameX.toFixed(2)}-localXZ.x);
            float r=length(lane-vec2(clamp(lane.x,51.,109.),43.));
            float dist=max(13.5-r,r-18.1);
            float straight=max(abs(lane.y-27.2)-2.3,max(lane.x-51.,34.75-lane.x));
            track=1.-smoothstep(-.07,.047,min(dist,straight));
          `:''}
          vec3 cut=texture2D(sward,ground).rgb;
          vec3 broad=texture2D(sward,mat2(.27,.31,-.31,.27)*ground+.17).rgb;
          vec3 summer=cut*clamp(.7+1.25*broad.g,.76,1.24);
          vec3 turfColor=mix(summer,diffuseColor.rgb,.26);
          float paint=${field?'smoothstep(.39,.60,min(diffuseColor.r,diffuseColor.b))':'0.'};
          float grit=texture2D(rubberGrain,laneUV).g;
          vec3 rubberColor=diffuseColor.rgb*clamp(.795+4.5*grit,.78,1.32);
          diffuseColor.rgb=mix(turfColor,rubberColor,max(track,paint));
          vec2 trackProps=texture2D(rubberORM,laneUV).rg;`)
        .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
          roughnessFactor=mix(roughnessFactor,trackProps.g,track);`)
        .replace('#include <normal_fragment_maps>',T.ShaderChunk.normal_fragment_maps.replaceAll(
          'texture2D( normalMap, vNormalMapUv ).xyz','mix(texture2D(normalMap,ground).xyz,texture2D(rubberN,laneUV).xyz,track)'))
        .replace('#include <aomap_fragment>',T.ShaderChunk.aomap_fragment.replace(
          'texture2D( aoMap, vAoMapUv ).r','mix(texture2D(aoMap,ground).r,trackProps.r,track)'))
    }
  })
  return tex=>{
    uniforms.sward.value=tex.turf
    uniforms.rubberGrain.value=tex.track
    uniforms.rubberN.value=tex['track-n']
    uniforms.rubberORM.value=tex['track-orm']
    for(const m of materials){
      m.normalMap=tex['turf-n']
      m.roughnessMap=m.aoMap=tex['turf-orm']
      m.needsUpdate=true
    }
  }
}

// The high terrace and field are level. Only grow blades on their exposed
// surfaces, including the grass strip between the inside lane and baselines.
export function grassAt(x,z){
  if(x<APRON_X){
    if(x< -34.4||z<37.7||z>67.42||(x>32.4&&z<40.32))return false
    if(x<cutX+.1&&z<head+.1)return false
    if(Math.abs(z-43)<1.39)return false
    if(z<41.8&&STAIR_CENTERS.some(c=>Math.abs(x-c)<stairs.width*.5+.085))return false
    return true
  }
  const [u,v]=fromField(x,z)
  if(u<28.25||u>=127.7||v<=18.35||v>=67.7)return false
  if(x<walkEnd+.07&&Math.abs(z-43)<1.4)return false
  if(u>=pit.back-.12&&u<sandEdge(v)+.12&&v>pit.near-.11&&v<pit.far+.11)return false
  if(u>=pit.end-.09&&u<oval.left+.1&&v>24.8&&v<29.6)return false
  const d=Math.hypot(u-T.MathUtils.clamp(u,oval.left,oval.right),v-oval.z)
  if(d>=oval.inner-.1&&d<=oval.outer+.1)return false
  if(Math.min(Math.abs(u-64),Math.abs(u-96))<15.07&&Math.abs(v-43)<8.59)return false
  return true
}

// Return the elevation of the actual planting bed. Paths, stair landings
// and painted surfaces must stay empty even for patches straddling an edge.
function bedHeight(x,z){
  if(z>37.2||x>=APRON_X)return grassAt(x,z)?FIELD_Y+(x>=APRON_X?.004:0):null
  if(x>15.23&&x<21.97&&z> -7.95&&z<7.96)return .033
  if(Math.abs(x)>5.12&&x<20.73&&x> -19.43){
    if(Math.abs(z-9.7)<1.32)return .955
    if(Math.abs(z-12.56)<1.32)return 1.915
  }
  return null
}
function inTreeWell(x,z){
  if(x>31||x< -30||z<47||z>64.3)return false
  const row=groveRows[Math.round((z-47.6)/8.05)]
  if(Math.abs(z-row)>.43)return false
  const j=Math.round((x+29)/5.21)
  return Math.hypot(z-row,x-groveX(j,row))<.41
}

function patch(seed,cards){
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const points=[],colors=[],uv=[],index=[],normals=[]
  const add=(x,y,z,u,v,c,shade)=>{
    points.push(x,y,z);uv.push(u,v);colors.push(c.r*shade,c.g*shade,c.b*shade)
    normals.push(0,1,0)
  }
  for(let j=0;j<(cards?10:42);j++){
    const x=(rnd()-.5)*.47,z=(rnd()-.5)*.47
    const h=(cards?.041:.027)+rnd()*(cards?.052:.044)
    const a=rnd()*Math.PI*2,t=j%4
    const color=new T.Color(cards?0xe1ffcf:[0x98b651,0x648f39,0xa1bf5a,0x719545,0x89ac42][j%5])
    for(let k=0;k<(cards?2:4);k++){
      const theta=a+(cards?1.57:1.98)*k,dx=Math.cos(theta),dz=Math.sin(theta)
      const width=cards?h*(.38+.23*rnd()):.003+rnd()*.0037
      const sway=(cards?.15:.32+rnd()*.54)*h
      const i=points.length/3
      const offset=cards?0:.023*(rnd()-.5)
      for(const sign of [-1,1])add(x+sign*dx*width+dz*offset,-.004,z+sign*dz*width-dx*offset,(t+.5+.49*sign)/4,.007,color,.52)
      if(cards){
        for(const sign of [-1,1])add(x+sign*dx*width+dz*sway,h,z+sign*dz*width-dx*sway,(t+.5+.49*sign)/4,.993,color,1.16)
        index.push(i,i+1,i+2,i+2,i+1,i+3)
      }else{
        add(x+dz*sway,h*(.62+.37*rnd()),z-dx*sway,.5,1,color,1.36)
        index.push(i,i+1,i+2)
      }
    }
  }
  const g=new T.BufferGeometry()
  for(const [key,data,n] of [['position',points,3],['normal',normals,3],['color',colors,3],['uv',uv,2]])
    g.setAttribute(key,new T.Float32BufferAttribute(data,n))
  g.setIndex(index)
  return g
}

export function createGrass(scene,time){
  const range={value:11}
  const groups=[false,true].map(cards=>{
    const material=new T.MeshLambertMaterial({name:cards?'NS_Bermuda':'NS_GrassTips',side:T.DoubleSide,vertexColors:true,alphaTest:cards?.36:0})
    material.onBeforeCompile=s=>{
      s.uniforms.lawnTime=time;s.uniforms.grassRange=range
      s.vertexShader='uniform float lawnTime,grassRange;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        vec3 spot=(instanceMatrix*vec4(position,1.)).xyz;
        float extent=length(instanceMatrix[0].xyz)<.7?grassRange*.25:grassRange;
        float fade=1.-smoothstep(extent*.64,extent-.3,length(spot-cameraPosition));
        float mottling=sin(dot(spot.xz,vec2(3.17,-2.68)))+.55*sin(dot(spot.xz,vec2(12.5,18.2)));
        vColor.rgb*=vec3(.97,.98,.96)+mottling*vec3(.144,.083,.042);
        float wave=sin(lawnTime*2.16+dot(spot.xz,vec2(1.88,.93)));
        transformed.xz+=position.y*wave*vec2(.135,.081);
        transformed.y=position.y*fade-.012*(1.-fade);`)
      s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\nnormal*=faceDirection;')
    }
    // At maximum range 3,409 half-metre tiles plus at most 1,268 short tufts.
    const mesh=new T.InstancedMesh(patch(cards?479:811,cards),material,cards?3500:4800)
    mesh.frustumCulled=false;mesh.receiveShadow=true;mesh.count=0;mesh.matrixAutoUpdate=false
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
    scene.add(mesh)
    return mesh
  })
  const scale=new T.Vector3(),matrix=new T.Matrix4()
  let previous=''
  return (camera,quality)=>{
    const {x,y,z}=camera.position
    const r=quality==='ultra'?16:quality==='high'?12:quality==='low'?5:8
    const ix=Math.floor(x*2),iz=Math.floor(z*2),stamp=[ix,iz,r,Math.floor(y),!!groups[1].material.map].join()
    if(stamp===previous)return
    previous=stamp;range.value=r
    let blades=0,tufts=0
    const n=r*2+1
    for(let i=-n;i<=n;i++)for(let j=-n;j<=n;j++){
      if(i*i+j*j>n*n)continue
      const X=(ix+i)*.5+.25,Z=(iz+j)*.5+.25
      const height=bedHeight(X,Z)
      if(height==null||Math.abs(height-y)>r+1||inTreeWell(X,Z))continue
      if(bedHeight(X-.25,Z-.25)!==height||bedHeight(X+.25,Z+.25)!==height||
         bedHeight(X+.25,Z-.25)!==height||bedHeight(X-.25,Z+.25)!==height)continue
      const s=Math.sin(X*37.3+Z*71.5)*8531.41
      matrix.makeRotationY(s).scale(scale.set(1,.81+.31*(s-Math.floor(s)),1)).setPosition(X,height,Z)
      groups[0].setMatrixAt(blades++,matrix)
      groups[1].setMatrixAt(tufts++,matrix)
      // Shorter, denser blades fill the spaces between Bermuda clumps at
      // ground level. The same mesh fades them out before each grid update.
      if(r>=12&&i*i+j*j<=(r/2+2)**2&&Math.abs(y-height)<r/4+1){
        for(let k=0;k<4;k++){
          const dx=k%2?.125:-.125,dz=k<2?.125:-.125
          const h=.56+.13*Math.cos(s*1.5+k*2.41)
          matrix.makeRotationY(s*.37+k*2.41).scale(scale.set(.53,h,.53)).setPosition(X+dx,height,Z+dz)
          groups[0].setMatrixAt(blades++,matrix)
        }
      }
    }
    for(const [i,mesh] of groups.entries()){
      const fraction=quality==='ultra'?1:quality==='high'?.74:quality==='low'?.23:.46
      mesh.geometry.setDrawRange(0,Math.floor(mesh.geometry.index.count*fraction/6)*6)
      const count=i?tufts:blades
      mesh.count=count
      mesh.visible=count>0&&(!i||!!mesh.material.map)
      mesh.instanceMatrix.needsUpdate=true
    }
  }
}
