import {windowPane} from './campus-art.js'
import * as T from 'three'

// East service alley. +X looks along the lane, +Z is the tiled wing.
export function yard({box,face,pole,add,block,shade,canvas,repeat,grain,garden}){
 const P=Math.PI,steel=0x7c898c,iron=0x425054,gray=0xbac1bf,cream=0xe5d8c9,ink=0x232e32
 const flat=(x,y,z,w,d,m)=>face(x,y,z,w,d,m,0,-P/2)
 const beam=(p,q,w,m)=>{
   const v=new T.Vector3(...q).sub(new T.Vector3(...p))
   const g=new T.BoxGeometry(w,v.length(),w)
   g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.normalize()))
   add(g,m,(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2)
 }
 const concrete=grain('#b2aca3',.08)
 flat(45.5,.003,-6,39,24,repeat(concrete,3.8,4))
 for(let x=30;x<65;x+=5)flat(x,.009,-8.5,.021,10,steel)
 for(let x of [29,39,49,59]){
   box(x,.011,-10.82,.94,.017,.3,ink)
   for(let j=-7;j<=7;j++)box(x+j*.061,.024,-10.82,.034,.01,.298,steel)
 }
 box(45.5,.65,-17.84,39,1.3,.28,0xa69885)
 box(45.5,1.33,-17.84,39,.08,.31,cream)
 box(64.83,1,-6,.32,2,24,0xb9b2a2)
 box(64.83,2.05,-6,.34,.1,24,gray)
 block(45.5,-17.84,39,.28);block(64.83,-6,.32,24)
 // Glimpses of nearby barred windows from the far side of the canopy.
 const neighbor=windowPane(canvas,2)
 face(44.8,4.34,-17.99,36,5.97,repeat(neighbor,10,2))
 for(let i=0;i<2;i++)box(44.8,4.32+i*3,-17.89,36.14,.15,.21,0xa69285)
 const tile=canvas(320,320,(c,w,h)=>{
   c.fillStyle='#b6a794';c.fillRect(0,0,w,h)
   for(let i=0;i<16;i++)for(let j=0;j<16;j++){
    c.fillStyle=['#ebdfd1','#e6d8ce','#e9ddd0'][(i*5+j*7+i*j)%3];c.fillRect(i*20,j*20,19,19)
   }
 })
 box(45,6.66,.9,34,13.32,9.8,cream)
 block(45,.9,34,9.8)
 const front=repeat(tile.clone(),17,6.66)
 for(let s of [-1,1]){
   face(45,6.66,.9+s*4.906,34,13.32,front,s<0?P:0)
   face(45+s*17.006,6.66,.9,9.8,13.32,repeat(tile.clone(),4.9,6.66),s*P/2)
 }
 for(let y of [12.55,13.34])box(45,y,.9,34.25,.15,10.04,0xbcafa2)
 for(let x of [32,53]){
   box(x,13.53,1,2.25,.28,1.45,steel)
   add(new T.CylinderGeometry(.56,.56,2,18).rotateZ(P/2),gray,x,14.15,1)
   for(let s of [-1,1])add(new T.CylinderGeometry(.573,.573,.044,18).rotateZ(P/2),steel,x+s*.75,14.15,1)
 }
 const green=windowPane(canvas)
 const balcony=windowPane(canvas,1)
 const grille=windowPane(canvas,2)
 for(let i=0;i<5;i++){
   const cx=31.4+i*6.8
   for(let j=0;j<4;j++){
     const y=j*3.12+1.64
     face(cx-2.12,y,5.835,1.08,1.78,green)
     for(const t of [-1,1])box(cx-2.12,y+t*.92,5.894,1.27,.092,.23,gray)
     box(cx+.66,y-1.18,6.24,3.85,.91,1.11,cream)
     face(cx+.66,y+.34,6.784,3.71,2.15,balcony)
     for(let k=-2;k<=2;k++)box(cx+.66+k*.94,y+.34,6.83,.055,2.15,.045,gray)
     box(cx+.66,y+.05,6.83,3.81,.05,.045,gray)
     for(let t of [-1,1])face(cx+.66+t*1.88,y+.34,6.31,.97,2.15,balcony,t*P/2)
     for(const t of [-1,1]){
       const x=cx+t*1.48
       if(j===0&&t===1){
         box(x,1.34,-4.033,1.3,2.68,.12,ink)
         for(let k=-4;k<=4;k++)box(x+k*.14,1.34,-4.118,.028,2.68,.035,steel)
         box(x,1.1,-4.14,1.3,.24,.038,gray)
         box(x,2.89,-4.35,1.79,.096,.84,steel)
         continue
       }
       box(x,y,-4.09,1.78,2.09,.29,0xc9baac)
       face(x,y,-4.254,1.61,1.9,grille,P)
       box(x,y-.99,-4.37,1.84,.104,.47,gray)
       if(j===0){
         for(let k=-5;k<=5;k++)box(x+k*.154,y,-4.49,.023,1.96,.023,steel)
         box(x,y+.99,-4.37,1.84,.096,.47,gray)
         box(x,y,-4.48,1.64,.036,.035,steel)
       }
     }
   }
   pole(cx-3.06,6.36,-4.081,.055,12.72,gray)
   block(cx,-4.27,6.8,.55)
 }
 block(45,6.25,34,1.0)
 // Steel-framed shelter, dining tables, fans and parking bays.
 const roof=canvas(64,128,(c,w,h)=>{
   const g=c.createLinearGradient(0,0,0,128)
   for(const [u,v] of [[0,'#667575'],[.1,'#acb3af'],[.23,'#8e9b9c'],[.77,'#859493'],[1,'#667575']])g.addColorStop(u,v)
   c.fillStyle=g;c.fillRect(0,0,w,h)
 })
 box(45,3.05,-14.65,37.4,.105,6.23,steel)
 flat(45,3.109,-14.65,37.4,6.23,repeat(roof,1,41))
 for(let z of [-11.61,-14.55,-17.52])box(45,2.957,z,37.41,.125,.11,iron)
 for(let j=0;j<=6;j++){
   const x=27+j*6
   box(x,2.893,-14.6,.11,.13,6.16,iron)
   for(let z of [-11.78,-17.49]){
     pole(x,1.47,z,.068,2.94,steel);block(x,z,.14,.14)
     box(x,.11,z,.21,.22,.21,gray)
     beam([x,2.19,z],[x,2.86,z+(z<-14?.76:-.76)],.065,iron)
   }
 }
 for(let i=0;i<4;i++){
   const x=28.5+i*3
   shade(x,-14.59,3.3,4.1)
   box(x,.79,-14.59,1.96,.061,.79,gray)
   for(const s of [-1,1]){
     box(x,.439,-14.59+s*.66,1.94,.078,.29,steel)
     for(const t of [-1,1]){
       box(x+t*.78,.39,-14.59+s*.28,.06,.78,.06,iron)
       beam([x+t*.78,.04,-14.59+s*.28],[x+t*.78,.4,-14.59+s*.72],.057,iron)
     }
   }
   block(x,-14.59,1.96,1.6)
   pole(x,2.72,-14.59,.019,.44,iron);pole(x,2.47,-14.59,.105,.14,iron)
   for(let k=0;k<3;k++){
     const a=k*2*P/3
     box(x+Math.cos(a)*.35,2.465,-14.59-Math.sin(a)*.35,.6,.022,.106,gray,a)
   }
 }
 // Profiles model the hood, front and rear glass, roof and hatch in one continuous shell.
 const rubber=0x25272c,glass=0x374c5d
 function car(x,z,color,high){
   const lift=high?.15:0
   const rows=[[-2.08,.67,.66],[-1.93,.84,.82],[-1.03,.873,.93],[-.32,.86,1.4+lift],[.04,.86,1.45+lift],[1.03,.865,1.41+lift],[1.68,.85,.97],[2.03,.77,.86],[2.07,.67,.54]]
   const points=[],uv=[],indices=[]
   rows.forEach(([l,w,h],j)=>{
     const band=Math.min(.85,h-.1)
     const edge=[[0,.21],[w*.89,.21],[w,.38],[w,band],[w*.82,h-.045],[w*.69,h],[0,h+.022]]
     edge.push(...edge.slice(1,-1).reverse().map(([xx,yy])=>[-xx,yy]))
     for(let i=0;i<12;i++){
       const a=j*12+i,b=j*12+(i+1)%12
       points.push(...edge[i],l);uv.push(i/12,j/8)
       if(j)indices.push(a-12,b-12,a,b-12,b,a)
     }
   })
   for(let i=1;i<11;i++)indices.push(0,i+1,i,96,96+i,97+i)
   const body=new T.BufferGeometry()
   body.setAttribute('position',new T.Float32BufferAttribute(points,3));body.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
   body.setIndex(indices);body.computeVertexNormals();add(body,color,x,0,z)
   const tilt=Math.atan2(1.41+lift-.97,.65)
   face(x,1.214+lift*.5,z+1.382,1.34,Math.hypot(.65,.44+lift)*.89,glass,0,tilt-P/2)
   const tilt2=Math.atan2(1.4+lift-.93,.71)
   face(x,1.19+lift*.5,z-.701,1.32,Math.hypot(.71,.47+lift)*.9,glass,P,tilt2-P/2)
   box(x,.54,z+2.069,.39,.128,.025,0x395c79)
   box(x,.481,z-2.08,1,.154,.027,ink)
   box(x,.335,z+2.045,1.32,.085,.049,ink)
   for(const s of [-1,1]){
     box(x+s*.58,.702,z+2.014,.334,.125,.092,0x9d2934)
     box(x+s*.58,.665,z-2.009,.339,.114,.108,0xd5e1e1)
     box(x+s*.93,.947,z-.827,.178,.092,.205,color)
     for(const t of [-1,1]){
       const l=t<0?-.312:.695
       face(x+s*.813,1.075+lift*.46,z+l,.956,.42+lift*.88,glass,s*P/2,-.24)
       box(x+s*.871,.8,z+l+.32,.025,.044,.144,gray)
       const zw=z+t*1.289
       add(new T.CylinderGeometry(.319,.319,.21,16).rotateZ(P/2),rubber,x+s*.829,.32,zw)
       add(new T.CylinderGeometry(.19,.19,.024,12).rotateZ(P/2),gray,x+s*.936,.32,zw)
       add(new T.CylinderGeometry(.084,.084,.029,8).rotateZ(P/2),steel,x+s*.946,.32,zw)
     }
   }
   shade(x,z,3.31,5.65);block(x,z,1.9,4.17)
 }
 for(let i=0;i<6;i++)car(46.5+3*i,-14.7+(i%3)*.23,[0xedece4,0x728393,0x324353,0xedebdf,0x964847,0x909997][i],i%3===0)
 for(let i=0;i<5;i++){
   const x=39.72+i*1.1,z=-13.72+.26*(i%2)
   for(const t of [-1,1]){
     add(new T.CylinderGeometry(.223,.223,.106,12).rotateZ(P/2),rubber,x,.225,z+t*.693)
     add(new T.CylinderGeometry(.126,.126,.117,12).rotateZ(P/2),steel,x,.225,z+t*.693)
   }
   box(x,.445,z+.31,.398,.351,.935,i%2?0x536e83:0x913b3d)
   box(x,.666,z+.27,.41,.129,.923,ink)
   box(x,.265,z-.32,.37,.09,.57,steel)
   beam([x,.24,z-.7],[x,.94,z-.42],.079,iron)
   box(x,.95,z-.41,.68,.063,.074,ink)
   box(x,.886,z-.543,.227,.166,.122,gray)
   shade(x,z,1.08,2.43)
 }
 block(41.92,-13.59,5.05,2.08)
 // Open metal truss bridging the road. Preserve six metres' clear path below.
 for(const x of [34.72,36.92]){
   for(const y of [3.982,4.454])box(x,y,-7.95,.064,.066,8.054,gray)
   for(let i=0;i<12;i++){
     const z=-11.96+i*.666
     beam([x,i%2?4.454:3.982,z],[x,i%2?3.982:4.454,z+.666],.049,steel)
     if(i%2===0)box(x,4.22,z,.05,.47,.048,gray)
   }
   pole(x,2,-11.86,.065,4,steel);block(x,-11.86,.13,.13)
 }
 for(let j=0;j<7;j++)box(35.82,4.4,-11.92+j*1.32,2.22,.05,.053,steel)
 box(35.82,4.511,-7.95,2.39,.053,8.06,gray)
 for(let k=0;k<3;k++){
   const pt=u=>[29.15+k*.175+.48*u,5.63+k*.12-1.25*4*u*(1-u),-16.7+12.7*u]
   for(let i=0;i<10;i++)beam(pt(i/10),pt((i+1)/10),.021,ink)
 }
 for(const [x,h] of [[28.6,6.72],[38.08,5.84],[50.4,7.18],[60.2,6.32]]){
   const z=-11.34
   pole(x,.059,z,.424,.118,steel)
   pole(x,.126,z,.378,.019,0x554333)
   garden.tree(x,z,h);block(x,z,.45,.45);shade(x,z,2.3,2.17)
 }
}
