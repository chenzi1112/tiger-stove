import {exhibits} from './shared.js'
async function art(name){
 const img=new Image()
 img.src='./night/'+name
 await img.decode()
 return img
}
export async function saveVisit(){
 const [land,logo,halo,altar,...figures]=await Promise.all(['valley.webp','emblem.svg','halo.svg','altar.svg',...exhibits.map(x=>x.id+'.webp')].map(art))
 await document.fonts.load('100px Brush','夜游晋阳')
 const canvas=document.createElement('canvas')
 const w=canvas.width=1440,h=canvas.height=1920
 const c=canvas.getContext('2d')
 c.drawImage(land,0,0,w,h)
 const dusk=c.createLinearGradient(0,0,0,h)
 for(const [p,col] of [[0,'#03151466'],[.38,'#0a271f0a'],[.58,'#0b19192b'],[.77,'#021718db'],[1,'#051818']])dusk.addColorStop(p,col)
 c.fillStyle=dusk;c.fillRect(0,0,w,h)
 const gold='#ffdc96'
 c.textAlign='center';c.textBaseline='middle'
 const text=(str,x,y,font,color=gold)=>{
   c.font=font;c.fillStyle=color;c.fillText(str,x,y)
 }
 const song=' "Songti SC","Noto Serif SC",serif'
 c.drawImage(logo,666,91,108,108)
 text('晋 阳 考 古　·　数 字 展 厅',720,249,'34px'+song)
 c.save();c.shadowColor='#041815';c.shadowBlur=24
 text('夜 游 晋 阳',720,425,'168px Brush','#ffdf9e')
 text('一 眼 千 年　　触 见 晋 阳',720,577,'38px'+song,'#fff1ce')
 c.restore()
 c.globalAlpha=.58;c.drawImage(halo,345,657,750,750);c.globalAlpha=1
 for(const [i,x,size,base] of [[1,298,427,1290],[2,1151,416,1290],[0,706,506,1424]]){
  c.save();c.shadowColor='#031312ed';c.shadowBlur=36;c.shadowOffsetY=17
  c.drawImage(altar,x-size*.505,base-size*.081,size*1.01,size*.226)
  const dy=i===2?.824:i===0?.9:.96
  c.drawImage(figures[i],x-size/2,base-size*dy,size,size);c.restore()
 }
 for(const [i,x] of [520,720,920].entries()){
  c.save();c.translate(x,1666);c.rotate([-.058,.03,-.025][i])
  c.fillStyle='#a63821';c.fillRect(-49,-84,98,168);c.strokeStyle='#ffdc96';c.lineWidth=2
  for(const j of [3,8])c.strokeRect(-49+j,-84+j,98-2*j,168-2*j)
  ;[...exhibits[i].seal].forEach((ch,n)=>text(ch,0,n*67-31,'62px Brush','#ffe5b6'));c.restore()
 }
 const d=new Date()
 text('三 印 齐 聚　 ／　 '+[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join(' . '),720,1825,'30px'+song)
 c.strokeStyle='#e2c487b8'
 for(const n of [43,53])c.strokeRect(n,n,w-2*n,h-2*n)
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'))
 if(!blob)throw Error('PNG export unavailable')
 const filename='夜游晋阳-三印纪念图.png'
 const file=new File([blob],filename,{type:'image/png'})
 if(navigator.canShare?.({files:[file]})){
  try{await navigator.share({files:[file],title:'夜游晋阳'});return '已打开系统分享'}catch(e){if(e.name==='AbortError')return '保存三印纪念图'}
 }
 const url=URL.createObjectURL(blob),link=document.createElement('a')
 link.href=url;link.download=filename;document.body.append(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),30000)
 return '已下载 · 再存一张'
}
