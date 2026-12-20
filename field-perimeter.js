import * as T from 'three'
import {trackBeds,oval,beltRadius,fieldX,FIELD_Y as Y,frameZ,access,entranceHalf} from './field-layout.js'

// Hedges, kerbs and colliders share station points in track coordinates.
// The path is interrupted only at the rostrum, sand and main lawn entrance.
export function fieldPerimeter(world,sign,lamp){
  const {sin,cos,PI,ceil}=Math
  const xyz=[],rgb=[],faces=[]
  const stone=new T.Color(0xc7bda5),soil=new T.Color(0x4e4029)
  function vertex(x,y,z,c){
    xyz.push(fieldX(x),Y+y,z)
    rgb.push(c.r,c.g,c.b)
    return xyz.length/3-1
  }
  // A small raised lip on either side, lower soil and rolled edges.
  const section=[[-.418,.002,.49],[-.418,.092,.83],[-.403,.106,1],[-.34,.106,.93],
    [-.332,.080,0],[.332,.080,0],[.34,.106,.93],[.403,.106,1],[.418,.092,.83],[.418,.002,.49]]
  let index=0
  for(const bed of trackBeds){
    const count=Math.round(bed.length/1.65),width=bed.length/count
    const samples=ceil(bed.length/.30)
    for(let j=0;j<=samples;j++){
      const [x,z,t]=bed.at(j/samples)
      for(let i=0;i<section.length;i++){
        const [r,h,f]=section[i]
        const a=vertex(x-r*sin(t),h,z+r*cos(t),f?stone.clone().multiplyScalar(f*(.95+.05*sin(j*4.17))):soil)
        if(i&&j){
          const b=a-section.length
          faces.push(b-1,b,a-1,b,a,a-1)
        }
      }
      if(!j||j===samples){
        const i=xyz.length/3-section.length
        for(let k=1;k<section.length-1;k++)faces.push(i,i+k,i+k+1)
      }
      // Short colliders follow the arc, with the adjacent white line free.
      if(j%2===0||j===samples)world.block(fieldX(x),z,.635,.635)
    }
    for(let j=0;j<count;j++,index++){
      const [x,z,t]=bed.at((j+.5)/count)
      const top=.604+.015*sin(index*2.3)+.014*cos(.61*index)
      world.garden.sportsHedge(fieldX(x),z,width+.018,.739,Y+top,0xc1df37,Y+.079,-t,index)
      world.shade(fieldX(x),z,2.14,2.08,Y+.016)
    }
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3))
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  g.setIndex(faces)
  g.computeVertexNormals()
  const mat=new T.MeshLambertMaterial({name:'NS_FieldEdging',vertexColors:true,side:T.DoubleSide})
  world.add(g,mat,0,0,0)
  // Alternate smaller evergreen and burgundy crowns behind the low border.
  // Set them back far enough to leave the signs and lamps visible.
  function ball(x,z,i){
    const r=.497+.079*cos(2.15*i)+.055*sin(i*1.2)
    const col=[0x69303a,0x829e3e,0x6a293f,0x538136][i%4]
    world.garden.fieldBush(fieldX(x),z,r,col,Y+.125,.99)
    world.shade(fieldX(x),z,2.72*r,2.72*r,Y+.017)
    world.block(fieldX(x),z,r*1.52,r*1.52)
  }
  for(let j=0;j<10;j++)ball(53.57+6.05*j,63.64,j+1)
  function screen(cx,start,end,n,signs,lights){
    const polar=(t,d=1.49)=>[cx+(beltRadius+d)*cos(t),oval.z+(beltRadius+d)*sin(t)]
    const inc=(end-start)/n
    for(let i=0;i<n;i++){
      const t=start+inc*(i+.5)
      const p=polar(t,1.38+.12*sin(4*i)),q=polar(t+.5*inc,1.12)
      if(Math.abs(p[0]+frameZ-access)>entranceHalf+.74)ball(...p,i)
      if(Math.abs(q[0]+frameZ-access)<=entranceHalf+.94)continue
      if(signs.includes(i))sign(...q,-t-.5*inc-PI/2)
      if(lights.includes(i))lamp(...polar(t+.5*inc,1.33))
    }
  }
  screen(oval.left,PI/2+.17,PI-.136,10,[2,6],[4,8])
  screen(oval.right,-PI/2+.135,PI/2-.20,21,[3,9,16],[5,13])
}
