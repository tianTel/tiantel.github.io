import {mkdirSync} from 'node:fs'
mkdirSync('tests',{recursive:true})
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {pathToFileURL} from 'node:url'
import {mapHTML, stops, gateViews, climbs, westViews, interiors, annexViews} from './guide.js'
import {pitView,trackView} from './field-layout.js'
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',args:['--enable-gpu','--use-angle=d3d11']})
try{
 const p=await b.newPage({viewport:{width:1280,height:720}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push('Offline map requested '+r.url().slice(0,112))})
 await p.goto(pathToFileURL('dist/index.html').href)
 await p.click('#play')
 await p.keyboard.press('g')
 for(const [width,height] of [[320,568],[390,844],[844,390],[1366,768]]){
  await p.setViewportSize({width,height})
  await p.waitForTimeout(240)
  await p.click('.annexList summary')
  assert.equal(await p.locator('[data-annex]:visible').count(),annexViews.length)
  const ok=await p.evaluate(()=> {
   const panel=document.querySelector('#panel'), frame=document.querySelector('.mapFrame').getBoundingClientRect()
   return panel.scrollWidth<=panel.clientWidth+1&&[...document.querySelectorAll('.tag')].every(tag=>{
    const r=tag.getBoundingClientRect()
    return r.left>=frame.left-1&&r.right<=frame.right+1&&r.top>=frame.top-1&&r.bottom<=frame.bottom+1
   })
  })
  assert.ok(ok,'Map overflow '+width)
  if(width===390||width===1366)await p.screenshot({path:'tests/annex-map-'+width+'.jpg'})
  await p.click('.annexList summary')
  if(width===844)await p.screenshot({path:'tests/site-map-landscape.jpg'})
 }
 const names=await p.locator('.pin').evaluateAll(nodes=>nodes.map(n=>[n.getAttribute('aria-label'),document.querySelector('[data-'+n.dataset.pin+']').textContent]))
  assert.equal(names.length,19)
  assert.ok(names.some(([label,name])=>label==='前往小台阶'&&name==='门内小台阶'))
  assert.ok(names.some(([label,name])=>label==='前往宿舍方向'&&name==='宿舍楼方向'))
 for(const [i,[label,expected]] of names.entries()){
  await p.click(i%2?'#toPlan':'#toAir')
  const button=p.getByRole('button',{name:label,exact:true})
  if(i===0)await button.press('Enter')
  else await button.click()
  assert.ok(await p.isHidden('#shade'),label)
  assert.equal(await p.textContent('#notice'),expected,label)
  await p.keyboard.press('g')
 }
 await p.click('.annexList summary')
 for(const [index,[name]] of annexViews.entries()){
  await p.click('[data-annex="'+index+'"]')
  assert.equal(await p.textContent('#notice'),name)
  await p.keyboard.press('g')
  const title=await p.textContent('#panel h2')
  assert.ok(title.includes('综合楼')&&title.includes(name==='综合楼门厅'?'门厅':name==='卫生间'?'办公室外过道':name),[name,title].join(' '))
 }
 for(const [name,x,z,yaw,pitch,h] of [...stops,...gateViews,...climbs,...westViews,...interiors,...annexViews,pitView,trackView]){
  const markup=mapHTML(x,z,yaw,h||0)
  const hits=await p.evaluate(markup=>{
   document.querySelector('#content').innerHTML=markup
   const tags=Array.from(document.querySelectorAll('.pin'),el=>[el.textContent,el.querySelector('.tag').getBoundingClientRect()])
   return tags.flatMap(([a,r],i)=>tags.slice(i+1).filter(([b,s])=>Math.min(s.right,r.right)-Math.max(s.left,r.left)>.25&&Math.min(s.bottom,r.bottom)-Math.max(s.top,r.top)>.25).map(([b])=>a+' '+b))
  },markup)
  assert.deepEqual(hits,[],name)
 }
 assert.deepEqual(errors,[])
 console.log('Map checks passed. 19 links, '+annexViews.length+' indoor destinations, 4 viewport sizes, both map modes and offline operation.')
}finally{await b.close()}
