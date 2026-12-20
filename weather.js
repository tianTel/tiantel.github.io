import * as T from 'three'
import {atmosphere} from './atmosphere.js'
import {precipitation,sheltered} from './rain.js'
import {reflections,pavingMats,waterFunctions,wetSurface} from './wet-paving.js'
import {lampGrid,lightFunctions,lampsOnSurface} from './lamplight.js'

// Install last, after the outdoor scans have replaced the temporary turf
// meshes. Retain each existing shader variant across changes of KTX2 level.
function adaptMaterials(scene,u){
 const handled=new Set()
 scene.traverse(o=>{
  if(!o.isMesh)return
  for(const m of [o.material].flat()){
   if(handled.has(m)||!(m.isMeshLambertMaterial||m.isMeshStandardMaterial||m.isMeshPhongMaterial))continue
   handled.add(m)
   const hook=m.onBeforeCompile,key=m.customProgramCacheKey()
   const wet=pavingMats.test(m.name)
   const damp=/^NS_(ShrubLeaf|Roof|Bark|Canopy)$|风化岩壁|毛石墙/.test(m.name)
   const lamps=lampsOnSurface(m.name)
   const variant=wet||m.name==='NS_ClassWindow'||m.name==='NS_AnnexGlass'?m.name:damp?'damp':'shared'
   m.customProgramCacheKey=()=>key+'|summer|'+variant
   m.onBeforeCompile=function(shader,renderer){
    hook.call(this,shader,renderer)
    Object.assign(shader.uniforms,u)
    if(damp&&m.isMeshStandardMaterial)shader.fragmentShader=shader.fragmentShader
      .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
        roughnessFactor=mix(roughnessFactor,max(.21,.47*roughnessFactor),uWet);
        diffuseColor.rgb*=1.-.19*uWet;`)
    shader.fragmentShader=`
     uniform vec3 uSolar;
     uniform vec4 uClimate;
     uniform float uWet;
     ${lightFunctions}
     ${wet?waterFunctions:''}
    `+shader.fragmentShader
     .replace('void main() {',`void main() {
      float skyFill=mix(.047,1.,uClimate.x)*(1.-.51*uClimate.w-.35*uClimate.y);
     `)
     .replace('#include <opaque_fragment>',`
       vec3 vSite=cameraPosition-vViewPosition*mat3(viewMatrix);
       ${lamps}
       ${wet?wetSurface(m.name):''}
       #include <opaque_fragment>`)
   }
   m.needsUpdate=true
  }
 })
}
export function createWeather(scene,graphics,map,clock,maps,audio){
 const {renderer}=graphics
 const sky=atmosphere(scene,maps,clock)
 const u=sky.u
 Object.assign(u,{uRoofMap:{value:null},uGrain:maps.grain,uUltra:{value:0},
   uMirror:{value:null},uMirrorReady:{value:0},uMirrorHeight:{value:0},uMirrorMatrix:{value:new T.Matrix4()},
   uBufferH:{value:renderer.domElement.height}})
 const illumination=lampGrid(scene,map.fixtures,u)
 const rain=precipitation(scene,renderer,u)
 const mirror=reflections(renderer,scene,u,rain)
 adaptMaterials(scene,u)
 return {
  prepare(camera,elapsed){
    const quality=graphics.quality
    u.uUltra.value=Number(quality==='ultra')
    u.uBufferH.value=renderer.domElement.height
    sky.update(elapsed,quality,renderer.shadowMap)
    illumination()
    audio.weather(clock.rain,u.uClimate.value.z,sheltered(camera.position))
    return mirror.prepare(camera,quality)
  },
  finish(camera){
   rain.update(graphics.quality)
   mirror.draw(camera)
  }
 }
}
