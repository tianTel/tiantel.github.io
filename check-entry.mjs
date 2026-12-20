import {mkdirSync} from 'node:fs'
mkdirSync('tests',{recursive:true})
import fs from 'node:fs'
import assert from 'node:assert/strict'
import {chromium} from 'playwright-core'
import {build} from 'esbuild'
import {photoViews} from './guide.js'
import {details} from './photo-poses.mjs'

// Walkability alone missed the old notice case. Check the rendered doorway
// independently, including the area that a broad sign would cover at eye level.
const probe=`
 import {STAIR_CENTERS,stairs} from './stair-layout.js'
 window.entryView=([eye,target,angle])=>{
  clean=true;hud.hidden=true;$('tools').hidden=true
  x=eye[0];z=eye[2];walk=bob=stepOffset=0;land()
  groundY=map.height(x,z,eye[1]-1.68)
  outdoorPose={eye,fov:angle}
  const d=new T.Vector3(...target).sub(new T.Vector3(...eye))
  yaw=Math.atan2(-d.x,-d.z);pitch=Math.atan2(d.y,Math.hypot(d.x,d.z))
  move(0);animateWorld();renderer.render(scene,cam)
 }
 window.testEntry=()=>{
  const {wellHalf,first,second,third,end,turn}=stairs
  const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,1),0,1.4)
  scene.updateMatrixWorld(true)
  const occluders=scene.children.filter(m=>m.isMesh&&m.matrixAutoUpdate===false)
  const blocked=[]
  let samples=0,walks=0
  for(const cx of STAIR_CENTERS){
   const box=new T.Box3(new T.Vector3(cx-wellHalf,first,21.1),new T.Vector3(cx+wellHalf,first+2.56,22.5))
   const local=occluders.filter(m=>box.intersectsBox(new T.Box3().setFromObject(m)))
   for(let i=-5;i<=5;i++)for(const height of [.28,1.1,1.68,2.15,2.54]){
    const X=cx+i*(wellHalf-.32)/5
    ray.ray.origin.set(X,first+height,21.1)
    if(ray.intersectObjects(local,false).length)blocked.push([X,height])
    samples++
   }
   outdoorPose=null;keys.clear()
   const route=[[cx-1,17,first],[cx-1,turn+.84,stairs.lowLanding],
    [cx+1,turn+.84,stairs.lowLanding],[cx+1,end-.8,second],[cx-1,end-.8,second],
    [cx-1,turn+.84,stairs.landing],[cx+1,turn+.84,stairs.landing],[cx+1,21,third]]
   for(const speed of [3.4,6.35]){
    x=route[0][0];z=route[0][1];groundY=first;land()
    if(speed>4)keys.add('ShiftLeft')
    for(const [X,Z,H] of [...route.slice(1),...route.slice(0,-1).reverse()]){
     const d=Math.hypot(x-X,z-Z),n=Math.ceil(d/.19)
     yaw=Math.atan2(x-X,z-Z);keys.add('KeyW')
     for(let j=0;j<n;j++)move(d/n/speed)
     keys.delete('KeyW')
     if(Math.hypot(x-X,z-Z,groundY-H)>.01)throw Error('Blocked '+[x,z,groundY]+' to '+[X,Z,H])
    }
    keys.clear();walks++
   }
  }
  for(const {eye:[a,b,c]} of ${JSON.stringify(photoViews)}){
   const y=map.height(a,c)
   if(!map.allowed(a,c,y,y+1.9))throw Error('Blocked view '+[a,b,c])
  }
  for(let u=-27;u<-14;u+=.07){
   if(!map.allowed(u,17.65,2.88))throw Error('Arcade crossing blocked '+u)
  }
  for(let i=0;i<3;i++){
   const z=17.04-.32*i,y=map.height(-21.8,z,2.88)
   if(!map.allowed(-21.8,z,y)||Math.abs(y-(2.88+.47*(i+1)/3))>.001)throw Error('Arcade step '+[i,y])
  }
  x=-27;z=17.65;groundY=2.88;land();keys.clear()
  for(const [X,Z,H] of [[-21.8,17.65,2.88],[-21.8,16.41,3.35],[-21.8,17.65,2.88],[-14,17.65,2.88]]){
   const len=Math.hypot(X-x,Z-z),n=Math.ceil(len/.13)
   yaw=Math.atan2(x-X,z-Z);keys.add('KeyW')
   for(let i=0;i<n;i++)move(len/n/3.4)
   keys.clear()
   if(Math.hypot(x-X,z-Z,groundY-H)>.01)throw Error('Arcade route '+[x,z,groundY]+' to '+[X,Z,H])
  }
  return {samples,walks,blocked}
 }
`
const {outputFiles}=await build({stdin:{contents:fs.readFileSync('game.js','utf8')+probe,resolveDir:process.cwd()},
 bundle:true,loader:{'.jpg':'dataurl','.webp':'dataurl'},write:false})
const html=fs.readFileSync('dist/index.html','utf8')
const prefix=html.slice(0,html.indexOf(';\n',html.indexOf('window.PHOTOS='))+1)
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||'C:/Program Files/Google/Chrome/Application/chrome.exe',
 args:['--enable-gpu','--use-angle=d3d11']})
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('console',msg=>{if(msg.type()==='error')errors.push(msg.text().slice(0,200))})
 await p.setContent(prefix+'\n'+outputFiles[0].text.replace(/<\/script/ig,'<\\/script')+'</script></body></html>')
 await p.waitForFunction(()=>!document.getElementById('play').disabled)
 await p.click('#play')
 const views=details
 for(const [id,...args] of views){
  await p.evaluate(args=>window.entryView(args),args)
  await p.screenshot({path:'tests/entry-'+id+'.jpg',quality:93})
 }
 assert.deepEqual(errors,[])
 const {samples,walks,blocked}=await p.evaluate(()=>window.testEntry())
 console.log(samples+' sightlines, '+blocked.length+' obstructions, '+walks+' round trips')
 assert.deepEqual(blocked,[])
}finally{await browser.close()}
