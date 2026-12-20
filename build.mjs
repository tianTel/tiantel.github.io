import fs from 'node:fs'
import {gzipSync} from 'node:zlib'
const slope=gzipSync(fs.readFileSync('assets/slope.glb'),{level:9}).toString('base64')
import {build} from 'esbuild'
const read=f=>fs.readFileSync(f,'utf8')
const base64=f=>fs.readFileSync(f).toString('base64')
const basis='node_modules/three/examples/jsm/libs/basis/basis_transcoder.'
const files={}
for(const group of ['rock','wall','bark','lime','roof','avenue','leaf','turf','track','hide','rubber','alloy','tufts']){
  const suffixes=['avenue','tufts'].includes(group)?['']:group==='leaf'?['','-n','-r']:['','-n','-orm']
  for(const suffix of suffixes){
    const key=group+suffix
    files[key]=base64('assets/pbr/'+key+'.ktx2')
  }
}
const pbr=JSON.stringify({worker:read(basis+'js')+'\n'+read('pbr-worker.js'),wasm:base64(basis+'wasm'),files,park:base64('assets/pbr/park.hdr')}).replace(/<\/script/ig,'<\\/script')
const aerial='data:image/jpeg;base64,'+fs.readFileSync('assets/campus-aerial.jpg').toString('base64')
const views=JSON.parse(read('assets/gallery.json'))
const images=Object.keys(views).map(key=>'data:image/jpeg;base64,'+base64('assets/gallery/'+key+'.jpg'))
const js=await build({entryPoints:['game.js'],bundle:true,loader:{'.jpg':'dataurl','.webp':'dataurl'},minify:true,write:false,format:'iife',target:'es2020',legalComments:'inline'})
const license=['THIRD_PARTY.md','LICENSE','licenses/three.txt','licenses/fflate.txt','assets/pbr/BASIS-LICENSE.txt']
  .map(file=>read(file)).join('\n\n').replace(/<\/script/ig,'<\\/script')
const data=[
  'window.CAMPUS_PBR='+pbr,
  'window.SLOPE="'+slope+'"',
  'window.CAMPUS_AERIAL="'+aerial+'"',
  'window.CAMPUS_VIEWS='+JSON.stringify(Object.values(views)),
  'window.PHOTOS='+JSON.stringify(images),
  js.outputFiles[0].text.replace(/<\/script/ig,'<\\/script')
].join(';\n')
const html=read('template.html')
  .replace('</head>',process.env.CAMPUS_PAGES==='1'
    ? '<link rel="alternate" type="application/zip" href="./source.zip"></head>'
    : '</head>')
  .replace('/*STYLE*/',()=>read('style.css'))
  .replace('/*LEGAL*/',()=>license)
  .replace('/*CODE*/',()=>data)
fs.mkdirSync('dist',{recursive:true})
fs.writeFileSync('dist/index.html',html)
console.log('Offline game:',Buffer.byteLength(html),'bytes,',Object.keys(files).length,'KTX2 textures,',images.length,'views')
