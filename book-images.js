import catalog from './assets/books/catalog.json' with {type:'json'}

// Original geometric covers for the public edition. Render once before upload.
export const bookImages=[]
export function loadBookImages(){
 if(bookImages.length)return
 for(const [i,{color,title,grade,volume}] of catalog.entries()){
  const sheet=document.createElement('canvas')
  sheet.width=592;sheet.height=832
  const c=sheet.getContext('2d')
  c.fillStyle='#f9f3de';c.fillRect(0,0,592,832)
  c.fillStyle=color;c.fillRect(0,0,18,832)
  c.font='bold 26px "Microsoft YaHei",sans-serif'
  c.fillText('南 山  ·  学 习 笔 记',61,77)
  c.fillRect(62,105,468,3)
  c.font='bold 84px KaiTi,serif';c.fillText(title,57,251,480)
  c.font='30px "Microsoft YaHei",sans-serif';c.fillText(grade+'    '+volume,61,321)
  c.fillStyle=i%2?'#eeb066':'#e4cb78'
  c.beginPath();c.arc(360+42*(i%3),488,79,0,Math.PI*2);c.fill()
  c.fillStyle=color
  for(let row=0;row<4;row++){
   c.globalAlpha=.22+row*.22
   c.beginPath();c.moveTo(0,832)
   for(let x=0;x<=592;x+=4)c.lineTo(x,530+66*row+60*Math.sin(.009*x+i+row*.8)+17*Math.cos(.017*x-row))
   c.lineTo(592,832);c.fill()
  }
  c.globalAlpha=1;c.fillStyle='#fff8df';c.font='bold 26px serif'
  c.fillText('知 行 合 一',62,778)
  c.fillText('0'+(i+1),489,778)
  bookImages.push(sheet)
 }
}
