import {mkdirSync} from 'node:fs'
mkdirSync('tests',{recursive:true})
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-gpu','--use-angle=d3d11']})
const p=await b.newPage({offline:true,viewport:{width:1440,height:900}})
p.setDefaultTimeout(90000)
const errors=[]
p.on('pageerror',e=>{errors.push(e.message);console.error(e.stack.slice(0,680))})
p.on('console',m=>{
 if(m.type()==='error'||/GL_INVALID|THREE.WebGLProgram|INVALID_OPERATION|feedback loop/i.test(m.text())){
  if(errors.length<4)console.error(m.text().slice(0,1400))
  errors.push(m.text().slice(0,150))
 }
})
p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
const key='summerWalk_climate_v1'
try{
 await p.addInitScript(key=>{
  localStorage.setItem(key,JSON.stringify({mode:'fixed',minute:720,weather:'clear',amount:.85}))
  localStorage.setItem('summerWalk_graphics','ultra')
 },key)
 const start=Date.now()
 await p.goto(pathToFileURL('dist/index.html').href)
 await p.click('#play')
 console.log('ready',Date.now()-start)
 const view=async (id,pin,time=720,weather='clear',delay=550)=>{
  await p.keyboard.press('g')
  await p.evaluate(sel=>document.querySelector('[data-'+sel+']').click(),pin)
  await p.keyboard.press('t')
  await p.evaluate(([t,w])=>{
   document.getElementById('timeSlider').value=t
   document.getElementById('timeSlider').dispatchEvent(new Event('input'))
   document.querySelector('[data-sky='+w+']').click()
   document.getElementById('timeDone').click()
  },[time,weather])
  await p.keyboard.press('h')
  await p.waitForTimeout(delay)
  const photo=await p.evaluate(()=>({
   w:view.width,e:view.getContext('webgl2').getError(),hidden:document.getElementById('hud').hidden,
   time:document.getElementById('climate').textContent
  }))
  console.log(id,JSON.stringify(photo))
  assert.equal(photo.w,2304)
  assert.equal(photo.e,0)
  assert.equal(photo.hidden,true)
  await p.screenshot({path:'tests/weather-'+id+'.jpg',quality:94})
 }
 const wanted=process.argv.slice(2)
 for(const args of [
  ['noon','stop="3"'],['dawn','outdoor="4"',360],['sunset','outdoor="8"',1110],
  ['evening','stop="3"',1110],['evening2','outdoor="6"',1136],
  ['night','stop="3"',1290],['star','outdoor="8"',1380],
  ['lights','outdoor="4"',1290],
  ['rain','outdoor="6"',720,'rain',3300],
  ['shower','stop="3"',720,'rain'],['field','outdoor="8"',800,'rain'],
  ['slope','outdoor="7"',660,'rain'],['night-rain','outdoor="6"',1320,'rain'],
  ['gate-rain','stop="0"',1280,'rain'],['annex','stop="2"',1290,'rain'],
  ['porch','outdoor="5"',720,'rain'],['indoor','room="0"',1290,'rain'],
  ['office','annex="3"',1240,'rain'],['drying','outdoor="6"',1100,'clear',1750]
 ]){
  if(!wanted.length||wanted.includes(args[0]))await view(...args)
 }
 assert.deepEqual(errors,[])
}finally{await b.close()}
