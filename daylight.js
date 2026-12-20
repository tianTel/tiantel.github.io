import * as T from 'three'
import {RGBELoader} from 'three/addons/loaders/RGBELoader.js'

// The panorama is a source of indirect light and reflections only. Keep the
// school's own hills and sky, and let its directional light draw the sun disc.
export function parkLight(scene,renderer){
  const hdr=window.CAMPUS_PBR?.park
  if(!hdr||!renderer.capabilities.isWebGL2||!renderer.extensions.has('EXT_color_buffer_float'))return false
  const bytes=hdr instanceof Uint8Array?hdr:Uint8Array.fromBase64?Uint8Array.fromBase64(hdr):Uint8Array.from(atob(hdr),x=>x.charCodeAt(0))
  try{
    const {data,width,height}=new RGBELoader().setDataType(T.FloatType).parse(bytes.buffer)
    const pixels=new Uint16Array(data.length)
    const shift=Math.round(width*(614/1024-.5-Math.atan2(-98,62)/(2*Math.PI)))
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const dst=4*(x+y*width),src=4*((x+shift)%width+y*width)
      // Exposure for the dark canopy. Limit only the solar hot spot to
      // avoid counting direct sunlight twice and preserve the sky colour.
      const scale=5.25/Math.max(1,Math.max(data[src],data[src+1],data[src+2])/8)
      for(let c=0;c<3;c++)pixels[dst+c]=T.DataUtils.toHalfFloat(data[src+c]*scale)
      pixels[dst+3]=0x3c00
    }
    const sky=new T.DataTexture(pixels,width,height,T.RGBAFormat,T.HalfFloatType)
    sky.name='J&E Gray Park · indirect daylight'
    sky.mapping=T.EquirectangularReflectionMapping
    sky.colorSpace=T.LinearSRGBColorSpace
    sky.magFilter=sky.minFilter=T.LinearFilter
    sky.flipY=true;sky.needsUpdate=true
    scene.environment=sky
    delete window.CAMPUS_PBR.park
    return true
  }catch(error){
    console.warn('环境光使用原有校园反射',error)
    return false
  }
}
