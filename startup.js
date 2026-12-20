// Inlined into the online shell. The standalone offline build has no network dependencies.
;(async function boot(m){
 const play=document.getElementById('play')
 const compact=matchMedia('(pointer:coarse)').matches||navigator.deviceMemory<=4
 const media=compact?m.mobile:m.desktop
 const tick=()=>new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)))
 const stage=async title=>{
   play.textContent=title
   await tick()
 }
 const loaded=new Map()
 const total=m.slope.size+media.size
 function progress(file,n){
   loaded.set(file,n)
   const done=[...loaded.values()].reduce((sum,v)=>sum+v,0)
   play.textContent='加载资源 '+Math.min(100,Math.floor(100*done/total))+'%'
 }
 async function fetchBytes(file,track=false){
  const url=file.url
  const controller=new AbortController()
  let timeout
  const reset=()=>{
    clearTimeout(timeout)
    timeout=setTimeout(()=>controller.abort(),35000)
  }
  reset()
  try{
   const res=await fetch(url,{signal:controller.signal})
   if(!res.ok)throw Error(url+' '+res.status)
   if(!res.body)return new Uint8Array(await res.arrayBuffer())
   const reader=res.body.getReader(),bytes=new Uint8Array(file.size)
   let cursor=0
   for(;;){
    const {done,value}=await reader.read()
    if(done)break
    reset()
    bytes.set(value,cursor)
    cursor+=value.length
    if(track)progress(url,cursor)
   }
   if(cursor!==file.size)throw Error('Incomplete '+url)
   return bytes
  }finally{clearTimeout(timeout)}
 }
 const link=document.createElement('link')
 link.rel='preload';link.as='script';link.href=m.app.url
 document.head.append(link)
 window.CAMPUS_VIEWS=m.views
 window.PHOTOS=m.photos
 window.CAMPUS_MEDIA={}
 const tiers=new Map()
 const once=(key,fn)=>{
   if(!tiers.has(key))tiers.set(key,fn().catch(err=>{tiers.delete(key);throw err}))
   return tiers.get(key)
 }
 window.CAMPUS_PBR={
   files:m.files,
   async load(cap,previous){
    const parts={},order=Object.keys(m.files)
    const needed=Object.keys(m.tiers).filter(level=>Number(level)<=cap)
    const [code,wasm,...layers]=await Promise.all([
      once('worker',()=>fetchBytes(m.worker)),once('wasm',()=>fetchBytes(m.wasm)),
      ...needed.map(level=>once(level,()=>fetchBytes(m.tiers[level])))
    ])
    const offsets=layers.map(()=>0)
    for(const key of order){
      const sizes=m.files[key]
      const chunks=layers.map((data,i)=>{
        const pos=offsets[i]
        offsets[i]+=sizes[i]
        return data.subarray(pos,offsets[i])
      })
      if(!previous||sizes.some((n,i)=>n&&1024*2**i>previous&&1024*2**i<=cap)){
        parts[key]={chunks,size:sizes.reduce((a,b)=>a+b,0)}
      }
    }
    return {worker:code,wasm,files:parts}
   }
 }
 window.CAMPUS_STREAM={stage,sky:m.sky,environment:()=>fetchBytes(m.park)}
 try{
   progress(m.slope.url,0)
   const [slope,images]=await Promise.all([fetchBytes(m.slope,true),fetchBytes(media,true)])
   window.SLOPE=slope
   let pos=0
   for(const [key,size] of Object.entries(media.entries)){
    window.CAMPUS_MEDIA[key]=URL.createObjectURL(new Blob([images.subarray(pos,pos+size)],{type:'image/webp'}))
    pos+=size
   }
   window.CAMPUS_AERIAL=window.CAMPUS_MEDIA['campus-aerial.jpg']
   await stage('载入程序…')
   await new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    const timer=setTimeout(()=>{
     play.textContent='网络较慢，点此重试'
     play.disabled=false;play.onclick=()=>location.reload()
    },35000)
    script.onload=()=>{clearTimeout(timer);resolve()}
    script.onerror=err=>{clearTimeout(timer);reject(err)}
    script.src=m.app.url
    document.head.append(script)
   })
 }catch(error){
   console.error(error)
   play.textContent='重新加载'
   play.disabled=false
   play.onclick=()=>location.reload()
   document.querySelector('main p').textContent='网络连接中断，请检查网络后重试。'
 }
})(/*MANIFEST*/)
