const key='summerWalk_climate_v1'
const speeds={fixed:'固定',normal:'24 分钟',fast:'6 分钟',local:'本地时间'}
const skies={clear:['晴天','sun'],rain:['雨天','rain'],auto:['交替','cycle']}
const presets=[[360,'清晨'],[720,'正午'],[1110,'傍晚'],[1290,'夜晚']]
const localMinute=()=>{
 const now=new Date()
 return now.getHours()*60+now.getMinutes()+now.getSeconds()/60
}
const pad=v=>String(Math.floor(v)).padStart(2,'0')
export const clockLabel=m=>pad(m/60)+':'+pad(m%60)
const wrap=m=>((m%1440)+1440)%1440
const mixTo=(a,b,dt)=>a+Math.sign(b-a)*Math.min(Math.abs(a-b),dt)
const $=id=>document.getElementById(id)
const svg=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'

// One clock for the world, HUD, camera and sound. Neither tab sleep nor a
// slow frame is charged to the player movement integrator.
export function campusTime(){
 let state={}
 try{state=JSON.parse(localStorage.getItem(key))||{}}catch{}
 let minute=Number.isFinite(state.minute)?wrap(state.minute):17*60+15
 let mode=Object.hasOwn(speeds,state.mode)?state.mode:'normal'
 let weather=Object.hasOwn(skies,state.weather)?state.weather:'clear'
 let amount=Number.isFinite(state.amount)?Math.max(.2,Math.min(1,state.amount)):.78
 if(mode==='local')minute=localMinute()
 // Alternating showers follow the campus clock, including when scrubbing it.
 function forecast(){
   if(weather!=='auto')return weather==='rain'?amount:0
   const wave=Math.sin((minute-46)*Math.PI/180)+.42*Math.sin((minute+96)*Math.PI/120)
   return amount*Math.min(1,Math.max(0,(wave-.14)*3.2))
 }
 let rain=forecast(),wet=rain?Math.min(1,rain*1.45):0,shown=''
 function save(){
  try{localStorage.setItem(key,JSON.stringify({minute,mode,weather,amount}))}catch{}
 }
 function updateHUD(){
   const name=minute<330||minute>=1170?'moon':'sun'
   const symbol=rain>.08?'rain':name
   const clock=clockLabel(minute)
   if(shown===symbol+clock)return
   shown=symbol+clock
   $('climate').innerHTML=svg(symbol)+'<time>'+clock+'</time>'
   $('climate').setAttribute('aria-label','时间与天气，'+clock+'，'+(symbol==='rain'?'雨天':'晴天'))
   $('coverTime').textContent=clock
 }
 function tick(dt,preview=false){
   if(mode==='local')minute=localMinute()
   else if(!preview&&mode!=='fixed')minute=wrap(minute+dt*(mode==='fast'?4:1))
   const goal=forecast()
   rain=mixTo(rain,goal,dt*(weather==='auto'&&!preview?.22:.72))
   // Rain clears quickly, water evaporates more slowly, even in fixed time.
   wet=mixTo(wet,Math.min(1,rain*1.45),dt*(rain>.02?.51:.046))
   updateHUD()
 }
 function controls(done){
  const group=(items,field,draw)=>Object.entries(items).map(([id,value])=>'<button data-'+field+'="'+id+'">'+draw(value)+'</button>').join('')
  return {
   html:'<div class="timeHead">'+svg('cycle')+'<h2>时间与天气</h2></div>'+
    '<div class="clockFace"><output for="timeSlider" id="timeValue"></output><span id="phase"></span></div>'+
    '<div class="skyTrack"><input aria-label="校园时间" type="range" min="0" max="1439" step="1" id="timeSlider"></div>'+
    '<div class="hours"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>'+
    '<div class="segments" role="group" aria-label="快速选时">'+group(Object.fromEntries(presets),'minute',v=>v)+'</div>'+
    '<div class="timeTitle">一天的时长</div><div class="segments" role="group" aria-label="一天的时长">'+group(speeds,'speed',v=>v)+'</div>'+
    '<div class="timeTitle">天气</div><div class="segments skies" role="group" aria-label="天气">'+group(skies,'sky',([label,id])=>svg(id)+label)+'</div>'+
    '<label id="amountRow">雨量<input type="range" aria-label="雨量" id="rainSize" min="20" max="100" step="1"><output for="rainSize" id="sizeValue"></output></label>'+
    '<button class="gold" id="timeDone">继续漫游 '+svg('arrow')+'</button>',
   bind(){
    const slider=$('timeSlider'),size=$('rainSize')
    function active(field,v){
     for(const el of document.querySelectorAll('[data-'+field+']'))el.setAttribute('aria-pressed',String(el.dataset[field]===String(v)))
    }
    function showTime(){
     const clock=clockLabel(minute)
     if($('timeValue').value===clock)return
     $('timeValue').value=clock
     $('phase').textContent=minute<300?'深夜':minute<420?'清晨':minute<660?'上午':minute<810?'正午':minute<1050?'午后':minute<1170?'傍晚':'夜晚'
     slider.value=Math.floor(minute)
     slider.setAttribute('aria-valuetext',clock)
     active('minute',Math.floor(minute))
    }
    function refresh(){
     showTime();active('speed',mode);active('sky',weather)
     $('amountRow').hidden=weather==='clear'
     size.value=Math.round(amount*100)
     $('sizeValue').value=size.value+'%'
     updateHUD()
    }
    const setTime=m=>{
     if(mode==='local')mode='fixed'
     minute=Number(m)
     refresh()
    }
    slider.oninput=()=>setTime(slider.value)
    size.oninput=()=>{amount=Number(size.value)/100;refresh()}
    for(const b of document.querySelectorAll('[data-minute]'))b.onclick=()=>setTime(b.dataset.minute)
    for(const b of document.querySelectorAll('[data-speed]'))b.onclick=()=>{
     mode=b.dataset.speed
     if(mode==='local')minute=localMinute()
     refresh()
    }
    for(const b of document.querySelectorAll('[data-sky]'))b.onclick=()=>{weather=b.dataset.sky;refresh()}
    $('timeDone').onclick=done
    refresh()
    return showTime
   }
  }
 }
 updateHUD()
 return {get minute(){return minute},get rain(){return rain},get wet(){return wet},get mode(){return mode},get weather(){return weather},tick,save,controls}
}
