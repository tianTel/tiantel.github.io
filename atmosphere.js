import * as T from 'three'
import day from './assets/weather/day.webp'
import dusk from './assets/weather/dusk.webp'
import cloud from './assets/weather/cloud.webp'
import stars from './assets/weather/night.webp'
import grain from './assets/weather/grain.webp'

const {smoothstep,lerp}=T.MathUtils
const PI=Math.PI
export async function weatherTextures(renderer,sources={day,dusk,cloud,stars,grain}){
 const maps={}
 const limit=Math.min(4096,renderer.capabilities.maxTextureSize)
 const loader=new T.TextureLoader()
 await Promise.all(Object.entries(sources).map(async([key,url])=>{
  const m=await loader.loadAsync(url)
  if(m.image.width>limit){
   const reduced=document.createElement('canvas')
   reduced.width=limit;reduced.height=limit*m.image.height/m.image.width
   reduced.getContext('2d').drawImage(m.image,0,0,limit,reduced.height)
   m.image=reduced
  }
  m.name='NS_Sky_'+key
  m.wrapS=T.RepeatWrapping
  if(key==='grain')m.wrapT=T.RepeatWrapping
  m.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
  maps[key]={value:m}
 }))
 return maps
}

function sky(scene,textures,uniforms){
 const m=new T.ShaderMaterial({
  uniforms:{...textures,...uniforms},side:T.BackSide,depthWrite:false,
  vertexShader: `
    varying vec3 ray;
    void main(){
      ray=position;
      vec4 pos=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      gl_Position=pos.xyww;
    }`,
  fragmentShader:`
   uniform sampler2D day,dusk,cloud,stars;
   uniform vec3 uSolar,uLunar,uHorizon;
   uniform vec4 uClimate;
   uniform float uSeconds,uHour;
   varying vec3 ray;
   // Sample the cropped upper hemispheres. Use analytic longitude derivatives
   // across the equirectangular seam to avoid a vertical blurred streak.
   vec3 pano(sampler2D pic,vec2 uv){
    #if __VERSION__ >= 300
     vec2 dx=dFdx(uv),dy=dFdy(uv);
     dx.x-=floor(dx.x+.5);dy.x-=floor(dy.x+.5);
     return textureGrad(pic,uv,dx,dy).rgb;
    #else
     return texture2D(pic,uv).rgb;
    #endif
   }
   void main(){
    vec3 p=normalize(ray);
    float h=asin(clamp(p.y,0.,1.))*.63661977;
    float lon=atan(p.z,p.x)*.15915494;
    float rel=lon-atan(uSolar.z,uSolar.x)*.15915494;
    float solarH=clamp(asin(clamp(uSolar.y,0.,1.))*.63661977,.135,.91);
    float lit=uClimate.x, amber=uClimate.y, rain=uClimate.w;
    float fog=1.-smoothstep(.0,.14,h);
    float cosSun=max(0.,dot(p,uSolar));
    float halo=pow(cosSun,12.);
    float facing=pow(max(0.,dot(normalize(p.xz+vec2(.000001)),normalize(uSolar.xz))),3.);
    vec3 c=vec3(0.);
    if(lit>.0){
     // Keep the horizon level and move the solar highlight on the photographed
     // cloud bank with the same light that casts shadows across the paving.
     float sourceH=h<solarH?.532*h/solarH:.532+.468*(h-solarH)/(1.-solarH);
     float stretch=cos(rel*6.2831853)*.5+.5;
     vec3 blue=pano(day,vec2(.595+rel+.008*sin(.016*uSeconds)*(1.-halo),mix(h,sourceH,stretch*stretch)));
     float white=smoothstep(.46,.91,blue.r);
     blue=blue*mix(vec3(.72,1.08,1.26),vec3(1.,1.,1.),white);
     vec3 veil=pano(dusk,vec2(.600+rel,h));
     vec3 rose=mix(vec3(1.1,.57,.41),vec3(.77,.71,.97),smoothstep(.04,.58,h));
     vec3 evening=mix(veil*rose,blue*rose,.44);
     evening+=vec3(.30,.106,.013)*exp(-4.6*h)*(.55+.7*facing);
     evening+=vec3(.21,.13,.05)*halo;
     c=mix(blue,evening,amber);
     c+=mix(vec3(.15,.14,.10),vec3(.37,.21,.06),amber)*(pow(cosSun,34.)+pow(cosSun,300.));
     c+=vec3(1.,.96,.73)*(1.-smoothstep(.010,.0125,length(p-uSolar)));
    }
    if(lit<1.){
     vec3 sky=pano(stars,vec2(lon+uHour*.04166667,.182+.818*h));
     float v=dot(sky,vec3(.23,.62,.15));
     vec3 starLight=vec3(.67,.79,1.)*(.18*v+smoothstep(.49,.98,v)*.88);
     float moonDist=length(p-uLunar);
     vec3 nocturne=mix(vec3(.116,.188,.29),vec3(.01,.035,.094),sqrt(h));
     nocturne+=starLight*smoothstep(.075,.42,h);
     nocturne+=vec3(.51,.72,1.)*(.16*exp(-7.*moonDist)+.43*exp(-60.*moonDist));
     nocturne+=vec3(.98,.96,.81)*(1.-smoothstep(.017,.019,moonDist));
     c=mix(nocturne,c,lit);
    }
    if(rain>.0){
     vec3 clouds=pano(cloud,vec2(lon+.00089*uSeconds+.13,h));
     float v=clamp((clouds.g-.50)*1.36+.52,.11,.96);
     vec3 storm=mix(vec3(.54,.65,.73),vec3(.68,.78,.86),h)*v;
     storm+=vec3(.243,.268,.29)*(1.-h);
     storm+=vec3(.18,.09,.02)*amber*facing;
     storm*=mix(vec3(.14,.23,.37),vec3(1.),lit);
     c=mix(c,storm,smoothstep(.0,.62,rain));
    }
    c=mix(c,uHorizon,fog*.94);
    gl_FragColor=vec4(pow(max(c,vec3(0.)),vec3(2.2)),1.);
    #include <colorspace_fragment>
   }`
 })
 const dome=new T.Mesh(new T.SphereGeometry(1,32,20),m)
 dome.frustumCulled=false;dome.renderOrder=100;dome.name='南山 · 天幕'
 scene.add(dome)
}

// A stylized summer path in the model's local axes. The western bearing
// lines up with the old 17:15 light. Moonlight follows a lower arc.
export function atmosphere(scene,textures,weather){
 const sun=scene.children.find(o=>o.isDirectionalLight)
 const bounce=scene.children.find(o=>o.isHemisphereLight)
 const solar=new T.Vector3(),lunar=new T.Vector3()
 const horizon=new T.Color(),temp=new T.Color()
 const u={uSolar:{value:solar},uLunar:{value:lunar},uClimate:{value:new T.Vector4()},
  uHorizon:{value:horizon},uSeconds:{value:0},uHour:{value:0},uWet:{value:0}}
 sky(scene,textures,u)
 const dark=[],shiny=[],rim=[]
 const seen=new Set()
 scene.traverse(o=>{
  if(!o.isMesh)return
  for(const m of [o.material].flat()){
   if(seen.has(m))continue
   seen.add(m)
   if(m.isMeshBasicMaterial&&!m.transparent&&!m.userData.lamp)
    dark.push([m,m.color.clone(),m.name==='NS_GateSign'||m.name==='NS_ClassSign'])
   if(m.isMeshStandardMaterial)shiny.push([m,m.envMapIntensity])
   if(m.emissiveMap)rim.push([m,m.emissiveIntensity])
  }
 })
 let shadowMinute=-1,moonUp=false
 const key=new T.Vector3()
 function update(elapsed,quality,shadows){
  const hour=weather.minute/60,rain=weather.rain
  const a=(hour-12.36)*PI/12
  const c=Math.cos(a),s=Math.sin(a)
  solar.set(.535*s+.845*.39*c,.899*c+.166,-.845*s+.535*.39*c).normalize()
  lunar.set(-.535*s+.845*.66*c,-.75*c-.10,.845*s+.535*.66*c).normalize()
  const h=solar.y,daylight=smoothstep(h,-.146,.116),dusk=1-smoothstep(h,.025,.42)
  const night=1-smoothstep(h,-.06,.13),overcast=smoothstep(rain,0,.6)
  u.uSeconds.value=elapsed;u.uHour.value=hour;u.uWet.value=weather.wet
  u.uClimate.value.set(daylight,dusk,night,rain)
  const moon=h<-.058
  key.copy(moon?lunar:solar)
  key.y=Math.max(.061,key.y);key.normalize()
  sun.position.copy(sun.target.position).addScaledVector(key,183)
  if(Math.abs(shadowMinute-weather.minute)>(quality==='ultra'?.85:quality==='high'?1.5:3)||moon!==moonUp||shadowMinute<0){
   shadows.needsUpdate=true;shadowMinute=weather.minute;moonUp=moon
  }
  sun.color.setHex(moon?0x9dbdff:0xffebce)
  if(!moon)sun.color.lerp(temp.setHex(0xff9959),dusk)
  sun.intensity=(moon?.32*smoothstep(lunar.y,0,.45):lerp(1.8,3.39,smoothstep(h,0,.42))*smoothstep(h,-.04,.079))*(1-.964*overcast)
  bounce.color.setHex(0xcde5ff).lerp(temp.setHex(0xe3c8dc),.75*dusk).lerp(temp.setHex(0xc2d8ee),overcast)
    .lerp(temp.setHex(0x739aff),1-daylight)
  bounce.groundColor.setHex(0xffe6c9).lerp(temp.setHex(0xffab87),dusk).lerp(temp.setHex(0xc2c9ce),overcast)
    .lerp(temp.setHex(0x655f80),1-daylight)
  bounce.intensity=lerp(.46,lerp(1.48,1.08,dusk)+.36*overcast,daylight)
  scene.fog.color.setHex(0xc2e1ff).lerp(temp.setHex(0xc58c83),dusk).lerp(temp.setHex(0x8195a8),overcast)
    .lerp(temp.setHex(0x1a2942),1-daylight)
  horizon.copy(scene.fog.color).convertLinearToSRGB()
  scene.fog.density=(quality==='ultra'?.0043:quality==='high'?.0053:.006)+.0035*(1-daylight)+.00125*dusk*daylight+rain*.0067
  const energy=lerp(.052,1-.33*dusk-.46*overcast,daylight)
  const tint=temp.setHex(0xffffff).lerp(horizon,.34).multiplyScalar(energy)
  for(const [mat,base,sign] of dark){
   mat.color.copy(base).multiply(tint)
   if(sign)mat.color.lerp(base,night*.57)
  }
  for(const [m,e] of shiny)m.envMapIntensity=e*energy
  for(const [m,e] of rim)m.emissiveIntensity=e*energy
 }
 return {u,update}
}
