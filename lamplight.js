import * as T from 'three'

// A one-metre grid stores the two most influential outdoor fixtures. Positions
// are relative to each cell, keeping the range accurate on RGBA8 hardware.
// Only the lookup is baked. Light direction, falloff and specular are per pixel.
export function lampGrid(scene,fixtures,u){
 const data=new Uint8Array(256*512*4)
 for(let j=0;j<256;j++)for(let i=0;i<256;i++){
  const x=i-63.5,z=j-63.5
  let a=-1,b=-1,best=1,next=1
  for(let k=0;k<fixtures.length;k++){
   const [X,,Z,p]=fixtures[k],v=((X-x)**2+(Z-z)**2)/(11*p)**2
   if(v<best){b=a;next=best;a=k;best=v}
   else if(v<next){b=k;next=v}
  }
  for(let k=0;k<2;k++){
   const lamp=fixtures[k?b:a]
   if(!lamp)continue
   const o=(i+256*(j+k*256))*4
   data[o]=Math.round((lamp[0]-x)*8+128)
   data[o+1]=Math.round(lamp[1]*16)
   data[o+2]=Math.round((lamp[2]-z)*8+128)
   data[o+3]=Math.round(lamp[3]*128)
  }
 }
 const grid=new T.DataTexture(data,256,512)
 grid.needsUpdate=true;u.uLampGrid={value:grid}
 const points=new T.BufferGeometry()
 points.setAttribute('position',new T.Float32BufferAttribute(fixtures.flatMap(v=>v.slice(0,3)),3))
 points.setAttribute('flux',new T.Float32BufferAttribute(fixtures.map(v=>v[3]),1))
 const mat=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,
  vertexShader:`
    attribute float flux;
    uniform float uBufferH;
    varying float strength;
    void main(){
     vec4 p=modelViewMatrix*vec4(position,1.);
     gl_Position=projectionMatrix*p;
     gl_PointSize=clamp(uBufferH*projectionMatrix[1][1]*.81*flux/max(.25,-p.z),3.,230.);
     strength=flux*smoothstep(.14,1.,-p.z)*(1.-smoothstep(34.,98.,-p.z));
    }`,
  fragmentShader:`
    varying float strength;
    uniform vec4 uClimate;
    void main(){
     float r=length(gl_PointCoord-.5)*2.;
     float light=.74*exp(-r*r*84.)+.26*exp(-r*3.7)*(1.-smoothstep(.6,1.,r));
     gl_FragColor=vec4(1.,.805,.52,light*uClimate.z*strength*(1.+uClimate.w*.8));
    }`
 })
 const glints=new T.Points(points,mat)
 glints.name='校园路灯 · 光晕';glints.renderOrder=12
 scene.add(glints)
 const bulbs=new Set()
 scene.traverse(o=>{if(o.material?.name==='NS_StreetLight')bulbs.add(o.material)})
 return ()=>{
  glints.visible=u.uClimate.value.z>.005
  for(const m of bulbs)m.emissiveIntensity=u.uClimate.value.z*2.25
 }
}

export const lightFunctions=`
 uniform sampler2D uLampGrid;
 vec3 lampEnergy(vec3 point,vec3 n,vec3 view,float wet){
  vec2 cell=floor(point.xz)+.5;
  vec2 uv=(cell+64.)/vec2(256.,512.);
  vec3 sum=vec3(0.);
  for(int i=0;i<2;i++){
   vec4 lamp=texture2D(uLampGrid,uv+vec2(0.,.5*float(i)))*255.;
   if(lamp.a<1.)continue;
   vec3 d=vec3(cell.x,0.,cell.y)+(lamp.xyz-vec3(128.,0.,128.))/vec3(8.,16.,8.)-point;
   float power=lamp.a/128.;
   float radius=length(d);
   vec3 l=d/max(.001,radius);
   float beam=(.25+.75*smoothstep(-.05,.84,l.y))*(1.-smoothstep(6.,10.,radius/power));
   float flux=power*beam*12./(4.+radius*radius);
   float spec=wet*pow(max(0.,dot(n,normalize(l+view))),32.)*2.6;
   sum+=vec3(1.,.666,.318)*flux*(.18+.82*max(0.,dot(l,n))+spec);
  }
  return sum;
 }`

export function lampsOnSurface(name){
 const window=name==='NS_ClassWindow',annex=name==='NS_AnnexGlass'
 return `
 if(uClimate.z>.001){
   vec3 wn=normalize(normal*mat3(viewMatrix));
   vec3 pool=lampEnergy(vSite,wn,normalize(cameraPosition-vSite),uWet);
   vec3 indoorLight=vec3(0.);
   // Ceiling fixtures under each balcony. Restrict their light to the gallery.
   if(abs(vSite.x)<30.65 && vSite.z>17. && vSite.z<22.18 && vSite.y>2.85 && vSite.y<13.46){
     float lightY=mod(vSite.y-2.868,3.52);
     vec3 ray=vec3(3.033-mod(vSite.x,6.066),3.09-lightY,20.72-vSite.z);
     float intensity=(.25+.75*max(0.,dot(wn,normalize(ray))))/(1.+.42*dot(ray,ray));
     indoorLight+=vec3(1.,.78,.49)*(intensity*2.86+.065)*smoothstep(17.5,20.7,vSite.z);
   }
   if(abs(vSite.x)<6. && vSite.z>13. && vSite.z<20. && vSite.y<6.6){
     vec3 d=vSite-vec3(0.,5.5,18.);
     indoorLight+=vec3(1.,.63,.27)*1.65/(1.+.37*dot(d,d))*(1.-smoothstep(3.,6.,abs(d.x)))*smoothstep(13.,16.,vSite.z);
   }
   if(vSite.x> -19.83 && vSite.x< -14.5 && abs(vSite.z+8.35)<4. && vSite.y<4.35){
     vec3 d=vSite-vec3(-19.3,3.1,-8.35);
     indoorLight+=vec3(1.,.72,.42)*1.18/(1.+.7*dot(d,d));
   }
   outgoingLight+=uClimate.z*(pool+indoorLight)*diffuseColor.rgb;
   ${window?`
    float windowId=floor((vSite.x+30.6)/6.1)+5.*floor((vSite.y-2.88)/3.52);
    float on=step(.23,fract(windowId*.619+.29));
    float glazed=1.-smoothstep(.34,.59,diffuseColor.r);
    outgoingLight+=uClimate.z*on*glazed*(vec3(.21,.115,.04)+diffuseColor.rgb*vec3(2.31,1.42,.53));`:annex?`
    if(vSite.x> -19.82&&vSite.y>3.42){
      float on=step(.25,fract(floor((vSite.z+15.81)/3.54)*.677+floor(vSite.y/3.21)*.38));
      outgoingLight+=uClimate.z*on*vec3(1.77,1.07,.44);
    }`:''}
 }`
}
