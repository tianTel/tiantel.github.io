import {mkdirSync} from 'node:fs'
mkdirSync('tests',{recursive:true})
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {build} from 'esbuild'
import {chromium} from 'playwright-core'
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',
 args:['--enable-gpu','--use-angle=d3d11','--disable-software-rasterizer']})
try{
 const page=await browser.newPage({viewport:{width:1280,height:760}})
 const errors=[]
 page.on('pageerror',e=>{console.log(e);errors.push(e.message)})
 page.on('console',m=>{if(m.type()==='error'){errors.push(m.text());console.log(m.text().slice(0,920))}})
 page.setDefaultTimeout(50000)
 const js=await build({stdin:{contents:fs.readFileSync('game.js','utf8')+`
 import {floors,entry,foot,turn as landingZ,axis,steps,run,rise,pitch as storeyHeight,pairX,officeEnd,washStart} from './annex-layout.js'
 import {laneZ,westJoin} from './gate-layout.js'
 window.inspectAnnex=(X,Z,Y,P,h)=>{
   x=X;z=Z;yaw=Y;pitch=P;walk=bob=stepOffset=0;land()
   groundY=map.height(x,z,h)
   clean=true;hud.hidden=true;$('tools').hidden=true
   move(0);animateWorld();renderer.render(scene,cam)
   return [groundY,map.allowed(x,z,groundY),renderer.info.render.calls]
 }
 window.testAnnex=()=>{
  let count=0
  const surfaces=scene.children.filter(mesh=>mesh.userData.annex&&mesh.material.name==='NS_Terrazzo')
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.5)
  function check(X,Z,H){
   if(!map.allowed(X,Z,H)||Math.abs(map.height(X,Z,H)-H)>.001)throw Error('Blocked '+[X,Z,H,map.height(X,Z,H)])
   ray.ray.origin.set(X,H+.25,Z)
   if(!ray.intersectObjects(surfaces,false).some(hit=>Math.abs(hit.point.y-H)<.003))throw Error('No matching support '+[X,Z,H])
   count++
  }
  for(const [i,h] of floors.entries()){
   check(axis,entry,h)
   if(i&&map.allowed(-19.74,entry,h))throw Error('Walked out an upper window')
   if(i===3)break
   const mid=h+steps*rise
   for(let j=0;j<steps;j++){
    const v=foot-run*(j+.5)
    check(axis-1,v,h+(j+1)*rise)
    check(axis+1,v,h+storeyHeight-j*rise)
    if(map.allowed(axis,v,h+(j+1)*rise))throw Error('Crossed a handrail')
   }
   check(axis,landingZ-.86,mid)
  }
  // Start outside, turn right inside the gate and round the end of the hedge.
  const route=[[0,-26,gateLevel],[0,laneZ,gateLevel],[westJoin-1.3,laneZ,0],
   [westJoin-1.3,entry,0],[-20.25,entry,floors[0]]]
  for(const [i,h] of floors.entries()){
   const aisle=[[-23.05,entry,h],[-23.05,-4.28,h],[-21.4,-4.28,h],[-23.05,-4.28,h],[-23.05,1.34,h],[-21.4,1.34,h],[-23.05,1.34,h],[-23.05,3.37,h]]
   if(i===1||i===2){
    // Cross the office from the first doorway to the second, past the tea table.
    aisle.splice(3,3,[-21.4,-1.04,h],[-21.83,-1.04,h],[-21.83,1.34,h])
   }
   if(i===0)aisle.push([axis,3.37,h],[axis,10.47,h])
   if(i===1)aisle.push([axis,3.37,h],[axis-1.6,3.37,h],[axis-1.6,11.3,h],[axis,11.3,h])
   if(i>=2){
    const level=i===2?6.4:9.92
    const mid=(officeEnd+washStart)/2
    aisle.push([-23.05,mid,h],[pairX,mid,h],[pairX,officeEnd-.5,h],[-21.41,8.14,h],
     [-21.41,3.19,h],[-21.41,8.14,h],[pairX,8.14,h],[pairX,washStart+.83,h],[pairX,mid,h],
     [-23.05,mid,h],[-23.05,14.42,h],[axis,14.42,h],[axis,20.95,level],[-9,20.95,level])
   }
   route.push(...aisle,...aisle.slice(0,-1).reverse())
   if(i===3)break
   route.push([axis-1,entry,h],[axis-1,landingZ-.86,h+storeyHeight/2],[axis+1,landingZ-.86,h+storeyHeight/2],[axis+1,entry,floors[i+1]])
  }
  x=route[0][0];z=route[0][1];groundY=map.height(x,z);land();keys.clear()
  const path=[...route,...route.slice(0,-1).reverse()]
  for(const [X,Z,H] of path){
   const length=Math.hypot(X-x,Z-z)
   if(length){
    yaw=Math.atan2(x-X,z-Z);keys.add('KeyW')
    const n=Math.ceil(length/.17)
    for(let j=0;j<n;j++)move(length/n/3.4)
    keys.clear()
   }
   if(Math.hypot(x-X,z-Z,groundY-H)>.01)throw Error('Stopped at '+[x,z,groundY]+' on way to '+[X,Z,H])
  }
  return [count,path.length,x,z,groundY]
 }
 `,resolveDir:process.cwd()},bundle:true,loader:{'.jpg':'dataurl','.webp':'dataurl'},write:false})
 const html=fs.readFileSync('dist/index.html','utf8')
 const prefix=html.slice(0,html.indexOf(';\n',html.indexOf('window.PHOTOS='))+1)
 await page.setContent(prefix+'\n'+js.outputFiles[0].text.replace(/<\/script/ig,'<\\/script')+'</script></body></html>')
 await page.waitForFunction(()=>!document.getElementById('play').disabled||document.querySelector('main p').textContent.includes('WebGL'))
 assert.deepEqual(errors,[])
 await page.click('#play')
 
 const views=[
  ['outside',-10.62,-8.36,1.57,.16,0],
  ['entry',-18.87,-8.35,1.18,-.075,.14],
  ['hall',-20.62,-7.51,.678,-.09,.14],
  ['stairs',-22.84,-9.24,0,.148,.14],
  ['corridor',-23.04,-7.38,-3.045,-.07,.14],
  ['reading',-21.64,-4.315,-3.05,-.18,.14],
  ['media',-21.76,3.4,Math.PI,-.102,.14],
  ['meeting',-21.8,3.38,Math.PI,-.145,3.35],
  ['principal',-21.64,-4.28,-3.05,-.18,3.35],
  ['director',-21.64,-4.28,-3.05,-.18,6.56],
  ['staff',-21.05,8.26,0,-.16,6.56],
  ['opposite',-23.43,9.66,-1.57,.122,6.56],
  ['wash',-21.05,10.02,Math.PI,-.15,6.56],
  ['link',-21.8,14,Math.PI,-.046,6.56],
  ['small',-21.5,-4.27,-3.03,-.16,9.77],
  ['staff4',-21.39,7.94,-.116,-.205,9.77],
  ['link4',-21.8,15.13,Math.PI,-.063,9.77],
  ['return',-22.99,-8.35,-1.57,-.08,.14]
 ]
 for(const [key,...pose] of views){
  const result=await page.evaluate(p=>window.inspectAnnex(...p),pose)
  console.log(key,result)
  assert.ok(result[1]&&Math.abs(result[0]-pose.at(-1))<.01)
  await page.screenshot({path:'tests/annex-'+key+'.jpg',quality:94})
 }
 console.log('Geometry samples, walk and return',await page.evaluate(()=>window.testAnnex()))
 assert.deepEqual(errors,[])
}finally{await browser.close()}


