import * as T from 'three'
import catalog from './assets/books/catalog.json' with {type:'json'}
import {bookImages} from './book-images.js'

export const bookPlacements=[]

function bindingAtlas(canvas){
 const strip=96
 return canvas(strip*catalog.length,1536,(c,w,h)=>{
  catalog.forEach(({color,title,grade,volume},i)=>{
   c.save()
   c.translate(strip*(i+.5),0)
   c.fillStyle=color;c.fillRect(-strip*.5,0,strip,h)
   c.fillStyle='#ebdeae'
   for(const y of [77,88,h-81,h-70])c.fillRect(-34,y,68,4)
   c.fillStyle='#fffcef'
   c.textAlign='center';c.textBaseline='middle'
   for(const [text,y,size] of [[title,236,55],[grade,824,40],[volume,1070,40]]){
    c.font='bold '+size+'px "Microsoft YaHei",sans-serif'
    for(let k=0;k<text.length;k++)c.fillText(text[k],0,y+size*k*1.61)
   }
   c.restore()
  })
 })
}

// Cross-sections of the paper block, including shadows between signatures.
function paperAtlas(canvas){
 return canvas(512,256,(c,w,h)=>{
  for(let i=0;i<h;i++){
   const s=i%4===0?.14:i%4===2?.04:0
   c.fillStyle='#fff9e9';c.fillRect(0,i,w,1)
   c.fillStyle='rgba(91,70,37,'+(s+.062*(1+Math.sin(i*18.171)))+')'
   c.fillRect(0,i,w,1)
  }
  const g=c.createLinearGradient(0,0,0,h)
  for(const [v,a] of [[0,.46],[.045,.11],[.27,0],[.82,.04],[1,.35]])
   g.addColorStop(v,'rgba(76,44,13,'+a+')')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 })
}

// Index the quads separately at the joints to keep the narrow edge highlights.
function panels(){
 const positions=[],indices=[],uv=[],colors=[]
 function quad(p0,p1,p2,p3,rgb){
  const a=positions.length/3
  for(const [x,y,z,u=0,v=0] of [p0,p1,p2,p3]){
   positions.push(x,y,z);uv.push(u,v)
   if(rgb)colors.push(...rgb)
  }
  indices.push(a,a+1,a+2,a,a+2,a+3)
 }
 function mesh(){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  if(colors.length)g.setAttribute('color',new T.Float32BufferAttribute(colors,3))
  g.setIndex(indices);g.computeVertexNormals()
  return g
 }
 return {quad,mesh}
}

function model(i){
 const {height,width,thickness:t,color,id}=catalog[i]
 const d=height/2,w=width/2,c=.00041,turn=.00095
 const wrap=panels(),face=panels(),paper=panels(),binding=panels()
 const ink=new T.Color(color),tone=b=>ink.clone().multiplyScalar(b).toArray()
 // Lightly scored hinge just inside the binding, with a bevel at each edge.
 const profile=[
  [-w+turn,t],[-w+.0042,t],[-w+.00535,t-.00024],[-w+.0062,t-.00020],
  [-w+.0076,t],[-w+.054,t],[0,t],[w-.003,t],[w-.00035,t],[w,t-.00010]
 ]
 for(let j=1;j<profile.length;j++){
  const [z0,y0]=profile[j-1],[z1,y1]=profile[j]
  function top(z,y,end){
   const u=(z+w-turn)/(width-turn)
   return [end*d,y,z,u,(end+1)/2]
  }
  face.quad(top(z0,y0,-1),top(z1,y1,-1),top(z1,y1,1),top(z0,y0,1))
  for(const end of [-1,1]){
   const x=d*end
   wrap.quad([x,y0-c,z0],[x,y0,z0],[x,y1,z1],[x,y1-c,z1],tone(1.16))
  }
 }
 // Stock wraps around the glued edge and returns under the pages.
 wrap.quad([-d,0,-w+turn],[d,0,-w+turn],[d,0,w],[-d,0,w],tone(1))
 for(const x of [-d,d])wrap.quad([x,0,-w+turn],[x,c,-w+turn],[x,c,w],[x,0,w],tone(.88))
 for(const y of [0,t-c-.0001])wrap.quad([-d,y,w],[d,y,w],[d,y+c,w],[-d,y+c,w],tone(.89))
 const spine=[[-w+turn,0],[-w+.00029,.00024],[-w,.00086],[-w,t-.00086],[-w+.00029,t-.00024],[-w+turn,t]]
 const edge=(j,v)=>{
  const [z,y]=spine[j]
  return [(2*v-1)*d,y,z,(i+.04+.92*y/t)/catalog.length,v]
 }
 for(let j=1;j<spine.length;j++)binding.quad(edge(j-1,0),edge(j,0),edge(j,1),edge(j-1,1))
 const fore=w-.0007,head=d-.00067,back=-w+.00064
 // Use three subtly offset signatures at the fore edge.
 const levels=[[c,fore-.00009],[t*.32,fore],[t*.64,fore-.00018],[t-c,fore+.00006]]
 for(let j=1;j<levels.length;j++){
  const [y0,z0]=levels[j-1],[y1,z1]=levels[j]
  const v0=(y0-c)/(t-2*c),v1=(y1-c)/(t-2*c)
  paper.quad([-head,y0,z0,0,v0],[head,y0,z0,1,v0],[head,y1,z1,1,v1],[-head,y1,z1,0,v1])
  for(const x of [-head,head])
   paper.quad([x,y0,z0,0,v0],[x,y0,back,1,v0],[x,y1,back,1,v1],[x,y1,z1,0,v1])
 }
 // The inner face of the jacket is the off-white stock visible at the lip.
 paper.quad([-d,c,-w,0,.25],[-d,c,w,1,.25],[d,c,w,1,.25],[d,c,-w,0,.25])
 paper.quad([-d,t-c,-w,0,.25],[d,t-c,-w,1,.25],[d,t-c,w,1,.25],[-d,t-c,w,0,.25])
 return [face.mesh(),binding.mesh(),paper.mesh(),wrap.mesh()]
}

export function textbooks(add,canvas){
 bookPlacements.length=0
 const material=(name,map,roughness)=>new T.MeshStandardMaterial({
  name:'NS_Book'+name,map,vertexColors:!map,envMapIntensity:.32,roughness,side:T.DoubleSide
 })
 const bindings=material('Binding',bindingAtlas(canvas),.47)
 const paper=material('Paper',paperAtlas(canvas),.89)
 const wrap=material('Stock',null,.52)
 const models=catalog.map(({id},i)=>{
  const texture=new T.Texture(bookImages[i])
  texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=12;texture.needsUpdate=true
  const front=material('Cover_'+id,texture,.42)
  return {parts:model(i),materials:[front,bindings,paper,wrap]}
 })
 return (i,x,y,z,angle=0)=>{
  const {id,thickness}=catalog[i],{parts,materials}=models[i]
  bookPlacements.push({id,x,y,z,angle})
  parts.forEach((g,k)=>add(g.clone(),materials[k],x,y,z,angle))
  return thickness
 }
}
