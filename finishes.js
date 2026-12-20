import * as T from 'three'
import {STAIR_CENTERS,stairs} from './stair-layout.js'

// A small, local reflection probe. Three filters it into a roughness pyramid once.
function courtyard(canvas){
 const sky=canvas(1024,512,(c,w,h)=>{
  const g=c.createLinearGradient(0,0,0,h)
  for(const [t,col] of [[0,'#739bd8'],[.31,'#afd5f5'],[.48,'#fff8e7'],[.51,'#716d58'],[.64,'#d1bc9b'],[1,'#918678']])g.addColorStop(t,col)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  for(let i=0;i<90;i++){
   c.beginPath();c.fillStyle=['#354e42','#506343','#7a935d'][i%3]
   c.ellipse(i*12,237+16*Math.sin(i*.56),20,21+11*Math.sin(i*1.4),0,0,Math.PI*2);c.fill()
  }
  for(const [x,width,y] of [[60,210,178],[590,265,152],[896,84,207]]){
   c.fillStyle='#b3afa5';c.fillRect(x,y,width,264-y)
   for(let k=y;k<249;k+=25){
    c.fillStyle='#fcf7e9';c.fillRect(x-3,k,width+6,5)
    c.fillStyle='#40545d'
    for(let j=x+3;j<x+width-11;j+=17)c.fillRect(j,k+7,12,13)
   }
  }
  c.fillStyle='#fff9e8';c.fillRect(0,267,w,5);c.fillRect(0,120,w,6)
  const s=c.createRadialGradient(348,159,1,348,159,105)
  s.addColorStop(0,'white');s.addColorStop(1,'#fff7d800')
  c.fillStyle=s;c.fillRect(240,50,220,220)
 })
 sky.mapping=T.EquirectangularReflectionMapping
 return sky
}

// Use the same texel grid as the albedo, including baked UV transforms on export.
// Tangent-space relief follows grout edges and terrazzo chips. Green stores roughness.
function relief(canvas,image,scale){
 const {width:w,height:h}=image,src=image.getContext('2d').getImageData(0,0,w,h).data
 const normals=new ImageData(w,h),orm=new ImageData(w,h)
 const n=normals.data,r=orm.data
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=4*(x+w*y),dx=(src[i+(x===0?w-1:-1)*4+1]-src[i+(x===w-1?1-w:1)*4+1])*scale
  const dy=(src[i+(y===h-1?1-h:1)*4*w+1]-src[i+(y===0?h-1:-1)*4*w+1])*scale
  const k=127/Math.hypot(dx,dy,1)
  n[i]=128+dx*k;n[i+1]=128+dy*k;n[i+2]=128+k;n[i+3]=255
  r[i]=r[i+2]=r[i+3]=255
  r[i+1]=180+.42*(224-src[i+1])+Math.min(46,85*(Math.abs(dx)+Math.abs(dy)))
 }
 return [normals,orm].map(data=>{
  const texture=canvas(w,h,c=>c.putImageData(data,0,0))
  texture.colorSpace=T.NoColorSpace
  return texture
 })
}

// The fixtures repeat across two identical bays. Evaluate their local pools only
// inside the building, so there is no per-lamp scene pass or moving shadow map.
function interior(shader){
 const varying='varying vec3 campusPoint;\n'
 shader.vertexShader=varying+shader.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
 vec4 cp=vec4(transformed,1.);
 #ifdef USE_INSTANCING
  cp=instanceMatrix*cp;
 #endif
 campusPoint=(modelMatrix*cp).xyz;`)
 shader.fragmentShader=varying+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 p=campusPoint;
 // Light from the real courtyard openings and the ceiling battens in the
 // comprehensive building. Use local bounce, without adding scene lights.
 if(p.x< -19.74 && p.x> -23.86 && p.z> -15.76 && p.z<13.17 && p.y>.13 && p.y<12.86){
   vec3 n=normalize(inverseTransformDirection(normal,viewMatrix));
   float h=mod(p.y-.13,3.21);
   float x=p.x+21.80;
   float side=max(0.,2.02-abs(x));
   float end=min(p.z+15.72,13.12-p.z);
   float corner=max(0.,min(side,end));
   float well=1.-smoothstep(-10.32,-10.10,p.z);
   float base=max(0.,min(h,3.06-h));
   float edge=exp(-4.8*(corner+base))*(1.-well);
   float pane=abs(mod(p.z+1.77-.46,3.54)-1.77);
   float front=exp(-.58*(2.02-x))*(.35+.65*exp(-pane*pane))*(.60+.39*n.x);
   float back=exp(-.76*(2.02+x))*(.54-.38*n.x);
   float hall=1.-smoothstep(1.63,2.62,abs(p.z+8.35));
   float entry=hall*exp(-.5*(2.02-x))*(.69+.38*n.x);
   float daylight=(front+back)*(.32+.68*smoothstep(.3,1.3,h))+.72*entry;
   float z=abs(mod(p.z-3.92+1.295,2.59)-1.295);
   if(p.z<2.64)z=min(abs(p.z+8.24),min(abs(p.z+3.8),abs(p.z-.46)));
   float u=(p.z<2.64&&p.z> -5.56)?abs(abs(x+.25)-1.01):x;
   float lamp=(.42+.24*n.y)/(1.+.76*u*u+z*z+.28*(2.91-h)*(2.91-h));
   vec3 bounce=vec3(.16,.155,.14)+vec3(.71,.81,.85)*daylight*skyFill+vec3(.96,.95,.85)*lamp*(1.+uClimate.z);
   bounce=mix(bounce,vec3(.19,.215,.23)+vec3(.38,.43,.44)*exp(-.83*end)*skyFill,well);
   outgoingLight=(outgoingLight*.83+diffuseColor.rgb*bounce)*(1.-.46*edge-.17*exp(-14.*base)*(1.-well));
 }
 if(abs(p.x)<31. && p.z>17. && p.z<32.2 && p.y>2.86 && p.y<13.45){
   float x=min(abs(p.x-(${STAIR_CENTERS[0].toFixed(2)})),abs(p.x-${STAIR_CENTERS[1].toFixed(2)}));
   float storey=mod(p.y-${stairs.first.toFixed(2)}+.02,${(stairs.second-stairs.first).toFixed(2)});
   float well=1.-smoothstep(2.02,2.22,x);
   float inner=smoothstep(19.4,22.6,p.z);
   float t=min(storey,3.52-storey);
   float side=mix(abs(p.z-21.80),abs(x-2.1),well);
   float contact=exp(-5.*min(t+side,.9));
   float bevel=exp(-5.*side);
   // A cooler recess under the galleries, with occlusion at the wall joints.
   outgoingLight*=mix(vec3(1.),vec3(.77,.835,.9),inner)
                 *(1.-.37*contact-.16*bevel*inner);
   // Filtered window light, ceiling bounce and corner falloff in the classroom.
   // These are evaluated in world coordinates, so moving the eye does not
   // move the illumination on the desks or the fabric rollers.
   if(p.x>-4.101 && p.x<7.151 && p.y>6.4 && p.y<9.71 && p.z>22.08 && p.z<31.925){
    vec3 n=normalize(inverseTransformDirection(normal,viewMatrix));
    vec3 space=vec3(5.625,1.65,4.8)-abs(p-vec3(1.525,8.05,27.));
    float joint=exp(-3.7*min(space.x+space.y,min(space.z+space.x,space.y+space.z)));
    float h=p.y-6.4;
    float north=31.8-p.z;
    float away=abs(p.z-27.);
    float high=smoothstep(.0,1.14,h);
    float sunlit=exp(-.57*north);
    float sideLight=exp(-.59*(p.z-22.2));
    float openSide=.62+.38*smoothstep(.7,1.4,h);
    float wash=openSide*(sunlit*(.65+.53*n.z)+sideLight*(.53-.44*n.z));
    float cx=min(abs(p.x+2.28),min(abs(p.x-1.30),abs(p.x-4.87)));
    float cz=min(away,abs(away-3.32));
    float pool=1./(1.+cx*cx+cz*cz+.11*(3.14-h)*(3.14-h));
    float bounce=.07+high*.11+.17*max(n.y,0.)+.13*max(-n.y,0.);
    vec3 ambient=vec3(1.,.932,.79)*bounce+pool*vec3(.21,.197,.17)*(1.+1.6*uClimate.z)
     +vec3(.66,.77,.85)*wash*skyFill;
    // A broad highlight grazes desk edges through the high window sashes.
    float ray=p.x-.47*north;
    float opening=abs(mod(ray+2.62+1.36,2.72)-1.36);
    float v=h+.59*north;
    float mask=(1.-smoothstep(.91,1.16,opening))*smoothstep(.9,1.15,v)
     *(1.-smoothstep(2.58,2.99,v))*(1.-smoothstep(4.12,4.42,ray));
    mask*=1.-.6*exp(-15.*opening);
    float diffuse=max(dot(n,normalize(vec3(-.47,.59,1.))),0.);
    ambient+=vec3(.88,.78,.56)*mask*diffuse*skyFill*(1.-smoothstep(.0,.6,uClimate.w));
    // The cubbies and the undersides of the desks screen much of the sky.
    float below=(1.-smoothstep(.56,.75,h))*smoothstep(.0,.08,h);
    float desk=step(-2.92,p.x)*step(p.x,4.06)*step(.31,away)*step(away,3.89);
    float occlude=(1.-.42*joint)*(1.-below*desk*.44)*(1.-.29*exp(-15.*h));
    outgoingLight=(outgoingLight*.88+diffuseColor.rgb*ambient)*occlude;
   }
   if(well>0. && p.z>19.){
    float a=p.z-24.05,b=p.z-30.65;
    float dy=3.12-storey;
    float ceiling=1./(1.+.92*x*x+1.2*a*a+.28*dy*dy);
    float back=p.y<8.16?7.74-p.y:13.17-p.y;
    float landing=1./(1.+.68*x*x+.93*b*b+.3*back*back);
    float bar=max(x-1.72,0.),h=5.51-p.y,z=p.z-21.815;
    float strip=(1.-smoothstep(-.06,.0,-h))/(1.+bar*bar*4.+h*h+.9*z*z);
    float spill=(ceiling*.46+landing*.50)*inner+strip*.36;
    vec3 indirect=vec3(1.,.85,.65)*spill + vec3(.115,.15,.19)*smoothstep(27.,31.85,p.z);
    outgoingLight+=diffuseColor.rgb*well*(indirect+.075*inner)*(1.-.53*contact);
   }
 }
 #include <opaque_fragment>`)
}

function wallClock(canvas){
 const face=canvas(384,384,c=>{
  c.fillStyle='#fbf8ed';c.fillRect(0,0,384,384)
  c.translate(192,192)
  c.fillStyle=c.strokeStyle='#243b42';c.textAlign='center';c.textBaseline='middle';c.font='bold 34px Arial'
  for(let i=0;i<60;i++){
   const angle=i*Math.PI/30,x=Math.sin(angle),y=-Math.cos(angle)
   c.lineWidth=i%5?2:6
   const r=i%5?167:154
   c.beginPath();c.moveTo(x*176,y*176);c.lineTo(x*r,y*r);c.stroke()
   if(i%5===0)c.fillText(String(i/5||12),x*128,y*128)
  }
 })
 const m=new T.MeshStandardMaterial({name:'NS_WallClock',map:face,roughness:.54,envMapIntensity:.25})
 // Draw the hands over the printed face. Even the accelerated clock doesn't
 // have to redraw or upload a canvas on each tick.
 m.onBeforeCompile=shader=>{
  shader.fragmentShader=`
   uniform float uHour;
   float hand(vec2 xy,float turns,float radius,float width){
    float a=6.2831853*fract(turns);
    vec2 dir=vec2(sin(a),cos(a));
    vec2 d=xy-dir*clamp(dot(dir,xy),-.055,radius);
    float aa=max(.002,.68*length(fwidth(xy)));
    return 1.-smoothstep(width-aa,width+aa,length(d));
   }
  `+shader.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 dial=vMapUv-.5;
   float ink=max(hand(dial,uHour/12.,.225,.019),hand(dial,uHour,.36,.012));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.032,.04),ink);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.052,.028),
     max(hand(dial,uHour*60.,.40,.005),1.-smoothstep(.020,.031,length(dial))));`)
 }
 return m
}
export function createFinishes(scene,canvas){
 scene.environment=courtyard(canvas)
 const street=new T.MeshStandardMaterial({name:'NS_StreetLight',color:0xe8e3ca,emissive:0xffd194,emissiveIntensity:0})
 const fixtures=[]
 const layers=new WeakMap()
 function surface(name,map,roughness,scale){
  if(!layers.has(map.image))layers.set(map.image,relief(canvas,map.image,scale))
  const [normalMap,roughnessMap]=layers.get(map.image).map(source=>{
   const t=source.clone()
   t.wrapS=map.wrapS;t.wrapT=map.wrapT;t.repeat.copy(map.repeat)
   return t
  })
  return new T.MeshStandardMaterial({name,map,normalMap,roughnessMap,roughness,envMapIntensity:.38})
 }
 return {
  fixtures,
  clock:wallClock(canvas),
  lampAt(x,y,z,power=1){fixtures.push([x,y,z,power]);return street},
  surface,
  wall:t=>surface('NS_Tile',t,.58,.0052),
  stair:t=>surface('NS_Terrazzo',t,.55,.0038),
  stone:t=>surface('NS_Stone',t,.91,.006),
  glass:map=>new T.MeshPhysicalMaterial({name:'NS_Glass',map,roughness:.23,metalness:.10,clearcoat:.32,clearcoatRoughness:.14,envMapIntensity:.73}),
  steel:new T.MeshStandardMaterial({name:'NS_Steel',color:0xc4cdd1,roughness:.24,metalness:.83,envMapIntensity:1.07}),
  light:new T.MeshStandardMaterial({name:'NS_Lamp',color:0xfff9ef,emissive:0xffecd1,emissiveIntensity:1.12}),
  apply(){
   scene.traverse(obj=>{
    const m=obj.material
    if((m?.isMeshLambertMaterial||m?.isMeshStandardMaterial)&&m.onBeforeCompile===T.Material.prototype.onBeforeCompile)m.onBeforeCompile=interior
   })
  }
 }
}
