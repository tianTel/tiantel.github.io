import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {gzipSync} from 'node:zlib'
import {createServer} from 'node:http'

const live=process.env.CAMPUS_TEST_URL
const server=createServer(async(req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.replace(/\/$/,'/index.html')
 if(name==='/mark.svg')return res.writeHead(204).end()
 if(!/^\/campus\/[a-zA-Z0-9._-]+\.\w+$/.test(name))return res.writeHead(404).end()
 try{
  let data=await readFile('public'+name)
  const ext=name.split('.').pop()
  const type={js:'text/javascript',html:'text/html',webp:'image/webp',jpg:'image/jpeg',wasm:'application/wasm'}
  if(['html','js'].includes(ext)){
   data=gzipSync(data)
   res.setHeader('Content-Encoding','gzip')
  }
  res.setHeader('Content-Type',type[ext]||'application/octet-stream')
  res.end(data)
 }catch{res.writeHead(404).end()}
})
if(!live)await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const url=live||'http://127.0.0.1:'+server.address().port+'/campus/'
let browser
try{
 browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-gpu','--use-angle=d3d11','--disable-software-rasterizer']})
 for(const mobile of [true,false]){
  const p=await browser.newPage({isMobile:mobile,hasTouch:mobile,viewport:mobile?{width:844,height:390}:{width:1100,height:650}})
  p.setDefaultTimeout(120000)
  const errors=[],requests=[]
  p.on('request',r=>requests.push(r.url().split('/').pop()))
  p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)})
  p.on('console',m=>{
   if(['error','warning'].includes(m.type())&&!m.text().includes('getImageData'))console.log(m.text().slice(0,220))
   if(m.type()==='error'&&!m.text().includes('Failed to load resource'))errors.push(m.text().slice(0,140))
  })
  await p.addInitScript(()=>{
   window.results=[]
   window.stages=[]
   new MutationObserver(()=>{
    const label=document.querySelector('#play')?.textContent
    if(label&&!label.includes('%')&&label!==window.stages.at(-1)?.[0])window.stages.push([label.slice(0,14),Math.round(performance.now())])
   }).observe(document,{childList:true,subtree:true})
   const post=Worker.prototype.postMessage
   Worker.prototype.postMessage=function(...a){
    this.addEventListener('message',e=>window.results.push(e.data.error||Object.keys(e.data.results).length))
    return post.apply(this,a)
   }
   window.__THREE_DEVTOOLS__=new EventTarget()
   window.__THREE_DEVTOOLS__.addEventListener('observe',({detail:r})=>{
    if(!r.isWebGLRenderer)return
    const render=r.render
    r.render=function(s,c){
     if(c?.isPerspectiveCamera&&!r.getRenderTarget())window.eye=c
     return render.call(this,s,c)
    }
   })
  })
  await p.goto(url,{waitUntil:'domcontentloaded'})
  await p.waitForFunction(()=>!document.querySelector('#play').disabled)
  const stats=await p.evaluate(()=>[document.querySelector('#play').textContent,Math.round(performance.now()),performance.getEntries().reduce((n,e)=>n+(e.encodedBodySize||0),0)])
  console.log(mobile?'mobile':'desktop',stats,requests.slice(0,7))
  console.log(await p.evaluate(()=>window.stages))
  assert.match(stats[0],/开始漫游/)
  assert(!requests.some(s=>/^(tier|basis|park)|\.jpg$/.test(s)))
  assert(requests.some(s=>s.startsWith('walk-')))
  await p.click('#guide')
  await p.click('.qualityNote summary')
  assert.match(await p.innerText('.qualityNote'),/贴图经过压缩/)
  await p.click('#ok')
  await p.click('#play')
  await p.waitForFunction(()=>window.results.length>0)
  console.log('decoded',await p.evaluate(()=>window.results))
  assert.equal(await p.evaluate(()=>window.results[0]),35)
  await p.waitForFunction(()=>performance.getEntriesByType('resource').some(e=>e.name.includes('/park-'))||!document.querySelector('#view').getContext('webgl2')?.getExtension('EXT_color_buffer_float'))
  if(mobile){
   assert(!requests.some(s=>s.startsWith('tier2048')||s.startsWith('tier4096')))
   const data=await p.evaluate(async()=>{
    const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const el=document.querySelector('#view')
    const pose=()=>[...eye.position.toArray(),eye.rotation.x,eye.rotation.y,eye.fov]
    const send=(type,id,x,y=200)=>el.dispatchEvent(new PointerEvent('pointer'+type,{pointerType:'touch',pointerId:id,clientX:x,clientY:y}))
    el.setPointerCapture=()=>{}
    const initial=pose()
    send('down',1,410);send('down',2,730);send('move',2,630);send('up',2,630)
    await frame()
    const second=pose()
    send('move',1,440);send('cancel',1,440);send('move',1,790)
    await frame()
    const turn=pose()
    document.querySelector('#pauseBtn').click()
    window.dispatchEvent(new Event('resize'))
    document.querySelector('#resume').click()
    await frame()
    return {initial,second,turn,resume:pose()}
   })
   console.log(data)
   assert.deepEqual(data.initial,data.second)
   assert(Math.abs(data.initial[4]-data.turn[4]-.141)<.0001)
   assert.deepEqual(data.turn,data.resume)
   const distance=await p.evaluate(async()=>{
    document.querySelector('#atlas').click()
    document.querySelector('[data-outdoor="3"]').click()
    const before=eye.position.clone()
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyW'}))
    const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    await next()
    const first=before.distanceTo(eye.position)
    window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyW'}))
    for(let i=0;i<32;i++)await next()
    return [first,before.distanceTo(eye.position)]
   })
   console.log('return distance',distance)
   assert(distance[0]<.6)
   const visit=async selector=>{
    await p.click('#atlas')
    if(selector.includes('annex')){
     if(!await p.locator('.annexList').evaluate(el=>el.open))await p.click('.annexList summary')
     assert.match(await p.innerText('.annexList'),/非现实模样/)
    }
    await p.click(selector)
   }
   const notice=()=>p.textContent('#notice')
   await visit('[data-stop="2"]')
   assert.doesNotMatch(await notice(),/非现实模样/)
   await p.keyboard.down('w')
   await p.waitForFunction(()=>eye.position.x < -19.65,null,{timeout:20000})
   await p.keyboard.up('w')
   assert.match(await notice(),/非现实模样/)
   await p.click('#pauseBtn')
   await p.click('#resume')
   assert.doesNotMatch(await notice(),/非现实模样/)
   await visit('[data-annex="1"]')
   assert.doesNotMatch(await notice(),/非现实模样/)
   await visit('[data-stop="0"]')
   await visit('[data-annex="3"]')
   assert.match(await notice(),/非现实模样/)
   console.log('PASS annex notice on foot and via map, no repeats inside')
   await p.click('#pauseBtn')
   await p.click('#graphicsBtn')
   await p.click('.qualityNote summary')
   assert.match(await p.innerText('.qualityNote'),/4K/)
   await p.click('.qualityNote summary')
   await p.click('[data-mode="high"]')
   await p.waitForFunction(()=>window.results.length===2)
   assert.equal(typeof await p.evaluate(()=>window.results[1]),'number')
   await p.waitForFunction(()=>document.querySelector('#qualityInfo').textContent.includes('KTX2'))
   console.log('upgrade',await p.textContent('#qualityInfo'))
   assert.equal(requests.filter(s=>s.startsWith('tier1024')).length,1)
   await p.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.includes('/day-')))
   await p.click('#applyGraphics')
   await p.waitForTimeout(300)
  }else{
   await p.waitForFunction(()=>document.pointerLockElement?.id==='view')
   const delta=await p.evaluate(async()=>{
    const q=eye.quaternion.clone()
    document.dispatchEvent(new MouseEvent('mousemove',{movementX:900,movementY:550}))
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    return q.angleTo(eye.quaternion)
   })
   assert(delta<.00001,'Unexpected view rotation after cursor warp')
  }
  assert.deepEqual(errors,[])
  await p.close()
 }
 console.log('PASS cold start, material streaming and camera controls')
}finally{
 await browser?.close()
 server.close()
}
