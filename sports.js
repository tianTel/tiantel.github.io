import {grainPatch} from './campus-art.js'
import * as T from 'three'

import {fieldPerimeter} from './field-perimeter.js'
import {APRON_X,FIELD_X,FIELD_Y,fieldXYZ,fieldOffset,straightEnd,oval as ring,frameX} from './field-layout.js'
import {trackBed,longJump} from './long-jump.js'

export function sports(world){
  const {time,canvas,grain}=world
  // Keep the existing oval and both courts rigid. The wider grass strip
  // between the shifted track and the original retaining wall includes sand.
  const dx=fieldOffset, Y=FIELD_Y, PI=Math.PI, TAU=PI*2
  const place=fn=>(x,...args)=>fn(x+dx,...args)
  const box=place(world.box),face=place(world.face),pole=place(world.pole)
  const block=place(world.block),shade=place(world.shade),sportsBush=place(world.garden.sportsBush)
  const add=(geo,material,x,...args)=>world.add(geo,material,x+dx,...args)
  const {sin,cos}=Math
  let state=11078
  const rnd=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296)
  const cream=0xf8faf7,blue=0x248ce2,steel=0xb1bdc0,green=0x0bb9b9
  function noise(c,w,h,d){
    const img=c.getImageData(0,0,w,h)
    for(let i=0;i<img.data.length;i+=4){
      let g=(rnd()-.5)*d
      for(let k=0;k<3;k++)img.data[i+k]+=g
    }
    c.putImageData(img,0,0)
  }
  const arc=(c,x,z,r,a=0,b=TAU)=>{c.beginPath();c.arc(x,z,r,a,b)}
  const line=(c,x,z,u,v)=>{c.beginPath();c.moveTo(x,z);c.lineTo(u,v);c.stroke()}
  const turf=canvas(512,512,(c,w,h)=>grainPatch(c,w,h,'#71923e',992)).image
  const rubber=canvas(512,512,(c,w,h)=>grainPatch(c,w,h,'#923541',309)).image
  // The large map supplies the painted layout. A small repeating detail
  // texture supplies sub-centimetre grains that fade naturally with distance.
  const grit=canvas(256,256,(c,w,h)=>{
    const img=c.createImageData(w,h)
    let seed=3521
    for(let i=0;i<img.data.length;i+=4){
      seed=Math.imul(seed,1664525)+1013904223>>>0
      const v=seed>>>24
      img.data[i]=img.data[i+1]=img.data[i+2]=v;img.data[i+3]=255
    }
    c.putImageData(img,0,0)
  })
  grit.colorSpace=T.NoColorSpace;grit.wrapS=grit.wrapT=T.RepeatWrapping
  function surface(map,gloss){
    const mat=new T.MeshPhongMaterial({map,specular:gloss,shininess:24})
    mat.onBeforeCompile=s=>{
      s.uniforms.grit={value:grit}
      s.vertexShader='varying vec2 fieldUV;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfieldUV=position.xz*.61;')
      s.fragmentShader='uniform sampler2D grit; varying vec2 fieldUV;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
        float rubberNoise=texture2D(grit,fieldUV).r-.5;
        float wear=texture2D(grit,fieldUV*.17).r-.5;
        diffuseColor.rgb*=1.0+rubberNoise*.47+wear*.094;`)
    }
    return mat
  }
  const west=APRON_X-dx, width=FIELD_X+96-APRON_X
  const field=canvas(3000,1500,(c,w,h)=>{
    const track=c.createPattern(rubber,'repeat')
    c.fillStyle=c.createPattern(turf,'repeat');c.fillRect(0,0,w,h)
    c.save();c.scale(w/width,h/50);c.translate(-west,-18)
    for(let i=0;i<230;i++){
      let x=west+rnd()*width,z=18+rnd()*50,r=.5+rnd()*4
      const g=c.createRadialGradient(x,z,0,x,z,r)
      g.addColorStop(0,rnd()<.47?'#b9cf3438':'#17230033');g.addColorStop(1,'#5b801100')
      c.fillStyle=g;c.fillRect(x-r,z-r,r*2,r*2)
    }
    function oval(r){
      c.beginPath();c.arc(ring.right,ring.z,r,-PI/2,PI/2)
      c.arc(ring.left,ring.z,r,PI/2,PI*1.5);c.closePath()
    }
    c.strokeStyle=track;c.lineWidth=4.6;oval((ring.inner+ring.outer)/2);c.stroke()
    c.fillStyle=track;c.fillRect(straightEnd,24.9,51-straightEnd,4.6)
    c.strokeStyle='#eadfd4';c.lineWidth=.11
    for(const r of [ring.inner,ring.outer]){oval(r);c.stroke()}
    c.fillRect(straightEnd,24.9,51-straightEnd,4.6)
    c.lineWidth=.062
    for(let k=0;k<=4;k++){
      if(k>0&&k<4){oval(13.5+1.15*k);c.stroke()}
      line(c,straightEnd,24.9+1.15*k,51,24.9+1.15*k)
    }
    c.setLineDash([.35,.42])
    for(let r=13.5;r<=18.11;r+=1.15){arc(c,51,43,r,1.226*PI,1.5*PI);c.stroke()}
    c.setLineDash([]);c.lineWidth=.075
    line(c,54,24.9,54,29.5);line(c,108,24.9,108,29.5)
    for(let i=0;i<4;i++){
      c.save();c.translate(53,28.93-i*1.15);c.rotate(PI/2)
      c.fillStyle='#e9dcca';c.textAlign='center'
      c.scale(.025,.025);c.font='bold 31px Arial';c.fillText(String(i+1),0,10);c.restore()
      const x=54+i*TAU*1.15
      line(c,x,28.35-i*1.15,x,29.5-i*1.15)
      for(let j=0;j<5;j++)line(c,58+j*10,28.35-i*1.15,58+j*10,28.62-i*1.15)
    }
    // Worn grass by the baselines and lighter leaves under the palms.
    for(let i=0;i<91;i++){
      let x=36+rnd()*87,z=30.13+rnd()*25.65
      const r=.07+rnd()*.65
      c.save();c.translate(x,z);c.scale(1,.33+rnd()*.4);c.rotate(rnd()*2)
      const g=c.createRadialGradient(0,0,0,0,0,r)
      g.addColorStop(0,'#a58b5aa9');g.addColorStop(.54,'#a8946473');g.addColorStop(1,'#9a805800')
      c.fillStyle=g;c.fillRect(-r,-r,r*2,r*2);c.restore()
    }
    for(let i=0;i<970;i++){
      const x=33+rnd()*75,z=(i%2?24.98:61.02)+(i%2?1:-1)*Math.pow(rnd(),3)*3.7
      if(x<51&&z>50)continue
      c.fillStyle=i%5?'#d7b37190':'#54382288';c.beginPath()
      c.ellipse(x,z,.028+rnd()*.055,.019,rnd()*PI,0,TAU);c.fill()
    }
    c.restore()
    noise(c,w,h,24)
  })
  const trackSurface=surface(field,0x070706)
  trackSurface.name='NS_TrackLayout'
  world.add(trackBed(),trackSurface,0,Y+.004,0,0,0,false)
  longJump(world)
  const court=canvas(1920,1088,(c,w,h)=>{
    c.save();c.translate(w/2,h/2);c.scale(64,64)
    c.fillStyle='#c88385';c.fillRect(-15,-8.5,30,17)
    c.fillStyle='#63ac92';c.fillRect(-14,-7.5,28,15)
    c.lineWidth=.05;c.strokeStyle='#fffaf0';c.fillStyle='#ce7378'
    arc(c,0,0,1.8);c.fill();c.stroke();line(c,0,-7.5,0,7.5)
    for(const sign of [-1,1]){
      c.save();c.scale(sign,1)
      c.fillStyle='#ce8685';c.fillRect(8.2,-2.45,5.8,4.9);c.strokeRect(8.2,-2.45,5.8,4.9)
      arc(c,8.2,0,1.8,PI/2,PI*1.5);c.stroke()
      c.setLineDash([.2,.2]);arc(c,8.2,0,1.8,-PI/2,PI/2);c.stroke();c.setLineDash([])
      arc(c,12.425,0,1.25,PI/2,1.5*PI);c.stroke()
      const a=Math.asin(6.59/6.75),u=12.425-6.75*cos(a)
      arc(c,12.425,0,6.75,PI-a,PI+a);c.stroke()
      for(let s of [-1,1]){
        line(c,u,s*6.59,14,s*6.59);line(c,12.425,s*1.25,12.8,s*1.25)
        for(let x of [9.1,10,11,12.25])line(c,x,s*2.45,x,s*2.57)
      }
      c.restore()
    }
    c.strokeRect(-14,-7.5,28,15)
    c.strokeStyle='#09182540';c.lineWidth=.012
    for(let i=-14;i<=14;i+=3.5)line(c,i,-8.5,i,8.5)
    for(let i=-7.5;i<=7.5;i+=3.75)line(c,-15,i,15,i)
    for(let i=0;i<180;i++){
      const x=rnd()*30-15,z=rnd()*17-8.5,r=.2+rnd()*1.8
      const g=c.createRadialGradient(x,z,0,x,z,r)
      g.addColorStop(0,i%3?'#08153323':'#d6e0bc1d');g.addColorStop(1,'#22334c00')
      c.fillStyle=g;c.fillRect(x-r,z-r,2*r,2*r)
    }
    // Worn finish around the two keys and on the centre seam. Keep this
    // stream independent from the placement of perimeter trees.
    let patina=3634
    const random=()=>((patina=Math.imul(patina,1664525)+1013904223>>>0)/4294967296)
    for(const [u,v,r] of [[12.3,.4,.56],[-12,-1.2,.65],[2.8,2,.63],[.4,-4,.78],[-4,5,.49],[-7.5,-1,.4],[13.3,-4,.72]]){
      for(let j=0;j<290;j++){
        const a=random()*TAU,d=r*random()**.72
        c.fillStyle=j%4?'#40383119':'#c7ae9416'
        c.beginPath();c.ellipse(u+d*cos(a)*1.51,v+d*sin(a),.029+random()*.177,.016+random()*.084,a*.09,0,TAU);c.fill()
      }
    }
    c.restore();noise(c,w,h,25)
  })
  const courtMaterial=surface(court,0x121417)
  courtMaterial.name='NS_CourtPaint'
  const glass=new T.MeshPhysicalMaterial({color:0xb0d6d4,transparent:true,opacity:.24,depthWrite:false,
    roughness:.17,metalness:.07,envMapIntensity:.88,clearcoat:.31,side:T.DoubleSide})
  function pipe(a,b,r,m,sides=7,top=r){
    const p=new T.Vector3(...a),q=new T.Vector3(...b)
    const v=q.clone().sub(p),g=new T.CylinderGeometry(top,r,v.length(),sides,1,true)
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
    p.lerp(q,.5);add(g,m,p.x,p.y+Y,p.z)
  }
  function hoop(x,s){
    const z=43,at=(u,y,v=0)=>[x+s*u,y,z+v]
    const curve=new T.CatmullRomCurve3([[0,0],[0,2.43],[-.04,2.92],[-.18,3.14],[-.46,3.25],[-2,3.25]].map(a=>new T.Vector3(...at(...a))))
    add(new T.TubeGeometry(curve,28,.098,14),blue,0,Y,0)
    for(const h of [.26,.32,2.38,2.86])pole(x,Y+h,z,.103,.024,0x388bd0)
    block(x,z,.24,.24);pole(x,Y+.055,z,.14,.11,0x274887)
    shade(x,z,1.26,1.2,Y+.027)
    for(const d of [-1,1])for(const edge of [-1,1]){
      pole(x+.13*d,Y+.106,z+.13*edge,.022,.05,steel)
      box(x+.12*d,Y+.035,z+.12*edge,.178,.07,.178,blue)
    }
    pipe(at(0,2.24),at(-1.01,3.25),.045,blue)
    pipe(at(-.03,2.85),at(-.83,3.25),.032,blue)
    const board=x-s*2
    box(board,Y+3.475,z,.038,1.05,1.8,glass,0,false)
    box(board+s*.053,Y+3.204,z,.062,.298,.223,0x6f838b)
    for(const d of [-1,1])for(const h of [3.093,3.31])
     pipe(at(-2.026,h,d*.079),at(-1.894,h,d*.079),.011,cream)
    for(const d of [-1,1]){
      pipe(at(-.72,3.31),at(-1.96,3.94,d*.862),.016,steel)
      pipe(at(-1.47,3.214),at(-1.96,3.044,d*.853),.014,0x5b9295)
      box(board,Y+3.475,z+d*.9,.063,1.11,.045,cream)
      box(board,Y+3.083,z+d*.91,.076,.289,.048,green)
      for(const h of [3.045,3.927])pipe(at(-1.935,h,d*.867),at(-2.041,h,d*.867),.023,0x566668,8)
      box(board-s*.03,Y+3.265,z+d*.29,.017,.45,.041,cream)
      box(board-s*.03,Y+3.265+d*.211,z,.017,.04,.62,cream)
    }
    box(board,Y+4,z,.062,.047,1.83,cream)
    box(board,Y+2.95,z,.083,.068,1.861,green)
    box(board,Y+3.006,z,.06,.027,1.793,cream)
    box(board-s*.084,Y+3.054,z,.18,.04,.17,0xb84025)
    for(const d of [-1,1]){
      pipe(at(-2.03,2.97,.08*d),at(-2.29,3.048,.13*d),.012,0xd24c23,5)
    }
    const rim=x-s*2.375
    add(new T.TorusGeometry(.225,.014,6,32),0xd04520,rim,Y+3.05,z,0,PI/2)
    const netColor=[cream,cream,0xde4237,0xce3c37,0x1656b6,0x185ace]
    for(let i=0;i<12;i++)for(let j=0;j<6;j++){
      const pt=(k,a)=>[rim+cos(a)*(.135+.09*(1-k/6)**2),3.05-k*.074,z+sin(a)*(.135+.09*(1-k/6)**2)]
      for(let d of [-.5,.5]){
        const a=(i+.5*j)*TAU/12
        pipe(pt(j,a),pt(j+1,a+d*TAU/12),.0053,netColor[j],4)
      }
    }
  }
  for(let x of [64,96]){
    face(x,Y+.021,43,30,17,courtMaterial,0,-PI/2)
    for(let s of [-1,1])hoop(x+14.8*s,s)
  }
  // Two perpendicular practice hoops visible beyond the far bend.
  // The stems sit outside the continuous kerb, not on the running lanes.
  for(const s of [-1,1]){
    const x=128.43,z=43+10.38*s,b=z-2*s,purple=0x6542ae
    box(x,Y+1.31,z,.163,2.62,.162,purple)
    pipe([x,2.43,z],[x,3.24,z-.61*s],.082,purple)
    pipe([x,3.24,z-.57*s],[x,3.24,b],.077,purple)
    pipe([x,2.24,z],[x,3.24,z-1.17*s],.038,purple)
    box(x,Y+3.47,b,1.8,1.05,.045,glass,0,false)
    for(const t of [-1,1]){
      box(x+t*.9,Y+3.47,b,.038,1.06,.057,steel)
      box(x,Y+3.47+t*.512,b,1.82,.042,.065,steel)
      pipe([x,3.25,z-.62*s],[x+t*.83,3.96,b],.018,steel)
    }
    const cz=b-s*.36
    add(new T.TorusGeometry(.225,.018,6,20),0xd74925,x,Y+3.05,cz,0,PI/2)
    box(x,Y+3.055,b-.085*s,.171,.05,.18,0xd74925)
    for(let i=0;i<10;i++){
      const a=i*TAU/10
      pipe([x+.225*cos(a),3.05,cz+.225*sin(a)],[x+.136*cos(a+.23),2.65,cz+.136*sin(a+.23)],.006,cream,4)
    }
  }
  // The same pinna texture shades both sides of a folded, twisting frond.
  // Keep the original three draws per blade so the hedge layout is stable.
  const frondMap=canvas(384,768,c=>{
    c.scale(1.5,1.5)
    for(let s of [-1,1])for(let i=0;i<47;i++){
      const t=i/46,y=477-435*t+2*s
      const l=(88+31*rnd())*(.24+.76*sin(PI*t**1.21))
      const light=.65+.35*rnd(),rise=(27+31*rnd())*(1-.39*t)+13*sin(t*PI)
      const x=128+s*l,tip=y-rise
      const g=c.createLinearGradient(128,y,x,tip)
      g.addColorStop(0,'#adaf95');g.addColorStop(.58,'#f7faea');g.addColorStop(1,'#d0c99e')
      c.fillStyle=g;c.globalAlpha=1
      c.beginPath();c.moveTo(128,y)
      c.quadraticCurveTo(128+s*l*.63,y-4,x,tip)
      c.quadraticCurveTo(128+s*l*.59,y-14,128,y-4.3);c.fill()
      c.globalAlpha=1-light;c.fillStyle='#253a23';c.fill()
      c.globalAlpha=.48;c.lineWidth=.65;c.strokeStyle='#f9f5ce'
      c.beginPath();c.moveTo(128,y-2);c.quadraticCurveTo(128+s*l*.61,y-9,x,tip);c.stroke()
    }
    c.globalAlpha=1;c.fillStyle='#f8e6a8'
    c.beginPath();c.moveTo(123,512);c.lineTo(128,1);c.lineTo(133,512);c.fill()
  })
  const fronds=new T.MeshLambertMaterial({map:frondMap,side:T.DoubleSide,alphaTest:.39,vertexColors:true})
  // Old leaf scars run around the stem, with compressed internodes at the crown.
  const palmBark=new T.MeshLambertMaterial({vertexColors:true,map:canvas(128,512,(c,w,h)=>{
    const gray=c.createLinearGradient(0,0,0,h)
    gray.addColorStop(0,'#889347');gray.addColorStop(.13,'#797d57')
    gray.addColorStop(.36,'#7b7969');gray.addColorStop(1,'#514e43')
    c.fillStyle=gray;c.fillRect(0,0,w,h)
    for(let i=1;i<25;i++){
      const y=h*(i/25)**1.27
      for(const [shift,color,size] of [[1.8,'#282a2678',2],[0,'#ded8b776',2.4]]){
        c.beginPath()
        for(let k=0;k<=16;k++)c.lineTo(w*k/16,y+shift+1.6*sin(k*TAU/16+i*1.15))
        c.strokeStyle=color;c.lineWidth=size;c.stroke()
      }
    }
    for(let i=0;i<1300;i++){
      c.fillStyle=i%2?'#22261d22':'#ffedd922'
      c.fillRect((i*79.4)%w,(i*61.39)%h,1,2+4*cos(i)**2)
    }
  })})
  const trunk=canvas(64,256,(c,w,h)=>{
    c.fillStyle='#736b4b';c.fillRect(0,0,w,h)
    for(let i=0;i<16;i++){
      c.fillStyle='#d4c38974';c.fillRect(0,16*i+1,w,3)
      c.fillStyle='#342f235f';c.fillRect(0,16*i+4,w,1)
    }
    noise(c,w,h,19)
  })
  function palm(x,z,h){
    shade(x,z,4.5,4.5,Y+.017)
    block(x,z,1.2,1.2)
    const seed=rnd()*TAU
    // Fan the outer stems away from the running lanes, including on the bend.
    const cx=Math.min(x,109),dist=Math.hypot(x-cx,z-43),nx=(x-cx)/dist,nz=(z-43)/dist
    const squeeze=Math.max(0,1-(dist-18.1-.68)/3.15)
    function offset(p,k,u,y,v){
      const shift=Math.max(0,-nx*u-nz*v-.48)*squeeze
      p.setXYZ(k,u+nx*shift,y,v+nz*shift)
    }
    for(let i=0;i<5;i++){
      const a=seed+i*TAU/5,l=i ? .88+rnd()*.61 : .15
      const b=i?h*(.70+rnd()*.31):h*1.11
      const stem=new T.CylinderGeometry(.055,.083,1,7,4,true)
      const {position,uv:stemUV}=stem.attributes
      const barkColor=new T.BufferAttribute(new Float32Array(position.count*3),3)
      for(let k=0;k<position.count;k++){
        const t=stemUV.getY(k),r=.42+(l-.42)*t*(1.53-.53*t),sway=.12*sin(a*3)*sin(t*PI)
        const width=(.89+.1*sin(a))*(t===0?1.33:1)
        offset(position,k,r*cos(a)-sway*sin(a)+position.getX(k)*width,b*t,r*sin(a)+sway*cos(a)+position.getZ(k)*width)
        const light=.68+.24*t+.08*cos(a)
        barkColor.setXYZ(k,light,light,light)
      }
      stem.setAttribute('color',barkColor);stem.computeVertexNormals()
      // The UV seam duplicates the first vertex of each cross-section.
      const normal=stem.attributes.normal
      for(let k=0;k<normal.count;k+=8){
        const n=new T.Vector3().fromBufferAttribute(normal,k).add(new T.Vector3().fromBufferAttribute(normal,k+7)).normalize()
        normal.setXYZ(k,n.x,n.y,n.z);normal.setXYZ(k+7,n.x,n.y,n.z)
      }
      add(stem,palmBark,x,Y,z)
      for(let j=0;j<10;j++){
        const theta=a+j*2.4+.25*sin(b+j),elev=j/9,span=1.46+.39*rnd()-.68*elev
        const dry=j<3&&rnd()<.32
        const tint=new T.Color(dry?0xcf8b42:j>7?0xb4c557:j%2?0x759442:0x65854c)
        const g=new T.PlaneGeometry(1,1,2,j>=8?3:4)
        const p=g.attributes.position,uv=g.attributes.uv
        const color=new T.BufferAttribute(new Float32Array(p.count*3),3)
        for(let k=0;k<p.count;k++){
          const t=uv.getY(k),w=(uv.getX(k)-.5)*(.26+.61*sin(t*PI)),r=t*span*(1.3-.3*t)
          const twist=.53*t*sin(theta*2.1+b),side=w*cos(twist)+.11*sin(t*PI)*cos(a+j)
          const lift=t*(1.72+1.23*elev)-t*t*(2.75-1.39*elev+.22*cos(theta)+(dry ? .32 : 0))
          offset(p,k,l*cos(a)+r*cos(theta)+side*sin(theta),b+lift+w*sin(twist)-Math.abs(w)*.49,
            l*sin(a)+r*sin(theta)-side*cos(theta))
          const light=(.76+.34*t)*(.94+.06*cos(theta))
          color.setXYZ(k,tint.r*light,tint.g*light,tint.b*light)
        }
        g.setAttribute('color',color);g.computeVertexNormals()
        add(g,fronds,x,Y,z)
      }
    }
  }
  // Preserve the existing palm and fixture placement stream after retiring
  // the two painted shrub maps and the individual box sections.
  for(let i=0;i<2*(2800*6+256*256);i++)rnd()
  function advanceBed(length){
    for(let i=0;i<Math.ceil(length/1.2);i++)rnd()
  }
  function shrub(x,z,r,i){
    sportsBush(x,z,Y+.34+r*.61,r,i%3?0x804358:0x91a836)
    pole(x,Y+.19,z,.086,.38,trunk);shade(x,z,3,3,Y+.014);block(x,z,r,r)
  }
  const board=canvas(624,392,(c,w,h)=>{
    c.fillStyle='#f1f0fa';c.fillRect(0,0,w,h)
    c.save();c.translate(451,187)
    c.fillStyle='#f9dab1';c.beginPath();c.arc(0,0,128,0,TAU);c.fill()
    c.fillStyle='#216f94';c.beginPath();c.arc(41,-84,23,0,TAU);c.fill()
    c.strokeStyle='#216f94';c.lineWidth=26;c.lineCap='round';c.lineJoin='round'
    line(c,24,-44,-25,21);line(c,-2,0,65,15);line(c,65,15,80,90)
    line(c,-25,21,-60,72);line(c,-60,72,-126,72)
    c.strokeStyle='#c9533b';c.lineWidth=16
    line(c,-78,-18,-33,-58);line(c,-33,-58,66,-18);line(c,66,-18,106,-67);c.restore()
    c.fillStyle='#f1f0fa';c.fillRect(0,0,296,h)
    c.fillStyle='#194e89';c.font='bold 65px KaiTi,serif';c.fillText('拼 搏',47,167)
    c.fillStyle='#b01d41';c.font='bold 27px Microsoft YaHei';c.fillText('运动需要毅力',51,238)
    c.fillRect(0,364,w,12)
  })
  function sign(x,z,ry){
    box(x,Y+1.41,z,1.49,.982,.058,steel,ry)
    face(x+sin(ry)*.035,Y+1.41,z+cos(ry)*.035,1.401,.897,board,ry)
    for(let s of [-1,1])pole(x+s*.741*cos(ry),Y+.98,z-s*.741*sin(ry),.035,1.96,steel)
    block(x,z,Math.abs(cos(ry))*1.45+.04,Math.abs(sin(ry))*1.45+.04)
  }
  function lamp(x,z){
    pole(x,Y+1.83,z,.058,3.66,steel,.035)
    box(x,Y+3.77,z,.56,.04,.33,0x303d56)
    box(x,Y+3.54,z,.26,.15,.18,0x293238)
    box(x,Y+3.54,z-.098,.22,.11,.035,world.finishes.lampAt(...fieldXYZ(x,Y+3.49,z-.128),.85))
    block(x,z,.14,.14)
  }
  advanceBed(64);advanceBed(21.6);advanceBed(22)
  for(let i=0;i<11;i++){
    const x=49.5+i*6.05
    palm(x,65.53,3.9+rnd()*1.55)
    shrub(x+1.71,63.41,.56+rnd()*.19,i)
    if(i%2===0)sign(x-.88,63.24,PI)
    else lamp(x,63.35)
  }
  for(let i=0;i<4;i++){
    const x=58+4.65*i
    palm(x,20.82,3.7+rnd()*.86)
    shrub(x-1.35,22.61,.66+rnd()*.18,i)
    if(i%2===0)sign(x+1.05,22.81,0)
  }
  for(let i=0;i<4;i++){
    const x=92+7.25*i
    palm(x,20.95,4.1+rnd()*.93)
    shrub(x-2,22.69,.76,i);shrub(x+2,22.58,.95,i+1)
    if(i%2===0)sign(x,22.8,0)
    else lamp(x,22.88)
  }
  for(let [x,z] of [[118,61],[123.5,56.6],[124,29.3],[119,24]])palm(x,z,4.5)
  lamp(48,22.88);lamp(70,22.9)
  // The straight points towards -X. The bank of palms is on the right,
  // the red-leaf planting sits in the wedge between the two running lines.
  advanceBed(26.3)
  for(let i=0;i<8;i++){
    const x=30.9+i*3.43
    palm(x,20.94+Math.sin(i)*.42,4.8+rnd()*1.4)
    shrub(x-.65,22.75,.67+rnd()*.17,i+1)
    shrub(x+.62,22.8,.56+rnd()*.16,i+2)
    if(i===1||i===5)sign(x+1.47,23.16,0)
  }
  function planting(x,z,r,c){
    world.garden.bush(x+dx,z,r,c,Y)
    shade(x,z,r*3.8,r*3.5,Y+.019)
    block(x,z,r*1.44,r*1.44)
  }
  // Fit the wedge between the last straight and the curve, allowing room
  // for a walker on either painted line right up to the sand.
  const verge=z=>ring.left-Math.sqrt((ring.outer+.8)**2-(ring.z-z)**2)
  const endZ=ring.z-ring.inner+.54
  for(let i=0;i<9;i++)planting(straightEnd+.25+(verge(endZ)-straightEnd-.25)*i/8,endZ,.19+.035*rnd(),0x92ab42)
  for(let i=0;i<4;i++)for(let j=0;j<5-i;j++){
    const z=endZ+.44+i*.51+.04*Math.sin(j),start=straightEnd+.31
    const x=start+(verge(z)-.42-start)*j/(4-i)
    planting(x,z,.28+.09*rnd(),[0x842d44,0xaa4049,0x712c38][(i+j)%3])
  }
  for(let i=0;i<6;i++){
    const z=endZ+.41+i*.51
    planting(verge(z),z,.228+.06*rnd(),i%2?0x79953d:0x636631)
  }
  lamp(straightEnd+.35,32.86)
  for(let i=0;i<13;i++)planting(28.08+.06*rnd(),24.8+i*1.11,.46+.18*rnd(),i%3?0x688137:0x42582f)
  // The former concrete pad on the opposite bend is lawn again.
  for(const [i,x] of [31.2,33.91,36.62,45.52,48.08].entries())
    planting(x,65.16,.48+.16*rnd(),i%2?0x788d38:0x6b353f)
  fieldPerimeter(world,sign,lamp)
  // Covered rostrum. The flag is draped gently outward from the pole.
  const deck=grain('#d3ccc0')
  box(80,Y+.32,20.62,8.42,.64,4.88,deck)
  for(let i=0;i<3;i++)box(80,Y+.08*(3-i),23.23+.32*i,4.9,.16*(3-i),.33,deck)
  for(let s of [-1,1])for(let z of [18.61,22.5])box(80+3.68*s,Y+2.16,z,.3,3.36,.31,deck)
  box(80,Y+3.92,20.62,8.66,.23,5.1,cream)
  box(80,Y+4.6,20.62,8.52,1.14,4.91,0x357a75)
  const title=canvas(1280,153,(c,w,h)=>{
    c.fillStyle='#76c8b2';c.fillRect(0,0,w,h)
    c.fillStyle='#316466';for(let y=0;y<h;y+=12)c.fillRect(0,y,w,2)
    c.textAlign='center';c.font='bold 100px Microsoft YaHei'
    for(let k=5;k>=0;k--){
     c.fillStyle=k?'#79332e':'#db2836';c.fillText('强 身 健 体　立 志 成 才',w/2+k,111+k)
    }
  })
  face(80,Y+4.6,23.09,8.5,1.14,title)
  const message=canvas(1440,72,(c,w,h)=>{
    c.fillStyle='#32171b';c.fillRect(0,0,w,h)
    c.shadowColor='#ff3e2d';c.shadowBlur=7;c.fillStyle='#ff5442';c.font='bold 54px Microsoft YaHei'
    c.textAlign='center';c.fillText('每 天 运 动 一 小 时　　健 康 生 活 一 辈 子',w/2,56)
    c.fillStyle='#22040880'
    for(let x=0;x<w;x+=4)c.fillRect(x,0,1,h)
    for(let y=0;y<h;y+=4)c.fillRect(0,y,w,1)
  })
  box(80,Y+3.651,22.992,7.38,.378,.168,0x45403e)
  const led=new T.MeshBasicMaterial({map:message})
  led.userData.lamp=true
  face(80,Y+3.651,23.084,7.265,.333,led)
  box(80,Y+2.201,18.63,7.18,3.19,.19,deck)
  const wallText=canvas(1024,123,(c,w,h)=>{
    c.textAlign='center';c.font='bold 81px KaiTi,serif';c.fillStyle='#66462e'
    c.fillText('生 命 在 于 运 动',w/2,89)
  })
  face(80,Y+3.032,18.738,5.01,.62,new T.MeshLambertMaterial({map:wallText,alphaTest:.42}))
  block(80,20.62,8.43,4.88);block(80,23.55,4.9,1.02)
  for(let s of [-1,1]){
    for(let j=0;j<5;j++)pole(80+s*(2.6+.35*j),Y+1,23.02,.018,.74,steel)
    pipe([80+2.57*s,1.37,23.02],[80+4.04*s,1.37,23.02],.032,steel)
  }
  pole(76.88,Y+4.52,23.57,.07,9.04,steel,.036);block(76.88,23.57,.15,.15)
  const flag=canvas(384,256,(c,w,h)=>{
    c.fillStyle='#de2718';c.fillRect(0,0,w,h)
    function star(x,y,r,a){
      c.beginPath()
      for(let i=0;i<10;i++){
        const b=a+i*PI/5,l=i%2?r*.382:r
        c.lineTo(12.8*(x+l*cos(b)),12.8*(y+l*sin(b)))
      }
      c.fillStyle='#ffdd21';c.fill()
    }
    star(5,5,3,-PI/2)
    for(let [x,y] of [[10,2],[12,4],[12,7],[10,9]])star(x,y,1,Math.atan2(5-y,5-x))
  })
  const cloth=new T.PlaneGeometry(2.22,1.48,20,5),p=cloth.attributes.position
  for(let i=0;i<p.count;i++){
    const u=cloth.attributes.uv.getX(i)
    p.setXYZ(i,p.getX(i),p.getY(i)-u*.66+.07*sin(11*u),.17*sin(11*u)+.08*sin(u*18+p.getY(i)))
  }
  cloth.computeVertexNormals()
  const fabric=new T.MeshLambertMaterial({map:flag,side:T.DoubleSide})
  fabric.onBeforeCompile=s=>{
    s.uniforms.summerTime=time
    s.vertexShader='uniform float summerTime;\n'+s.vertexShader
     .replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
       float wave=uv.x*10.0-3.7*summerTime+uv.y*.46;
       objectNormal=normalize(vec3(-1.0,-.05*cos(wave),-.83*uv.x*cos(wave)));`)
     .replace('#include <begin_vertex>',`#include <begin_vertex>
       transformed.x=${(frameX-23.57).toFixed(3)}-uv.x*(.18*sin(wave)+.11*cos(1.7*summerTime));
       transformed.y+=uv.x*(.096*sin(1.8*summerTime)-.05*sin(wave));`)
  }
  add(cloth,fabric,77.99,Y+8.18,23.57)
}
