import assert from 'node:assert/strict'
import {readFileSync, readdirSync, statSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'

const html = readFileSync('dist/index.html','utf8')
const read = file => readFileSync(file,'utf8')
const base64 = file => readFileSync(file).toString('base64')
function embedded(name){
  const marker = 'window.' + name + '='
  const start = html.indexOf(marker)
  assert.ok(start >= 0, 'Missing ' + name)
  const end = html.indexOf(';\n', start)
  assert.ok(end > start, 'Unterminated ' + name)
  return JSON.parse(html.slice(start + marker.length, end))
}
function same(actual, file, prefix = ''){
  assert.ok(actual === prefix + base64(file), 'Content mismatch for ' + file)
}

assert.doesNotMatch(html, /\/\*(?:STYLE|LEGAL|CODE)\*\//)
assert.doesNotMatch(html, /<(?:script|img|link|audio|video|source)\b[^>]*(?:src|href)=["'](?:https?:)?\/\//i)
const slope = gunzipSync(Buffer.from(embedded('SLOPE'),'base64'))
assert.equal(slope.toString('ascii',0,4),'glTF')
assert.ok(slope.equals(readFileSync('assets/slope.glb')), 'GLB mismatch')
same(embedded('CAMPUS_AERIAL'),'assets/campus-aerial.jpg','data:image/jpeg;base64,')

const views = JSON.parse(read('assets/gallery.json'))
const photos = embedded('PHOTOS')
assert.deepEqual(embedded('CAMPUS_VIEWS'),Object.values(views))
assert.equal(photos.length,Object.keys(views).length)
Object.keys(views).forEach((key,index) => {
  assert.match(key,/^[a-z0-9-]+$/)
  same(photos[index],'assets/gallery/' + key + '.jpg','data:image/jpeg;base64,')
})

const pbr = embedded('CAMPUS_PBR')
const textures = readdirSync('assets/pbr').filter(name=>name.endsWith('.ktx2')).sort()
assert.deepEqual(Object.keys(pbr.files).map(key=>key+'.ktx2').sort(),textures)
for(const [key,data] of Object.entries(pbr.files)) same(data,'assets/pbr/'+key+'.ktx2')
same(pbr.park,'assets/pbr/park.hdr')
same(pbr.wasm,'node_modules/three/examples/jsm/libs/basis/basis_transcoder.wasm')
assert.ok(pbr.worker.endsWith(read('pbr-worker.js')))
for(const folder of ['assets/cc0','assets/weather']){
  for(const name of readdirSync(folder).filter(name=>/\.(jpg|webp)$/.test(name))){
    assert.ok(html.includes(base64(folder+'/'+name)), 'Missing texture ' + name)
  }
}
for(const file of ['LICENSE','THIRD_PARTY.md','licenses/three.txt','licenses/fflate.txt','assets/pbr/BASIS-LICENSE.txt']){
  assert.ok(html.includes(read(file)), 'Missing notice ' + file)
}
const pages = process.env.CAMPUS_PAGES === '1'
assert.equal(html.includes('href="./source.zip"'),pages)
if(pages) assert.ok(statSync('dist/source.zip').size > 0)
console.log('PASS offline bundle,', textures.length,'KTX2 textures,',photos.length,'gallery views, model, decoder and licenses')
