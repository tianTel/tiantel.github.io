// CC0 scans from Poly Haven. See assets/cc0/SOURCES.md.
// esbuild inlines these into all three entry points, including the offline GLB exporter.
import * as T from 'three'
import barkColor from './assets/cc0/bark_brown_01_diff_1k.jpg'
import barkNormal from './assets/cc0/bark_brown_01_nor_gl_1k.jpg'
import barkRough from './assets/cc0/bark_brown_01_rough_1k.jpg'
import renderColor from './assets/cc0/concrete_wall_003_diff_1k.jpg'
import renderNormal from './assets/cc0/concrete_wall_003_nor_gl_1k.jpg'
import renderRough from './assets/cc0/concrete_wall_003_rough_1k.jpg'

export const scans={}
async function finish(name,urls,strength,whitewash){
 const [map,normalMap,roughnessMap]=await Promise.all(urls.map(async (url,k)=>{
   const img=new Image()
   img.src=url
   await img.decode()
   const t=new T.Texture(img)
   if(!k){
     t.colorSpace=T.SRGBColorSpace
     if(whitewash){
       // Pale lime paint over worn concrete. Preserve cracks and mineral accents.
       const layer=document.createElement('canvas')
       layer.width=img.width;layer.height=img.height
       const ctx=layer.getContext('2d')
       ctx.drawImage(img,0,0)
       ctx.fillStyle='rgba(244,248,251,.64)'
       ctx.fillRect(0,0,img.width,img.height)
       t.image=layer
     }
   }
   t.wrapS=t.wrapT=T.RepeatWrapping
   t.anisotropy=4;t.needsUpdate=true
   return t
 }))
 return new T.MeshStandardMaterial({name,map,normalMap,roughnessMap,roughness:1,
   normalScale:new T.Vector2(strength,strength),envMapIntensity:.32,
   vertexColors:!whitewash,side:whitewash?T.FrontSide:T.DoubleSide})
}
export async function loadScans(){
 const [bark,concrete]=await Promise.all([
   finish('NS_Bark',[barkColor,barkNormal,barkRough],.78,false),
   finish('NS_Concrete',[renderColor,renderNormal,renderRough],.48,true)
 ])
 Object.assign(scans,{bark,concrete})
}
