// The online GLB keeps its original layout and length. For gzip, group each
// component's deltas by byte significance. Restore in place before GLTFLoader.
export function slopeLayout(bytes,encode=false){
 const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.byteLength)
 const length=view.getUint32(12,true)
 const gltf=JSON.parse(new TextDecoder().decode(bytes.subarray(20,20+length)))
 const used=new Set()
 let temp=new Uint8Array()
 for(const a of gltf.accessors){
  const buf=gltf.bufferViews[a.bufferView]
  const n=a.count,cols={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type]
  const size=a.componentType===5126?4:a.componentType===5123?2:0
  if(!size||!cols||buf.byteStride||a.byteOffset||buf.byteLength!==n*cols*size||used.has(a.bufferView))continue
  used.add(a.bufferView)
  const block=bytes.subarray(28+length+(buf.byteOffset||0),28+length+(buf.byteOffset||0)+buf.byteLength)
  if(temp.length<block.length)temp=new Uint8Array(block.length)
  const values=size===4?new Float32Array(block.buffer,block.byteOffset,n*cols):new Uint16Array(block.buffer,block.byteOffset,n*cols)
  if(!encode)temp.set(block)
  const scale=size===4?8192:1
  for(let j=0;j<cols;j++){
   let last=0
   for(let i=0,k=j;i<n;i++,k+=cols){
    const offset=j*n*size+i
    if(encode){
     const value=values[k]*scale
     const delta=value-last
     last=value
     for(let b=0;b<size;b++)temp[offset+b*n]=delta>>>(8*b)
    }else{
     let delta=0
     for(let b=0;b<size;b++)delta|=temp[offset+b*n]<<(8*b)
     last=(last+delta)|0
     values[k]=last/scale
    }
   }
  }
  if(encode)block.set(temp.subarray(0,block.length))
 }
 return bytes
}
