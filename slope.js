import {slopeLayout} from './slope-codec.js'
import {scans} from './scans.js'
import {avenueDetails} from './avenue-details.js'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {gunzipSync} from 'three/addons/libs/fflate.module.js'

// Match the Blender vertex colours. The slope remains one local GLB inside the HTML.
export async function loadSlope(scene,shareTrees,webgl2){
 let bytes=window.SLOPE
 if(typeof bytes==='string'){
  const bin=atob(bytes)
  bytes=new Uint8Array(bin.length)
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i)
 }
 delete window.SLOPE
 const glb=gunzipSync(bytes)
 if(window.CAMPUS_STREAM)slopeLayout(glb)
 const model=await new GLTFLoader().parseAsync(glb.buffer,'')
 const grain=new Uint8Array(256*256)
 let seed=147
 for(let i=0;i<grain.length;i++){
  seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5
  grain[i]=seed>>>24
 }
 // WebGL 1 has no RED texture format. LUMINANCE exposes the same red channel.
 const noise=new T.DataTexture(grain,256,256,webgl2?T.RedFormat:T.LuminanceFormat)
 noise.wrapT=noise.wrapS=T.RepeatWrapping
 noise.minFilter=T.LinearMipMapLinearFilter;noise.magFilter=T.LinearFilter
 noise.generateMipmaps=true;noise.anisotropy=4;noise.needsUpdate=true
 const details=[],sprays=[],wind={value:0}
 let branches,proxy,crown,full=false
 function windShader(s){
  s.uniforms.avenueTime=wind
  s.vertexShader='uniform float avenueTime;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   // One low-frequency gust passes through adjoining trees. A smaller
   // ripple reaches the free tip of each spray, leaving its base attached.
   vec3 windPoint=position;
   #ifdef USE_INSTANCING
     windPoint=(instanceMatrix*vec4(position,1.)).xyz;
   #endif
   float phase=dot(windPoint.xz,vec2(.87,.42))+avenueTime*1.65;
   float breeze=sin(phase)*.020+sin(phase*1.78+position.y*2.2)*.008;
   #ifdef USE_MAP
    breeze+=sin(phase*2.62+position.x*2.7)*.018*(1.-uv.y);
   #else
    breeze*=.47;
   #endif
   transformed.xz+=vec2(1.,.46)*breeze;`)
 }
 function foliageShader(s){
  windShader(s)
  s.fragmentShader=s.fragmentShader
   .replace('#include <alphatest_fragment>',`#ifdef USE_ALPHATEST
    // Minification averages out small leaves. Lower the cut-off gradually
    // instead of allowing the crown to dissolve into isolated sticks.
    float coverage=mix(alphaTest,.235,smoothstep(7.,38.,length(vViewPosition)));
    if(diffuseColor.a<coverage)discard;
    #endif`)
   .replace('#include <opaque_fragment>',`
    float againstLight=pow(max(0.,dot(normalize(-vViewPosition),mat3(viewMatrix)*uSolar)),4.);
    vec3 lightDirection=mat3(viewMatrix)*uSolar;
    float transmission=max(0.,-dot(normal,lightDirection));
    outgoingLight=outgoingLight*vec3(.83,.93,1.08)+diffuseColor.rgb*skyFill*(vec3(.13,.21,.21)+vec3(.5,.53,.28)*againstLight+
      vec3(.32,.34,.19)*transmission);
    #include <opaque_fragment>`)
 }
 model.scene.traverse(o=>{
  if(!o.isMesh)return
  o.castShadow=o.receiveShadow=true
  const src=o.material,name=src.name
  if(name.includes('曲干')&&o.geometry.attributes.uv){
   // Blender's GLB stores V from the top, while our JPEG textures use flipY.
   const uv=o.geometry.attributes.uv
   for(let i=0;i<uv.count;i++)uv.setY(i,1-uv.getY(i))
   branches=o;o.material=scans.bark;src.dispose();return
  }
  const props={name,vertexColors:true,side:T.DoubleSide}
  const mineral=/混凝土|毛石墙|花基/.test(name)
  const mat=name.includes('不锈钢')?new T.MeshStandardMaterial({...props,metalness:.78,roughness:.24}):
    name.includes('水磨石')?new T.MeshStandardMaterial({...props,roughness:.55,envMapIntensity:.4}):
    mineral?new T.MeshStandardMaterial({...props,roughness:.78,envMapIntensity:.26}):new T.MeshLambertMaterial(props)
  if(name.includes('远枝'))proxy=o
  if(name.includes('常绿树冠'))crown=o
  const leaf=/折面阔叶|羽状复叶/.test(name)
  if(leaf||name.includes('新梢'))sprays.push(o)
  if(src.map||leaf){
   if(src.map){mat.map=src.map;mat.alphaTest=.44;mat.map.anisotropy=4}
   mat.onBeforeCompile=foliageShader
  }else if(name.includes('新梢')){
   mat.onBeforeCompile=windShader
  }else if(mineral){
   // Each shader only samples the fields used by that particular surface.
   const mode=name.includes('毛石墙')?'WALL':'PAVING'
   mat.defines['AVENUE_'+mode]=1
   mat.onBeforeCompile=s=>{
    s.uniforms.pores={value:noise}
    s.vertexShader='varying vec3 slopePoint;\n'+s.vertexShader.replace('#include <begin_vertex>',
     '#include <begin_vertex>\nslopePoint=position;')
    s.fragmentShader='uniform sampler2D pores;varying vec3 slopePoint;\n'+s.fragmentShader
     .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 p=slopePoint;
      #ifdef AVENUE_WALL
        vec2 uv=p.zy+vec2(.12,.17)*p.x;
        float broad=texture2D(pores,uv*.013).r;
        float crust=texture2D(pores,uv*.068).r;
        float fine=texture2D(pores,uv*.52).r;
        float wet=smoothstep(.54,.76,broad*.65+crust*.27+fine*.08+.15*smoothstep(6.31,6.62,p.y));
        diffuseColor.rgb*=mix(vec3(1.),vec3(.52,.77,.38),wet)*(.47+.60*crust+.49*fine);
        float relief=.007*crust+.0016*fine;
      #else
        vec2 uv=p.xz+p.y*vec2(.32,.17);
        float broad=texture2D(pores,uv*.005).r;
        float weather=texture2D(pores,uv*.033).r;
        float fine=texture2D(pores,uv*.46).r;
        float edge=smoothstep(2.15,2.87,abs(p.x-36.8)+.29*weather);
        float canopy=smoothstep(19.1,21.,p.z)*(1.-smoothstep(39.,40.3,p.z))*smoothstep(32.,34.,p.x);
        diffuseColor.rgb*=(.67+.21*broad+.14*weather+.32*fine)*(1.-.23*edge*canopy);
        float relief=.00074*fine+.0016*weather;
      #endif
     `)
     .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
       roughnessFactor=clamp(roughnessFactor+.22*(fine-.5)+.1*(broad-.5),.52,.98);
     `)
     .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
       // Screen derivatives turn height in metres into a tangent-free gradient.
       vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);
       vec3 r1=cross(sy,normal),r2=cross(normal,sx);
       float det=dot(sx,r1);
       vec3 grad=sign(det)*(dFdx(relief)*r1+dFdy(relief)*r2);
       normal=normalize(normal-grad/max(1e-9,abs(det)));
     `)
   }
  }else if(/水磨石|风化岩壁/.test(name)){
   mat.onBeforeCompile=s=>{
    s.uniforms.pores={value:noise}
    s.vertexShader='varying vec3 pointOnSlope;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\npointOnSlope=position;')
    s.fragmentShader='uniform sampler2D pores;varying vec3 pointOnSlope;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=pointOnSlope.xz+pointOnSlope.y*vec2(.55,.81);
      float q=texture2D(pores,p*.39).r-.5;
      float s=texture2D(pores,p*.024).r-.5;
      diffuseColor.rgb*=1.+q*.36+s*.13;
      float verge=smoothstep(1.84,2.85,abs(pointOnSlope.x-36.8));
      float ramp=smoothstep(18.,21.,pointOnSlope.z)*(1.-smoothstep(39.,42.,pointOnSlope.z));
      diffuseColor.rgb*=1.-ramp*smoothstep(31.,34.,pointOnSlope.x)*(.08+verge*.22);
      // Subtle mineral flecks and dark moisture at the foot of the exposed bank.
      if(pointOnSlope.y<6.25&&pointOnSlope.z>35.76&&pointOnSlope.z<37.28&&pointOnSlope.x<32.56){
        float strata=texture2D(pores,p*vec2(.012,.093)).r-.5;
        float lichen=texture2D(pores,p*.011).r-.5;
        diffuseColor.rgb*=1.+q*.48+strata*.32+lichen*.19;
        diffuseColor.rgb*=mix(.61,1.,smoothstep(2.85,3.41,pointOnSlope.y+lichen*.23));
      }
    `)
   }
  }
  if(/带叶|白花|碎叶/.test(name))details.push(o)
  o.material=mat
  src.dispose()
 })
 scene.add(model.scene)
 details.push(...avenueDetails(scene,branches))
 if(branches&&proxy&&crown)shareTrees?.({branches,proxy,crown})
 // Tiny petals and fallen leaves are invisible from the school gate.
 return (camera,quality,shadows,time)=>{
  wind.value=time
  const {x,z}=camera.position,margin=quality==='ultra'?62:quality==='high'?42:quality==='low'?17:25
  const near=Math.hypot(x-36.8,Math.max(0,19-z,z-65))<margin
  for(const part of details)part.visible=near||shadows.needsUpdate
  if(proxy&&branches){
   const distance=Math.hypot(Math.max(0,33-x,x-43),Math.max(0,19-z,z-65))
   full=distance<margin+(full?3:0)
   branches.visible=full
   proxy.visible=!full
   for(const part of sprays)part.visible=full
  }
 }
}
