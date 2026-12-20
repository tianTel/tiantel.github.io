import * as T from 'three'

// One tile represents five metres. Keep all three layers in the same UV frame
// so that the slopes of the rake marks survive the static GLB export.
export function makeSand(canvas){
 const n=512, mask=n-1
 let seed=162633
 const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const at=(x,y)=>(x&mask)+n*(y&mask)
 const mix=(a,b,t)=>a+(b-a)*t
 function noise(cells){
  const v=Float32Array.from({length:cells*cells},()=>2*random()-1)
  return (x,y)=>{
   x*=cells/n;y*=cells/n
   const i=Math.floor(x),j=Math.floor(y),right=(i+1)%cells,below=((j+1)%cells)*cells
   x-=i;y-=j;x*=x*(3-2*x);y*=y*(3-2*y)
   return mix(mix(v[j*cells+i],v[j*cells+right],x),mix(v[below+i],v[below+right],x),y)
  }
 }
 const broad=noise(5),drift=noise(12),clumps=noise(39),grit=noise(128)
 const grooves=new Float32Array(n*n),height=new Float32Array(n*n)
 // Short, overlapping passes of the rake. Wrap each tooth across tile edges.
 for(let pass=0;pass<19;pass++){
  const u=random()*n,v=random()*n,span=95+160*random()
  const slope=random()*.54-.27,bend=34*random()-17,pitch=4.1+random()*1.8
  for(let x=0;x<span;x++){
   const t=x/span-.5,fade=1-4*t*t
   const y=v+slope*x+bend*fade
   for(let k=-4;k<=4;k++){
    const row=y+k*pitch,depth=fade*(1-.16*Math.abs(k))*(.64+.36*random())
    for(let j=Math.floor(row)-2;j<=row+2;j++){
     const r=Math.abs(j-row)
     grooves[at(u+x,j)]+=depth*(.4*Math.max(0,1-Math.abs(r-1.48))-Math.max(0,1-r/1.25))
    }
   }
  }
 }
 const base=new ImageData(n,n),normal=new ImageData(n,n),rough=new ImageData(n,n)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const i=at(x,y),p=4*i,grain=random()-.5
  const a=broad(x,y),b=drift(x,y),c=clumps(x,y),d=grit(x,y)
  const fleck=random()<.022?random()-.59:0
  const tone=10*a+6*b+5*c+7*d+grain*29+fleck*79+grooves[i]*13
  base.data[p]=196+tone+3*b
  base.data[p+1]=175+tone
  base.data[p+2]=145+tone-5*b
  base.data[p+3]=255
  height[i]=17*a+10*b+6*c+2.7*d+grain*3.2+grooves[i]*5+fleck*6
  rough.data[p]=rough.data[p+2]=rough.data[p+3]=255
  rough.data[p+1]=230+12*a-10*d+grain*18
 }
 // Heights are in mm. Canvas rows run opposite the texture's V axis.
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const p=4*at(x,y),dx=height[at(x-1,y)]-height[at(x+1,y)]
  const dy=height[at(x,y+1)]-height[at(x,y-1)],dz=10000/n
  const s=127/Math.sqrt(dx*dx+dy*dy+dz*dz)
  normal.data[p]=128+s*dx;normal.data[p+1]=128+s*dy
  normal.data[p+2]=128+s*dz;normal.data[p+3]=255
 }
 const [map,normalMap,roughnessMap]=[base,normal,rough].map(data=>{
  const tex=canvas(n,n,c=>c.putImageData(data,0,0))
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  if(data!==base)tex.colorSpace=T.NoColorSpace
  return tex
 })
 return new T.MeshStandardMaterial({name:'NS_Sand',map,normalMap,roughnessMap,roughness:1,envMapIntensity:.34})
}
