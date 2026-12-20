import * as T from 'three'
import {turfMaterials} from './summer-turf.js'

// Basis Universal texture format IDs. Only choose formats with both sRGB
// colour and linear data support. Keep the existing materials on older GPUs.
function targets(renderer){
  const has=name=>renderer.extensions.has(name)
  const bc7=has('EXT_texture_compression_bptc')?[7,T.RGBA_BPTC_Format]:null
  if(has('WEBGL_compressed_texture_s3tc')&&has('WEBGL_compressed_texture_s3tc_srgb')){
    const rgb=[2,T.RGB_S3TC_DXT1_Format]
    return {rgb,alpha:[3,T.RGBA_S3TC_DXT5_Format],normal:bc7||rgb}
  }
  if(has('WEBGL_compressed_texture_etc')){
    const rgb=[0,T.RGB_ETC2_Format]
    return {rgb,alpha:[1,T.RGBA_ETC2_EAC_Format],normal:rgb}
  }
  return bc7&&{rgb:bc7,alpha:bc7,normal:bc7}
}

async function transcode(pack,targets,cap,previous){
  if(pack.load)pack=await pack.load(cap,previous)
  const url=URL.createObjectURL(new Blob([pack.worker],{type:'text/javascript'}))
  let worker,timer
  try{
    worker=new Worker(url)
    return await new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(Error('KTX2 timeout')),14000)
      worker.onerror=e=>{e.preventDefault();reject(Error(e.message))}
      worker.onmessage=({data})=>data.error?reject(Error(data.error)):resolve(data.results)
      worker.postMessage({files:pack.files,wasm:pack.wasm,targets,cap,previous})
    })
  }finally{
    clearTimeout(timer)
    worker?.terminate()
    URL.revokeObjectURL(url)
  }
}

// Blender exports the two banks in metres with per-stone occlusion but no UVs.
// Give each triangle its largest projected area. Sharing UVs at the sharp
// ledges would collapse their horizontal tops and stretch the lichen.
function bank(mesh,wall){
  if(mesh.geometry.index)mesh.geometry=mesh.geometry.toNonIndexed()
  const g=mesh.geometry,{position:p,color}=g.attributes
  const uv=new T.BufferAttribute(new Float32Array(p.count*2),2)
  const light=new T.BufferAttribute(new Float32Array(p.count*3),3)
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  let axis
  for(let i=0;i<p.count;i++){
    if(i%3===0){
      a.fromBufferAttribute(p,i)
      b.fromBufferAttribute(p,i+1).sub(a)
      c.fromBufferAttribute(p,i+2).sub(a)
      const n=b.cross(c)
      const nx=Math.abs(n.x),ny=Math.abs(n.y),nz=Math.abs(n.z)
      axis=ny>nx&&ny>nz?'y':nx>nz?'x':'z'
    }
    const x=p.getX(i),y=p.getY(i),z=p.getZ(i)
    const u=wall?z:-x
    const scale=wall?3.73:2.83
    const s=axis==='x'?z:-x,t=axis==='y'?z:y
    uv.setXY(i,s/scale,(t+.093*Math.sin(.63*s))/scale)
    const foot=.74+.26*T.MathUtils.smoothstep(y,2.87,3.65)
    const k=(wall?1.43:1)*foot*(1+.076*Math.sin(.89*u+.23*y))
    light.setXYZ(i,k*(.55+3*color.getX(i)),k*(.55+3*color.getY(i)),k*(.61+3*color.getZ(i)))
  }
  g.setAttribute('uv',uv)
  g.setAttribute('color',light)
  const old=mesh.material
  mesh.material=new T.MeshStandardMaterial({name:old.name,vertexColors:true,side:T.DoubleSide,
    envMapIntensity:.28,roughness:1,aoMapIntensity:wall?.51:.64})
  old.dispose()
}

// Retain the school's narrow ceramic tiles, coloured joints and balcony shade.
// The plaster scan adds mineral detail without duplicating the tile courses.
function ceramic(material,glaze){
  const before=material.onBeforeCompile
  material.onBeforeCompile=function(shader,renderer){
    before.call(this,shader,renderer)
    Object.assign(shader.uniforms,glaze)
    shader.fragmentShader='uniform sampler2D mineralColor, mineralNormal;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`#include <map_fragment>
        vec2 mineralUv=vMapUv*vec2(.81,1.16);
        // Reconstruct the original 48 by 14 ceramic courses for close views.
        // Pixel footprints fade the fine joints into the filtered map far away.
        vec2 grid=vec2(vMapUv.x,1.-vMapUv.y)*vec2(48.,14.);
        vec2 footprint=max(fwidth(grid),vec2(.0001));
        float nearTile=1.-smoothstep(.046,.23,max(footprint.x,footprint.y));
        vec2 d=fract(grid+.5)-.5;
        vec2 edge=vec2(.035,.020);
        vec2 joint=1.-smoothstep(edge-footprint*.55,edge+footprint*.55,abs(d));
        vec2 bevel=sign(d)*(1.-smoothstep(vec2(0.),edge+footprint,abs(abs(d)-edge)));
        float stripe=mod(grid.y+.04,4.);
        float band=1.-smoothstep(.027-footprint.y,.027+footprint.y,abs(stripe-.067));
        float variation=fract(dot(floor(grid),vec2(.382,.733)));
        float ht=fract(grid.y/14.);
        float softShade=.326+.58*smoothstep(0.,.49,ht)-.307*smoothstep(.89,1.,ht);
        vec3 ceramic=mix(vec3(.779,.829,.859),vec3(.865,.876,.847),variation);
        ceramic=mix(ceramic,vec3(.432,.49,.532),max(joint.x,joint.y));
        ceramic=mix(ceramic,vec3(.168,.211,.24),band);
        diffuseColor.rgb=mix(diffuseColor.rgb,ceramic*softShade,nearTile);
        diffuseColor.rgb*=.49+.77*texture2D(mineralColor,mineralUv).rgb;`)
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        vec2 pore=texture2D(mineralNormal,mineralUv).xy*2.-1.;
        vec2 rim=vec2(-bevel.x,bevel.y)*.145;
        normal=normalize(normal+tbn*vec3(pore*.32+nearTile*rim,0.));`)
  }
  material.needsUpdate=true
}

function collect(scene){
  const terrain=turfMaterials(scene)
  const bicycle=new Set()
  const groups=new Map(),glaze={mineralColor:{value:null},mineralNormal:{value:null}}
  const keys={NS_Bark:'bark',NS_Concrete:'lime',NS_Roof:'roof',NS_AvenueLeaf:'avenue',NS_ShrubLeaf:'leaf',NS_Bermuda:'tufts'}
  scene.traverse(o=>{
    if(Array.isArray(o.material)){
      for(const m of o.material)if(m.name.startsWith('NS_Bike'))bicycle.add(m)
    }
    if(!o.isMesh||!o.material?.name||groups.has(o.material))return
    const name=o.material.name
    let key=keys[name]
    if(/风化岩壁|毛石墙/.test(name)){
      const wall=name.includes('毛石墙')
      bank(o,wall)
      key=wall?'wall':'rock'
    }
    if(name==='NS_Tile')key='tile'
    if(!key)return
    const m=o.material
    groups.set(m,key)
    if(key==='tile')ceramic(m,glaze)
    else if(key==='avenue'||key==='tufts')m.alphaTest=.32
    else{
      m.normalScale.setScalar({rock:.83,wall:.71,lime:.46,bark:.82,roof:.5,leaf:.29}[key])
      m.roughness=key==='roof'?.86:1
      if(key==='leaf')m.envMapIntensity=.10
      if(key==='lime'||key==='roof'||key==='bark')m.aoMapIntensity=.56
    }
  })
  return textures=>{
    terrain(textures)
    for(const m of bicycle){
      const [key,strength]={NS_BikePaint:['alloy',.15],NS_BikeAlloy:['alloy',.49],
        NS_BikeRubber:['rubber',.84],NS_BikeLeather:['hide',.64]}[m.name]
      m.map=textures[key];m.normalMap=textures[key+'-n']
      m.normalScale.setScalar(strength)
      m.roughnessMap=m.aoMap=textures[key+'-orm']
      m.aoMapIntensity=.55
      if(m.name==='NS_BikeAlloy')m.metalnessMap=m.roughnessMap
      m.needsUpdate=true
    }
    glaze.mineralColor.value=textures.lime
    glaze.mineralNormal.value=textures['lime-n']
    for(const [m,key] of groups){
      if(key==='tile')continue
      m.map=textures[key]
      if(key!=='avenue'&&key!=='tufts'){
        m.normalMap=textures[key+'-n']
        m.roughnessMap=textures[key+(key==='leaf'?'-r':'-orm')]
        if(key!=='leaf')m.aoMap=m.roughnessMap
      }
      m.needsUpdate=true
    }
  }
}

function upload(cache,cap,renderer,old){
  const textures={}
  const af=Math.min(renderer.capabilities.getMaxAnisotropy(),cap/256)
  for(const [name,{format,levels}] of Object.entries(cache)){
    const mips=levels.filter(m=>Math.max(m.width,m.height)<=cap)
    const {width,height}=mips[0]
    const t=new T.CompressedTexture(mips,width,height,format,T.UnsignedByteType)
    t.name='NS_KTX2_'+name
    t.colorSpace=name.includes('-')?T.NoColorSpace:T.SRGBColorSpace
    if(!/^(avenue|leaf|tufts)/.test(name))t.wrapS=t.wrapT=T.RepeatWrapping
    if(name.startsWith('roof'))t.repeat.set(.4,.4)
    t.anisotropy=af
    t.needsUpdate=true
    textures[name]=t
  }
  for(const t of Object.values(old))t.dispose()
  return textures
}

export function createMaterials(renderer){
  const pack=window.CAMPUS_PBR,formats=pack&&targets(renderer)
  const cache={}
  let current=0,decoded=0,goal=0,working,bind,textures={},failed=false
  const max=renderer.capabilities.maxTextureSize
  const supported=formats&&max>=1024&&typeof Worker!=='undefined'&&typeof WebAssembly!=='undefined'
  async function update(){
    while(goal!==current){
      if(goal>decoded){
        const cap=goal
        const incoming=await transcode(pack,formats,cap,decoded)
        for(const [key,entry] of Object.entries(incoming)){
          entry.levels.push(...(cache[key]?.levels||[]))
          cache[key]=entry
        }
        decoded=cap
        if(goal>decoded)continue
      }
      if(current===goal)break
      textures=upload(cache,goal,renderer,textures)
      bind?.(textures)
      current=goal
      renderer.shadowMap.needsUpdate=true
    }
  }
  return {
    attach(scene){
      if(!supported)return
      bind=maps=>{bind=collect(scene);bind(maps)}
      if(current)bind(textures)
    },
    async select(quality){
      if(!supported||failed)return
      goal=Math.min(max,quality==='low'?1024:quality==='high'||quality==='ultra'?4096:2048)
      if(!working&&goal!==current){
        working=update().catch(e=>{
          failed=!pack.load
          console.warn('高清材质加载失败，保留现有材质',e)
        }).finally(()=>{working=null})
      }
      await working
    },
    get label(){
      if(working)return '正在加载 '+goal/1024+'K 材质'
      return current?'KTX2 · 最高 '+current/1024+'K':'基础材质'
    }
  }
}
