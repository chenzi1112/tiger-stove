import {exhibits,earned} from './shared.js'
import {artwork,preview} from './print-image-v1.js'
const art=name=>artwork('./night/'+name)
export async function saveVisit(){
 const [land,logo,halo,altar,...figures]=await Promise.all(['valley.webp','emblem.svg','halo.svg','altar.svg',...exhibits.map(x=>x.id+'.webp')].map(art))
 const marks=exhibits.map(item=>earned(item.id)), complete=marks.every(Boolean)
 await Promise.race([document.fonts?.load('100px Brush','夜游晋阳').catch(()=>{}),new Promise(r=>setTimeout(r,900))])
 const canvas=document.createElement('canvas')
 const w=1440,h=1920;canvas.width=w*1.5;canvas.height=h*1.5
 const c=canvas.getContext('2d');c.scale(1.5,1.5);c.imageSmoothingQuality='high'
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
 text('夜 游 晋 阳',720,425,'168px Brush,serif','#ffdf9e')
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
  if(!marks[i]){c.strokeStyle='#cfb88288';c.lineWidth=2;c.setLineDash([5,6]);c.strokeRect(-45,-80,90,160);c.setLineDash([]);[...exhibits[i].seal].forEach((ch,n)=>text(ch,0,n*61-29,'44px'+song,'#d9c69d'));c.restore();continue}
  c.fillStyle='#a63821';c.fillRect(-49,-84,98,168);c.strokeStyle='#ffdc96';c.lineWidth=2
  for(const j of [3,8])c.strokeRect(-49+j,-84+j,98-2*j,168-2*j)
  ;[...exhibits[i].seal].forEach((ch,n)=>text(ch,0,n*67-31,'62px Brush,serif','#ffe5b6'));c.restore()
 }
 const d=new Date()
 text((complete?'三 印 齐 聚':'夜 游 留 念')+'　 ／　 '+[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join(' . '),720,1825,'30px'+song)
 c.strokeStyle='#e2c487b8'
 for(const n of [43,53])c.strokeRect(n,n,w-2*n,h-2*n)
 await preview(canvas,complete?'夜游晋阳-三印纪念图.png':'夜游晋阳-纪念图.png',complete?'三印齐聚 · 夜游晋阳':'夜游晋阳 · 纪念图')
 return complete?'再次生成三印纪念图':'再次生成夜游纪念图'
}
