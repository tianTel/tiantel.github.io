import {steps,head,shelter,path,wallZ,fence} from './west-layout.js'
import {rooms,floors,axis,locationInAnnex,pairX,officeEnd,washStart} from './annex-layout.js'
import {gateZ,gateSteps,gateTop,laneZ,eastJoin,westJoin} from './gate-layout.js'
import {STAIR_CENTERS,stairs} from './stair-layout.js'
import {fieldXZ,fieldView,frameX,frameZ,fromField,walkEnd,south,pit,pitView,trackBeds,trackView,highBars,parallels,sandEdge} from './field-layout.js'
export const stops=[
 ['学校正门',0,-26,Math.PI,.18],
 ['中央花坛',0,14.52,0,-.206],
 ['综合楼',-8,-8.15,1.59,.185],
 ['教学楼',1,-8.4,-Math.PI+.037,.255],
 ['羽毛球场',11.45,7,0,-.113],
 ['停车长廊',27.4,-8.05,-1.53,.01],
 ['林荫道',28.6,43,Math.PI/2,-.039],
 fieldView('篮球场',59,43,Math.PI/2,.16),
 fieldView('四道跑道',52,27.2,Math.PI/2+.097,-.102),
 fieldView('升旗台',80,33,0,.18)
]
export const gateViews=[
 ['门内小台阶',0,gateZ+.64,Math.PI,.02],
 // Sight down the clear gap between the last hedge and the first canopy tree.
 ['宿舍楼方向',.25,laneZ-.88,-Math.PI/2-Math.atan(.109),.018]
]
export const climbs=[
 ['前院坡',24,3,Math.PI,.19],
 ['树荫坡',36.8,18,Math.PI,.14],
 ['坡顶草坪',36.8,42.5,Math.PI/2,-.12],
 ['岩壁下方',20,34,Math.PI/2,.055],
 ...STAIR_CENTERS.map((x,i)=>[i?'草坪右梯':'草坪左梯',x,42.6,0,.07]),
 // Looking at the school from the yard reverses left and right.
 ...STAIR_CENTERS.slice().reverse().map((x,i)=>[i?'前院右梯':'前院左梯',x,16.2,Math.PI,.12])
]
export const westViews=[
 ['草坪石阶',steps.x,head+.43,-.026,-.55],
 ['自行车棚',-28.8,21.23,.356,-.048],
 ['综合楼小道',-15.86,-15.67,1.37,-.065]
]
export const benchView=['长椅花池',-15.33,3.88,2.1887,-.3261]
// Each pose starts on walkable ground, including both sides of the bike rack.
// eye, target and vertical angle also drive the offline comparison photos.
export const photoViews=[
 {name:'综合楼前院',key:'annex',eye:[-.62,4.56,14.32],target:[-19.6,6.38,1.75],fov:56},
 {name:'方柱连廊',key:'porch',eye:[-24.87,4.56,18.39],target:[-20.17,4.37,17.4],fov:64},
 {name:'活动球网',key:'square',eye:[-10.08,1.68,-5.87],target:[-11.18,1.55,8.9],fov:61},
 {name:'树荫坡回望',key:'avenue',eye:[36.84,7.43,35.12],target:[36.44,5.17,21.63],fov:62},
 {name:'球场远眺',key:'field',eye:[70.65,7.92,38.2],target:[69,9.03,74],fov:39},
 {name:'篮下',key:'hoop',eye:[67.25,7.92,58.7],target:[69,9.34,53.2],fov:43}
]
export const outdoorViews=[
 {name:'树冠近景',key:'boughs',eye:[24.96,7.92,45.17],target:[21,10.93,48.5],fov:70},
 {name:'树下草地',key:'meadow',eye:[25.2,6.77,46.82],target:[21.8,6.72,47.68],fov:51},
 {name:'单车近景',key:'bikes',eye:[-29.32,4.07,17.41],target:[-31.03,3.55,15.99],fov:49},
 {name:'车轮细节',key:'wheels',eye:[-29.47,3.51,17.34],target:[-30.74,3.32,16.33],fov:33},
 ...photoViews
]
export const interiors=[
 ['二楼教室',-3.36,27,-Math.PI/2,-.102,6.4],
 ['讲台视角',4.78,27,Math.PI/2,-.108,6.4],
 ['教学楼门廊',0,5.61,Math.PI,.336]
]
export const annexViews=[
 ['综合楼门厅',-20.62,-7.51,.678,-.09,floors[0]],
 ...rooms.flatMap(([small,large],i)=>[
  [small,-21.64,-4.28,-3.05,-.18,floors[i]],
  i<2?[large,axis,3.38,Math.PI,-.14,floors[i]]:[large,pairX,officeEnd-.5,0,-.16,floors[i]]
 ]),
 ...[2,3].map(i=>['卫生间',pairX,washStart-.54,Math.PI,-.15,floors[i]]),
 ...[2,3].map(i=>['教学楼连廊',axis,14,Math.PI,-.046,floors[i]])
]
// Each desk can be approached from the clear aisle behind the last row.
export const bookViews=[
 ['生物学上下册',30.52],['世界历史与语文',26.27],['化学与物理',24.22],['道德与法治',28.47]
]
function schoolLevel(x,z,y){
 const center=STAIR_CENTERS.find(c=>Math.abs(x-c)<stairs.wellHalf)
 if(z<20||z>stairs.foot||Math.abs(x)>30.2)return ''
 if(z>=32)return center!==undefined&&y>=stairs.second-.01?'草坪外梯':''
 if(z>21.36&&z<32&&x>=-4.1&&x<=7.15&&Math.abs(y-6.4)<.02)return '二楼教室'
 if(z>21.36&&center===undefined)return ''
 if(z>=stairs.turn)return y<stairs.second?'一至二楼平台':'二至三楼平台'
 if(z>stairs.end)return y<stairs.second||y===stairs.second&&x>center?'一至二楼梯间':'二至三楼梯间'
 if(y>=stairs.second-.01)return y<stairs.landing?'二楼走廊':'三楼走廊'
 return z>21.36?'一楼门厅':''
}
// Pins forward to the same arrival points as the list, including floor selection.
const destinations={
 小台阶:'gate="0"',宿舍方向:'gate="1"',
 正门:'stop="0"',前院:'stop="1"',综合楼:'stop="2"',教学楼:'stop="3"',车棚:'stop="5"',林荫道:'stop="6"',
 篮球场:'stop="7"',跑道:'stop="8"',升旗台:'stop="9"',前院坡:'climb="0"',树荫坡:'climb="1"',坡顶草坪:'climb="2"',
 岩壁:'climb="3"',石阶:'west="0"',自行车棚:'west="1"',小道:'west="2"',沙坑:'field'
}
export function mapHTML(x,z,yaw,groundY,detail){
 const [u,v]=fromField(x,z)
 const byPit=u>pit.back-.5&&u<43&&v>=24.8&&v<38
 const west=x<-30.87&&z>=steps.foot-.42&&z<=head+1.2?'草坪石阶':
  x<-27.48&&z>=14&&z<21.42?'自行车棚':x<-13.8&&z<-14.46||x<-24&&z>=-16&&z<14?'综合楼小道':''
 const atBench=x<=-14.67&&x>=-16.4&&z>=3.08&&z<=6.68
 const atBend=Math.hypot(x-trackView[1],z-trackView[2])<1.8
 const insideGate=z>gateZ&&z<gateTop&&x>-gateSteps.width/2&&x<eastJoin
 const toDorm=x>gateSteps.width/2||z<gateSteps.foot&&Math.sin(yaw)<-.71
 const junction=insideGate?gateViews[Number(toDorm)][0]:''
 const annex=locationInAnnex(x,z,groundY)
 const level=detail?.name||annex||junction||(Math.hypot(x,z-5.61)<1.15?'教学楼门廊':atBench?benchView[0]:atBend?trackView[0]:west||(byPit?'跳远沙坑':schoolLevel(x,z,groundY)))
 const ascent='M24 3V12Q24 15 26 16C28 17 30.8 17.25 33 18Q36.8 19.1 36.8 21V43'
 const westRoute=`M${westJoin-.4} ${laneZ}V-14.94L-18.2 ${wallZ+1.24}H${path.x}V18.94H${steps.x}V43`
 const toDorms=`M0 -20V${laneZ}H${eastJoin}Q24 ${laneZ} 26 -10L31 -8`
 const marker=(px,pz,t)=>{
  const half=t.length*1.82+1.38,over=Math.abs(x-px)<half*1.18+2&&Math.abs(z-pz)<5.3
  let shift=0
  if(over){
   // Separate the three west-side labels as the player moves through the building.
   if(t==='综合楼'){
    const north=z<pz+1.7
    px+=north?6:2
    shift=north?9.5:-6
   }else if(t==='小道')shift=-8
   else if(t==='自行车棚')shift=8
   else shift=t==='林荫道'||t==='坡顶草坪'?6:t==='岩壁'||t==='教学楼'?-6:pz>z?6:-6
  }
  return '<g class="pin" role="button" tabindex="0" aria-label="前往'+t+'" data-pin=\''+destinations[t]+'\' transform="translate('+px+' '+(pz+shift)+') rotate(180) scale(1.16)"><rect x="-'+half+'" y="-4" width="'+(2*half)+'" height="8" fill="transparent"/><rect class="tag" x="-'+half+'" y="-2.75" width="'+(2*half)+'" height="5.5" rx="1.4" fill="#163d37" fill-opacity=".93"/><text text-anchor="middle" y="1.2" fill="#fff">'+t+'</text></g>'
 }
 const court=x=>'<g transform="translate('+x+' 43)" fill="none" stroke="#f1ffef" stroke-width=".35"><rect x="-14" y="-7.5" width="28" height="15" fill="#439c84"/><path d="M0 -7.5V7.5M-14 -2.7h5v5.4h-5M14 -2.7h-5v5.4h5" fill="#d4856b"/><circle r="2.3"/></g>'
 return `<h2>南山中学 · 校园导览${level?'　<small>'+level+'</small>':''}</h2>
 <div class="mapFrame">
 <div class="mapModes" role="group" aria-label="选择地图"><button id="toPlan" aria-pressed="true">导览图</button><button id="toAir" aria-pressed="false">鸟瞰图</button></div>
 <svg class="plan" viewBox="-102 -136 144 170" xmlns="http://www.w3.org/2000/svg" aria-label="校园导览，校门在下，山坡在上，选择地名可跳转">
 <image id="airPhoto" x="-185" y="-137.3125" width="314" height="176.625"/>
 <g transform="rotate(180)"><g class="mapDrawing">
 <rect x="-42" y="-36" width="144" height="172" fill="#87ac80"/>
 <g fill="#789e71">${Array.from({length:380},(_,i)=>'<circle cx="'+(-42+i%19*8+Math.round(3.8*Math.cos(i*23.92)))+'" cy="'+(-36+Math.floor(i/19)*9+Math.round(4*Math.sin(i*31.72)))+'" r="'+(2+i*7%4)+'" opacity="'+(.52+.14*(i%4))+'"/>').join('')}</g>
 <path fill="#dce4c2" d="M-35 14H21V3H65V14H44V40H-35Z"/>
 <path fill="#eee7d7" d="M-40 -32H147V-24H-40ZM-5 -30H5V-15H-5Z M-22 -16H65V6H28V15H-22Z M-35 14H32.55V36.1H-35Z"/>
 <path fill="#faf6ed" d="M-35 32H32.55V36.1H-35Z"/>
 <path fill="#bfd691" stroke="#f5f4d8" stroke-width=".5" d="M-35 37.25H32.55V40H44V${south}H94v100H44V68H-35Z"/>
 <path fill="#786951" d="M-35 36.1H32.55V37.25H-35Z"/>
 <path stroke="#ad9775" stroke-width=".42" d="${Array.from({length:26},(_,i)=>'M'+(-34.3+2.58*i)+' 36.15l1.15 1').join('')}"/>
 <g fill="#c3a683" stroke="#fff6e3" stroke-width=".45">
 <rect x="-24" y="-15.9" width="4.4" height="31.8" rx=".3"/>
 <path d="M-21.8 13V21" stroke="#6eab9b" stroke-width="3.7"/>
 <rect x="-30.5" y="21" width="61" height="11" rx="1" fill="#cf8552"/>
 <rect x="-5" y="17" width="10" height="6" fill="#cf8552"/>
 <rect x="28" y="-4" width="34" height="10" rx="1"/>
 <rect x="27" y="-17" width="34" height="5" rx="1" fill="#9caeb0"/>
 <rect x="-6" y="-17.5" width="12" height="3" fill="#b18764"/></g>
 <path d="M-19 11H-5M5 11H20" stroke="#86ab62" stroke-width="5"/>
 <path d="M-5 9h10m-10 1.3h10m-10 1.3h10m-10 1.3h10" stroke="#b1987b" stroke-width=".5"/>
 <circle r="4.2" fill="#935e4a" stroke="#6c973c" stroke-width="1.5"/>
 <path d="M-11.45 -2.05v6.1M8.4 1h6.1" stroke="#677a60" stroke-width=".7"/>
 <g fill="#6f9952">${Array.from({length:12},(_,i)=>'<circle cx="'+(-29+5.2*i)+'" cy="48" r="1.8"/><circle cx="'+(-29+5.2*i)+'" cy="56" r="2.3"/><circle cx="'+(-29+5.2*i)+'" cy="64" r="2.7"/>').join('')}</g>
 <g transform="translate(${frameX} ${frameZ}) rotate(90)">
 <rect x="35.2" y="27.2" width="89.6" height="31.6" rx="15.8" fill="#a7c86c" stroke="#ba6053" stroke-width="4.6"/>
 <path d="M${pit.end} 27.2H51" stroke="#ba6053" stroke-width="4.6"/>
 <path d="M${pit.back} ${pit.near}H${pit.end}V33.62Q33 36 ${sandEdge(pit.far)} ${pit.far}H${pit.back}Z" fill="#ebce95" stroke="#fff8de" stroke-width=".32"/>
 <g fill="none" stroke="#426937" stroke-linecap="round" stroke-width="1.15">
 ${trackBeds.map(b=>'<polyline points="'+Array.from({length:31},(_,i)=>b.at(i/30).slice(0,2).map(n=>n.toFixed(2)).join(',')).join(' ')+'"/>').join('')}
 </g>
 <path d="M${highBars.x} 30.12V37.24" stroke="#276a91" stroke-width=".68"/>
 ${parallels.map(([cx,z1,z2])=>'<path d="M'+(cx-.34)+' '+z1+'V'+z2+'M'+(cx+.34)+' '+z1+'V'+z2+'" stroke="#ac473d" stroke-width=".39"/>').join('')}
 <rect x="75.6" y="18.45" width="8.8" height="4.7" fill="#a48068"/>
 ${court(64)}${court(96)}</g>
 <path d="${ascent}" fill="none" stroke="#faf6ed" stroke-width="5.6" stroke-linecap="round"/>
 <path d="M-35 43H${walkEnd}" stroke="#faf6ed" stroke-width="2.64"/>
 <path d="M-30 21H30" stroke="#f3eada" stroke-width="1.6"/>
 ${STAIR_CENTERS.map(c=>'<g transform="translate('+c+' 0)"><path d="M0 16V43" stroke="#fcf8ed" stroke-width="3.2"/>'+
  [21,30].map(z=>'<g transform="translate(0 '+z+')"><rect x="-1.9" width="3.8" height="8" rx=".5" fill="#275f52"/><path d="M-1.4 1.75h2.8m-2.8 1.5h2.8m-2.8 1.5h2.8m-2.8 1.5h2.8" fill="none" stroke="#ffefc9" stroke-width=".68"/></g>').join('')+'</g>').join('')}
 <g fill="#608558">${Array.from({length:6},(_,i)=>'<circle cx="33.6" cy="'+(21+i*3.3)+'" r="1.25"/><circle cx="40" cy="'+(22+i*3.3)+'" r="1.25"/>').join('')}</g>
 <path d="${ascent}M25 43H${walkEnd}" fill="none" stroke="#116456" stroke-width=".95" stroke-dasharray="1.25 1.15" stroke-linecap="round"/>
 <path fill="#116456" d="M22.25 9.25l1.75 3 1.75-3ZM28.7 15.2l2.85 2.35-3.55 1.05ZM35.05 28l1.75 3 1.75-3ZM26.5 41.25l-3 1.75 3 1.75ZM${walkEnd-3} 41.25l3 1.75-3 1.75Z"/>
 <path d="M${fence.map(p=>p.join(' ')).join('L')}V68" fill="none" stroke="#696c5e" stroke-width=".47"/>
 <path d="${westRoute}" stroke="#fff7e2" stroke-width="2.28" fill="none" stroke-linejoin="round"/>
 <rect x="${shelter.x-shelter.width/2}" y="${shelter.z-shelter.depth/2}" width="${shelter.width}" height="${shelter.depth}" fill="#467a7c" stroke="#f5f4ec" stroke-width=".4"/>
 <path d="${westRoute}" stroke="#19675a" stroke-width=".82" stroke-dasharray="1.22 .97" fill="none"/>
 <g transform="translate(${steps.x} ${steps.foot})"><rect x="-1.9" width="3.8" height="${head-steps.foot}" rx=".42" fill="#4e675f"/><path d="M-1.4 1.1h2.8m-2.8 1.32h2.8m-2.8 1.32h2.8m-2.8 1.32h2.8" stroke="#ffefc9" stroke-width=".61"/></g>
 <path d="M${westJoin} -9.8H${-gateSteps.width/2}M${gateSteps.width/2} -9.8H${eastJoin}" stroke="#7d9c44" stroke-width="2"/>
 </g>
 <g pointer-events="none" stroke-linejoin="round">
  <path d="${toDorms}" fill="none" stroke="#fffae9" stroke-width="2.1"/>
  <path d="${toDorms}" fill="none" stroke="#116456" stroke-dasharray="1.4 1" stroke-width=".94"/>
  <path d="M12 ${laneZ-1.86}l3.3 1.86-3.3 1.86Z" fill="#116456" stroke="#fffae9" stroke-width=".38"/>
  <g transform="translate(0 ${gateSteps.foot})">
   <rect x="${-gateSteps.width/2}" y="-.35" width="${gateSteps.width}" height="2.35" fill="#4c665e"/>
   <path d="${Array.from({length:gateSteps.count},(_,i)=>'M-4 '+i*gateSteps.run+'h8').join('')}" stroke="#fff0cd" stroke-width=".18"/>
  </g>
 </g>
 <g font-size="3.48" font-weight="bold" font-family="Microsoft YaHei,sans-serif" stroke="none">
 ${marker(-14,gateSteps.foot,'小台阶')}${marker(20,-20.4,'宿舍方向')}
 ${marker(-14,-24,'正门')}${marker(-17.9,2,'综合楼')}${marker(2,-7,'前院')}${marker(0,27,'教学楼')}${marker(44,-9.2,'车棚')}${marker(-2.8,44.3,'林荫道')}
 ${marker(13,10,'前院坡')}${marker(48,20,'树荫坡')}${marker(-24,36.7,'石阶')}${marker(16.1,36.2,'岩壁')}${marker(-31.2,-5,'小道')}${marker(-30.9,12.85,'自行车棚')}${marker(28,51,'坡顶草坪')}
 ${marker(...fieldXZ(80,43),'篮球场')}${marker(...fieldXZ(80,20),'升旗台')}${marker(...fieldXZ(100,59),'跑道')}${marker(...fieldXZ(33,34),'沙坑')}</g>
 <g pointer-events="none" transform="translate(${x} ${z}) rotate(${-yaw*180/Math.PI})"><circle r="4" fill="#ffce6b" stroke="white" stroke-width=".8"/><path fill="#1c3832" d="M0 -3.1 2.4 2.1 0 1 -2.4 2.1Z"/></g>
 </g>
 <g transform="translate(27 -121)" fill="#143b32"><circle r="10" fill="#f8f8eb"/><path d="M0 -7L4 2 0 0 -4 2Z"/><text y="6.2" text-anchor="middle" font-size="4.3">北</text></g>
 <g transform="translate(2 -95)" fill="#f2f6dc" text-anchor="middle" font-size="4.6" letter-spacing="1.1"><text>山 林</text></g>
 </svg></div>
 <div class="insideRoom"><b>快捷视角</b>${outdoorViews.map(({name},i)=>'<button data-outdoor="'+i+'">'+name+'</button>').join('')}<button data-garden>${benchView[0]}</button><button data-bend>${trackView[0]}</button><button data-field>${pitView[0]}</button>${interiors.map(([name],i)=>'<button data-room="'+i+'">'+name+'</button>').join('')}<button data-art>衍纸花框</button><button id="deskMenu" aria-expanded="false" aria-controls="deskChoices">课本</button></div>
 <div id="deskChoices" hidden>${bookViews.map(([name],i)=>'<button data-desk="'+i+'">'+name+'</button>').join('')}</div>
 <details class="annexList"${annex?' open':''}>
 <summary>综合楼室内　·　楼层导览</summary>
 <p>综合楼室内为创作场景，非现实模样。楼层布局和陈设仅供漫游体验。</p>
 <button data-annex="0">一楼门厅　·　右前方上楼</button>
 ${rooms.map(([a,b],i)=>'<div><b>'+(i+1)+'F</b><button data-annex="'+(i*2+1)+'">'+a+'</button><button data-annex="'+(i*2+2)+'">'+b+'</button>'+
 (i>=2?'<button data-annex="'+(i+7)+'">卫生间</button><button data-annex="'+(i+9)+'">教学楼连廊</button>':'')+'</div>').join('')}
 <p>教师办公室与卫生间在连廊口相对。</p></details>
 <p>进校门右转到综合楼，左转往宿舍楼，直行上台阶到前院。金色表示已留影。</p>
 <div id="stops">${gateViews.map(([name],i)=>'<button data-gate="'+i+'">'+name+'</button>').join('')}${stops.map(([name],i)=>'<button data-stop="'+i+'">'+name+'</button>').join('')}${climbs.map(([name],i)=>'<button data-climb="'+i+'">'+name+'</button>').join('')}${westViews.map(([name],i)=>'<button data-west="'+i+'">'+name+'</button>').join('')}</div>`
}
