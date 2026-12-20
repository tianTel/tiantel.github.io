import * as T from 'three'

// All three maps are generated locally. Geometry and the inner sprays share
// the same vein pattern, so detail changes without a change in leaf species.
export function shrubTextures(){
  let state=0x396aced
  const rnd=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296)
  const between=(a,b)=>a+(b-a)*rnd()
  function map(w,h,draw,tile=false){
    const cn=document.createElement('canvas')
    cn.width=w;cn.height=h
    draw(cn.getContext('2d'),w,h)
    const t=new T.CanvasTexture(cn)
    t.colorSpace=T.SRGBColorSpace
    t.anisotropy=8
    if(tile)t.wrapS=t.wrapT=T.RepeatWrapping
    return t
  }
  const vein=map(256,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0)
    for(const [t,v] of [[0,233],[.18,194],[.46,233],[.482,185],[.5,248],[.518,182],[.84,183],[1,230]])
      g.addColorStop(t,'rgb('+v+','+v+','+v+')')
    c.fillStyle=g;c.fillRect(0,0,w,h)
    for(const side of [-1,1])for(let k=0;k<8;k++){
      const y=h-26-57*k+side*8+between(-6,6)
      c.strokeStyle='#fff9d9b0';c.lineWidth=3.6-k*.19
      c.beginPath();c.moveTo(128,y);c.bezierCurveTo(128+side*32,y-16,128+side*87,y-29,128+side*135,y-114);c.stroke()
      for(let j=0;j<6;j++){
        c.strokeStyle='#fffee433';c.lineWidth=.95
        const u=.1+j*.13
        c.beginPath();c.moveTo(128+side*u*128,y-45*u-63*u*u)
        c.quadraticCurveTo(128+side*(u*128+8),y-45*u-63*u*u-26,128+side*(u*128-4),y-45*u-63*u*u-51);c.stroke()
      }
    }
    c.fillStyle='rgba(255,255,224,.8)'
    c.beginPath();c.moveTo(122,h);c.lineTo(128,2);c.lineTo(134,h);c.fill()
    const image=c.getImageData(0,0,w,h)
    for(let i=0;i<image.data.length;i+=4){
      const v=(rnd()+rnd()-1)*27+12
      for(let j=0;j<3;j++)image.data[i+j]+=v
    }
    c.putImageData(image,0,0)
  })
  function blade(c,x,y,a,l,w,brightness,round){
    c.save();c.translate(x,y);c.rotate(a);c.scale(w,l)
    c.beginPath();c.moveTo(0,0)
    c.bezierCurveTo(-.55,-.15,-.73,round?-.79:-.52,.015,-1)
    c.bezierCurveTo(.60,round?-.88:-.64,.72,-.29,0,0);c.closePath();c.clip()
    c.drawImage(vein.image,-.5,-1,1,1)
    c.fillStyle='rgba(14,12,15,'+(1-brightness)+')';c.fillRect(-.52,-1,1.04,1)
    c.restore()
  }
  // The photographed beds have two foliage habits. Staggered, broad blades
  // on the burgundy domes, smaller opposed pairs on the yellow-green hedges.
  const spray=map(1536,768,c=>{
    for(let row=0;row<2;row++)for(let col=0;col<4;col++){
      c.save();c.translate(384*col+192,384*row+193);const round=row===0
      const n=7+col%2
      for(let j=0;j<n;j++){
        c.save();c.rotate(Math.PI*2*(j+rnd()*.5)/n)
        const len=between(89,124),bend=between(-18,21)
        c.strokeStyle='#7e6951';c.lineWidth=3
        c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(bend*.14,-len*.61,bend,-len);c.stroke()
        for(let i=0;i<7;i++){
          const dir=i%2?1:-1,t=round?.05+i*.145:.06+(i>>1)*.26
          const a=i===6?between(-.31,.31):dir*between(.62,1.3)
          const l=between(47,65)*(1-.17*t)
          blade(c,bend*t*t,-t*len,a,l,l*between(.46,round?.72:.57),between(.60,.8)+.195*t,round)
        }
        c.restore()
      }
      for(let i=0;i<11;i++){
        blade(c,between(-24,24),between(-24,24),rnd()*6.28,between(38,57),between(19,34),between(.67,.94),round)
      }
      c.restore()
    }
  })
  const core=map(512,512,(c,w,h)=>{
    c.fillStyle='#31292a';c.fillRect(0,0,w,h)
    for(let k=0;k<1350;k++){
      const x=rnd()*w,y=rnd()*h,a=rnd()*Math.PI*2,l=between(27,48),b=l*between(.43,.62),s=between(.32,.85)
      for(const dx of [x,x+(x<w/2?w:-w)])for(const dy of [y,y+(y<h/2?h:-h)])
        if(dx>-52&&dx<w+52&&dy>-52&&dy<h+52)blade(c,dx,dy,a,l,b,s,true)
    }
  },true)
  return {vein,spray,core}
}
