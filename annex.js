import * as T from 'three'
import {createBatches} from './batches.js'
import {pathY} from './west-layout.js'
import {LOWER} from './elevation.js'
import {annexCollision,entry,axis,rear,front,foot,turn,steps,run,rise,floors,pitch,wing,divider,endWall,main,doors,rooms,officeEnd,washStart,pairX,linkHalf,linkHeight,porchSteps} from './annex-layout.js'
import {annexMaterials,lettering} from './annex-materials.js'
import {furnish,plant} from './annex-rooms.js'

const PI=Math.PI,half=PI/2,cream=0xf3efdf,base=0x695047,trim=0x95aaa2
const head=pitch-.17
export function annex(helpers){
 const {scene}=helpers, m=annexMaterials(helpers), collision=annexCollision()
 const layers=[]
 function batch(i=-1){
  const meshes=[]
  const ctx=createBatches({add(mesh){
   mesh.userData.annex=i<0?'综合楼外墙与楼梯':'综合楼 '+(i+1)+'F'
   meshes.push(mesh);scene.add(mesh)
  }})
  if(i>=0)layers.push(meshes)
  const {add,face}=ctx
  function panel(x,y,z,w,h,material,ry,rx,scale){
   const g=new T.PlaneGeometry(w,h),uv=g.attributes.uv
   for(let j=0;j<4;j++){
    const a=w*(uv.getX(j)-.5),b=h*(uv.getY(j)-.5)
    uv.setXY(j,((ry===0?x:ry===PI?-x:ry===half?-z:z)+a)/scale,((rx?-z:y)+b)/scale)
   }
   add(g,material,x,y,z,ry,rx,false)
  }
  function rod(x,y,z,X,Y,Z,r,color){
   const d=new T.Vector3(X-x,Y-y,Z-z),g=new T.CylinderGeometry(r,r,d.length(),8)
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),d.normalize()))
   add(g,color,(x+X)/2,(y+Y)/2,(z+Z)/2)
  }
  function tile(x,y,z,w,h,d){
   const g=new T.BoxGeometry(w,h,d),{position:p,normal:n,uv}=g.attributes
   for(let i=0;i<p.count;i++)uv.setXY(i,(n.getX(i)?z+p.getZ(i):x+p.getX(i))/2,
    (n.getY(i)?z+p.getZ(i):y+p.getY(i))/2)
   add(g,m.brick,x,y,z)
  }
  return {...ctx,m,rod,panel,tile,canvas:helpers.canvas,print:(...args)=>m.print(add,...args),
   block:(...args)=>collision.block(i,...args),
   ao:(x,y,z,w,d)=>face(x,y+.004,z,w,d,m.shadow,0,-half)}
 }
 const shell=batch()
 envelope(shell)
 staircase(shell)
 bridge(shell,helpers.block)
 for(const [i,y] of floors.entries()){
  const room=batch(i)
  interior(room,i,y)
  furnish(room,i,y)
  room.finish()
 }
 shell.finish()
 return {allowed:collision.allowed,detail(p,shadow){
  if(shadow)return
  // Floors screen one another. Keep the two adjacent halls on a stair turn.
  for(const [i,meshes] of layers.entries()){
   if(p.x>5||p.z>28||p.z< -29||p.x<front&&p.x>rear&&Math.abs(p.y-floors[i]-1.59)>3.38)
    for(const mesh of meshes)mesh.visible=false
  }
 }}
}

function envelope(ctx){
 const {m,box,face,panel,pole,print,rod,tile,add}=ctx
 const sill=0xddc6a4,alum=0xf9f2df
 // Each opening cuts all the way through the masonry. Tile UVs continue
 // across the spandrels and reveals instead of restarting at each window.
 function bay(s,y,a,b,low,high){
  if(high<=low||b<=a)return
  const x=s>0?front:rear,z=(a+b)/2,h=high-low,v=y+(high+low)/2
  box(x-s*.09,v,z,.18,h,b-a,cream)
  panel(x+s*.003,v,z,b-a,h,m.brick,s*half,0,2)
  if(low===0&&a>=foot)box(x-s*.185,y+.066,z,.016,.132,b-a,base)
 }
 function window(s,y,z,i,width,bottom,top){
  const x=s>0?front:rear,v=(bottom+top)*.5+y,h=top-bottom
  const slab=(dx,dy,dz,w,k,d,t)=>box(x+s*dx,v+dy,z+dz,w,k,d,t)
  face(x-s*.089,v,z,width,h,m.glass,s*half)
  for(let j=-1;j<=1;j++)slab(-.08,0,j*width/2,.093,h,.045,alum)
  for(const t of [-h/2,h/2,h/2-.41])slab(-.08,t,0,.09,.049,width,alum)
  slab(-.046,-h/2-.044,0,.534,.083,width+.19,sill)
  if(s<0)slab(.094,h/2+.08,0,.29,.10,width+.34,sill)
  if(i<2||s>0){
   for(let j=-7;j<=7;j++)if(Math.abs(j*.111)<width/2)slab(.015,0,j*.111,.018,h,.014,0xe6e5da)
   for(const k of [-.18,.34])slab(.018,h*k,0,.022,.022,width,0xdde1d8)
  }
  if(s>0&&h>1.4&&!(i>=2&&z>washStart)){
   // Shallow folded green drapes in alternating states of opening.
   const n=3+Math.floor(7*(.5+.5*Math.sin(4*z+i*5)))
   slab(-.305,h/2+.075,0,.042,.049,width+.32,0xa3a396)
   for(const t of [-1,1])for(let j=0;j<n;j++){
    const c=[0x819886,0xa7bea1,0x93ab94,0xaec49e][(i+(j%2))%4]
    box(x-.304,v-.037,z+t*(width/2+.093-j*.085),.011,h+.15,.136,c,(j%2?1:-1)*.83)
   }
  }
 }
 for(const [i,y] of floors.entries()){
  for(const s of [1,-1]){
   let a=-15.9
   const positions=s>0?[-14.27,-10.98,-7.08,-3.08,.46,4,7.54,11.08]:
    [-14.27,-11.15,-5.97,-2.19,1.32,4.85,8.4,11.94]
   for(const z of positions){
    if(s>0&&i===0&&z===-7.08)continue
    const door=s>0&&i===0&&z===-10.98
    const mid=door?entry:z,w=door?4.18:1.67
    const bottom=door?0:Math.max(.91,s<0?pathY(z+1)-y+.48:0)
    const top=door?2.97:2.65
    if(bottom>top-.48)continue
    const l=mid-w/2,r=mid+w/2
    bay(s,y,a,l,0,pitch)
    bay(s,y,l,r,0,bottom);bay(s,y,l,r,top,pitch)
    if(!door)window(s,y,z,i,w,bottom,top)
    if(i>=2&&s>0&&z>washStart)box(front-.14,y+1.78,z,.024,1.74,w,0xc2d7cf)
    a=r
   }
   bay(s,y,a,i<2?15.9:endWall,0,pitch)
   if(i===0)bay(s,0,-15.9,15.9,0,y)
   if(s<0)box(rear-.05,y+pitch-.09,0,.21,.15,32.04,sill)
  }
  for(const z of [-14.26,-10.98,-7.08,-3.08,.46,4,7.54]){
   if(i===0&&Math.abs(z-entry)<3.3)continue
   tile(front+.235,y+2.86,z,.49,.118,3.43)
   tile(front+.236,y+.78,z,.498,.105,3.43)
   const top=i===3?y+2.92:y+pitch+.724
   tile(front+.098,(y+.83+top)/2,z+1.704,.208,top-y-.83,.156)
   if(i===0||Math.sin(i+z)>.41||i===1&&Math.abs(z-entry)<3.75)continue
   const q=z+.44
   box(front+.24,y+.439,q,.42,.523,.89,0xe7e2d3)
   face(front+.454,y+.439,q+.156,.485,.485,m.vent,half)
   box(front+.46,y+.58,q-.287,.015,.055,.153,0x537987)
   for(const t of [-.31,.31])box(front+.21,y+.117,q+t,.48,.123,.038,0x687672)
   const pipe=new T.CatmullRomCurve3([new T.Vector3(.24,0,-.43),new T.Vector3(.25,-.19,-.58),
    new T.Vector3(.15,-.24,-1.02),new T.Vector3(0,.11,-1.18)])
   add(new T.TubeGeometry(pipe,12,.018,6),0xbcad94,front,y+.41,q)
  }
 }
 // Stair end window lights the half-landings between the storeys.
 let baseY=0
 for(let i=0;i<3;i++){
  const bottom=floors[i]+rise*steps+.88
  const h=bottom-baseY
  box(axis,baseY+h/2,-15.81,4.04,h,.18,cream)
  panel(axis,baseY+h/2,-15.903,4.4,h,m.brick,PI,0,2)
  for(let t of [-1,1]){
   box(axis+t*1.61,bottom+.85,-15.81,.82,1.7,.18,cream)
   panel(axis+t*1.7,bottom+.85,-15.903,1,1.7,m.brick,PI,0,2)
  }
  face(axis,bottom+.85,-15.81,2.4,1.7,m.glass)
  for(let j=-2;j<=2;j++)box(axis+j*.6,bottom+.85,-15.81,.052,1.7,.078,alum)
  for(let j=-9;j<=9;j++)box(axis+j*.126,bottom+.85,-15.924,.013,1.7,.016,0x858983)
  for(const v of [0,1.26,1.7])box(axis,bottom+v,-15.81,2.44,.05,.08,alum)
  box(axis,bottom-.055,-15.84,2.65,.09,.48,sill)
  baseY=bottom+1.7
 }
 box(axis,(13.04+baseY)/2,-15.81,4.04,13.04-baseY,.18,cream)
 panel(axis,(13.04+baseY)/2,-15.903,4.4,13.04-baseY,m.brick,PI,0,2)
 box(axis,3.19,14.545,4.04,6.38,2.71,cream)
 panel(axis,3.19,15.903,4.4,6.38,m.brick,0,0,2)
 box(axis,13.06,0,4.74,.173,32.11,sill)
 for(const s of [-1,1]){
  const X=axis+s*2.11
  rod(X,14.29,-15.77,X,14.29,15.77,.013,m.steel)
  rod(axis-2.11,14.29,15.77*s,axis+2.11,14.29,15.77*s,.013,m.steel)
  for(let j=-7;j<=7;j++)rod(X,13.09,j*2.25,X,14.29,j*2.25,.012,m.steel)
 }
 tile(front+.017,13.58,0,.196,.94,31.84)
 // Light aluminium transom, fixed side lights and the two glass leaves
 // slid back against them. The centre remains clear throughout the walk.
 for(const d of [-2.09,-1.06,1.06,2.09])box(front-.063,1.63,entry+d,.12,2.98,.068,alum)
 for(const v of [.175,2.71,3.08])box(front-.065,v,entry,.125,.074,4.24,alum)
 face(front-.08,2.9,entry,4.11,.35,m.glass,half)
 for(const t of [-1,1]){
  const z=entry+1.574*t
  face(front-.07,1.45,z,1.01,2.51,m.glass,half)
  box(front+.016,1.42,z,.034,2.48,1.018,m.glass,0,false)
  for(const k of [1.046,1.185])box(front+.044,k,z,.018,.042,.99,0x72ada4)
  pole(front+.129,1.34,entry+1.184*t,.021,.72,m.steel)
  for(const k of [1.085,1.596])box(front+.087,k,entry+1.184*t,.107,.025,.027,m.steel)
  box(front+.07,1.54,entry+2.495*t,.096,1.17,.62,0xd7d4c2)
  print('notice',front+.124,1.54,entry+2.495*t,.58,1.12,half,(c,w,h)=>{
   c.fillStyle='#338b92';c.fillRect(0,0,w,h)
   lettering(c,'温馨提示',w/2,39,31,'#fffcf0')
   const lines=['轻声慢步','上下楼梯靠右行','爱护公物','保持环境整洁']
   for(let j=0;j<4;j++)lettering(c,lines[j],w/2,100+j*52,21,'white')
   c.fillStyle='#f2ede0';c.fillRect(15,68,w-30,3)
  },184,316)
 }
 box(-18.986,.142,entry,1.036,.008,2.21,0x8b4136)
 for(let j=-12;j<=12;j++)box(-18.986+j*.039,.147,entry,.008,.003,2.14,0xac5e46)
 for(const j of [-1,1])box(-18.986,.148,entry+1.014*j,1.02,.004,.012,0xe0ac6f)
}

function staircase(ctx){
 const {box,panel,m,rod,pole,print}=ctx
 function floor(a,b,h){
  box(axis,h-.085,(a+b)/2,4.04,.17,b-a,0xe7e1ce)
  panel(axis,h+.001,(a+b)/2,4.04,b-a,m.stone,0,-half,2.4)
 }
 for(let i=0;i<4;i++){
  const y=floors[i]
  floor(foot,endWall,y)
  if(i<2)box(axis,y+1.52,endWall,4.04,head,.12,cream)
  if(i===3){
   // A guard closes the unused uphill half on the top storey.
   for(let j=0;j<=12;j++)pole(-23.65+j*.142,y+.51,foot,.016,1.02,0x66787a)
   for(let k of [.15,1.01])rod(-23.76,y+k,foot,axis,y+k,foot,.04,m.steel)
   break
  }
  const mid=y+pitch/2
  floor(-15.72,turn,mid)
  const top=i===2?12.82:mid+head
  box(axis,top-.04,-14.54,1.14,.061,.25,m.lamp)
  print('turn'+i,axis,mid+1.73,-15.664,.57,.28,0,(c,w,h)=>{
   c.fillStyle='#256156';c.fillRect(0,0,w,h)
   lettering(c,(i+1)+'F   ↱   '+(i+2)+'F',w/2,h/2,35,'white')
  },208,84)
  box(axis,mid+1.73,-15.718,.6,.31,.091,0xe9dfce)
  for(const s of [-1,1]){
   const x=axis+1.025*s
   const z0=s<0?foot:turn,h0=s<0?y:mid
   for(let j=0;j<steps;j++){
    const z=z0+s*run*(j+.5),h=h0+rise*(j+1)
    box(x,h-.164,z,1.99,.323,run,0xb9b6ac)
    panel(x,h,z,1.99,run,m.stone,0,-half,2.4)
    box(x,h-.023,z-s*(run/2-.006),1.99,.041,.052,0xd5d1be)
    for(const dz of [.048,.076])box(x,h+.002,z-s*(run/2-dz),1.91,.003,.011,0x696960)
   }
   const a=z0+s*.052,b=z0+s*(steps*run-.044)
   const low=h0+rise,high=h0+steps*rise+.073
   const slope=new T.BoxGeometry(1.99,.135,Math.hypot(steps*run,steps*rise))
   ctx.add(slope,cream,x,h0+pitch/4-.158,(foot+turn)/2,0,-s*Math.atan2(rise,run))
   // One continuous rail at each edge and balusters down the central well.
   for(const edge of [1,-1]){
    const u=x+s*edge*.905,inner=edge<0
    for(const k of inner?[.18,.944]:[.944])
     rod(u,low+k,a,u,high+k,b,k>.5?.036:.019,k>.5?m.steel:0x485958)
    const n=inner?20:5
    for(let j=0;j<=n;j++){
     const z=a+(b-a)*j/n,h=low+(high-low)*j/n
     if(inner){
      const bottom=h0+rise*(Math.min(9,Math.floor(j*steps/n))+1)
      pole(u,(bottom+h+.944)/2,z,j%5?.012:.026,h+.944-bottom,0x536360)
      if(j%5===0)pole(u,bottom+.024,z,.052,.045,m.steel)
     }else rod(u,h+.94,z,u+.10*s,h+.82,z,.017,m.steel)
    }
   }
  }
  rod(axis-.12,mid+1.017,turn+.044,axis+.12,mid+rise+.944,turn+.052,.036,m.steel)
  if(i)rod(axis+.12,y+1.017,foot-.044,axis-.12,y+rise+.944,foot-.052,.036,m.steel)
 }
 // The ground-level space under the return flight is enclosed.
 box(axis+1.023,floors[0]+1.452,foot-.07,1.99,2.904,.14,cream)
 box(axis,floors[0]+.698,(foot+turn)/2,.055,1.396,foot-turn,cream)
 box(axis,12.893,(endWall-15.72)/2,4.04,.166,endWall+15.72,cream)
}

function interior(ctx,i,y){
 const {m,box,face,print,block}=ctx
 const board=0x225c59,oak=0xac7549,brass=0xc59d5e
 // Low wall facing, skirting, and a slender stone border in the poured floor.
 for(const t of [-1,1]){
  const x=axis+t*2.008
  for(const [a,b] of t===1&&!i?[[foot,-10.44],[-6.26,endWall]]:[[foot,endWall]]){
   if(a>=b)continue
   const v=(b-a)/2
   box(x,y+.393,a+v,.023,.786,b-a,0xdad9c3)
   box(x-t*.012,y+.077,a+v,.025,.154,b-a,base)
   box(x-t*.002,y+.802,a+v,.036,.034,b-a,trim)
  }
  box(axis+t*1.822,y+.002,(foot+endWall)/2,.061,.003,endWall-foot,0x887768)
  box(axis+t*1.76,y+.002,(foot+endWall)/2,.017,.003,endWall-foot,0x746555)
 }
 for(const z of [foot+.03,wing,main,endWall-.24]){
  box(axis,y+.002,z,3.71,.003,.055,0x857569)
  if(z!==foot+.03)box(axis,y+head-.094,z,4.04,.188,.244,0xebe8db)
 }
 // The short front room opens onto the western gallery at both ends.
 for(const z of [main,wing]){
  box(-21.05,y+head/2,z,2.54,head,.124,cream)
  box(-23.07,y+head-.24,z,1.5,.48,.124,cream)
  for(const t of [-1,1])box(-21.05,y+.068,z+t*.069,2.54,.136,.023,base)
 }
 for(const [a,b] of [[wing,doors[0]-.73],[doors[0]+.73,doors[1]-.73],[doors[1]+.73,main]]){
  const z=(a+b)/2
  box(divider,y+.596,z,.126,1.192,b-a,cream)
  box(divider,y+2.742,z,.126,.596,b-a,cream)
  box(divider,y+.075,z,.154,.15,b-a,base)
  box(divider,y+.83,z,.158,.035,b-a,trim)
  face(divider,y+1.82,z,b-a,1.26,m.glass,half)
  const n=Math.ceil((b-a)/.74)
  for(let j=0;j<=n;j++)box(divider,y+1.82,a+j*(b-a)/n,.097,1.28,.042,trim)
  for(const h of [1.2,2.20,2.45])box(divider,y+h,z,.12,.05,b-a,trim)
  box(divider,y+1.162,z,.218,.053,b-a,0xbdb6a7)
 }
 for(const z of doors){
  box(divider,y+2.767,z,.13,.546,1.46,cream)
  for(const h of [0,2.523])box(divider,y+h+.019,z,.185,.036,1.51,base)
  for(const t of [-1,1])box(divider,y+1.25,z+t*.727,.174,2.51,.066,base)
  // Oak leaves folded flat against the inner returns.
  const dir=z<0?-1:1,Z=z+dir*.93
  box(-21.52,y+1.22,Z,1.38,2.44,.062,m.wood)
  box(-21.52,y+1.711,Z-dir*.034,.88,.68,.014,0x5d7374)
  box(-21.52,y+1.711,Z-dir*.043,.827,.632,.012,0x8faba8)
  box(-20.943,y+1.01,Z-dir*.064,.048,.214,.05,m.steel)
  box(-21.004,y+1.043,Z-dir*.115,.176,.022,.037,m.steel)
  block(-21.52,Z,1.38,.085)
 }
 for(const t of [-1,1])box(-23.07+t*.701,y+1.26,main,.065,2.52,.189,base)
 box(-23.07,y+2.53,main,1.48,.09,.189,base)
 // Flush LED strips at the landing and in the gallery.
 for(const [x,z] of [[axis,-8.24],[-23.07,-3.94],[-23.07,.41],[-21.04,-3.52],[-21.04,.51],
                      [axis,3.92],[axis,6.51],[axis,9.1],[axis,11.69]]){
  const cx=i>=2&&z>main?pairX:x
  const cz=i>=2&&z>main&&z<9?z+.43:z===9.1&&i>=2?9.68:z
  box(cx,y+head-.056,cz,.293,.108,1.21,0xc0c2b8)
  for(const s of [-1,1])box(cx+s*.062,y+head-.12,cz,.083,.024,1.143,m.lamp,0,false)
 }
 const name=rooms[i]
 // One engraved number, a directory, and a small plant break up the hall.
 const wall=rear+.18
 for(let j=-13;j<=13;j++)box(wall+.042,y+1.517,entry+j*.105,.082,3.034,.077,j%2?oak:0x925f3f)
 box(wall+.1,y+1.64,entry,.071,1.938,2.497,0xe3d9bf)
 box(wall+.144,y+1.64,entry,.021,1.882,2.441,board)
 print('floor'+i,wall+.16,y+1.64,entry,2.38,1.818,half,(c,w,h)=>{
  c.fillStyle='#255855';c.fillRect(0,0,w,h)
  lettering(c,'南 山 中 学    /    综 合 楼',w/2,35,22,'#f2dcaa')
  lettering(c,(i+1)+'F',w/2,117,106,'#fff5d8')
  c.fillStyle='#caa875';c.fillRect(28,184,w-56,2)
  for(let j=0;j<name.length;j++)lettering(c,'←    '+name[j],w/2,212+j*(80/name.length),29,'#f6f4e7')
 },400,304)
 for(const h of [.677,2.616])box(wall+.137,y+h,entry,.043,.034,2.5,brass)
 for(const s of [-1,1]){
  box(wall+.256,y+2.778,entry+s*.661,.135,.083,.153,0xa5967c)
  box(wall+.256,y+2.727,entry+s*.661,.101,.027,.113,m.lamp)
 }
 plant(ctx,-23.56,y,-6.52,.87)
 // The arrows and floor labels remain legible from either end of the lobby.
 if(i>=2)pairedDoors(ctx,y)
 for(const [j,x,z] of [[0,-21.06,wing],[1,-21.06,main]]){
  if(i>=2&&j===1)continue
  const px=j?-23.07:x,py=y+(j?2.689:2.183)
  box(px,py,z-.093,1.35,j?.264:.41,.057,board)
  print('room'+i+'-'+j,px,py,z-.125,1.303,j?.251:.367,PI,(c,w,h)=>{
   c.fillStyle='#22625f';c.fillRect(0,0,w,h)
   lettering(c,name[j],w*.5,h*.53,38,'#fff9df')
  },264,76)
 }
 if(i===0){
  box(-20.78,y+1.48,foot+.04,.968,1.58,.086,0x86352a)
  print('fire',-20.78,y+1.48,foot+.086,.894,1.52,0,(c,w,h)=>{
   c.fillStyle='#b34331';c.fillRect(0,0,w,h)
   c.fillStyle='#65362c';c.fillRect(10,11,w-20,131)
   lettering(c,'消 火 栓',w/2,63,27,'#f3e8d5')
   lettering(c,'119',w/2,108,31,'#f3e8d5')
   c.fillStyle='#963726';c.fillRect(6,156,w-12,3)
   lettering(c,'灭 火 器',w/2,210,25,'#f3e8d5')
  },160,272)
  for(const h of [1.17,1.8])box(-20.42,y+h,foot+.113,.036,.155,.034,m.steel)
 }else{
  // Green exit sign above each open descending flight.
  box(-20.8,y+2.78,foot+.09,.703,.258,.06,0x286143)
  print('exit',-20.8,y+2.78,foot+.126,.684,.24,0,(c,w,h)=>{
   c.fillStyle='#087845';c.fillRect(0,0,w,h)
   lettering(c,'↓  安全出口',w/2,h/2,29,'#edffc9')
  },208,76)
  plant(ctx,-20.24,y,-6.47,1.13)
 }
}


function bridge({m,box,face,add,panel,print,tile,canvas},block){
 const green=m.glass.clone()
 green.color.setHex(0x42b599);green.opacity=.48
 // The lower glazed bay stops at the steps, leaving the lane under
 // the upper galleries open to the teaching terrace.
 const lowerGlass=new T.MeshStandardMaterial({metalness:.21,roughness:.17,envMapIntensity:.67,
  map:canvas(512,512,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,85,h)
   for(const [k,v] of [[0,'#1f413a'],[.25,'#436a57'],[.33,'#78ac90'],[.64,'#528b77'],[1,'#32584a']])g.addColorStop(k,v)
   c.fillStyle=g;c.fillRect(0,0,w,h);c.fillStyle='#162d2666'
   for(let x=0;x<w;x+=7)c.fillRect(x,0,.75,h)
   for(let y=0;y<h;y+=7)c.fillRect(0,y,w,.75)
   for(const x of [57,65,250,414])c.fillRect(x,0,6,h)
   for(const y of [81,164,408])c.fillRect(0,y,w,4)
   c.fillStyle='#ecf7d6b3'
   for(const x of [45,345])c.fillRect(x,129,93,4)
  })})
 block(axis,14.94,4.4,1.92)
 for(const s of [-1,1]){
  const x=axis+2.218*s
  face(x,5.18,14.54,2.65,2.05,lowerGlass,s*half)
  for(let i=-2;i<=2;i++)box(x,5.18,14.54+i*.657,.07,2.08,.041,0x465856)
  for(const y of [4.16,5.76,6.2])box(x,y,14.54,.07,.045,2.66,0x465856)
  const label=canvas(112,512,(c,w,h)=>{
   c.fillStyle='#fafcf1';c.fillRect(0,0,w,h);c.strokeStyle='#b29a64';c.lineWidth=5;c.strokeRect(3,3,w-6,h-6)
   for(let j=0;j<12;j++){
    c.fillStyle=j%2?'#72a381a6':'#80a8b3a1'
    c.beginPath();c.ellipse(j*9,h-17+8*Math.sin(j*.6),13,8,-.4,0,7);c.fill()
    c.beginPath();c.ellipse(6+j*4,15+j%4*5,7,14,.68,0,7);c.fill()
   }
   c.fillStyle='#1f2d35';c.textAlign='center';c.font='bold 41px KaiTi,serif'
   Array.from(s===1?'腹有诗书气自华':'读书破万卷').forEach((ch,k,a)=>c.fillText(ch,56,272+(k-(a.length-1)/2)*56))
  })
  for(const z of [16.24,19.17]){
   const cx=axis+s*1.905,h=linkHeight(2,z)-LOWER-.15
   tile(cx,LOWER+h/2,z,.5,h,.5)
   block(cx,z,.5,.5)
   const side=z<17?1:-1
   box(cx,LOWER+1.96,z+side*.256,.33,1.37,.013,0xab915c)
   face(cx,LOWER+1.96,z+side*.265,.319,1.36,label,side>0?0:PI)
   box(cx,LOWER+h-.08,z, .57,.16,.57,cream)
  }
 }
 face(axis,4.855,15.92,3.24,2.99,lowerGlass)
 for(let k=-2;k<=2;k++)box(axis+.804*k,4.855,15.97,.046,3,.056,0x38494a)
 for(const y of [3.36,5.64,6.32])box(axis,y,15.97,3.25,.046,.061,0x38494a)
 const {back,run,count,width,landing}=porchSteps
 for(const z of [16.24,17.70,19.17])tile(axis,linkHeight(2,z)-.276,z,4.31,.23,.205)
 for(const s of [-1,1]){
  const x=axis+s*.081
  box(x,4.47,16.018,.021,.63,.028,m.steel)
  for(const y of [4.204,4.736])box(x,y,15.976,.021,.025,.103,m.steel)
 }
 for(let j=0;j<count;j++){
  const depth=j?run:run+landing,edge=back+landing+(j+1)*run
  const h=(floors[1]-LOWER)*(count-j)/count,z=edge-depth/2
  box(axis,LOWER+h/2,z,width,h,depth,0x918a7f)
  panel(axis,LOWER+h+.002,z,width,depth,m.stone,0,-half,2.4)
  box(axis,LOWER+h-.018,edge,width,.036,.03,0xcbc4b9)
  for(const dz of [.055,.078])box(axis,LOWER+h+.003,edge-dz,width-.05,.002,.009,0x666459)
 }
 // Same slope as the walking surface, meeting the gallery at its slab edge.
 for(const i of [2,3]){
  for(const [a,b] of [[endWall,15.9],[15.9,19.63],[19.63,19.90]]){
   const lo=linkHeight(i,a),hi=linkHeight(i,b)
   const z=(a+b)/2,y=(lo+hi)/2,len=Math.hypot(b-a,hi-lo)
   const slope=-Math.atan2(hi-lo,b-a)
   add(new T.BoxGeometry(4.4,.178,len),0xd9dace,axis,y-.09,z,0,slope)
   const g=new T.PlaneGeometry(4.04,len),uv=g.attributes.uv
   for(let k=0;k<4;k++)uv.setXY(k,(axis+4.04*(uv.getX(k)-.5))/2.4,(len*uv.getY(k)-b)/2.4)
   add(g,m.stone,axis,y+.001,z,0,-half+slope,false)
   for(const s of [-1,1]){
    add(new T.BoxGeometry(.05,.003,len),0x71675d,axis+1.768*s,y+.002,z,0,slope)
    if(a>=19.63)continue
    const x=axis+2.11*s
    add(new T.BoxGeometry(.18,.884,len),cream,x,y+.43,z,0,slope)
    add(new T.BoxGeometry(.246,.058,len),0xb4b4a5,x,y+.89,z,0,slope)
    face(x,y+1.91,z,b-a,2.17,green,s*half)
    face(x+s*.014,y+2.704,z,b-a,.49,green,s*half)
    for(const h of [.931,2.414,2.962])box(x,y+h,z,.097,.047,b-a,0x506765)
    tile(x+s*.028,y+1.52,a+.084,.218,3.14,.184)
    panel(x+s*.096,y+.441,z,b-a,.855,m.brick,s*half,0,2)
    const n=Math.ceil((b-a)/.73)
    for(let k=0;k<=n;k++)box(x,y+1.89,a+(b-a)*k/n,.092,2.25,.042,0x829890)
    box(x,y+3.02,z,.18,.415,b-a,cream)
   }
  }
  for(const s of [-1,1]){
   box(axis+1.56*s,floors[i]+1.61,19.573,1.02,3.41,.155,cream)
   box(axis+s*linkHalf,floors[i]+1.51,19.553,.075,3.17,.203,trim)
  }
  box(axis,floors[i]+2.921,19.553,2.13,.546,.188,cream)
  box(axis,floors[i]+2.741,19.458,1.48,.358,.045,0x2e5956)
  print('to-school'+i,axis,floors[i]+2.741,19.43,1.408,.321,PI,(c,w,h)=>{
   c.fillStyle='#255855';c.fillRect(0,0,w,h)
   lettering(c,'↑  教学楼  '+i+'F',w/2,h/2,37,'white')
  },306,72)
  box(axis,floors[i]+2.948,15.424,.33,.088,1.32,m.lamp)
  box(axis,floors[i]+2.949,18.016,.33,.088,1.32,m.lamp)
 }
 box(axis,13.084,17.795,4.52,.206,3.79,cream)
}

function pairedDoors(ctx,y){
 const {m,box,face,print}=ctx
 // Continue the gallery past the two opposing doors, not through either room.
 for(const [a,b] of [[main,officeEnd],[washStart,endWall]]){
  const z=(a+b)/2,d=b-a
  box(divider,y+1.52,z,.127,3.04,d,cream)
  box(divider,y+.089,z,.153,.178,d,base)
  box(divider,y+.84,z,.154,.049,d,trim)
  box(-23.06,y+2.936,z,.194,.082,1.109,m.lamp)
 }
 box(-21.05,y+1.52,endWall,2.54,3.04,.133,cream)
 for(const [z,s,text] of [[officeEnd,1,'教师办公室'],[washStart,-1,'卫生间']]){
  for(const t of [-1,1]){
   box(pairX+t*.979,y+1.52,z,.576,3.04,.128,cream)
   box(pairX+t*.694,y+1.257,z,.074,2.514,.175,0x664e40)
  }
  box(pairX,y+2.772,z,1.392,.536,.128,cream)
  box(pairX,y+2.508,z,1.47,.076,.176,0x664e40)
  box(pairX,y+.012,z,1.367,.023,.16,0x8f8381)
  // Double-faced projecting plaques can both be read from the long gallery.
  box(divider+.017,y+2.217,z+s*.309,.067,.254,.562,0x205659)
  for(const t of [-1,1])print(text,divider+.056*t,y+2.217,z+s*.309,.548,.24,t*half,(c,w,h)=>{
   c.fillStyle='#215e60';c.fillRect(0,0,w,h)
   lettering(c,text,w/2,h*.52,39,'#fffae7')
  },226,98)
  box(pairX,y+2.727,z+s*.089,1.14,.29,.061,0x205659)
  print('over'+text,pairX,y+2.727,z+s*.125,1.102,.278,s>0?0:PI,(c,w,h)=>{
   c.fillStyle='#215e60';c.fillRect(0,0,w,h)
   lettering(c,text,w/2,h/2,38,'#fffae7')
  },255,64)
 }
 const x=front-.21
 box(x,y+1.67,9.66,.036,.75,1.078,0x9c8b69)
 print('path',x-.023,y+1.67,9.66,1.034,.719,-half,(c,w,h)=>{
  c.fillStyle='#245654';c.fillRect(0,0,w,h)
  lettering(c,'←  教师办公室',w/2,39,28,'#fff3ce')
  lettering(c,'卫生间  →',w/2,86,28,'#fff3ce')
  lettering(c,'教学楼连廊  →',w/2,130,25,'white')
 },272,161)
}

