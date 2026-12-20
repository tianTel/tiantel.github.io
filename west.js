import * as T from 'three'
import {createBatches} from './batches.js'
import {steps,cutX,courses,head,path,pathLeft,pathRight,pathY,grades,wallZ} from './west-layout.js'
import {LOWER as low,cliff} from './elevation.js'
import {FIELD_Y as high} from './field-layout.js'
import {cycleShelter} from './cycle-shelter.js'

const PI=Math.PI
// Keep each assembly selectable after the static meshes have been batched for WebGL.
export function westCampus(helpers){
 const {scene,grain,finishes,canvas,repeat}=helpers
 const part=(label,build)=>{
  const batch=createBatches({add(mesh){
   mesh.userData.west=label
   scene.add(mesh)
  }})
  function rod(a,b,r,m,square=false){
   const v=new T.Vector3(...b).sub(new T.Vector3(...a))
   const g=square?new T.BoxGeometry(r,v.length()+.004,r):new T.CylinderGeometry(r,r,v.length()+.005,r<.017?6:10)
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
   batch.add(g,m,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2)
  }
  build({...helpers,...batch,rod})
  batch.finish()
 }
 let state=280622
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const granite=canvas(768,768,(c,w,h)=>{
  c.drawImage(grain('#c2bdb1',.11).image,0,0,w,h)
  for(let i=0;i<36500;i++){
   const u=rand(),s=.25+rand()**3*2.18
   c.fillStyle=u<.22?'#292b2776':u<.47?'#ffffed95':u<.72?'#887e6b72':'#ded4bd75'
   c.fillRect(rand()*w,rand()*h,s,s*(.47+rand()))
  }
 })
 const rock=finishes.surface('NS_StoneSteps',repeat(granite,1,1),.93,.009)
 rock.vertexColors=true
 part('西端石阶',h=>stoneSteps(h,rock,rand))
 part('综合楼小道',sideLane)
 part('综合楼侧墙',sideWall)
 part('自行车棚',cycleShelter)
}

function stoneSteps({box,pole,rod,add,finishes,grain,repeat,garden,face},rock,rand){
 const {x,width,foot,cheek}=steps
 const pos=[],uv=[],color=[],base=new T.Color()
 // Broken corners, small edge bevels, and darker fracture faces. Project in
 // metres so the grain retains its size on the broad landing and narrow caps.
 function stone(cx,cz,w,d,b,t,tint,rough=.014){
  const dx=w/2,dz=d/2,bev=Math.min(rough*.54,.023)
  const chip=()=>Math.min(dx*.38,dz*.38,rough*(.38+rand()*1.3))
  const outline=[[-dx,-dz+chip()],[-dx,dz-chip()],[-dx+chip(),dz],[dx-chip(),dz],
                 [dx,dz-chip()],[dx,-dz+chip()],[dx-chip(),-dz],[-dx+chip(),-dz]]
  const rim=(h,inset)=>outline.map(([u,v])=>[cx+u*(1-inset/dx),h,cz+v*(1-inset/dz)])
  const bot=rim(b,bev*.25),edge=rim(t-bev,0),cap=rim(t,bev)
  const grey=.88+.19*rand(),su=rand(),sv=rand()
  base.setHex(tint).multiplyScalar(grey)
  function vertex(p,k){
   pos.push(...p);uv.push(p[0]+p[1]*.53+su,p[2]+p[1]*.89+sv)
   color.push(base.r*k,base.g*k,base.b*k)
  }
  for(let i=0;i<8;i++){
   const j=(i+1)%8
   vertex([cx,t,cz],1.04);vertex(cap[i],1);vertex(cap[j],1)
   const shade=.73+.13*rand()
   for(const [r,s,v0,v1] of [[bot,edge,.47,shade],[edge,cap,.86,1.09]]){
    vertex(r[i],v0);vertex(r[j],v0);vertex(s[j],v1)
    vertex(s[j],v1);vertex(s[i],v1);vertex(r[i],v0)
   }
   vertex([cx,b,cz],.46);vertex(bot[j],.46);vertex(bot[i],.46)
  }
 }
 const shades=[0xdad9cf,0xd5d6d1,0xc6c7bf,0xd2cec1,0xc9cbcb]
 const tint=()=>shades[Math.floor(rand()*shades.length)]
 const plain=grain('#726f63',.09)
 const groove=0x615e54
 const rise=(high-low)/courses.length
 for(let i=0;i<courses.length;i++){
  const {z,depth,y}=courses[i],d=i===courses.length-1?41.68-z:depth
  // Stagger the joints so they do not run down the centreline.
  const split=i%3===1?[0,.28+.08*rand(),.73+.07*rand(),1]:[0,.42+.22*rand(),1]
  const mid=z+d/2
  box(x,(low+y)/2-.095,mid,width-.025,y-low+.01,d,plain)
  for(let j=1;j<split.length;j++){
   const a=split[j-1],b=split[j]
   const center=x+width*((a+b)/2-.5),length=width*(b-a)
   stone(center,mid,length-.0035,d-.002,y-rise-.009,y,tint())
   // The shallow anti-slip lines follow each slab, stopping short of its joint.
   for(const inset of [.042,.064])box(center,y+.0005,z+inset,length-.051,.0017,.007,groove,0,false)
  }
  for(const s of [-1,1]){
   const side=x+s*(width+cheek)/2
   // Above the old cliff the retaining cheek holds back the lawn.
   const top=Math.max(y+.085,z>=cliff.crest-.32?high+.055:y+.085)
   const base=s>0?low-.04:low-.08
   box(side,(base+top)/2-.047,mid,cheek-.04,top-base-.11,d,plain)
   const lower=Math.max(base,s<0?y-.24:z<cliff.foot?low-.05:y-.46)
   const n=Math.max(1,Math.ceil((top-lower)/.24))
   for(let j=0;j<n;j++){
    const h=lower+j*(top-lower)/n,k=h+(top-lower)/n
    stone(side,mid,cheek+.006+rand()*.03,d-.002,h,k-.002,rand()<.24?0xadae85:0xb2ad9f,.034)
   }
   // End the rail well before the cross path.
   {
    const railX=x+s*(width/2-.094)
    const next=courses[i+1]
    const points=[[z,y]]
    if(i===0)points.unshift([z-.16,y])
    if(i===9)points.push([z+depth-steps.run,y])
    if(next)points.push([next.z,next.y])
    else points.push([z+.32,y])
    for(let k=1;k<points.length;k++)for(const r of [.52,.926]){
     const [a,u]=points[k-1],[b,v]=points[k]
     rod([railX,u+r,a],[railX,v+r,b],r>.7?.033:.017,finishes.steel)
    }
    const posts=i===0?[points[0]]:i===9?[points[1]]:!next?[points.at(-1)]:[3,6,10,13,16].includes(i)?[[z+.095,y+rise*.095/steps.run]]:[]
    for(const [a,u] of posts){
     const bottom=i===0?low:y
     pole(railX,(bottom+u+.927)/2,a,.029,u+.927-bottom,finishes.steel)
     pole(railX,bottom+.026,a,.074,.052,0x727e7b)
    }
   }
   if(s<0){
    box(-34.53,(low+top)/2-.06,mid,.47,top-low+.08,d,plain)
    box(-34.51,top-.026,mid,.38,.022,d,0x66553a)
    if(i%2===0||i===19)garden.bush(-34.53,mid,.224+.056*Math.sin(3*i),0x759343,top-.04)
    if(i===9||i===19)garden.bush(-34.52,z+.105,.255,0x749044,top-.04)
    if(i===9){
     for(let row=0;row<7;row++){
      const h=y-.12+row*.27
      stone(-34.52,z-.016,.39,.114,h,h+.267,0xa49f8d,.03)
     }
    }
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setAttribute('color',new T.Float32BufferAttribute(color,3))
 g.computeVertexNormals()
 add(g,rock,0,0,0)
 // Close the exposed end of the raised ground and finish the edges at the crest.
 box(cutX-.05,(high+low)/2,(cliff.crest+head)/2,.07,high-low,head-cliff.crest,plain)
 for(const s of [-1,1]){
  const u=x+s*1.53
  for(const z of [41.06,41.44])garden.bush(u,z,.26,0x647831,high)
 }
 const patch=finishes.stone(repeat(grain('#aca693',.09),1,2))
 face(x,low+.003,(foot+32)/2,width,foot-32,patch,0,-PI/2)
}

function sideLane({add,box,block,grain,canvas,repeat,plazaTiles,finishes,garden}){
 garden.hedge(-10.1,-17.1,8.78,1.31,1.09,0x507828,.419)
 const L=pathLeft,R=pathRight,a=path.start,b=path.end
 const coping=0xc4bfb2,metal=0x65716e
 const concrete=finishes.stone(repeat(grain('#b8b3a7',.087),1,1))
 // Align the red insets with the original plaza tiles. The two surfaces meet
 // along the old gate line and continue around the corner of the building.
 for(const [x0,x1,z0,z1] of [[L,-24,wallZ,a],[-24,-14.94,wallZ,-16]]){
  const g=new T.PlaneGeometry(x1-x0,z1-z0),uv=g.attributes.uv
  for(let i=0;i<4;i++){
   const x=x0+(x1-x0)*uv.getX(i),z=z1-(z1-z0)*uv.getY(i)
   uv.setXY(i,(x+24)/50,(14-z)/30)
  }
  add(g,plazaTiles,(x0+x1)/2,.008,(z0+z1)/2,0,-PI/2,false)
 }
 // Pavers continue up a gentle three-span ramp. All trim follows its grade.
 const paving=finishes.surface('NS_WestPath',repeat(canvas(640,640,(c,w,h)=>{
  c.drawImage(grain('#b0ada2',.082).image,0,0,w,h)
  for(let j=0;j<6;j++){
   const y=j*h/6
   for(let i=0;i<4;i++){
    const x=i*w/4
    c.fillStyle=['#615d5710','#5c625a14','#d2c4ab29','#d3d2c318','#f8eece2e'][(i*7+j*13+i*j)%5]
    c.fillRect(x,y,w/4,h/6)
    c.fillStyle='#5553459f';c.fillRect(x,y,1.5,h/6);c.fillRect(x,y,w/4,1.6)
    c.fillStyle='#f3f6e062';c.fillRect(x+1.5,y+1.6,w/4,1.2)
   }
  }
 }),1,1),.9,.007)
 const gardenBed=repeat(grain('#666d39',.16),1,1)
 function plane(l,r,start,end,y0,y1,mat,s=3.2){
  const g=new T.PlaneGeometry(r-l,Math.hypot(end-start,y1-y0))
  const uv=g.attributes.uv
  for(let j=0;j<4;j++)uv.setXY(j,uv.getX(j)*(r-l)/s,(a-end+(end-start)*uv.getY(j))/s)
  add(g,mat,(l+r)/2,(y0+y1)/2,(start+end)/2,0,-PI/2-Math.atan2(y1-y0,end-start),false)
 }
 const spans=[[wallZ,0],...grades]
 for(let i=1;i<spans.length;i++){
  const [s,h]=spans[i-1],[t,k]=spans[i],dz=t-s
  const angle=-Math.atan2(k-h,dz)
  function kerb(x,w,y,ht,m){
   const g=new T.BoxGeometry(w,ht,Math.hypot(dz,k-h)+.004)
   add(g,m,x,(h+k)/2+y,(s+t)/2,0,angle)
  }
  if(s>=a){
   plane(L,R,s,t,h,k,paving)
   kerb(path.x,R-L,-.159,.29,0x9b9583)
   kerb(R+.14,.32,-.081,.28,0x918978)
   kerb(R+.14,.33,.073,.045,coping)
   // Shallow drain and periodic slotted covers beside the wall.
   kerb(R-.094,.17,.004,.012,0x777b75)
   for(let z=s+1;z<t;z+=3.6){
    add(new T.BoxGeometry(.163,.007,.402),0x3a4547,R-.094,pathY(z)+.017,z,0,angle)
    for(let j=-5;j<=5;j++){
     const v=z+j*.035
     add(new T.BoxGeometry(.163,.008,.017),metal,R-.094,pathY(v)+.023,v,0,angle)
    }
   }
  }
  plane(-34.9,L,s,t,h+.146,k+.146,gardenBed,4)
  kerb(L,.16,.053,.28,0x978e7c);kerb(L,.181,.202,.047,coping)
  kerb(-34.9,.38,1.13,2.6,concrete)
  kerb(-34.9,.44,2.46,.16,coping)
 }
 // The wall on the planted side follows the path, including the long incline.
 // A low end wall terminates the raised terrace behind the cycle racks.
 box(-34.9,1.38,wallZ,.57,2.76,.57,concrete)
 box(-34.9,2.79,wallZ,.65,.12,.64,coping)
 box((L-34.9)/2,low+.34,b,L+34.9,.84,.23,concrete)
 box((L-34.9)/2,low+.78,b,L+34.9,.095,.28,coping)
 // Shape the garden into the splay at the turn and keep branches off the lane.
 for(const [x,z,h] of [[-30.1,-14.85,8.3],[-28.81,-8.5,7.4],[-32.05,-4.1,8.5],[-29.24,1.15,7.8],[-31.67,5.28,9.6],[-28.9,10.65,7.35],[-33,11.9,6.8]]){
  garden.tree(x,z,h,pathY(z)+.12)
 }
 for(let j=0;j<28;j++){
  const z=wallZ+.68+j*1.14,x=L-.74-.1*Math.sin(j)
  garden.bush(x,z,.54+.08*Math.cos(j*1.8),[0x758740,0x7c9838,0x8b9538,0x57703a][j%4],pathY(z)+.14)
  if(j%3===1)garden.bush(x-1.48,z,.87,0x78333a,pathY(z)+.12)
 }
 for(let i=0;i<4;i++)garden.tree(-24.8-i*3.15,wallZ-1.1,6.2+i*.55,.4)
 // Tall enough to separate the footpath from the lower forecourt.
 block(-21.8,14.95,4.41,1.9)
 // Narrow shoulder where the apron and ramp meet the side wall.
 box(R+.133,low+.135,b,.27,.27,.195,0xc6bdae)
}

function sideWall({box,pole,garden,block}){
 // The window openings and tiled returns are now part of the walkable shell.
 pole(-19.488,6.52,-12.652,.082,13.04,0xcebfab)
 box(-19.13,.13,-14.15,.81,.26,2.38,0xb6ae99)
 box(-19.13,.253,-14.15,.85,.071,2.44,0xd3c5ac)
 garden.hedge(-19.13,-14.15,.68,2.23,.45,0x81943e,.291)
 block(-19.13,-14.15,.85,2.44)
 for(const z of [-12.32,-1.8,8.84,15.62]){
  const floor=pathY(z)
  pole(-24.112,(13.13+floor)/2,z,.068,13.13-floor,0xe2ddd2)
  for(let i=0;i<7;i++){
   const y=i*1.93+.51
   if(y>floor)pole(-24.112,y,z,.081,.057,0xb4a795)
  }
 }
}
