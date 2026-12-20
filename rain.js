import * as T from 'three'
import {inAnnex,onPorch} from './annex-layout.js'
import {gateZ} from './gate-layout.js'
import {shelter} from './west-layout.js'

// Draw upwards-facing campus geometry once from above. Both precipitation
// and surface wetness read the same height in metres. Avoid copying this
// buffer to the CPU every frame, even when climbing between floors.
export const readRoof=`
 uniform sampler2D uRoofMap;
 float roofAt(vec2 xz){
   vec2 uv=vec2(xz.x+64.,144.-xz.y)/192.;
   vec2 rg=texture2D(uRoofMap,uv).rg;
   return dot(rg,vec2(255.,1.))*.25-4.;
 }`

function bakeRoof(scene,renderer,size){
 const rt=new T.WebGLRenderTarget(size,size,{minFilter:T.NearestFilter,magFilter:T.NearestFilter})
 const camera=new T.OrthographicCamera(-96,96,96,-96,.1,82)
 camera.position.set(32,68,48);camera.up.set(0,0,-1);camera.lookAt(32,0,48)
 const override=new T.ShaderMaterial({
  side:T.DoubleSide,
  vertexShader:`
   varying float above;
   void main(){
    vec4 p=vec4(position,1.);
    #ifdef USE_INSTANCING
     p=instanceMatrix*p;
    #endif
    p=modelMatrix*p;
    above=(p.y+4.)*4.;
    gl_Position=projectionMatrix*viewMatrix*p;
   }`,
  fragmentShader:`
   varying float above;
   void main(){gl_FragColor=vec4(floor(above)/255.,fract(above),0.,1.);}
  `
 })
 const restore=[],shadow=renderer.shadowMap.needsUpdate
 const before=scene.overrideMaterial,output=renderer.getRenderTarget()
 try{
  scene.traverse(o=>{
   if(!o.isMesh&&!o.isPoints)return
   restore.push([o,o.visible])
   const m=o.material
   // Open foliage transmits rain. Do not treat a cutout atlas as a solid roof.
   o.visible=!o.isPoints&&!m?.transparent&&!m?.isShaderMaterial&&!m?.isMeshBasicMaterial&&
     !m?.alphaTest&&!/树冠|叶|花|苔|Grass|Shrub|Bark|Tuft|Avenue/.test(m?.name)
  })
  scene.overrideMaterial=override
  renderer.shadowMap.needsUpdate=false
  renderer.setRenderTarget(rt)
  renderer.render(scene,camera)
 }finally{
  scene.overrideMaterial=before
  for(const [o,v] of restore)o.visible=v
  renderer.setRenderTarget(output)
  renderer.shadowMap.needsUpdate=shadow
  override.dispose()
 }
 return rt
}

// Sound is attenuated at doors, *visual* clipping uses the roof buffer so
// rain can still be seen through windows or across the open side of a corridor.
export function sheltered({x,y,z}){
 return inAnnex(x,z)||onPorch(x,z)||
   (Math.abs(x)<30.65&&z>19.62&&z<32.24&&y<13.53)||
   (x>-23.78&&x< -19.88&&z>=13.18&&z<20.1)||
   (Math.abs(x)<6.89&&Math.abs(z-gateZ)<1.69)||
   (Math.abs(x-shelter.x)<shelter.width/2&&Math.abs(z-shelter.z)<shelter.depth/2)||
   (x>27&&x<63&&z< -11.72&&z> -17.6)
}

function drops(u,spray){
 const geom=new T.InstancedBufferGeometry()
 geom.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3))
 geom.setIndex([0,1,2,0,2,3])
 const capacity=spray?4300:46000,seed=new Float32Array(capacity*4)
 let n=284263
 for(let i=0;i<seed.length;i++)seed[i]=(n=Math.imul(1664525,n)+1013904223>>>0)/4294967296
 geom.setAttribute('dice',new T.InstancedBufferAttribute(seed,4))
 geom.instanceCount=0
 const mat=new T.ShaderMaterial({
  uniforms:u,depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:readRoof+`
   attribute vec4 dice;
   uniform float uSeconds,uBufferH;
   uniform vec4 uClimate;
   varying vec2 local;
   varying float fade;
   void main(){
    vec3 origin=cameraPosition;
    float wet=uClimate.w;
    local=position.xy;
    ${spray?`
     float t=fract(uSeconds*(3.15+dice.z)+dice.w);
     vec2 grid=dice.xy*21.+fract(floor(uSeconds*(3.15+dice.z)+dice.w)*vec2(.381,.721))*3.;
     vec2 p=origin.xz+mod(grid-origin.xz+10.5,21.)-10.5;
     float high=roofAt(p);
     float r=.009+.076*t;
     float a=length(p-origin.xz);
     vec3 point=vec3(p.x,high+.013,p.y);
     local.y=position.y*2.-1.;
     point.xz+=local*r;
     point.y+=sin(t*3.14)*.018;
     fade=(1.-t)*(1.-smoothstep(5.,10.,a))*(.14+.089*wet);
    `:`
     float nearLayer=step(dice.w,.28);
     float side=mix(51.,14.,nearLayer);
     float height=mix(26.,13.,nearLayer);
     float age=uSeconds*(.84+.29*dice.z);
     vec3 pattern=dice.xyz*vec3(side,height,side)+age*vec3(1.14,-9.5,.44);
     vec3 span=vec3(side,height,side);
     vec3 point=origin+mod(pattern-origin+.5*span,span)-.5*span;
     vec3 delta=point-origin;
     float distanceToEye=length(delta);
     float floorY=roofAt(point.xz);
     float len=mix(.14,.41,dice.x)*(.64+.5*wet);
     float visible=step(floorY+.002,point.y);
     float w=.0027+.0019*dice.w+.51*distanceToEye/(uBufferH*projectionMatrix[1][1]);
     float dx=w*position.x;
     point+=vec3(-.12,1.,-.046)*(local.y*len)+vec3(viewMatrix[0][0],0.,viewMatrix[2][0])*dx;
     float fall=1.-smoothstep(.31,.49,length(delta.xz)/side);
     fade=visible*fall*smoothstep(.45,2.,distanceToEye)*(.12+.255*dice.w)*(.67+.33*wet);
     fade*=1.-smoothstep(.39,.5,abs(delta.y)/height);
    `}
    gl_Position=projectionMatrix*viewMatrix*vec4(point,1.);
    if(fade<.0001)gl_Position=vec4(2.,2.,2.,1.);
   }`,
  fragmentShader:`
   uniform vec4 uClimate;
   varying vec2 local;
   varying float fade;
   void main(){
    ${spray?`
     float r=length(local);
     float alpha=1.-smoothstep(.045,.21,abs(.73-r));
    `:`
     float alpha=(1.-local.x*local.x)*(1.-local.y)*smoothstep(0.,.14,local.y);
    `}
    vec3 mist=mix(vec3(.16,.25,.39),vec3(.72,.84,.94),uClimate.x);
    gl_FragColor=vec4(mist,alpha*fade);
    #include <colorspace_fragment>
   }`
 })
 const mesh=new T.Mesh(geom,mat)
 mesh.name=spray?'雨滴 · 落点':'雨丝 · 随风'
 mesh.frustumCulled=false;mesh.visible=false;mesh.renderOrder=spray?8:9
 return mesh
}
export function precipitation(scene,renderer,u){
 const falling=drops(u,false),spray=drops(u,true)
 scene.add(falling,spray)
 let cover
 function release(){cover?.dispose();cover=null;u.uRoofMap.value=null}
 renderer.domElement.addEventListener('webglcontextrestored',release)
 function update(quality){
  const budget={low:4300,auto:9500,balanced:12500,high:23500,ultra:46000}[quality]
  const density=u.uClimate.value.w
  const active=density>.002
  if(active||u.uWet.value>.001){
   const size=Math.min(quality==='low'?1024:quality==='ultra'?4096:2048,renderer.capabilities.maxTextureSize)
   if(cover?.width!==size){
    release()
    cover=bakeRoof(scene,renderer,size)
    u.uRoofMap.value=cover.texture
   }
  }else if(cover)release()
  falling.visible=active;spray.visible=active&&quality!=='low'
  falling.geometry.instanceCount=Math.floor(budget*density)
  spray.geometry.instanceCount=Math.floor(budget*.092*density)
 }
 return {falling,spray,update}
}
