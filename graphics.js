import * as T from 'three'
import {createMaterials} from './pbr.js'

const modes={auto:'自动',low:'流畅',balanced:'高清',high:'精细',ultra:'极致'}
const key='summerWalk_graphics'
export function createGraphics(view,panel) {
 const options={antialias:true,alpha:false,depth:true,stencil:false,powerPreference:'high-performance'}
 const gl=view.getContext('webgl2',{...options,failIfMajorPerformanceCaveat:true})||
   view.getContext('webgl2',options)||view.getContext('webgl',options)
 if(!gl)throw new Error('WebGL unavailable')
 const renderer=new T.WebGLRenderer({canvas:view,context:gl,...options})
 renderer.shadowMap.enabled=true
 renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.shadowMap.autoUpdate=false
 renderer.shadowMap.needsUpdate=true
 const api=renderer.capabilities.isWebGL2?'WebGL 2':'WebGL 1'
 const debug=gl.getExtension('WEBGL_debug_renderer_info')
 const adapter=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER)
 const software=/SwiftShader|llvmpipe|software rasterizer|WARP|Basic Render Driver|softpipe|swrast/i.test(adapter)
 const name=(adapter||'').replace(/^ANGLE \([^,]+,\s*/,'').replace(/\s*(?:\(0x\w+\)|Direct3D|, Vulkan|, OpenGL).*$/i,'')
 const device=software?'软件渲染':debug?name:'浏览器未提供显卡名称'
 const compact=software?'软件渲染':debug?name.replace(/^(NVIDIA |AMD )/,'').replace(' Laptop GPU',''):''
 let mode='auto',factor=1,elapsed=0,frames=0,slow=0,fast=0,fps=0
 try{
   const saved=localStorage.getItem(key)
   if(Object.hasOwn(modes,saved))mode=saved
 }catch{}
 const modest=software||matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4
 const effective=()=>modest&&mode==='auto'?'low':mode
 const maxShadow=Math.min(renderer.capabilities.maxTextureSize,gl.getParameter(gl.MAX_RENDERBUFFER_SIZE),modest?4096:8192)
 const shadowSize=()=>Math.min(maxShadow,({low:1024,high:4096,ultra:8192})[effective()]||2048)
 const materials=createMaterials(renderer)
 const prepared=window.CAMPUS_STREAM?Promise.resolve():materials.select(effective())
 const limits=gl.getParameter(gl.MAX_VIEWPORT_DIMS)
 function resize(){
   const w=Math.max(1,innerWidth),h=Math.max(1,innerHeight)
   const preset=effective()
   const budget=preset==='ultra'?11796480:preset==='high'?8294400:preset==='low'?1100000:4147200
   const ratio=preset==='ultra'?1.6*devicePixelRatio:preset==='high'?1.35*devicePixelRatio:preset==='low'?Math.min(devicePixelRatio,1):devicePixelRatio
   const scale=Math.min(ratio,Math.sqrt(budget/(w*h)),limits[0]/w,limits[1]/h,renderer.capabilities.maxTextureSize/Math.max(w,h))*factor
   renderer.setDrawingBufferSize(w,h,scale)
 }
 function reset(){elapsed=frames=slow=fast=fps=0}
 function select(value){
   if(mode===value||!Object.hasOwn(modes,value))return
   mode=value;factor=1
   try{localStorage.setItem(key,mode)}catch{}
   reset();resize()
   renderer.shadowMap.needsUpdate=true
   return materials.select(effective())
 }
 function showStats(){
   const {calls,triangles}=renderer.info.render
   panel.textContent=[api,compact].filter(Boolean).join('  ·  ')+'\n'+
     (fps?fps+' FPS':'采样中')+'   '+view.width+' × '+view.height+'   '+modes[mode]+'\n'+
     calls+' 次绘制   '+(triangles/10000).toFixed(1)+' 万三角形\n'+materials.label+' · '+shadowSize()/1024+'K 阴影'
 }
 function toggle(){panel.hidden=!panel.hidden;if(!panel.hidden)showStats()}
 function measure(ms){
   if(ms<=0||ms>500||document.hidden){reset();return}
   elapsed+=ms;frames++
   if(elapsed<750)return
   fps=Math.round(1000*frames/elapsed)
   elapsed=frames=0
   if(!panel.hidden)showStats()
   // Require sustained changes in frame time before reallocating the buffer.
   if(effective()!=='auto')return
   slow=fps<43?slow+1:0
   fast=fps>=57?fast+1:0
   if((slow>=3&&factor>.66)||(fast>=6&&factor<1)){
     factor=T.MathUtils.clamp(factor+(slow?-.12:.06),.66,1)
     slow=fast=0
     resize()
   }
 }
 view.addEventListener('webglcontextrestored',()=>{renderer.shadowMap.needsUpdate=true;reset();resize()})
 return {renderer,api,device,software,resize,reset,select,measure,toggle,modes,materials,prepared,shadowSize,get mode(){return mode},get quality(){return effective()}}
}
