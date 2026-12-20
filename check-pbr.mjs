import {mkdirSync} from 'node:fs'
mkdirSync('tests',{recursive:true})
import assert from 'node:assert/strict'
import {pathToFileURL} from 'node:url'
import {chromium} from 'playwright-core'
import fs from 'node:fs'
import {grassAt} from './summer-turf.js'
import {fieldXZ,oval} from './field-layout.js'
import {steps,head} from './west-layout.js'
import {STAIR_CENTERS} from './stair-layout.js'

for(let z=steps.foot;z<head;z+=.1){
  for(const x of [steps.x-1,steps.x,steps.x+1])assert.ok(!grassAt(x,z),'Grass over west steps')
}
for(const x of STAIR_CENTERS)assert.ok(!grassAt(x,40))
for(let x=-33;x<51;x+=.25)assert.ok(!grassAt(x,43),'Grass on the avenue')
assert.ok(grassAt(25.2,46.82))
for(const [u,v] of [[64,43],[96,43],[43,27],[30,32]])assert.ok(!grassAt(...fieldXZ(u,v)))
for(let r=oval.inner;r<=oval.outer;r+=.4)for(let a=0;a<Math.PI;a+=.035){
  for(const dir of [-1,1])assert.ok(!grassAt(...fieldXZ((dir<0?oval.left:oval.right)+dir*r*Math.sin(a),oval.z+r*Math.cos(a))))
}

const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe'})
const errors=[]
const shots=[['data-climb="3"','rock'],['data-climb="1"','slope'],['data-garden','hedge'],
  ['data-stop="6"','trees'],['data-room="2"','portico'],['data-stop="3"','school'],['data-room="0"','room'],
  ['data-stop="7"','court'],['data-west="1"','rack']]
const file='dist/index.html'
const base=process.env.CAMPUS_BASELINE
const comparison=Boolean(base)
fs.mkdirSync('tests',{recursive:true})
async function open(kind){
  const phone=kind==='phone'
  const p=await browser.newPage(phone?{viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2}:{viewport:{width:1600,height:900}})
  p.setDefaultTimeout(80000)
  p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|THREE.WebGLProgram/.test(m.text()))errors.push(m.text().slice(0,500))})
  p.on('pageerror',e=>errors.push(e.message.slice(0,500)))
  p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('external request '+r.url().slice(0,90))})
  await p.addInitScript(kind=>{
    if(kind==='fallback')Object.defineProperty(window,'Worker',{value:undefined})
    window.uploads=[]
    window.topLevels={}
    const ctx=WebGL2RenderingContext.prototype
    for(const fn of ['compressedTexImage2D','compressedTexSubImage2D']){
      const original=ctx[fn]
      ctx[fn]=function(...args){
        if(args[1]===0)uploads.push(args[fn==='compressedTexImage2D'?3:4])
        return original.apply(this,args)
      }
    }
    if(window.Worker){
      const WorkerNative=Worker
      window.Worker=class extends WorkerNative{
        constructor(...args){
          super(...args)
          this.addEventListener('message',({data})=>{
            for(const [key,value] of Object.entries(data?.results||{}))
              topLevels[key]=value.levels[0].width
          })
        }
      }
    }
  },kind)
  const start=Date.now()
  await p.goto(pathToFileURL(kind==='baseline'?base:file).href)
  await p.waitForFunction(()=>!document.getElementById('play').disabled)
  console.log(kind,'ready',Date.now()-start,'ms')
  await p.click('#play')
  return p
}
async function graphics(p,mode,expected){
  await p.keyboard.press('p')
  await p.click('#graphicsBtn')
  if(mode)await p.click('[data-mode="'+mode+'"]')
  if(expected)await p.waitForFunction(needle=>document.querySelector('#qualityInfo')?.textContent.includes(needle),expected,{timeout:32000})
  const line=await p.innerText('#qualityInfo')
  console.log(mode||'auto',line)
  if(mode==='high'&&expected)await p.screenshot({path:'tests/pbr-settings.jpg',quality:95})
  await p.click('#applyGraphics')
  await p.waitForTimeout(380)
}
async function verify(p,expected){
  const {sizes,top,error}=await p.evaluate(()=>({sizes:uploads.splice(0),top:topLevels,error:document.querySelector('#view').getContext('webgl2').getError()}))
  console.log('compressed uploads',sizes.length,'max',Math.max(0,...sizes),'sources',Object.keys(top).length)
  assert.equal(error,0)
  assert.equal(Math.max(0,...sizes),expected)
  if(expected){
    assert.equal(Object.keys(top).length,35)
    for(const name of ['turf','tufts','track','alloy','rubber','hide'])assert.ok(top[name]>0&&top[name]<=4096)
    for(const name of ['rock','wall','bark','lime'])assert.ok(top[name]>=expected)
  }
}
async function photos(p,prefix){
  for(const [attr,name] of shots){
    await p.keyboard.press('g')
    await p.click('['+attr+']')
    await p.keyboard.press('h')
    await p.waitForTimeout(1260)
    await p.screenshot({path:'tests/'+prefix+'-'+name+'.jpg',quality:96})
  }
}
try{
  if(comparison){
    const old=await open('baseline')
    await graphics(old,'high')
    await photos(old,'prior')
    await old.close()
  }
  const p=await open('desktop')
  await graphics(p,null,'KTX2')
  await verify(p,2048)
  await graphics(p,'high','KTX2 · 最高 4K')
  await photos(p,comparison?'pbr':'hd')
  const bound=await p.evaluate(()=>uploads.length)
  await verify(p,4096)
  assert.equal(bound,35,'all scanned textures must be bound after visiting the field and shed')
  await graphics(p,'ultra','KTX2 · 最高 4K')
  await p.keyboard.press('g')
  await p.click('[data-stop="6"]')
  await p.waitForTimeout(1300)
  await p.screenshot({path:'tests/hd-ultra.jpg'})
  assert.deepEqual(await p.evaluate(()=>[view.width,view.height]),[2560,1440])
  await verify(p,0) // 4K mip chain is reused between high and ultra
  await graphics(p,'low','KTX2 · 最高 1K')
  await verify(p,1024)
  await graphics(p,'balanced','KTX2 · 最高 2K')
  await verify(p,2048)
  await p.close()
  for(const kind of ['phone','fallback']){
    const page=await open(kind)
    await graphics(page,null,kind==='phone'?'KTX2 · 最高 1K':'基础材质')
    await verify(page,kind==='phone'?1024:0)
    await page.close()
  }
  assert.deepEqual(errors,[])
  console.log('PASS offline PBR, transitions, mobile defaults and unsupported Worker fallback')
}finally{await browser.close()}
