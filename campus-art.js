// Hand-drawn details for the public build. No photo atlas is required.
export function signText(c,label,x,y,maxWidth,height,color){
 c.save()
 c.textAlign='center';c.textBaseline='middle'
 c.fillStyle=color;c.font='bold '+height+'px KaiTi,STKaiti,serif'
 c.shadowColor='#130c0844';c.shadowBlur=4;c.shadowOffsetY=3
 c.fillText(label,x,y,maxWidth)
 c.restore()
}

export function windowPane(canvas,style=0){
 return canvas(256,288,(c,w,h)=>{
  const sky=c.createLinearGradient(0,0,w*.5,h)
  sky.addColorStop(0,['#486763','#3b505c','#355051'][style])
  sky.addColorStop(1,['#88b0a1','#79939e','#537371'][style])
  c.fillStyle=sky;c.fillRect(0,0,w,h)
  c.fillStyle='#131b259d';c.fillRect(7,7,114,h-14)
  for(let i=0;i<13;i++){
   c.fillStyle=i%2?'#b4c8b833':'#d3d7bd66'
   c.fillRect(156+i*7,80,7,198)
  }
  c.lineWidth=9;c.strokeStyle='#dedbd1';c.strokeRect(4,4,w-8,h-8)
  c.fillStyle='#e2e2d8';c.fillRect(124,0,8,h);c.fillRect(0,73,w,7)
  if(style===2)for(let x=16;x<w;x+=16)c.fillRect(x,0,2,h)
  c.fillStyle='#18243252';c.fillRect(0,0,w,12)
 })
}

export function streetFacade(c,x0,x1,top,bot){
 c.fillStyle='#d6ccba';c.fillRect(x0,top,x1-x0,bot-top)
 for(let y=bot-107;y>top-107;y-=107){
  c.fillStyle='#a6a197';c.fillRect(x0,y,x1-x0,7)
  c.fillStyle='#f5e9da';c.fillRect(x0,y+7,x1-x0,3)
  for(let x=x0+18;x<x1-42;x+=91){
   c.fillStyle='#4b6063';c.fillRect(x,y+34,43,47)
   c.fillStyle='#222f38';c.fillRect(x+3,y+38,17,39)
   c.fillStyle='#e8e5d9';c.fillRect(x+20,y+34,3,47);c.fillRect(x,y+47,43,3)
   c.fillStyle='#898887';c.fillRect(x-3,y+81,49,4)
  }
 }
}

export function landscape(c,x,y,w,h,variant=0){
 c.save();c.translate(x,y);c.scale(w/640,h/280)
 const sky=c.createLinearGradient(0,0,0,280)
 sky.addColorStop(0,'#96d7e4');sky.addColorStop(1,'#fff8d3')
 c.fillStyle=sky;c.fillRect(0,0,640,280)
 c.fillStyle='#fff2b2';c.beginPath();c.arc(480-variant*130,72,41,0,Math.PI*2);c.fill()
 for(let i=0;i<4;i++){
  c.fillStyle=['#81b4b7','#548f8d','#397769','#205452'][i]
  c.beginPath();c.moveTo(0,280)
  for(let a=0;a<=640;a+=4)c.lineTo(a,128+36*i+28*Math.cos(.017*a+1.69*i+variant)+8*Math.sin(.053*a+i))
  c.lineTo(640,280);c.fill()
 }
 c.restore()
}

export function bulletin(canvas,label){
 return canvas(768,432,(c,w,h)=>{
  c.fillStyle='#ecf1e6';c.fillRect(0,0,w,h)
  c.fillStyle='#155865';c.fillRect(0,0,w,88)
  signText(c,label,w/2,45,645,47,'#fff4cd')
  landscape(c,22,111,372,293)
  for(let i=0;i<3;i++){
   c.fillStyle=['#c46847','#327d7e','#429988'][i]
   c.fillRect(422,120+i*98,98,18)
   c.fillStyle='#7e9590'
   for(let j=0;j<3;j++)c.fillRect(422,148+i*98+12*j,306-39*j,5)
  }
 })
}

// Grain stays visible on platforms where compressed textures aren't available.
export function grainPatch(c,w,h,color,seed){
 c.fillStyle=color;c.fillRect(0,0,w,h)
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 for(let i=0;i<w*h*.28;i++){
  c.fillStyle=i%2?'#18272425':'#fff9bd25'
  c.fillRect(rand()*w,rand()*h,1.2,1+rand()*2)
 }
}
