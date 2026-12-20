// Appended to the pinned three.js Basis Universal transcoder in a private Blob.
// These are our own 2D ETC1S files. Skip levels above the selected GPU budget.
function unpackBase64(s){
  if(s instanceof Uint8Array)return s
  if(s.chunks){
    const file=new Uint8Array(s.size)
    let pos=0
    for(const data of s.chunks){file.set(data,pos);pos+=data.length}
    return file
  }
  if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s)
  const b=atob(s),a=new Uint8Array(b.length)
  for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i)
  return a
}
async function transcodeCampus({data:{wasm,files,cap,previous,targets}}){
  const basis={wasmBinary:unpackBase64(wasm)}
  await new Promise((resolve,reject)=>{
    basis.onRuntimeInitialized=resolve
    basis.onAbort=reject
    BASIS(basis)
  })
  basis.initializeBasis()
  const results={},transfer=[]
  for(const [name,base64] of Object.entries(files)){
    const file=new basis.KTX2File(unpackBase64(base64))
    try{
      if(!file.isValid()||file.isUASTC()||file.getFaces()!==1)throw Error('Invalid ETC1S '+name)
      const [target,format]=file.getHasAlpha()?targets.alpha:name.endsWith('-n')?targets.normal:targets.rgb
      const levels=[]
      let active=false
      for(let i=0;i<file.getLevels();i++){
        const {origWidth:width,origHeight:height}=file.getImageLevelInfo(i,0,0)
        const d=Math.max(width,height)
        if(d>cap||d<=previous)continue
        if(!active){
          if(!file.startTranscoding())throw Error('Cannot start '+name)
          active=true
        }
        const data=new Uint8Array(file.getImageTranscodedSizeInBytes(i,0,0,target))
        if(!file.transcodeImage(data,i,0,0,target,0,-1,-1))throw Error('Cannot read '+name+' mip '+i)
        levels.push({width,height,data})
        transfer.push(data.buffer)
      }
      if(levels.length)results[name]={format,levels}
    }finally{
      file.close()
      file.delete()
    }
  }
  self.postMessage({results},transfer)
}
self.onmessage=e=>transcodeCampus(e).catch(error=>self.postMessage({error:String(error)}))
