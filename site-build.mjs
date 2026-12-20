import sharp from 'sharp'
import {copyFileSync, mkdirSync, readFileSync, existsSync} from 'node:fs'
import assert from 'node:assert/strict'
const out = 'public'
const build = (file, target) => copyFileSync(file,out+'/'+target)
for (const folder of ['images','campus']) mkdirSync(out+'/'+folder,{recursive:true})
for (const file of ['index.html','home.css','home.js','mark.svg']) build('site/'+file,file)
for (const key of ['noon','sunset','night-rain','slope','gate-rain','indoor','dawn']) {
  await sharp('assets/gallery/'+key+'.jpg').resize({width:key==='noon'?1360:1024,withoutEnlargement:true}).jpeg({quality:76}).toFile(out+'/images/'+key+'.jpg')
}
build('dist/index.html','campus/offline.html')
await import('./online.mjs')
build('dist/source.zip','campus/source.zip')
const index = readFileSync(out+'/index.html','utf8')
for (const [,url] of index.matchAll(/(?:href|src)="([^"#]+)"/g)) {
  if (!url.startsWith('https://')) assert.ok(existsSync(out+'/'+url),'Missing file '+url)
}
console.log('Personal homepage and campus packaged in public/')
