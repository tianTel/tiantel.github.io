import {grainPatch,landscape} from './campus-art.js'
import * as T from 'three'
import {APRON_X,FIELD_Y,south,access,walkEnd,groveRows,groveX} from './field-layout.js'
import {height} from './elevation.js'
import {gateLevel} from './gate-layout.js'
import {cutX,head} from './west-layout.js'
import {STAIR_CENTERS,stairs} from './stair-layout.js'
import {forecourt} from './forecourt.js'
import {lawnFlowers} from './flowering.js'
import {parkedBike} from './parked-bike.js'
const Y=2.88,PI=Math.PI

export function grounds({finishes,scene,box,face,pole,add,block,shade,canvas,repeat,grain,garden}){
 const flat=(x,y,z,w,d,m)=>face(x,y,z,w,d,m,0,-PI/2)
 const concrete=grain('#aea99d',.068),stone=grain('#ccc6b6'),steel=0x849196
 const lawn=canvas(512,512,(c,w,h)=>grainPatch(c,w,h,'#759443',17229))
 lawn.name='NS_LawnLayout'
 const bush=(x,z,y,r=.56,col=0x6c8436)=>{garden.bush(x,z,r,col,y);shade(x,z,3*r,3*r,y+.013)}
 // The continuous Blender ramp starts at the edge of the front terrace.
 for(const [x,z,w,d] of [[-7.25,23,55.5,18],[26.25,27,11.5,10]]){
  box(x,1.41,z,w,2.82,d,stone)
  flat(x,Y,z,w,d,finishes.stone(repeat(concrete.clone(),w/6,d/6)))
 }
 block(0,27,61,10)
 for(const s of [-1,1]){
  // Along the sides, two planted terraces with the raised walkway above.
  const width=s>0?15.85:14.55,cx=s*(5+width*.5)
  for(let j=0;j<2;j++){
   const z=9.7+j*2.86,h=.95+.96*j
   flat(cx,h+.005,z,width-.14,2.74,repeat(lawn.clone(),3,1))
   for(let i=0;i<7;i++)bush(s*(6.15+i*2.04),z+.15,h,.54+i%2*.11,i%2?0x7d932e:0x74263d)
  }
  block(cx,13.91,width,.18)
  for(let x of [9.9,14.2,18])bush(s*x,14.72,Y,.66,0x6d3834)
  block(9*s,8.13,7.2,.21)
 }
 const greeting=canvas(256,238,(c,w,h)=>{
  c.fillStyle='#ac201e';c.fillRect(0,0,w,h);c.strokeStyle='#ffcb69'
  for(const d of [9,16]){c.lineWidth=d===9?4:2;c.strokeRect(d,d,w-d*2,h-d*2)}
  c.fillStyle='#ffdb75';c.font='bold 91px Microsoft YaHei'
  c.textAlign='center';c.fillText('友善',128,152)
 })
 parkedBike({add,box,block,shade,finishes})
 const px=-16.03,pz=14.96
 for(const t of [-1,1])pole(px,Y+.797,pz+t*.407,.021,1.59,finishes.steel)
 box(px,Y+1.154,pz,.067,.79,.87,steel)
 face(px-.037,Y+1.154,pz,.805,.737,greeting,-PI/2)
 block(px,pz,.078,.85)
 garden.sportsHedge(-12.26,14.36,13.6,.55,Y+.48,0x94a638,Y+.01)
 block(-12.26,14.36,13.6,.55)
 // The two glazed corridors over this passage are built in annex.js.
 // Side road ascending between the lawn and the balcony building.
 for(const s of [-1,1]){
  const x=24+s*3.54
  for(let i=0;i<16;i++){
   const z=6.25+i*.5
   bush(x,z,height(24,z)+.34,.29,s===1?0x527340:0x693940)
  }
  block(x,10,.27,8)
 }
 box(31.72,1.42,10.44,8.2,2.84,7.13,stone)
 for(let i=0;i<5;i++)garden.tree(28.9+i*1.55,10.45,5.6+i%3,Y)
 block(31.75,13.99,8.32,.22)
 box(31.75,3.33,14.02,8.32,1.04,.23,stone)
 box(20.56,.56,11.08,.42,1.12,5.91,stone)
 // Lawn visible on the right when looking at the gate.
 flat(18.6,.033,.01,6.8,15.97,repeat(lawn.clone(),1,2))
 garden.tree(20.6,-6.55,5.6)
 block(20.6,-6.55,.42,.42)
 for(const [x,z] of lawnFlowers)block(x,z,.42,.42)
 forecourt({box,face,add,canvas,finishes,repeat,garden,shade})
 const panel=canvas(1280,310,(c,w,h)=>{
  c.fillStyle='#ecf4ed';c.fillRect(0,0,w,h)
  for(let i=0;i<2;i++){
   const x=8+i*638
   c.fillStyle='#ab3b2e';c.fillRect(x,9,626,52)
   c.fillStyle='#ffe9a2';c.textAlign='center';c.font='bold 30px Microsoft YaHei'
   c.fillText(i?'夏 日 影 像　 ·　 林 荫 道':'校 园 公 告　 ·　 运 动 场',x+313,46)
   landscape(c,x,67,626,235,i)
  }
 })
 for(let k of [-1,1])pole(21.5,.9,1+k*3,.059,1.83,steel)
 box(21.5,1.54,1,.18,1.8,7,steel)
 face(21.402,1.54,1,6.87,1.68,panel,-PI/2)
 box(21.5,2.5,1,.94,.12,7.31,stone)
 block(21.5,1,.19,7)
 // The low service lane follows the building. The Blender rock face slopes
 // back from z=36.1 to the upper lawn at z=37.25.
 const toe=36.1,crest=37.25
 box(-1.5,(Y-.035)/2,(32+crest)/2,67,Y-.035,crest-32,stone)
 flat(-1.5,Y,(32+toe)/2,67,toe-32,repeat(concrete.clone(),11,1))
 // Leave the west stair open to the sky. Preserve the turf's UVs across the cut.
 const turf=repeat(lawn.clone(),10,5)
 for(const [a,b,z0] of [[-35,cutX,head],[cutX,32.55,crest]]){
  const end=Math.min(b,32)
  box((a+end)/2,(FIELD_Y-.035)/2,(z0+68)/2,end-a,FIELD_Y-.035,68-z0,stone)
  const g=new T.PlaneGeometry(b-a,68-z0),uv=g.attributes.uv
  for(let i=0;i<4;i++)uv.setXY(i,(a+35+(b-a)*uv.getX(i))/67.55,(68-z0)*uv.getY(i)/(68-crest))
  add(g,turf,(a+b)/2,FIELD_Y,(z0+68)/2,0,-PI/2,false)
 }
 // Continue the lawn across the summit without a texture seam.
 flat(38.275,FIELD_Y,54,11.45,28,repeat(lawn.clone(),10*11.45/67.55,5*28/(68-crest)))
 const walk=(x,z,w,d)=>flat(x,FIELD_Y+.012,z,w,d,repeat(concrete.clone(),Math.max(1,w/4),Math.max(1,d/4)))
 walk(-.49,43,69.02,2.64)
 // Continue the existing Blender fork across the new setback at the summit.
 walk((APRON_X+walkEnd)/2,access,walkEnd-APRON_X,2.64)
 for(const x of STAIR_CENTERS){
  walk(x,(41.68+stairs.foot)/2,stairs.width,41.68-stairs.foot)
  for(const s of [-1,1])block(x+s*(stairs.width/2-.04),stairs.foot+.053,.148,.184)
 }
 // Tree wells on the lawn. Vary a feathered earth texture at each trunk,
 // keeping the grass, leaf litter and shadows on the original walking plane.
 let soilSeed=628
 const noise=()=>((soilSeed=Math.imul(soilSeed,1664525)+1013904223>>>0)/4294967296)
 const soil=new T.MeshLambertMaterial({transparent:true,depthWrite:false,
  map:canvas(384,384,(ctx,w,h)=>{
   const pixels=ctx.createImageData(w,h)
   for(let j=0;j<h;j++)for(let i=0;i<w;i++){
    const u=2*i/w-1,v=2*j/h-1,a=Math.atan2(v,u)
    const moss=(Math.sin(u*29+v*7)+Math.cos(v*32-u*13)+Math.sin(u*6+v*19))*.055
    const r=Math.hypot(u,v)+.066*Math.cos(5*a)+.041*Math.sin(8*a)+moss*.4+.19*(noise()-.5)
    const alpha=Math.max(0,Math.min(1,(.84-r)*3.8))
    const value=(.41+.69*Math.min(r*2.4,1))*(.72+noise()*.49+moss)
    pixels.data.set([91*value,(61+24*r)*value,39*value,alpha*255],(j*w+i)*4)
   }
   ctx.putImageData(pixels,0,0)
  })})
 const bed=[],tones=[]
 function blade(p,q,r,col,strength){
  bed.push(...p,...q,...r)
  const paint=new T.Color(col)
  for(const light of [.53,.88,1.2])tones.push(...paint.clone().multiplyScalar(light*strength).toArray())
 }
 function treeFloor(x,z,size){
  const y=FIELD_Y
  const patch=new T.PlaneGeometry(size*1.95,size*(1.57+.37*noise()))
  add(patch,soil,x,y+.009,z,noise()*PI,-PI/2,false)
  for(let i=0;i<17;i++){
   const a=noise()*2*PI,r=(.53+.58*noise())*size
   const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r
   const color=[0x7e9e46,0x6a8138,0x94aa52,0x536a25][i%4]
   for(let k=0;k<6;k++){
    const phi=k*2.4+a,c=Math.cos(phi),s=Math.sin(phi)
    const length=.045+.114*noise(),w=.008+.006*noise()
    const p=u+c*.031,q=v+s*.031
    blade([p+w*s,y,q-w*c],[p-w*s,y,q+w*c],[p+c*length*.67,y+length,q+s*length*.67],color,.72+noise()*.33)
   }
  }
  for(let i=0;i<21;i++){
   const a=noise()*PI*2,r=(.31+noise()**1.7*1.34)*size
   const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r,t=noise()*PI,l=.021+.047*noise()
   const c=Math.cos(t)*l,s=Math.sin(t)*l,h=y+.016+noise()*.008
   const p=[u-c,h,v-s],q=[u+c,h,v+s]
   const color=[0xc79c51,0x86663d,0x968b33,0xceaa68,0x8b6437][i%5]
   blade(p,[u-s*.38,h+.011,v+c*.38],q,color,.92)
   blade(q,[u+s*.46,h+.006,v-c*.46],p,color,.76)
  }
 }
 for(let j=0;j<12;j++){
  const x=-29+j*5.21
  for(let z of groveRows){
   const a=groveX(j,z)
   garden.tree(a,z,7.52+1.15*Math.cos(j*z),FIELD_Y)
   treeFloor(a,z,.86+.15*Math.cos(j*z))
   block(a,z,.86,.86)
  }
  if(STAIR_CENTERS.every(c=>Math.abs(x-c)>1.55)){
   garden.tree(x,39.1,3.04+.55*Math.cos(j),FIELD_Y)
   block(x,39.1,.56,.56);if(j%3===1)bush(x+1.55,39.1,FIELD_Y,.48)
  }
 }
 const grass=new T.BufferGeometry()
 grass.setAttribute('position',new T.Float32BufferAttribute(bed,3))
 grass.setAttribute('color',new T.Float32BufferAttribute(tones,3))
 grass.computeVertexNormals()
 add(grass,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),0,0,0,0,0,false)
 const slab=grain('#a39d90')
 for(let i=0;i<7;i++){
  const x=27-i*5.56,z=51.4
  pole(x,FIELD_Y+.39,z,.2,.78,slab,.135)
  pole(x,FIELD_Y+.79,z,.74,.095,slab)
  for(let j=0;j<4;j++){
   let a=x+1.06*Math.sin(j*PI/2),b=z+1.06*Math.cos(j*PI/2)
   pole(a,FIELD_Y+.217,b,.183,.432,slab,.124)
   pole(a,FIELD_Y+.428,b,.223,.073,slab)
   shade(a,b,.82,.82,FIELD_Y+.015)
  }
  shade(x,z,3.4,3.4,FIELD_Y+.014);block(x,z,2.25,2.25)
 }
 for(let x of [-25,-19,-13]){
  const z=51,blue=0x245a94
  box(x,FIELD_Y+.739,z,2.74,.07,1.525,blue)
  for(let k of [-1,1]){
   box(x,FIELD_Y+.778,z+k*.75,2.71,.009,.024,0xffffff)
   box(x+k*1.35,FIELD_Y+.778,z,.023,.009,1.5,0xffffff)
   for(let s of [-1,1])add(new T.BoxGeometry(.081,.91,.081).rotateZ(.61*k),0xab3328,x+k*.78,FIELD_Y+.351,z+s*.61)
  }
  box(x,FIELD_Y+.858,z,.02,.168,1.68,0x263e52)
  box(x,FIELD_Y+.948,z,.026,.016,1.72,0xffffff)
  block(x,z,2.74,1.54);shade(x,z,4.1,2.6,FIELD_Y+.016)
 }
 box(-34.9,Y+1.41,(12+toe)/2,.43,2.88,toe-12,stone)
 box(-34.9,(Y+FIELD_Y+2.4)/2,(toe+68)/2,.43,FIELD_Y-Y+2.4,68-toe,stone)
 box(-1.5,FIELD_Y+1.16,67.9,67,2.4,.43,stone)
 box(-1.5,FIELD_Y+2.4,67.9,67,.146,.62,steel)
 const glyphs='道法自然　知行合一　自强不息　与时俱进'
 const lettering=canvas(1024,544,c=>{
   Array.from(glyphs).forEach((v,i)=>{
     const x=i%8*128,y=Math.floor(i/8)*136
     c.fillStyle='#a22f25';c.fillRect(x,y,128,136)
     c.fillStyle='white';c.font='bold 92px KaiTi';c.fillText(v,x+16,y+106)
   })
 })
 Array.from(glyphs).forEach((v,i)=>{
   if(v==='　')return
   const g=new T.PlaneGeometry(.86,1.07),uv=g.attributes.uv
   for(let j=0;j<uv.count;j++)uv.setXY(j,(i%8+.045+.91*uv.getX(j))/8,1-(Math.floor(i/8)+.985-.97*uv.getY(j))/4)
   add(g,lettering,27-i*3,FIELD_Y+1.52,67.661,PI,0,false)
 })
 for(let x of [-26,-18,-3,15,27]){
  const z=35.5
  pole(x,Y+2.41,z,.063,4.82,0xededec,.041)
  box(x,Y+4.82,z-.34,.094,.083,.86,0xeeeeea)
  box(x,Y+4.82,z-.9,.24,.108,.54,0x384c75)
  box(x,Y+4.758,z-.9,.205,.019,.46,finishes.lampAt(x,Y+4.71,z-.9))
  block(x,z,.19,.19)
 }
}

export function terrain({add,aerial,box,face,grain,canvas,repeat,garden}){
 // Sample the forest on the western edge of the rendered campus map.
 const ridge=canvas(1856,432,(c,w,h)=>{
  c.filter='contrast(1.2) saturate(1.28) brightness(.79)'
  c.drawImage(aerial,0,0,280,900,0,0,w,h)
  c.filter='none'
  let seed=2773
  const r=()=>((seed=Math.imul(seed,16807)>>>0)/4294967296)
  c.globalCompositeOperation='destination-in'
  c.beginPath();c.moveTo(0,h)
  for(let i=0;i<=w;i+=2){
   const y=65+11*Math.cos(i*.043)+14*Math.sin(i*.018)+5*Math.sin(i*.13)+r()*10
   c.lineTo(i,y)
  }
  c.lineTo(w,h);c.closePath();c.fill()
 })
 ridge.wrapS=T.MirroredRepeatWrapping;ridge.repeat.x=2
 const woods=new T.MeshBasicMaterial({map:ridge,side:T.DoubleSide,alphaTest:.45})
 const base=grain('#46582f')
 let state=225
 const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
 const foliage=[0,1,2].map(i=>{
  const tex=canvas(384,384,(c,w,h)=>{
   c.beginPath()
   for(let k=0;k<180;k++){
    const t=k*Math.PI/90,r=155+rand()*20+11*Math.sin(11*t)+6*Math.sin(t*23)
    c.lineTo(192+r*Math.cos(t),192+r*Math.sin(t))
   }
   c.closePath();c.clip()
   c.filter='brightness(.72) contrast(1.19) saturate(1.32)'
   c.drawImage(aerial,24,32+i*260,234,234,0,0,w,h)
   c.filter='none'
   const g=c.createLinearGradient(0,0,48,h)
   g.addColorStop(0,'#c3cb753d');g.addColorStop(.48,'#28522e20');g.addColorStop(1,'#07170eab')
   c.fillStyle=g;c.fillRect(0,0,w,h)
  })
  return new T.MeshBasicMaterial({map:tex,alphaTest:.52,side:T.DoubleSide})
 })
 // A wooded north bank behind the teaching block returns around the two
 // courts. Leave the view across the near bend towards the school open.
 const cx=APRON_X+25,cz=south+50,rise=FIELD_Y-Y
 for(let [x,z,r,width,lift=0] of [[1,72,0,81,rise],[cx,cz+54,0,153,rise],
   [cx+29,cz-2,PI/2,123,rise],[APRON_X-4,101,-PI/2,67,rise],[-39,26,-PI/2,103],[89,16,PI,47,0]]){
  // Set the distant tree line behind the perimeter trunks, even at the
  // lowest layer of foliage. Keep the foundation on the exact field edge.
  const setback=z>=71?5.3:0
  const far=z===cz+54
  const hill=u=>(far?31+1.9*Math.sin(13*u)+1.45*Math.cos(35*u):
    16+3.1*Math.cos(12*u+x)+1.4*Math.sin(31*u+z))*Math.min(1,6*u,6*(1-u))
  const g=new T.PlaneGeometry(width,1,120,6),p=g.attributes.position
  for(let j=0;j<p.count;j++){
   let u=g.attributes.uv.getX(j),v=g.attributes.uv.getY(j)
   let peak=hill(u)
   p.setY(j,v*(peak+3)-1.4)
   p.setZ(j,Math.pow(v,1.65)*(10+2*Math.cos(u*10)))
  }
  add(g,woods,x+Math.sin(r)*setback,lift,z+Math.cos(r)*setback,r,0,false)
  box(x,1.41+lift/2,z,width,2.83+lift,3,base,r,false)
  // Separate overlapping crowns follow the hillside rather than a single outline.
  const rows=far?7:4
  for(let i=0;i<width/2.45;i++)for(let layer=0;layer<rows;layer++){
   const u=(i+rand())*2.45/width,h=hill(u)
   if(h<2)continue
   const local=(u-.5)*width,v=.19+layer*(.82/rows)+rand()*.084
   const d=Math.pow(v,1.65)*(10+2*Math.cos(u*10))-2.2+setback
   const w=5+rand()*4.4
   add(new T.PlaneGeometry(w,w*.93),foliage[Math.floor(rand()*3)],x+Math.cos(r)*local+Math.sin(r)*d,lift+v*(h+3)-.63,z-Math.sin(r)*local+Math.cos(r)*d,r+rand()*.7-.35,0,false)
  }
  garden.finish()
 }
 // Foundations stop short of the sand surface and cover each exposed edge.
 box(4.5,FIELD_Y/2,70,79,FIELD_Y,4,base,0,false)
 box(cx,FIELD_Y/2,cz+52,61,FIELD_Y,4,base,0,false)
 box(cx+27,FIELD_Y/2,cz,4,FIELD_Y,100,base,0,false)
 box(cx-27,FIELD_Y/2,100,4,FIELD_Y,64,base,0,false)
 for(let i=0;i<12;i++){
  const x=-34+i*6.4
  garden.tree(x,70+Math.sin(i)*1.6,9+3*Math.cos(i*.7),FIELD_Y)
 }
 garden.finish()
 for(let i=0;i<10;i++)garden.tree(cx-25.6+i*5.65,cz+52+Math.sin(i),11+2*Math.sin(i*2),FIELD_Y)
 garden.finish()
 for(let i=0;i<9;i++)garden.tree(-38,10+i*6.3,11+2*Math.cos(i*2))
 garden.finish()
 const foundation=FIELD_Y-.095 // Leave clearance below the raked sand and its coping.
 for(let i=0;i<10;i++)garden.tree(cx-26.9+.5*Math.sin(i),71+i*6.3,8.1+1.35*Math.cos(i*1.6),FIELD_Y)
 garden.finish()
 for(let i=0;i<17;i++)garden.tree(cx+26.95+Math.cos(i)*.8,south+1+i*6,8+2*Math.cos(i*2),FIELD_Y)
 // Stagger the understory between the tall trees at the end of the school wing.
 for(let i=0;i<9;i++)garden.tree(cx+26.24+.48*Math.sin(i*3.7),south+4+i*3.34+.53*Math.cos(i*2),4.93+1.69*Math.cos(1.68*i),FIELD_Y)
 garden.finish()
 box(cx,foundation/2,cz,50,foundation,100,base,0,false)
 box(cx,FIELD_Y/2,south-9.5,50,FIELD_Y,19,base,0,false)
 box(cx,FIELD_Y-.17,south-.08,50,.9,.19,0xc4c2b0)
 box(cx,FIELD_Y+.13,south-.12,50,.09,.33,0xb2ac98)
 for(let i=0;i<10;i++)garden.tree(46+i*4.8,18.4+2.9*Math.sin(i*2.3),7.5+Math.cos(i*2),FIELD_Y)
 for(let i=0;i<5;i++)garden.tree(47.1+i*4,27.6+1.1*Math.cos(i*2.3),5.8+Math.sin(i),FIELD_Y)
 // Keep the distant ground below the lowest walkable entrance surface.
 face(40,gateLevel-.19,49,230,219,repeat(base.clone(),25,22),0,-PI/2)
}
