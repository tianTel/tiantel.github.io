import {slopeLayout} from './slope-codec.js'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
import {gzipSync} from 'node:zlib'
import {basename} from 'node:path'
import {build} from 'esbuild'
import sharp from 'sharp'
import assert from 'node:assert/strict'

const dir='public/campus/'
const read=f=>fs.readFileSync(f)
const text=f=>read(f).toString('utf8')
const write=(name,data)=>{
 const hash=createHash('sha256').update(data).digest('hex').slice(0,12)
 const url=name.replace('.', '-'+hash+'.')
 fs.writeFileSync(dir+url,data)
 return {url,size:Buffer.byteLength(data)}
}
const webp=(file,width,quality)=>sharp(file).resize({width,withoutEnlargement:true}).webp({quality,effort:4}).toBuffer()
const views=JSON.parse(text('assets/gallery.json'))
const photos=Object.keys(views).map(key=>write(key+'.jpg',read('assets/gallery/'+key+'.jpg')).url)
const cover=write('cover.webp',await webp('assets/gallery/noon.jpg',1100,80)).url
const thumb=write('thumb.webp',await webp('assets/gallery/night-rain.jpg',240,70)).url

// Keep the GLB topology and tree instances. Quantise only the online copy,
// preserving submillimetre positions and UVs, then compress for transport.
const model=read('assets/slope.glb')
const len=model.readUInt32LE(12), gltf=JSON.parse(model.toString('utf8',20,20+len))
const seen=new Set()
for(const mesh of gltf.meshes)for(const primitive of mesh.primitives){
 for(const [semantic,id] of Object.entries(primitive.attributes)){
  if(seen.has(id))continue
  seen.add(id)
  const attr=gltf.accessors[id],view=gltf.bufferViews[attr.bufferView]
  if(attr.componentType!==5126 || view.byteStride)continue
  const scale=semantic==='NORMAL'?512:semantic==='POSITION'?2048:8192
  const array=new Float32Array(model.buffer,model.byteOffset+28+len+(view.byteOffset||0)+(attr.byteOffset||0),view.byteLength/4)
  for(let i=0;i<array.length;i++)array[i]=Math.round(array[i]*scale)/scale||0
 }
}
const packed=slopeLayout(Buffer.from(model),true)
const slope=write('slope.bin',gzipSync(packed,{level:9}))
assert.ok(model.equals(slopeLayout(packed)),'Online geometry must round trip')
const mediaNames=new Set()
const js=await build({entryPoints:['game.js'],bundle:true,minify:true,write:false,format:'iife',target:'es2020',legalComments:'inline',
 plugins:[{name:'media',setup(builder){
  builder.onLoad({filter:/\.(webp|jpg)$/},({path})=>{
   const name=basename(path)
   mediaNames.add(path)
   return {contents:'export default window.CAMPUS_MEDIA['+JSON.stringify(name)+']',loader:'js'}
  })
 }}]})
const app=write('walk.js',js.outputFiles[0].contents)
async function media(small){
 const entries={},chunks=[]
 for(const file of [...mediaNames].sort().concat('assets/campus-aerial.jpg')){
  const name=basename(file),sky=name.endsWith('.webp')&&name!=='grain.webp'
  const data=await webp(file,name==='campus-aerial.jpg'?1600:sky?(small?1024:2048):(small?512:1024),small?74:86)
  entries[name]=data.length
  chunks.push(data)
 }
 return {...write('media.bin',Buffer.concat(chunks)),entries}
}
const mobile=await media(true),desktop=await media(false)
// These Basis files store the smallest mips first. Split on level boundaries.
// An upgrade downloads only the missing tails, never the same levels twice.
const files={},tiers={}
const pieces={1024:[],2048:[],4096:[]}
for(const file of fs.readdirSync('assets/pbr').filter(s=>s.endsWith('.ktx2')).sort()){
 const name=file.slice(0,-5),b=read('assets/pbr/'+file)
 const size=Math.max(b.readUInt32LE(20),b.readUInt32LE(24))
 const parts=[]
 let start=0
 for(const cap of [1024,2048,4096]){
  const index=Math.log2(size/cap)-1
  const end=size<=cap?b.length:Number(b.readBigUInt64LE(80+24*index))
  assert.ok(end>=start&&end<=b.length)
  pieces[cap].push(b.subarray(start,end))
  parts.push(end-start)
  start=end
 }
 assert.equal(start,b.length)
 files[name]=parts
}
for(const [cap,chunks] of Object.entries(pieces))tiers[cap]=write('tier'+cap+'.bin',Buffer.concat(chunks))
const basis='node_modules/three/examples/jsm/libs/basis/basis_transcoder.'
const worker=write('basis.js',text(basis+'js')+'\n'+text('pbr-worker.js'))
const wasm=write('basis.wasm',read(basis+'wasm'))
const park=write('park.hdr',read('assets/pbr/park.hdr'))
const sky={}
for(const key of ['day','dusk','cloud','night','grain']){
 sky[key==='night'?'stars':key]=write(key+'.webp',read('assets/weather/'+key+'.webp')).url
}
const manifest={sky,photos,cover,thumb,views:Object.values(views),files,tiers,worker,wasm,park,app,mobile,desktop,slope}
const shell=text('template.html')
 .replace('</head>','<link rel="icon" href="../mark.svg"><link rel="alternate" type="application/zip" href="./source.zip"></head>')
 .replace('/*STYLE*/',()=>text('style.css'))
 .replace('id="coverImg"','id="coverImg" src="'+cover+'" fetchpriority="high"')
 .replace('<img alt=""><img alt="">','<img alt="" src="'+cover+'"><img alt="" src="'+thumb+'">')
 .replace('正在准备…','正在连接…')
 .replace('/*LEGAL*/',()=>['THIRD_PARTY.md','LICENSE','licenses/three.txt','licenses/fflate.txt','assets/pbr/BASIS-LICENSE.txt'].map(text).join('\n\n').replace(/<\/script/ig,'<\\/script'))
 .replace('/*CODE*/',()=>text('startup.js').replace('/*MANIFEST*/',()=>JSON.stringify(manifest).replaceAll('<','\\u003c')))
fs.writeFileSync(dir+'index.html',shell)
const startupSize=Buffer.byteLength(shell)+app.size+slope.size+mobile.size+fs.statSync(dir+cover).size+fs.statSync(dir+thumb).size
console.log('Mobile cold start before HTTP compression:',startupSize,{app,slope,mobile:mobile.size,desktop:desktop.size,tiers})
assert.ok(startupSize<5200000)
assert.ok(Buffer.byteLength(shell)<170000)
