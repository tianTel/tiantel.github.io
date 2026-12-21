import {steps as westSteps,head as westHead} from './west-layout.js'
import {gateLevel,gateZ,turnZ,onGateSteps} from './gate-layout.js'
import {inAnnex,onPorch} from './annex-layout.js'
import {fieldXYZ,fieldXZ,pitView,trackView} from './field-layout.js'
import {loadSlope} from './slope.js'
import {parkLight} from './daylight.js'
import {mapHTML,stops,gateViews,climbs,interiors,annexViews,bookViews,westViews,benchView,outdoorViews} from './guide.js'
import * as T from 'three'
import {world} from './world.js'
import {createGraphics} from './graphics.js'
import {createSound} from './sound.js'
import {campusTime} from './campus-time.js'
import {weatherTextures} from './atmosphere.js'
import {createWeather} from './weather.js'

const $=id=>document.getElementById(id)
const icon=id=>'<svg><use href="#'+id+'"/></svg>'
const names=window.CAMPUS_VIEWS
if(!window.CAMPUS_STREAM){
 $('coverImg').src=window.PHOTOS[0]
 document.querySelectorAll('#original img').forEach((el,i)=>el.src=window.PHOTOS[i])
}
const view=$('view'),hud=$('hud'),keys=new Set(),audio=createSound()
const clock=campusTime()
let weather,weatherElapsed=0,refreshTime
window.addEventListener('pagehide',clock.save)
const touch=matchMedia('(pointer:coarse)').matches
document.body.classList.toggle('touch',touch)
let graphics,scene,cam,renderer,map,slopeDetail,playing=false,started=false,page='',silent=false
const goals=[
 {name:'中央花坛',pos:new T.Vector3(0,1.17,0),max:15.5,hint:'广场中央'},
 {name:'羽毛球网',pos:new T.Vector3(11.45,1.23,1),max:9,hint:'上小台阶后的左前方'},
 {name:'综合楼',pos:new T.Vector3(-17.46,4.13,-8.35),max:13.5,hint:'进校门后的右侧'},
 {name:'校园大门',pos:new T.Vector3(0,5.66+gateLevel,gateZ),max:14,hint:'校名牌下方'},
 {name:'教学楼',pos:new T.Vector3(0,10.24,19.3),max:31,hint:'从前院望向大台阶'},
 {name:'停车长廊',pos:new T.Vector3(36.6,2.42,-8.55),max:15,hint:'进校门左转，沿宿舍楼方向走'},
 {name:'林荫道',pos:new T.Vector3(15,7.48,43),max:18,hint:'坡顶右侧，沿草坪林荫道走'},
 {name:'蓝色篮架',pos:new T.Vector3(...fieldXYZ(51.2,9.54,43)),max:17,hint:'沿树荫弯坡上行，坡顶左转'},
 {name:'红色跑道',pos:new T.Vector3(...fieldXYZ(39,6.51,27.2)),max:19,hint:'沿直道望向跳远沙坑'},
 {name:'升旗台',pos:new T.Vector3(...fieldXYZ(80,10.16,22.9)),max:22,hint:'两块球场之间，面向旗杆'}
]
const storage='summerWalk_0628_'
let persistent=true
goals.forEach((g,i)=>{
 g.el=document.createElement('div');$('markers').append(g.el)
 try{g.image=localStorage.getItem(storage+i)}catch{persistent=false}
})
const score=()=>goals.filter(g=>g.image).length
function updateScore(){$('score').textContent=score()+' / 10'}
let [,x,z,yaw,pitch]=stops[0]
let bob=0,walk=0,age=0,target=null,closest=null,freeShot
let prev=0,drag,joystick,stickX=0,stickY=0,noticeTimer,finishTimer,nextShot=0,clean=false
const clamp=T.MathUtils.clamp
const jumpButton=$('jump'),gravity=9.81
let airborneY=null,verticalSpeed=0,groundY=gateLevel,stepOffset=0
function land(){
 airborneY=null;verticalSpeed=0;jumpButton.disabled=false
}
function jump(){
 if(!playing||airborneY!==null)return
 airborneY=groundY;stepOffset=0;verticalSpeed=3.8;bob=0;jumpButton.disabled=true
}
let readingDesk=false,outdoorPose=null,returnView=null,snapLens=true
function relocate(){returnView=null;snapLens=true;clearControls()}
function reset(){
 relocate()
 readingDesk=false;outdoorPose=null
 x=0;z=14.52;pitch=-.206;yaw=0;bob=walk=0
 groundY=map.height(x,z);stepOffset=0;land()
}
let aerialView=Boolean(window.CAMPUS_AERIAL)
function atlas(){
 show('map',mapHTML(x,z,yaw,groundY,outdoorPose),'mapPanel')
 const frame=document.querySelector('.mapFrame')
 function switchMap(air){
  aerialView=air
  frame.classList.toggle('aerial',air)
  if(air&&!$('airPhoto').hasAttribute('href'))$('airPhoto').setAttribute('href',window.CAMPUS_AERIAL)
  $('toPlan').setAttribute('aria-pressed',String(!air))
  $('toAir').setAttribute('aria-pressed',String(air))
 }
 if(!window.CAMPUS_AERIAL)frame.querySelector('.mapModes').hidden=true
 $('toPlan').onclick=()=>switchMap(false)
 $('toAir').onclick=()=>switchMap(true)
 switchMap(aerialView)
 for(const pin of frame.querySelectorAll('[data-pin]')){
  pin.onclick=()=>document.querySelector('[data-'+pin.dataset.pin+']').click()
  pin.onkeydown=e=>{
   if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();pin.onclick()}
  }
 }
 const order=[3,0,2,4,1,5,6,7,8,9]
 document.querySelectorAll('[data-stop]').forEach(b=>{
  if(goals[order[b.dataset.stop]].image)b.classList.add('visited')
 })
 $('deskMenu').onclick=()=>{
  $('deskChoices').hidden=!$('deskChoices').hidden
  $('deskMenu').setAttribute('aria-expanded',String(!$('deskChoices').hidden))
  if(!$('deskChoices').hidden)$('deskChoices').scrollIntoView({block:'nearest'})
 }
 document.querySelectorAll('[data-outdoor]').forEach(b=>b.onclick=()=>{
  relocate()
  readingDesk=false
  outdoorPose=outdoorViews[Number(b.dataset.outdoor)]
  const {eye,target}=outdoorPose
  x=eye[0];z=eye[2];groundY=map.height(x,z)
  const dx=target[0]-x,dz=target[2]-z
  yaw=Math.atan2(-dx,-dz);pitch=Math.atan2(target[1]-eye[1],Math.hypot(dx,dz))
  walk=bob=stepOffset=0;land()
  start();toast(outdoorPose.name+' · 移动或跳跃恢复正常视角',1600)
 })
 document.querySelectorAll('[data-desk],[data-art]').forEach(b=>b.onclick=()=>{
  relocate()
  outdoorPose=null
  if(b.hasAttribute('data-art')){
   x=4.91;z=27;groundY=map.height(x,z,6.4)
   yaw=-Math.PI/2;pitch=-.61;walk=bob=stepOffset=0
   land();readingDesk='art'
  }else inspectDesk(Number(b.dataset.desk))
  start()
  toast('移动或跳跃可回到过道',1250)
 })
 document.querySelectorAll('[data-stop],[data-gate],[data-climb],[data-room],[data-field],[data-west],[data-garden],[data-bend],[data-annex]').forEach(b=>b.onclick=()=>{
  const [name,X,Z,Y,P,storey]=b.hasAttribute('data-annex')?annexViews[Number(b.dataset.annex)]:b.hasAttribute('data-gate')?gateViews[Number(b.dataset.gate)]:
   b.hasAttribute('data-bend')?trackView:b.hasAttribute('data-garden')?benchView:b.hasAttribute('data-west')?westViews[Number(b.dataset.west)]:b.hasAttribute('data-field')?pitView:
   b.hasAttribute('data-room')?interiors[Number(b.dataset.room)]:b.hasAttribute('data-climb')?climbs[Number(b.dataset.climb)]:stops[Number(b.dataset.stop)]
  const ox=x,oz=z
  relocate()
  readingDesk=false;outdoorPose=null
  x=X;z=Z;yaw=Y;pitch=P;walk=bob=0
  groundY=map.height(x,z,storey);stepOffset=0
  land()
  start();locationNotice(ox,oz,name)
 })
}
$('atlas').onclick=atlas
function resize(){
 if(!renderer||!cam)return
 cam.aspect=Math.max(1,innerWidth)/Math.max(1,innerHeight)
 cam.updateProjectionMatrix()
 graphics.resize()
}
window.addEventListener('resize',resize)
const annexNotice='综合楼室内 · 非现实模样'
function locationNotice(ox,oz,destination){
 const inside=inAnnex(x,z)
 if(inside&&!inAnnex(ox,oz)){
  toast(annexNotice,4200)
 }else if(destination){
  toast(destination,1100)
 }else if(!inside&&inAnnex(ox,oz)&&$('notice').textContent===annexNotice){
  clearTimeout(noticeTimer)
  $('notice').textContent=''
 }
}
function toast(msg,delay=2200){
 clearTimeout(noticeTimer);$('notice').textContent=msg
 noticeTimer=setTimeout(()=>$('notice').textContent='',delay)
}
function clearControls(){
 keys.clear();drag=joystick=null;stickX=stickY=0
 $('stick').firstElementChild.style.transform=''
}
function pause(){
 clock.save()
 clearTimeout(finishTimer);clearTimeout(noticeTimer);$('notice').textContent=''
 playing=false;audio.setActive(false);clearControls()
 document.exitPointerLock?.()
 hud.hidden=true;$('pauseBtn').hidden=true
}
let streaming=false,skyMaps,skyUpgrade
function refreshSky(){
 if(!window.CAMPUS_STREAM||skyUpgrade||!['high','ultra'].includes(graphics.quality))return
 skyUpgrade=weatherTextures(renderer,window.CAMPUS_STREAM.sky).then(maps=>{
  for(const [key,map] of Object.entries(maps)){
   skyMaps[key].value.dispose()
   skyMaps[key].value=map.value
  }
 }).catch(e=>{skyUpgrade=null;console.warn('保留基础天空',e)})
}
async function streamDetail(){
 await graphics.materials.select(graphics.quality)
 refreshSky()
 if(!renderer.capabilities.isWebGL2||!renderer.extensions.has('EXT_color_buffer_float'))return
 try{
  window.CAMPUS_PBR.park=await window.CAMPUS_STREAM.environment()
  graphics.hdr=parkLight(scene,renderer)
 }catch(e){console.warn('使用基础环境光',e)}
}
function start(){
 if(window.CAMPUS_STREAM&&!streaming){streaming=true;setTimeout(streamDetail,300)}
 clock.tick(0);clock.save()
 $('shade').classList.remove('live')
 started=true;playing=true;page='';clean=false;hud.hidden=false
 $('cover').hidden=true;$('pauseBtn').hidden=false;$('shade').hidden=true;$('tools').hidden=false
 $('content').replaceChildren()
 document.activeElement?.blur()
 updateScore()
 audio.setEnabled(!silent);audio.setActive(true)
 if(!touch){
  try{view.requestPointerLock?.()?.catch(()=>{})}catch{}
 }
 graphics.reset();move(0);animateWorld();focus();renderer.render(scene,cam);prev=performance.now()
 if(age===0)toast(score()===goals.length?'留影已集齐，可自由拍照保存':touch?'左手移动，右手转向，点地图可选地点':'按 W 走进校园，按 G 查看地图或切换地点',3600)
}
function home(){
 pause();started=false;page='';$('cover').hidden=false;$('shade').hidden=true
 $('tools').hidden=false;age=0
 if(!map)return
 reset()
 ;[,x,z,yaw,pitch]=stops[0]
 groundY=map.height(x,z)
}
function show(name,html,style=''){
 pause();page=name;$('panel').className=style;$('shade').hidden=false
 $('shade').classList.toggle('live',name==='time')
 $('content').innerHTML=html;$('panel').scrollTop=0
}
function back(){
 if(page==='detail')return album()
 if(page==='originals'&&started)return album()
 if(page==='guide'&&started)return menu()
 if(page==='clear'||page==='graphics')return menu()
 if(started)start()
 else home()
}
function menu(){
 show('menu','<h2>漫游暂停</h2><p>已收集 '+score()+' / 10 处风景</p><button class="gold" id="resume">继续漫游 '+icon('arrow')+'</button><button class="secondary" id="mapBtn">校园导览</button><button class="secondary" id="albumBtn">夏日相册</button><button class="secondary" id="graphicsBtn">画面设置</button><button class="secondary" id="guideBtn">操作指南</button><button class="secondary" id="returnBtn">回到台阶</button><button id="homeBtn">返回首页</button>','paused')
 $('graphicsBtn').onclick=graphicsMenu
 const timeMenu=document.createElement('button')
 timeMenu.id='timeMenu';timeMenu.className='secondary'
 timeMenu.textContent='时间与天气'
 $('graphicsBtn').before(timeMenu)
 timeMenu.onclick=openTime
 $('mapBtn').onclick=atlas;$('resume').onclick=start;$('albumBtn').onclick=()=>album();$('guideBtn').onclick=guide
 $('returnBtn').onclick=()=>{reset();start()};$('homeBtn').onclick=home
 const row=document.createElement('div');row.className='actions quick'
 row.innerHTML='<button id="soundMenu"></button>'+(document.fullscreenEnabled?'<button id="fullMenu">'+icon('full')+'切换全屏</button>':'')
 $('content').append(row)
 const label=()=>$('soundMenu').innerHTML=icon(silent?'mute':'volume')+(silent?'开启声音':'关闭声音')
 label();$('soundMenu').onclick=()=>{$('audio').click();label()}
 if($('fullMenu'))$('fullMenu').onclick=()=>$('fs').click()
}
function openTime(){
 const panel=clock.controls(start)
 show('time',panel.html,'timePanel')
 refreshTime=panel.bind()
 prev=performance.now()
}
$('climate').onclick=openTime
const qualityNote=window.CAMPUS_STREAM
 ? '<details class="qualityNote"><summary>画质说明 · 为什么刚进入时有点模糊？</summary><p>进入校园后会继续加载高清材质。部分贴图经过压缩，近看时细节会少一些。自动模式下，手机通常使用 1K 材质，电脑通常使用 2K 材质。</p><p>在「暂停 → 画面设置」选择「精细」或「极致」，支持的设备最高可加载 4K 材质和原版天空。离线版保留原始模型和完整贴图。</p></details>'
 : '<details class="qualityNote"><summary>离线版画质说明</summary><p>离线版包含原始模型和完整贴图，无需联网加载。实际显示的细节取决于画质档位和设备性能。</p></details>'
function graphicsMenu(){
 const info={
  auto:'根据帧率调节分辨率，保留近处的枝叶和建筑细节。',
  ultra:'高分辨率实时倒影、密集雨丝与双层涟漪，保留最远树冠、立体草叶和精细阴影。建议使用高性能独立显卡。',
  high:'开启实时地面倒影，细化远处树木与阴影，提高渲染分辨率，适合近看和拍照。',
  balanced:'按屏幕分辨率渲染，兼顾细节与流畅度，适合日常漫游。',
  low:'降低渲染分辨率，提前简化远处的树木，适合手机。'
 }
 const buttons=Object.entries(graphics.modes).map(([id,label])=>'<button data-mode="'+id+'">'+label+'</button>').join('')
 show('graphics','<h2>画面设置</h2><div class="device"><b>'+graphics.api+'</b><span id="adapter"></span>'+
  (graphics.software?'<small>当前为软件渲染。请在浏览器设置里启用图形加速，并重启浏览器。</small>':'')+
  '</div><div id="quality" role="group" aria-label="画质">'+buttons+'</div><p id="qualityInfo"></p>'+qualityNote+
  '<label id="statToggle">显示性能数据'+(touch?'':'　V')+'<input id="statBox" type="checkbox"></label><button class="gold" id="applyGraphics">继续漫游</button>')
 $('adapter').textContent=graphics.device
 const modes=document.querySelectorAll('[data-mode]')
 function refresh(){
  for(const b of modes)b.setAttribute('aria-pressed',String(b.dataset.mode===graphics.mode))
  const shadow=graphics.shadowSize()/1024
  const state=document.createElement('strong')
  state.textContent=graphics.materials.label+' · '+shadow+'K 阴影'+(graphics.hdr?' · HDR 环境光':'')
  $('qualityInfo').replaceChildren(state,info[graphics.quality])
 }
 for(const b of modes)b.onclick=async()=>{
  const applied=graphics.select(b.dataset.mode)
  refresh()
  await applied
  refreshSky()
  if(page==='graphics')refresh()
 }
 $('statBox').checked=!$('performance').hidden
 $('statBox').onchange=graphics.toggle
 $('applyGraphics').onclick=start
 refresh()
}
function guide(){
 const rows=touch?[['左侧摇杆','移动'],['右侧滑动','转动视角'],['向上箭头','跳跃'],['相机按钮','拍照'],['左上角','相册与地图']]:[['W A S D','前后左右移动'],['鼠标 / 方向键','转动视角'],['Shift','按住奔跑'],['空格','跳跃'],['F / 鼠标左键','拍照'],['G','校园导览与快速前往'],['M / H','相册 / 隐藏界面'],['V','显示或隐藏性能数据'],['R / Esc','回到台阶 / 暂停']]
 show('guide','<h2>操作指南</h2><p>走近金色相机标记，对准景物，等取景框亮起再拍照。十张照片可在相册里查看和保存。</p>'+rows.map(([a,b])=>'<div class="row"><b>'+a+'</b>'+b+'</div>').join('')+(touch?'':'<p>如果鼠标没有锁定，可按住左键拖动视角。</p>')+'<button class="gold" id="ok">知道了</button>')
 const tip=document.createElement('div')
 tip.className='row'
 tip.innerHTML='<b>'+(touch?'左上角时钟':'T')+'</b>时间与天气'
 $('ok').before(tip)
 tip.insertAdjacentHTML('afterend',qualityNote)
 const legal=document.createElement('details')
 legal.className='licenses'
 legal.innerHTML='<summary>开源许可与素材来源 · GPL-3.0-only</summary><pre></pre>'
 legal.querySelector('pre').textContent=$('legalInfo').textContent
 const archive=document.querySelector('link[rel="alternate"][type="application/zip"]')
 if(archive){
  const link=document.createElement('a')
  link.href=archive.href
  link.textContent='下载此版本源码（ZIP）'
  link.style.color='inherit'
  legal.querySelector('summary').after(link)
 }
 $('ok').after(legal)
 $('ok').onclick=back
}
function detail(i,isOrig=false){
 const name=isOrig?names[i]+'　'+(i+1)+' / '+names.length:goals[i].name
 show(isOrig?'originals':'detail','<h2>'+name+'</h2><img id="big" alt="'+name+'"><div class="actions"><button id="prev" class="secondary">上一张</button><a class="gold" id="save">保存照片</a><button id="next" class="secondary">下一张</button></div>','large')
 $('big').src=$('save').href=isOrig?window.PHOTOS[i]:goals[i].image
 $('save').download='那年夏天-'+(isOrig?names[i]:name)+'.jpg'
 const set=isOrig?names.map((_,k)=>k):goals.map((g,k)=>g.image?k:-1).filter(j=>j>=0)
 for(const [id,dir] of [['prev',-1],['next',1]]){
  $(id).hidden=set.length===1
  $(id).onclick=()=>detail(set[(set.indexOf(i)+dir+set.length)%set.length],isOrig)
 }
}
function album(end=false){
 show('album','<h2>'+(end?'留影完成！':'夏日相册　'+score()+' / 10')+'</h2><p>'+(end?'十处风景已集齐，可继续漫游拍照。':'')+'点击照片可以放大或保存。'+(persistent?'':'本次进度仅在当前页面保留。')+'</p><div id="gallery"></div><div class="actions" id="albumActions"><button class="secondary" id="origBtn">校园光影</button><button class="gold" id="resume">继续漫游</button>'+(score()?'<button id="clearBtn">重拍任务</button>':'')+'</div>','album')
 goals.forEach((g,i)=>{
  const e=document.createElement(g.image?'button':'div')
  e.innerHTML=g.image?'<img alt="">'+g.name:'<span class="empty">'+icon('camera')+'</span>'+g.name+' <small>'+g.hint+'</small>'
  if(g.image){e.firstChild.src=g.image;e.onclick=()=>detail(i)}
  $('gallery').append(e)
 })
 $('origBtn').onclick=()=>detail(0,true);$('resume').onclick=start
 if(score())$('clearBtn').onclick=()=>{
  show('clear','<h2>重新收集照片？</h2><p>游戏相册中的留影会被清空。请先保存想保留的照片。预设的校园光影不受影响。</p><button class="gold" id="cancel">返回相册</button><button id="clearAll">清空并重拍</button>')
  $('cancel').onclick=()=>album()
  $('clearAll').onclick=()=>{
   goals.forEach((g,i)=>{g.image=null;try{localStorage.removeItem(storage+i)}catch{}});reset();start()
  }
 }
}
$('original').onclick=()=>detail(0,true)
$('close').onclick=back;$('shade').onclick=e=>{if(e.target===$('shade'))back()}
$('guide').onclick=guide;$('play').disabled=true;$('play').onclick=start
$('pauseBtn').onclick=menu;$('collection').onclick=()=>album()
$('audio').onclick=()=>{
 silent=!silent;audio.setEnabled(!silent);audio.setActive(playing)
 $('audio').innerHTML=icon(silent?'mute':'volume');$('audio').blur()
}
$('fs').hidden=!document.fullscreenEnabled
$('fs').onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>{});$('fs').blur()}
let lockChanged=0
document.addEventListener('pointerlockchange',()=>{
 lockChanged=performance.now();drag=null
 if(!document.pointerLockElement&&playing)menu()
})
window.addEventListener('blur',()=>{if(playing)menu()})
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey)return
 const code=e.code
 if(!playing){
  if(e.repeat)return
  if(code==='Escape'&&page)back()
  else if((code==='KeyM'&&page==='album')||(code==='KeyG'&&page==='map')||(code==='KeyT'&&page==='time'))back()
  else if(code==='Enter'&&!page&&!$('play').disabled&&document.activeElement===document.body)$('play').click()
  else if((page==='detail'||page==='originals')&&code.startsWith('Arrow'))$(code==='ArrowLeft'?'prev':'next').click()
  return
 }
 if(code.startsWith('Arrow')||code==='Space')e.preventDefault()
 keys.add(code)
 if(e.repeat)return
 if(code==='KeyR')reset()
 if(code==='Space')jump()
 if(code==='KeyF')capture()
 if(code==='KeyM')album()
 if(code==='KeyG')atlas()
 if(code==='KeyT')openTime()
 if(code==='KeyV')graphics.toggle()
 if(code==='KeyH'){clean=!clean;hud.hidden=clean;$('tools').hidden=clean}
 if(code==='Escape'||code==='KeyP')menu()
})
window.addEventListener('keyup',e=>keys.delete(e.code))
function turn(dx,dy,s=.0023){if(readingDesk)return;yaw-=dx*s;pitch=clamp(pitch-dy*s,-1.38,1.38)}
view.onpointerdown=e=>{
 if(!playing||e.button!==0)return
 if(document.pointerLockElement){capture();return}
 if(drag)return
 drag={id:e.pointerId,x:e.clientX,y:e.clientY,d:0}
 view.setPointerCapture(e.pointerId)
}
view.onpointermove=e=>{
 if(!playing||document.pointerLockElement||drag?.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 drag.d+=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY
 turn(dx,dy,touch?.0047:.0036)
}
view.onpointerup=e=>{
 if(drag?.id!==e.pointerId)return
 if(drag.d<5&&playing)capture()
 drag=null
}
view.onpointercancel=view.onlostpointercapture=e=>{if(drag?.id===e.pointerId)drag=null}
window.addEventListener('orientationchange',clearControls)
document.addEventListener('mousemove',e=>{
 if(!playing||document.pointerLockElement!==view)return
 // Ignore cursor warps from re-centering and display changes.
 const limit=performance.now()-lockChanged<140?90:360
 if(Math.abs(e.movementX)>limit||Math.abs(e.movementY)>limit)return
 turn(e.movementX,e.movementY)
})
$('stick').onpointerdown=e=>{
 if(!playing||joystick!=null||e.button!==0)return
 joystick=e.pointerId;$('stick').setPointerCapture(e.pointerId);stick(e)
}
function stick(e){
 if(e.pointerId!==joystick)return
 const b=$('stick').getBoundingClientRect()
 let dx=e.clientX-b.x-b.width/2,dy=e.clientY-b.y-b.height/2
 const l=Math.max(35,Math.hypot(dx,dy))
 stickX=dx/l;stickY=dy/l;$('stick').firstElementChild.style.transform='translate('+stickX*35+'px,'+stickY*35+'px)'
}
$('stick').onpointermove=stick
$('stick').onpointerup=$('stick').onpointercancel=$('stick').onlostpointercapture=e=>{
 if(e.pointerId!==joystick)return
 stickX=stickY=0;joystick=null;$('stick').firstElementChild.style.transform=''
}
$('shutter').onclick=capture
jumpButton.onpointerdown=e=>{if(e.button===0){e.preventDefault();jump()}}
jumpButton.onclick=e=>{if(e.detail===0)jump()}
function inspectDesk(index){
 // Keep collision and camera independent so the tour never spawns inside furniture.
 x=-3.09;z=bookViews[index][1];groundY=map.height(x,z,6.4)
 yaw=-Math.PI/2;pitch=-.74;walk=bob=stepOffset=0
 land();readingDesk=true
}
function move(dt){
 const k=key=>Number(keys.has(key))
 const a=k('KeyD')-k('KeyA')+stickX,b=k('KeyS')-k('KeyW')+stickY
 if((outdoorPose||readingDesk)&&(Math.hypot(a,b)>.001||airborneY!==null)){
  returnView={pos:cam.position.clone(),q:cam.quaternion.clone(),lens:cam.fov,time:0}
  outdoorPose=null;readingDesk=false
 }
 if(readingDesk){
   if(readingDesk==='art'){
    cam.position.set(5.035,7.659,26.972)
    cam.rotation.set(-.305,-Math.PI/2-.048,0,'YXZ')
    cam.fov=Math.atan(Math.max(.204,.448/cam.aspect)/.595)*360/Math.PI
   }else{
    cam.position.set(-2.33,7.635,z)
    cam.rotation.set(-Math.atan2(.48,.21),-Math.PI/2,0,'YXZ')
    cam.fov=Math.atan(Math.max(.193,.261/cam.aspect)/.525)*360/Math.PI
   }
   cam.updateProjectionMatrix();cam.updateMatrixWorld()
   snapLens=false
   return
 }
 yaw+=dt*1.79*(k('ArrowLeft')-k('ArrowRight'));pitch=clamp(pitch+dt*1.21*(k('ArrowUp')-k('ArrowDown')),-1.38,1.38)
 const run=(k('ShiftLeft')||k('ShiftRight')),v=(run?6.35:3.4)*dt/Math.max(1,Math.hypot(a,b))
 const dx=(Math.cos(yaw)*a+Math.sin(yaw)*b)*v,dz=(-Math.sin(yaw)*a+Math.cos(yaw)*b)*v
 let ox=x,oz=z
 // Substep sprinting so the player cannot cross a rail or skip a riser.
 const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.14))
 const previousY=groundY
 // Reserve clearance through the apex even if a lintel stops horizontal motion.
 const eyeTop=airborneY===null?null:airborneY+1.68+Math.max(0,verticalSpeed)**2/(2*gravity)
 for(let i=0;i<n;i++){
  if(map.allowed(x+dx/n,z,groundY,eyeTop))x+=dx/n
  if(map.allowed(x,z+dz/n,groundY,eyeTop))z+=dz/n
  groundY=map.height(x,z,groundY)
 }
 const l=Math.hypot(x-ox,z-oz),floor=groundY
 if(l>0)locationNotice(ox,oz)
 if(!clean&&oz<turnZ&&z>=turnZ&&Math.abs(x)<2&&Math.cos(yaw)<-.8){
  toast('左转往宿舍楼，直行上台阶到前院，右转往综合楼',3000)
 }
 // Ease the eye over each nosing, while collision and take-off use actual treads.
 if(airborneY!==null)stepOffset=0
 else if(dt>0){
  const atStone=Math.abs(x-westSteps.x)<westSteps.width/2&&z>=westSteps.foot-.4&&z<=westHead+.4
  const atSchool=floor>=2.85&&z>21.36&&z<38&&Math.abs(x)<30
  const atAnnex=inAnnex(x,z)||onPorch(x,z)||onPorch(ox,oz)
  stepOffset=(stepOffset+(atStone||atSchool||atAnnex||onGateSteps(x,z)?previousY-floor:0))*Math.exp(-18*dt)
 }
 if(airborneY!==null){
  // Keep the trajectory in world space as the slope rises or falls underneath.
  airborneY+=verticalSpeed*dt-.5*gravity*dt*dt
  verticalSpeed-=gravity*dt
  if(dt>0&&airborneY<=floor){land();audio.step(!!run)}
 }else if(l>.00001){
  const last=walk;walk+=l/(run?1.68:1.25);if(Math.floor(last)!==Math.floor(walk))audio.step(!!run)
  bob=(run?.044:.026)*Math.sin(walk*Math.PI*2)
 }else bob*=Math.exp(-12*dt)
 cam.position.set(x,outdoorPose?outdoorPose.eye[1]:1.68+(airborneY??floor)+bob+stepOffset,z)
 // Reduce wide-angle distortion inside the room, easing across each threshold.
 const indoors=Math.abs(groundY-6.4)<.02&&x>=-4.1&&x<=7.15&&z>21.85&&z<31.9
 const lens=outdoorPose?outdoorPose.fov+(cam.aspect<1?13:0):cam.aspect<1?78:indoors?50:inAnnex(x,z)?62:65
 cam.rotation.set(pitch,yaw,0,'YXZ')
 let fov=snapLens?lens:lens+(cam.fov-lens)*Math.exp(-7*dt)
 snapLens=false
 if(returnView){
  const from=returnView
  from.time+=dt
  const t=T.MathUtils.smoothstep(from.time,0,.38)
  cam.position.lerp(from.pos,1-t)
  cam.quaternion.slerp(from.q,1-t)
  fov=from.lens+(lens-from.lens)*t
  if(t===1)returnView=null
 }
 if(cam.fov!==fov){cam.fov=fov;cam.updateProjectionMatrix()}
 cam.updateMatrixWorld()
}
const front=new T.Vector3(),v=new T.Vector3()
function focus(){
 cam.getWorldDirection(front)
 const annexInside=inAnnex(x,z)
 let best=.974,near=1e5,seen=false;target=null;closest=null
 for(const g of goals){
  if(!g.el.hidden)g.el.hidden=true
  if(g.image||annexInside)continue
  const d=v.copy(g.pos).sub(cam.position).length(),angle=front.dot(v.normalize())
  const i=goals.indexOf(g)
  if(((groundY>5.9||z>21.36&&z<32)&&Math.abs(x)<30.1&&z<37.59)||(i===0&&z>10&&Math.abs(x)>7)||(i===4&&x>26&&z<5)||(i===5&&x<25&&z>-1)||d>g.max+13 || (z<-15.5&&i!==3) || (z>31&&i<6) || (i>=6&&z<18) ||
     (i>=7&&x<42)||(i===6&&(z<37.25||x>40)) || (i===4&&z>18) || (i===5&&(z>4||x<14)) ||
     (i<=3&&(z>21||x>25)) || (i===3&&z>3.9&&Math.abs(x)<6.5))continue
  if(d<near){closest=g;near=d}
  if(angle<=.05)continue
  v.copy(g.pos).project(cam)
  if(Math.abs(v.x)>1-105/innerWidth||v.y<-.8||v.y>.65)continue
  const m=Math.ceil(d)
  if(g.last!==m){g.last=m;g.el.innerHTML='<span>'+g.name+' · '+m+' m</span>'+icon('camera')}
  g.el.style.left=(50+v.x*50)+'%';g.el.style.top=(50-v.y*50)+'%';g.el.hidden=false
  seen=true
  if(angle>best&&d<=g.max&&d>=2.2){best=angle;target=g}
 }
 let msg=''
 if(target){
  target.el.hidden=true
  msg=target.name+'　'+(touch?'轻触相机':'<kbd>F</kbd> 拍照')
 }else if(closest&&near<2.2)msg='后退几步，让景物入镜'
 else if(closest&&!seen){
  v.copy(closest.pos).sub(cam.position)
  const right=v.x*Math.cos(yaw)-v.z*Math.sin(yaw)
  if(Math.abs(right)<near*.23&&front.dot(v)>0)msg=closest.name+(v.y/near>front.y?'　↑':'　↓')
  else msg=right<0?'←　'+closest.name:closest.name+'　→'
 }
 hud.classList.toggle('ready',!!target)
 if($('context').innerHTML!==msg)$('context').innerHTML=msg
 $('keys').style.opacity=age>10?'0':'1'
}
function capture(){
 if(!playing||performance.now()<nextShot)return
 move(0);focus()
 if(!target&&score()<goals.length){
  toast('靠近并对准金色标记，等取景框亮起',1800);return
 }
 nextShot=performance.now()+700
 animateWorld()
 renderer.render(scene,cam)
 const c=document.createElement('canvas');c.width=Math.min(1152,view.width,Math.round(1280*view.width/view.height));c.height=Math.round(c.width*view.height/view.width)
 c.getContext('2d').drawImage(view,0,0,c.width,c.height)
 $('flash').animate([{opacity:.93},{opacity:0}],{duration:365})
 if(!target){
  const a=document.createElement('a');a.download='自由漫游-'+Date.now()+'.jpg';a.href=c.toDataURL('image/jpeg',.93);a.click();audio.capture(false);toast('已拍摄自由留影');return
 }
 target.image=c.toDataURL('image/jpeg',.84)
 try{localStorage.setItem(storage+goals.indexOf(target),target.image)}catch{persistent=false}
 const last=score()===goals.length;audio.capture(last);updateScore()
 toast('已收录 · '+target.name,1650)
 if(last)finishTimer=setTimeout(()=>album(true),1480)
 focus()
}
function animateWorld(){
 const reflected=weather?.prepare(cam,weatherElapsed)
 map.animate(age,cam,graphics.quality,renderer.shadowMap,graphics.shadowSize(),reflected)
 slopeDetail(cam,graphics.quality,renderer.shadowMap,age)
 weather?.finish(cam)
}
function frame(t){
 if((playing||page==='time')&&!document.hidden){
  const ms=Math.max(0,t-prev),seconds=Math.min(ms/1000,2),dt=Math.min(seconds,ms>200 ? .04 : .095)
  prev=t;weatherElapsed+=seconds;age+=dt
  clock.tick(seconds,!playing)
  if(playing){graphics.measure(ms);move(dt);focus()}
  else refreshTime()
  animateWorld()
  renderer.render(scene,cam)
 }
 requestAnimationFrame(frame)
}
document.addEventListener('visibilitychange',()=>{
 prev=performance.now()
 if(document.hidden)clock.save()
})
import {loadBookImages} from './book-images.js'
import {loadScans} from './scans.js'
async function init(){
 const aerial=new Image()
 aerial.src=window.CAMPUS_AERIAL
 await Promise.all([loadScans(),loadBookImages(),aerial.decode()])
 graphics=createGraphics(view,$('performance'))
 renderer=graphics.renderer
 const maps=weatherTextures(renderer)
 scene=new T.Scene();cam=new T.PerspectiveCamera(65,1,.06,460)
 resize()
 await window.CAMPUS_STREAM?.stage('生成校园…')
 map=world(scene,aerial)
 graphics.hdr=parkLight(scene,renderer)
 await window.CAMPUS_STREAM?.stage('载入林荫道…')
 slopeDetail=await loadSlope(scene,map.useTrees,renderer.capabilities.isWebGL2)
 move(0);animateWorld()
 // The first animation pass creates the instanced shrubs and avenue meshes.
 await graphics.prepared
 graphics.materials.attach(scene)
 skyMaps=await maps
 weather=createWeather(scene,graphics,map,clock,skyMaps,audio)
 animateWorld()
 if(window.CAMPUS_STREAM&&renderer.extensions.has('KHR_parallel_shader_compile')){
  await window.CAMPUS_STREAM.stage('准备光影…')
  await renderer.compileAsync(scene,cam)
 }
 await window.CAMPUS_STREAM?.stage('绘制首帧…')
 renderer.render(scene,cam)
 $('play').innerHTML='开始漫游 '+icon('arrow');$('play').disabled=false
 requestAnimationFrame(frame)
}
init().catch(e=>{console.error(e);$('play').textContent='点击重试';$('play').onclick=()=>location.reload();$('play').disabled=false;document.querySelector('main p').textContent='请用支持 WebGL 的新版 Chrome 或 Edge 打开，确认已启用硬件加速。'})
