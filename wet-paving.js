import * as T from 'three'
import {FIELD_Y,APRON_X,frameX,frameZ} from './field-layout.js'
import {gateLevel,gateSteps} from './gate-layout.js'
import {inAnnex} from './annex-layout.js'
import {readRoof} from './rain.js'

// The two courts share a terrace. A single mirror is sufficient in a view.
// For tilted roads or other elevations the shader falls back to sky lighting.
function terrace({x,y,z}){
 if(inAnnex(x,z)||Math.abs(x)<30.65&&z>21.8&&z<32.24)return null
 if(x>=APRON_X-11&&z>31)return FIELD_Y+.017
 if(z<gateSteps.foot&&x>=-10&&x<17)return gateLevel
 if(z<14.1&&y>.17)return .003
 if(z>=14.1&&z<37&&x<32)return 2.881
 return null
}
export function reflections(renderer,scene,u,precip){
 const virtual=new T.PerspectiveCamera()
 const plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4()
 const fwd=new T.Vector3(),ref=new T.Matrix4(),prev=new T.Matrix4()
 const buffer=new T.Vector2()
 let target,level,last=-1,refresh=false
 const release=()=>{
  target?.dispose();target=null
  u.uMirror.value=null;u.uMirrorReady.value=0
 }
 renderer.domElement.addEventListener('webglcontextrestored',release)
 function prepare(cam,quality){
  const h=terrace(cam.position),ultra=quality==='ultra'
  const active=(ultra||quality==='high')&&u.uWet.value>.025&&renderer.capabilities.isWebGL2
  if(!active||h==null||cam.position.y<h+.08){
   if(target&&!active)release()
   u.uMirrorReady.value=0;refresh=false
   return false
  }
  renderer.getDrawingBufferSize(buffer)
  const scale=Math.min(ultra?.76:.42,(ultra?2304:1120)/Math.max(buffer.x,buffer.y))
  const w=Math.ceil(buffer.x*scale),height=Math.ceil(buffer.y*scale)
  if(!target){
   target=new T.WebGLRenderTarget(w,height,{minFilter:T.LinearMipmapLinearFilter,generateMipmaps:true,
    colorSpace:T.SRGBColorSpace,samples:ultra?Math.min(2,renderer.capabilities.maxSamples):0})
   last=-1
  }else if(target.width!==w||target.height!==height||target.samples!==(ultra?Math.min(2,renderer.capabilities.maxSamples):0)){
   release()
   return prepare(cam,quality)
  }
  ref.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
  const now=u.uSeconds.value
  refresh=!u.uMirrorReady.value||h!==level||renderer.shadowMap.needsUpdate||last<0||
    !ref.equals(prev)||now-last>(ultra?.083:.16)||now<last
  prev.copy(ref);level=h
  return refresh
 }
 function draw(cam){
  if(!refresh)return
  const h=level
  // Mirror the eye and its basis, then use the actual ground as an oblique
  // near plane so the underside of the terrace cannot occlude its own image.
  virtual.position.copy(cam.position);virtual.position.y=2*h-cam.position.y
  cam.getWorldDirection(fwd);fwd.y*=-1
  virtual.up.set(0,1,0).applyQuaternion(cam.quaternion);virtual.up.y*=-1
  virtual.lookAt(fwd.add(virtual.position));virtual.updateMatrixWorld()
  const projection=virtual.projectionMatrix.copy(cam.projectionMatrix)
  const e=projection.elements
  plane.setComponents(0,1,0,-h-.025).applyMatrix4(virtual.matrixWorldInverse)
  clip.set(...plane.normal.toArray(),plane.constant)
  corner.set((Math.sign(clip.x)+e[8])/e[0],(Math.sign(clip.y)+e[9])/e[5],-1,(1+e[10])/e[14])
  clip.multiplyScalar(2/clip.dot(corner))
  e[2]=clip.x;e[6]=clip.y;e[10]=clip.z+1;e[14]=clip.w
  virtual.projectionMatrixInverse.copy(projection).invert()
  u.uMirrorMatrix.value.multiplyMatrices(projection,virtual.matrixWorldInverse)
  const rt=renderer.getRenderTarget(),height=u.uBufferH.value
  const drops=[precip.falling,precip.spray],visible=drops.map(m=>m.visible)
  // Unbind even if the conditional doesn't sample it. No feedback loop.
  u.uMirrorReady.value=0;u.uMirror.value=null
  try{
   u.uBufferH.value=target.height
   for(const obj of drops)obj.visible=false
   renderer.setRenderTarget(target)
   renderer.render(scene,virtual)
  }finally{
   renderer.setRenderTarget(rt)
   drops.forEach((m,i)=>m.visible=visible[i])
   u.uBufferH.value=height
  }
  u.uMirrorHeight.value=h;u.uMirror.value=target.texture;u.uMirrorReady.value=1
  last=u.uSeconds.value
 }
 return {prepare,draw}
}

export const pavingMats=/^NS_(CourtPaving|CourtPaint|Concrete|GateGranite|Stone|SportsTurf|TrackLayout)$|混凝土|水磨石/
export const waterFunctions=readRoof+`
 uniform sampler2D uMirror,uGrain;
 uniform float uMirrorReady,uMirrorHeight,uSeconds,uUltra;
 uniform mat4 uMirrorMatrix;
 uniform vec3 uHorizon;
 float patchHash(vec2 v){
   vec3 f=fract(v.xyx*vec3(.1031,.103,.0973));
   f+=dot(f,f.yzx+33.33);
   return fract((f.x+f.y)*f.z);
 }
 float mottling(vec2 uv){
   vec2 p=floor(uv),d=fract(uv);d=d*d*(3.-2.*d);
   return mix(mix(patchHash(p),patchHash(p+vec2(1.,0.)),d.x),
              mix(patchHash(p+vec2(0.,1.)),patchHash(p+1.),d.x),d.y);
 }
 // Two families of travelling capillary waves in world coordinates.
 vec3 rings(vec2 p,float speed){
   vec2 k=floor(p);
   float seed=patchHash(k),age=uSeconds*speed+seed*21.;
   float place=fract(seed+floor(age)*.618033989);
   vec2 d=fract(p)-.295-.41*vec2(place,fract(place*13.8));
   float t=fract(age);
   float l=length(d);
   float a=l-(.23+.086*place)*t;
   float wave=(1.-smoothstep(.016,.093,abs(a)))*(1.-t)*smoothstep(0.,.16,t);
   return vec3(d/max(.01,l)*sin(118.*a),.5+.5*cos(118.*a))*wave;
 }
`

export function wetSurface(name){
 const track=name==='NS_SportsTurf'||name==='NS_TrackLayout'
 const court=name==='NS_CourtPaint'
 return `
 if(uWet>.001){
   vec3 upNormal=normal*mat3(viewMatrix);
   float exposed=step(roofAt(vSite.xz),vSite.y+.12)*smoothstep(.68,.96,upNormal.y);
   ${track?`
    vec2 lanePos=vec2(vSite.z-${frameZ.toFixed(2)},${frameX.toFixed(2)}-vSite.x);
    float distanceFromCenter=length(lanePos-vec2(clamp(lanePos.x,51.,109.),43.));
    float mask=max(step(13.5,distanceFromCenter)*step(distanceFromCenter,18.1),
     step(abs(lanePos.y-27.2),2.3)*step(lanePos.x,51.)*step(34.75,lanePos.x));
    exposed*=mask;
    outgoingLight*=1.-.24*(1.-mask)*uWet;`:''}
   if(exposed>.01){
    vec2 q=vSite.xz;
    vec3 eye=cameraPosition-vSite;
    float distanceToEye=length(eye);
    vec3 view=normalize(eye);
    vec3 grain=texture2D(uGrain,q*.41).rgb-.5;
    float film=uWet*exposed;
    float noise=.55*mottling(.48*q)+.28*mottling(1.35*q)+.17*mottling(q*4.25)+.13*grain.b;
    float puddle=smoothstep(.75-.29*film,.89-.27*film,noise);
    vec3 ring=vec3(0.);
    if(uClimate.w>.01 && distanceToEye<15.){
      ring=rings(2.43*q,1.73);
      if(uUltra>.5)ring+=rings(mat2(2.6,1.38,-1.38,2.6)*q+17.1,1.37);
      ring*=uClimate.w*(1.-smoothstep(5.,15.,distanceToEye));
    }
    vec2 normalXZ=grain.xy*mix(.265,.049,puddle)+ring.xy*.089;
    float facing=max(.0,dot(normalize(vec3(normalXZ.x,1.,normalXZ.y)),view));
    float rim=pow(1.-facing,3.);
    vec3 water=pow(uHorizon,vec3(2.2))*(.42+.29*noise);
    if(uMirrorReady>.5 && abs(vSite.y-uMirrorHeight)<.14){
      vec4 clip=uMirrorMatrix*vec4(vSite,1.);
      vec2 uv=clip.xy/clip.w*.5+.5;
      vec2 offset=normalXZ*(.075+.09*rim)+.005*upNormal.xz;
      vec2 tap=clamp(uv+offset,.002,.998);
      vec3 refl=texture2D(uMirror,tap,1.2*(1.-puddle)).rgb;
      float edgeFade=smoothstep(.0,.045,min(min(uv.x,uv.y),min(1.-uv.x,1.-uv.y)));
      water=mix(water,refl,edgeFade);
    }
    float light=pow(max(0.,dot(reflect(-view,normalize(vec3(normalXZ.x,1.,normalXZ.y))),uSolar)),142.);
    water+=vec3(2.8,1.85,.86)*light*(1.-smoothstep(0.,.6,uClimate.w))*uClimate.x;
    float gloss=mix(.076+.22*rim,.30+.52*rim,puddle)*${track?'0.67':court?'1.05':'1.'};
    outgoingLight=mix(outgoingLight*(1.-film*(.29+.18*puddle)),water,film*gloss);
    outgoingLight+=vec3(.25,.32,.39)*ring.z*film*(.09+uClimate.x*.26)*(.46+.54*puddle);
   }
 }`
}
