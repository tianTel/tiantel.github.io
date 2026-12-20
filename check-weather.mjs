import {mkdirSync} from 'node:fs'
mkdirSync('tests',{recursive:true})
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import {campusTime,clockLabel} from './campus-time.js'

// Exercise every minute without submitting thousands of identical WebGL frames.
function checkDay(mode,seconds){
 const cover={}
 const state={minute:1035,mode,weather:'auto',amount:.75}
 globalThis.document={getElementById:id=>id==='coverTime'?cover:{setAttribute(){}}}
 globalThis.localStorage={getItem:()=>JSON.stringify(state)}
 try{
  const time=campusTime(),seen=new Set()
  let wet=0,dry=0,cross=0
  for(let i=0;i<seconds*4;i++){
   const prev=time.minute
   time.tick(.25)
   assert.equal(cover.textContent,clockLabel(time.minute))
   if(prev>time.minute)cross++
   seen.add(cover.textContent)
   assert.ok(time.wet>=0&&time.wet<=1)
   if(time.rain>.6)wet++
   if(!time.rain)dry++
  }
  assert.equal(cross,mode==='fixed'?0:1)
  assert.equal(time.minute,state.minute)
  assert.equal(seen.size,mode==='fixed'?1:1440)
  if(mode!=='fixed')assert.ok(wet&&dry)
 }finally{
  delete globalThis.document
  delete globalThis.localStorage
 }
}
checkDay('normal',1440)
checkDay('fast',360)
checkDay('fixed',1440)
console.log('PASS complete day in both speeds and time lock')
fs.mkdirSync('tests',{recursive:true})
const file=pathToFileURL('dist/index.html').href
const key='summerWalk_climate_v1'
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-gpu','--use-angle=d3d11']})
const errors=[]
async function open(phone=false,legacy=false){
 const p=await b.newPage({offline:true,viewport:phone?{width:390,height:844}:{width:1280,height:780},hasTouch:phone,isMobile:phone})
 p.setDefaultTimeout(80000)
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',m=>{if(m.type()==='error'||/GL_INVALID|THREE.WebGLProgram|INVALID_OPERATION|feedback loop/i.test(m.text()))errors.push(m.text().slice(0,500))})
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 await p.addInitScript(()=>{
  // Only take control of the game RAF, leaving the browser's input and UI alone.
  const raf=window.requestAnimationFrame.bind(window)
  let step,now=0
  window.requestAnimationFrame=cb=>{
   if(cb.toString().includes('requestAnimationFrame')&&cb.toString().includes('.render(')){step=cb;return 1}
   return raf(cb)
  }
  window.advance=(n=1)=>{for(let i=0;i<n;i++)step(now=Math.max(now,performance.now())+2001)}
  // Read a few known rain heights at the end of the actual offscreen pass.
  // Coordinates are independent of the material and the camera direction.
  const gl=WebGL2RenderingContext.prototype
  const {shaderSource,attachShader,useProgram,bindFramebuffer}=gl
  let shader,program,capturing=false
  gl.shaderSource=function(s,code){
    if(code.includes('fract(above)'))shader=s
    return shaderSource.call(this,s,code)
  }
  gl.attachShader=function(pr,s){
    if(s===shader)program=pr
    return attachShader.call(this,pr,s)
  }
  gl.useProgram=function(pr){
   if(pr&&pr===program)capturing=true
   return useProgram.call(this,pr)
  }
  window.roofs=[]
  gl.bindFramebuffer=function(type,fb){
   if(capturing){
    capturing=false
    const n=this.getParameter(this.VIEWPORT)[2]
    const at=(x,z)=>{
     const sample=new Uint8Array(4)
     this.readPixels(Math.floor((x+64)*n/192),Math.floor((144-z)*n/192),1,1,this.RGBA,this.UNSIGNED_BYTE,sample)
     return (sample[0]+sample[1]/255)*.25-4
    }
    roofs.push({n,teaching:at(3,26),annex:at(-22,0),gate:at(0,-16),outside:at(-8,-8.15)})
   }
   return bindFramebuffer.call(this,type,fb)
  }
 })
 if(legacy)await p.addInitScript(k=>{
  localStorage.setItem('summerWalk_graphics','low')
  localStorage.setItem(k,JSON.stringify({weather:'rain',mode:'fixed',minute:1270,amount:.8}))
  const orig=HTMLCanvasElement.prototype.getContext
  HTMLCanvasElement.prototype.getContext=function(type,...rest){
   return type==='webgl2'?null:orig.call(this,type,...rest)
  }
 },key)
 await p.goto(file)
 await p.click('#play')
 return p
}
const tick=(p,n)=>p.evaluate(n=>advance(n),n)
const clock=p=>p.textContent('#climate time')
const set=(p,id,value)=>p.locator('#'+id).evaluate((el,n)=>{el.value=n;el.dispatchEvent(new Event('input'))},value)
const check=(p,id)=>p.getAttribute('['+id+']','aria-pressed').then(v=>assert.equal(v,'true',id))
const shot=(p,id)=>p.screenshot({path:'tests/weather-'+id+'.jpg',quality:92,animations:'disabled'})
async function verify(p){
 const {err,heights}=await p.evaluate(()=>({err:view.getContext('webgl2').getError(),heights:roofs}))
 console.log('roof heights',heights)
 assert.equal(err,0)
 assert.ok(heights.length)
 for(const sample of heights){
   assert.ok(sample.teaching>10&&sample.annex>12&&sample.gate>4)
   assert.ok(Math.abs(sample.outside)<.1)
 }
 assert.deepEqual(errors,[])
}
async function layout(p){
 const data=await p.evaluate(()=>{
  const of=id=>document.getElementById(id).getBoundingClientRect()
  const r=of('climate')
  const collisions=['collection','atlas','tools'].filter(id=>{
   const s=of(id)
   return s.right>r.left&&s.left<r.right&&s.top<r.bottom&&s.bottom>r.top
  })
  return {collisions,inside:r.left>=0&&r.right<=innerWidth}
 })
 assert.deepEqual(data,{collisions:[],inside:true})
}
try{
 const p=await open()
 const press=k=>p.keyboard.press(k)
 assert.equal(await clock(p),'17:15')
 await layout(p)
 await press('t')
 await check(p,'data-speed=normal')
 await check(p,'data-sky=clear')
 assert.equal(await p.isHidden('#rainSize'),true)
 await set(p,'timeSlider',1439)
 await tick(p)
 assert.equal(await clock(p),'23:59')
 await press('t');await tick(p)
 assert.equal(await clock(p),'00:01')
 await press('p');await tick(p)
 assert.equal(await clock(p),'00:01')
 await p.click('#timeMenu');await p.click('[data-speed=fast]')
 await p.click('#timeDone');await tick(p)
 assert.equal(await clock(p),'00:09')
 console.log('PASS preview, pause, midnight rollover and 4x')
 await press('t')
 await p.click('[data-speed=local]')
 assert.equal(await p.evaluate(()=>{
   const d=new Date(),delta=Math.abs(d.getHours()*60+d.getMinutes()-Number(timeSlider.value))
   return delta<2||delta===1439
 }),true)
 await p.click('[data-minute="1290"]')
 await check(p,'data-speed=fixed')
 await p.click('[data-sky=auto]')
 for(const [minute,condition] of [[120,'雨天'],[300,'晴天']]){
  await set(p,'timeSlider',minute);await tick(p)
  assert.ok((await p.getAttribute('#climate','aria-label')).endsWith(condition))
 }
 await p.click('[data-minute="1290"]');await p.click('[data-sky=rain]')
 await set(p,'rainSize',64)
 await tick(p)
 assert.equal(await p.textContent('#sizeValue'),'64%')
 await shot(p,'controls')
 await press('Escape');await tick(p)
 assert.equal(await clock(p),'21:30')
 assert.deepEqual(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key),{minute:1290,mode:'fixed',amount:.64,weather:'rain'})
 for(const mode of ['low','high']){
   await press('p');await p.click('#graphicsBtn');await p.click('[data-mode='+mode+']')
   await p.click('#applyGraphics');await tick(p)
 }
 await verify(p)
 await p.reload();await p.click('#play');await tick(p)
 assert.equal(await clock(p),'21:30')
 await press('t');await check(p,'data-sky=rain')
 assert.equal(await p.inputValue('#rainSize'),'64')
 await p.click('[data-sky=clear]');await p.click('#timeDone');await tick(p,13)
 assert.ok((await p.getAttribute('#climate','aria-label')).endsWith('晴天'))
 await verify(p);await p.close()
 console.log('PASS device time, alternating weather, lighting, quality changes in rain, reload and drying')
 const phone=await open(true)
 for(const [width,height] of [[390,844],[844,390],[360,720],[568,320],[720,360],[320,568]]){
  await phone.setViewportSize({width,height})
  await tick(phone);await layout(phone)
  await phone.tap('#climate')
  await phone.tap('[data-sky=rain]');await phone.tap('[data-minute="1110"]');await tick(phone)
  assert.equal(await clock(phone),'18:30')
  const panel=await phone.evaluate(()=>({width:innerWidth,x:panel.scrollWidth-panel.clientWidth,y:panel.scrollHeight-panel.clientHeight}))
  console.log('panel overflow',panel)
  assert.ok(panel.x<2)
  assert.ok(panel.y<2)
  await shot(phone,'controls-'+width)
  await phone.tap('#timeDone')
  assert.ok(await phone.isVisible('#hud'))
 }
 await verify(phone)
 await phone.close()
 console.log('PASS touch, portrait and landscape')
 const legacy=await open(false,true)
 await legacy.keyboard.press('g')
 await legacy.click('[data-outdoor="7"]')
 await tick(legacy)
 assert.equal(await clock(legacy),'21:10')
 assert.equal(await legacy.evaluate(()=>view.getContext('webgl').getError()),0)
 assert.deepEqual(errors,[])
 console.log('PASS rainy slope in WebGL 1')
}finally{await b.close()}
