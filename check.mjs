import {mkdirSync} from 'node:fs'
mkdirSync('tests',{recursive:true})
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {stops,gateViews,climbs,westViews,outdoorViews} from './guide.js'
import fs from 'node:fs'
const file=pathToFileURL('dist/index.html').href
const browser=await chromium.launch({downloadsPath:resolve('tests'),executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-gpu','--use-angle=d3d11','--disable-software-rasterizer']})
const errors=[]
const testFolder='tests'
fs.mkdirSync(testFolder,{recursive:true})
const snap=(p,id)=>p.screenshot({path:testFolder+'/'+id+'.jpg',quality:90})
function track(p){
 p.on('pageerror',e=>{errors.push(e);console.error(e)})
 p.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
 p.setDefaultTimeout(90000)
}
try{
 const p=await browser.newPage({acceptDownloads:true,viewport:{width:1280,height:720}})
 track(p)
 // Drive the game loop at deterministic .095s steps with real key events.
 await p.addInitScript(()=>{
  const raf=window.requestAnimationFrame.bind(window)
  const ticks=[]
  window.requestAnimationFrame=cb=>{if(cb.toString().includes('requestAnimationFrame')&&cb.toString().includes('.render('))return ticks.push(cb);return raf(cb)}
  let now=0
  window.advance=n=>{if(!now)now=performance.now()+200;for(let i=0;i<n;i++)ticks.shift()(now+=100)}
 })
 await p.goto(file)
 await p.waitForFunction(()=>!document.getElementById('play').disabled)
 await snap(p,'title')
 await p.click('#original');await p.click('#next');await p.click('#close')
 await p.click('#guide');await p.click('#ok');await p.click('#play')
 const tick=n=>p.evaluate(n=>advance(n),n)
 const walk=async (key,n)=>{await p.keyboard.down(key);await tick(n);await p.keyboard.up(key)}
 const aim=async (dx,dy)=>{
  await p.evaluate(([dx,dy])=>document.dispatchEvent(new MouseEvent('mousemove',{movementX:dx,movementY:dy})),[dx,dy])
  await tick(1)
 }
 const shot=async (name,i)=>{
  const hint=await p.innerText('#context');console.log('Capture',i,hint);assert.ok(hint.includes(name))
  await p.waitForTimeout(730);await p.keyboard.press('f')
  assert.equal(await p.innerText('#score'),i+' / 10')
 }
 await tick(1)
 assert.equal(await p.evaluate(()=>document.pointerLockElement?.id),'view')
 await snap(p,'start')
 await p.keyboard.press('Space');await tick(4)
 assert.ok(await p.isDisabled('#jump'))
 assert.equal(await p.innerText('#score'),'0 / 10')
 await p.keyboard.press('Space');await tick(5)
 assert.ok(await p.isEnabled('#jump'),'A second press midair must not extend the jump')
 const gpu=await p.evaluate(()=>{
   const gl=document.getElementById('view').getContext('webgl2')
   return gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL)
 })
 console.log('WebGL 2',gpu)
 assert.doesNotMatch(gpu,/SwiftShader|llvmpipe|warp|Basic Render Driver/i)
 await p.keyboard.press('v');await tick(10)
 assert.match(await p.innerText('#performance'),/WebGL 2.*\n.*FPS/)
 await p.keyboard.press('v')
 assert.ok(await p.isHidden('#performance'))
 await shot('校园大门',1)
 await p.keyboard.down('Shift')
 await walk('w',23)
 await p.keyboard.up('Shift')
 assert.match(await p.innerText('#notice'),/左转往宿舍楼，直行上台阶到前院/)
 await p.waitForTimeout(420)
 await snap(p,'walk')
 const order=['校园大门','中央花坛','综合楼','教学楼','羽毛球网','停车长廊','林荫道','蓝色篮架','红色跑道','升旗台']
 for(let i=1;i<stops.length;i++){
  if(i===1){await p.keyboard.press('Space');await tick(2);assert.ok(await p.isDisabled('#jump'))}
  await p.keyboard.press('g')
  if(i===1){
   assert.equal(await p.getAttribute('#toAir','aria-pressed'),'true')
   await p.waitForTimeout(250);await snap(p,'atlas')
   assert.equal(await p.locator('.pin').count(),19)
   assert.ok(await p.locator('.pin').evaluateAll(pins=>pins.every(n=>document.querySelector('[data-'+n.dataset.pin+']'))))
   await p.click('#toPlan')
   assert.ok(await p.isVisible('.mapDrawing'))
   await snap(p,'site-plan')
   await p.click('#toAir')
  }
  await p.click(i===7?'[aria-label="前往篮球场"]':'[data-stop="'+i+'"]');await tick(1)
  assert.ok(await p.isEnabled('#jump'),'Teleporting must cancel a jump')
  await shot(order[i],i+1)
 }
 await p.waitForSelector('#gallery')
 await snap(p,'album')
 await p.click('#gallery button:first-child')
 const [d]=await Promise.all([p.waitForEvent('download'),p.click('#save')])
 assert.match(d.suggestedFilename(),/中央花坛/)
 assert.ok(fs.statSync(await d.path()).size>5000)
 await p.click('#close');await p.click('#resume')
 await tick(2);await p.keyboard.press('p')
 await p.click('#graphicsBtn')
 await p.waitForTimeout(240);await snap(p,'graphics')
 await p.click('[data-mode="high"]');await p.click('#statBox');await p.click('#applyGraphics')
 await tick(1);assert.equal(await p.evaluate(()=>document.getElementById('view').width),1728)
 await p.keyboard.press('p');await p.click('#graphicsBtn')
 await p.click('[data-mode="low"]');await p.click('#applyGraphics')
 await tick(1);assert.equal(await p.evaluate(()=>document.getElementById('view').width),1280)
 await p.keyboard.press('p');await p.click('#soundMenu');await p.click('#returnBtn')
 await p.reload();await p.click('#play');await tick(1)
 assert.equal(await p.innerText('#score'),'10 / 10')
 await p.keyboard.press('Space');await tick(2);await p.keyboard.press('r')
 assert.ok(await p.isEnabled('#jump'),'Resetting must cancel a jump')
 await p.keyboard.press('p');await p.click('#graphicsBtn')
 assert.equal(await p.getAttribute('[data-mode="low"]','aria-pressed'),'true')
 await p.click('[data-mode="auto"]');await p.click('#applyGraphics');await tick(1)
 console.log('GPU display, quality changes and saved settings passed')
 assert.equal(climbs.length,8)
 for(const i of climbs.keys()){
  await p.keyboard.press('g');await p.click('[data-climb="'+i+'"]');await tick(1)
  await walk('w',12)
  await p.keyboard.press('Space')
  await walk('w',3)
  assert.ok(await p.isDisabled('#jump'),'Ascending jump must be airborne')
  await walk('w',6)
  assert.ok(await p.isEnabled('#jump'),'Must land back on the local surface')
 }
 console.log('All eight map shortcuts and moving jumps passed')
 for(const [i,[name]] of gateViews.entries()){
  await p.keyboard.press('g');await p.click('[data-gate="'+i+'"]');await tick(2)
  await p.keyboard.press('g')
  assert.ok((await p.innerText('#panel h2')).includes(name))
  await p.click('#close');await tick(1)
  assert.equal(await p.innerText('#score'),'10 / 10')
 }
 for(const [i,[name]] of westViews.entries()){
  await p.keyboard.press('g')
  await p.click('[data-west="'+i+'"]');await tick(3)
  await p.keyboard.press('g')
  assert.ok((await p.innerText('#panel h2')).includes(name))
  if(i===1)await snap(p,'west-map')
  await p.click('#close');await tick(1)
  assert.equal(await p.innerText('#score'),'10 / 10')
 }
 console.log('Three west viewpoints and retained album passed')
 for(const [i,{name}] of outdoorViews.entries()){
  await p.keyboard.press('g');await p.click('[data-outdoor="'+i+'"]');await tick(3)
  await p.keyboard.press('g')
  assert.ok((await p.innerText('#panel h2')).includes(name))
  await p.click('#close');await tick(1)
  await walk('s',2)
  await p.keyboard.press('g')
  assert.ok(!(await p.innerText('#panel h2')).includes(name))
  await p.click('#close');await tick(1)
  assert.equal(await p.innerText('#score'),'10 / 10')
 }
 console.log(outdoorViews.length+' outdoor views and return to walking passed')
 await p.keyboard.press('g');await p.click('[data-garden]');await tick(3)
 await p.keyboard.press('g')
 assert.match(await p.innerText('#panel h2'),/长椅花池/)
 await p.click('#close');await tick(1)
 assert.equal(await p.innerText('#score'),'10 / 10')
 await p.keyboard.press('g');await p.click('[data-bend]');await tick(3)
 await p.keyboard.press('g')
 assert.match(await p.innerText('#panel h2'),/弯道绿篱/)
 await p.click('#close');await tick(1)
 assert.equal(await p.innerText('#score'),'10 / 10')
 console.log('Bench and track hedge shortcuts and retained album passed')
 for(const i of [0,1]){
  await p.keyboard.press('g');await p.click('[data-room="'+i+'"]');await tick(1)
  await walk('w',3)
  await p.keyboard.press('g')
  assert.match(await p.innerText('#panel h2'),/二楼教室/)
  await p.click('#close');await tick(1)
  assert.equal(await p.innerText('#score'),'10 / 10')
 }
 console.log('Both 2F room views passed')
 await p.keyboard.press('g');await p.click('[aria-label="前往篮球场"]');await tick(2)
 assert.equal(await p.innerText('#notice'),'篮球场')
 assert.equal(await p.innerText('#score'),'10 / 10')
 await p.keyboard.press('g');await p.click('[data-room="2"]');await tick(18)
 await p.waitForTimeout(1280);await snap(p,'site-porch')
 await p.keyboard.press('g');await p.click('[data-art]');await tick(18)
 await p.waitForTimeout(1450);await snap(p,'site-craft')
 await walk('s',2)
 await p.keyboard.press('g')
 assert.match(await p.innerText('#panel h2'),/二楼教室/)
 await p.click('#close');await tick(1)
 console.log('Portico, quilling and return to the 2F aisle passed')
 for(let i=0;i<4;i++){
  await p.keyboard.press('g');await p.click('#deskMenu')
  assert.equal(await p.locator('[data-desk]').count(),4)
  await p.click('[data-desk="'+i+'"]');await tick(2)
  assert.equal(await p.innerText('#score'),'10 / 10')
  await walk('s',2)
 }
 console.log('All four textbook views passed')
 await p.keyboard.press('g');await p.click('[data-field]');await tick(1)
 await p.keyboard.press('g');assert.match(await p.innerText('#panel h2'),/跳远沙坑/)
 await p.click('#close');await tick(1)
 assert.equal(await p.innerText('#score'),'10 / 10')
 console.log('Long jump shortcut and photo progress passed')
 await p.keyboard.press('m');await p.click('#clearBtn');await p.click('#clearAll');await tick(1)
 assert.equal(await p.innerText('#score'),'0 / 10')
 await p.close()
 console.log('Ten photos, album, saving, pause, progress and replay passed')
 const m=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
 track(m);await m.goto(file);await m.tap('#play');await m.waitForTimeout(550)
 await snap(m,'touch')
 await m.tap('#jump');await m.waitForSelector('#jump:disabled')
 await m.waitForSelector('#jump:enabled')
 assert.equal(await m.innerText('#score'),'0 / 10')
 await m.tap('#shutter');assert.equal(await m.innerText('#score'),'1 / 10')
 await m.tap('#pauseBtn');await m.tap('#graphicsBtn');await m.tap('[data-mode="low"]')
 await m.tap('#applyGraphics')
 await m.setViewportSize({width:390,height:844})
 await m.waitForTimeout(420);await snap(m,'phone')
 await m.tap('#atlas');await m.waitForTimeout(220);await snap(m,'mobileMap')
 await m.tap('#toPlan');await m.tap('[aria-label="前往沙坑"]');await m.waitForTimeout(300)
 await m.tap('#atlas');assert.match(await m.innerText('#panel h2'),/跳远沙坑/)
 assert.equal(await m.getAttribute('#toPlan','aria-pressed'),'true')
 await m.tap('#toAir')
 await m.tap('[data-room="0"]');await m.waitForTimeout(400);await snap(m,'mobileClass');await m.tap('#atlas');assert.match(await m.innerText('#panel h2'),/二楼教室/);await m.tap('#deskMenu');await m.tap('[data-desk="0"]')
 await m.waitForTimeout(1550);await snap(m,'book-game-phone')
 for(const [i,[name]] of gateViews.entries()){
  await m.tap('#atlas');await m.tap('[data-gate="'+i+'"]')
  await m.waitForTimeout(270)
  await m.tap('#atlas');assert.ok((await m.innerText('#panel h2')).includes(name))
  await m.tap('#close')
 }
 for(const [i,[name]] of westViews.entries()){
  await m.tap('#atlas');await m.tap('[data-west="'+i+'"]')
  await m.waitForTimeout(300)
  await m.tap('#atlas');assert.ok((await m.innerText('#panel h2')).includes(name))
  await m.tap('#close')
 }
 await m.tap('#atlas');await m.tap('[data-outdoor="3"]');await m.waitForTimeout(480)
 await m.tap('#atlas');assert.match(await m.innerText('#panel h2'),/车轮细节/)
 await m.tap('#close')
 await m.tap('#atlas');await m.tap('[data-garden]');await m.waitForTimeout(380)
 await m.tap('#atlas');assert.match(await m.innerText('#panel h2'),/长椅花池/)
 assert.ok(await m.locator('.insideRoom').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
 await m.tap('#close')
 await m.tap('#atlas');await m.tap('[data-bend]');await m.waitForTimeout(380)
 await m.tap('#atlas');assert.match(await m.innerText('#panel h2'),/弯道绿篱/)
 await m.tap('#close')
  await m.tap('#atlas');await m.tap('[data-art]');await m.waitForTimeout(1300);await snap(m,'site-craft-mobile')
  await m.tap('#atlas');await m.tap('[data-stop="7"]');await m.tap('#collection');await m.waitForSelector('#gallery')
 console.log('Touch controls passed');assert.deepEqual(errors,[])
}finally{await browser.close()}



