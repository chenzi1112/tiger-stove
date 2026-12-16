import {qualityTier,detailTier,constrained} from './quality.js'
import {exhibits,gameLink,$,dust,earned,motion} from './shared.js'
import {playArtifactSound} from './audio.js'
dust()
const params=new URLSearchParams(location.search)
let index=Math.max(0,exhibits.findIndex(x=>x.id===params.get('select')))
const object=$('#object'),panel=$('#panel'),scene=$('.view'),fallback=$('.fallback')
let gl,live=false,spin=false,drag=null,last=0,rotationFrame,active,request,viewerModule
const manual=constrained,hd=$('#hd')
let upgrading
const requested=params.get('quality')
const preference=['quick','hd'].includes(requested)?'?quality='+requested:''
const files={bird:'bird-zun',tiger:'tiger-stove',guardians:'guardians'}
const icon=id=>globalThis.exhibitIcons?.[id]||'./night/'+id+'-tiny.webp'
const ready=new Set(),failed=new Set()
const tabs=exhibits.map((item,i)=>{
 const btn=document.createElement('button')
 btn.innerHTML='<img alt="" src="'+icon(item.id)+'"><span><small>'+item.era+'</small>'+item.name+'</span>'
 btn.onclick=()=>choose(i);$('#tabs').append(btn);return btn
})
function choose(n,start=false){
 index=(n+3)%3
 const item=exhibits[index]
 if(!start&&active===item.id)return
 active=item.id
 $("#lab").href="./lab.html?select="+active
 document.body.dataset.current=item.id
 $('h1').textContent=item.name;$('#era').textContent=item.era+'　·　'+item.type
 $('h2').textContent=item.line;$('#story').textContent=item.story
 $('#enter').href='./'+item.id+'.html'+preference;$('.play').href=gameLink(item.id);$('.play span').textContent=item.game
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
 fallback.src=icon(item.id);fallback.alt=item.name
 const preview=new Image()
 preview.fetchPriority='high'
 preview.onload=()=>{if(active===item.id)fallback.src=preview.src}
 preview.src='./night/'+item.id+'.webp'
 if(!start){
  const url=new URL(location.href);url.searchParams.set('select',active);history.replaceState(null,'',url)
  if(!motion.matches)for(const el of [object,$('#intro')])el.animate([{opacity:.15,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:510,easing:'ease-out'})
 }
 request?.abort();request=null;upgrading?.abort();upgrading=null
 live=false;drag=null;setSpin(false);paint()
 if(!panel.open)resumeModel()
}
function paint(){
 live=ready.has(active)&&!!gl
 if(live)gl.show(active,object.clientWidth,object.clientHeight)
 scene.classList.toggle('live',live)
 const status=$('#loading')
 status.hidden=live
 if(live)return
 if(manual||failed.has(active)){
  status.innerHTML='<button id="retry">'+(failed.has(active)?'重试三维':'轻触查看三维')+' ↻</button>'
  $('#retry').onclick=()=>loadActive()
 }else status.textContent='正在准备三维视图'
}
function resumeModel(){
 if(live){updateQuality();if(qualityTier()!=='quick')upgrade()}
 else if(!manual&&!request&&!failed.has(active))loadActive()
}
function updateQuality(error=false){
 const complete=gl.tier(active)===detailTier
 hd.disabled=complete||!!upgrading
 hd.textContent=complete?'高清 ✓':upgrading?'载入高清…':error?'重试高清':'加载高清'
 hd.title=complete?'高清模型已就绪':upgrading?'正在载入高清模型，可继续旋转':'加载更精细的纹理与造型'
}
async function upgrade(){
 const id=active
 if(!live||upgrading||gl.tier(id)===detailTier)return
 const controller=upgrading=new AbortController(),signal=controller.signal
 updateQuality()
 let error=false
 try{
  const res=await fetch('./models/'+files[id]+'-'+detailTier+'.glb',{signal})
  if(!res.ok)throw Error('HTTP '+res.status)
  const data=await res.arrayBuffer()
  if(!signal.aborted)await gl.load(id,data,signal,detailTier)
 }catch(e){if(!signal.aborted){console.warn(e);error=true}}
 finally{if(controller===upgrading){upgrading=null;updateQuality(error)}}
}
hd.onclick=upgrade
async function loadActive(){
 const id=active
 if(ready.has(id))return
 request?.abort()
 const controller=request=new AbortController(),signal=controller.signal
 const status=$('#loading')
 failed.delete(id)
 status.innerHTML='<span class="shimmer">正在准备三维视图</span>'
 const label=status.firstChild
 async function read(){
  const res=await fetch('./models/'+files[id]+'-quick.glb',{signal,priority:'high'})
  if(!res.ok)throw Error('HTTP '+res.status)
  const total=Number(res.headers.get('content-length'))
  if(!res.body||!total||res.headers.get('content-encoding'))return res.arrayBuffer()
  const reader=res.body.getReader(),chunks=[]
  let size=0,pct=-1
  while(true){
   const {done,value}=await reader.read()
   if(done)break
   chunks.push(value);size+=value.length
   const next=Math.min(100,Math.floor(size*100/total))
   if(next!==pct){pct=next;label.textContent='三维视图 · '+pct+'%'}
  }
  const bytes=new Uint8Array(size)
  let offset=0
  for(const chunk of chunks){bytes.set(chunk,offset);offset+=chunk.length}
  return bytes.buffer
 }
 try{
  viewerModule??=import('./viewer.js?v=hd1').catch(e=>{viewerModule=null;throw e})
  const [{viewer},data]=await Promise.all([viewerModule,read()])
  if(signal.aborted)return
  label.textContent='正在呈现纹饰'
  gl??=viewer($('canvas'))
  await gl.load(id,data,signal)
  if(signal.aborted)return
  ready.add(id);paint();resumeModel()
 }catch(e){
  if(signal.aborted)return
  controller.abort();failed.add(id);ready.delete(id);paint();console.warn(e)
 }
}
function tick(t){
 if(!spin)return
 if(!document.hidden&&!panel.open&&!drag&&t-last>32){gl.rotate(Math.min(t-last,60)*.00038);last=t}
 rotationFrame=requestAnimationFrame(tick)
}
function setSpin(on){
 spin=on;cancelAnimationFrame(rotationFrame)
 $('#spin').setAttribute('aria-pressed',String(on));$('#spin span').textContent=on?'暂停旋转':'自动旋转'
 if(on){last=performance.now();rotationFrame=requestAnimationFrame(tick)}
}
$('#spin').onclick=()=>setSpin(!spin)
$('#reset').onclick=()=>{setSpin(false);gl?.reset()}
object.onpointerdown=e=>{if(!live||e.button||!e.isPrimary)return;drag={x:e.clientX,start:e.clientX};object.setPointerCapture(e.pointerId)}
object.onpointermove=e=>{if(!drag||!e.isPrimary)return;gl.rotate((e.clientX-drag.x)*.011);drag.x=e.clientX}
object.onpointerup=e=>{if(!drag)return;if(Math.abs(drag.start-e.clientX)<6)playArtifactSound(active);drag=null}
object.onlostpointercapture=()=>drag=null
$('#prev').onclick=()=>choose(index-1);$('#next').onclick=()=>choose(index+1)
window.addEventListener('keydown',e=>{
 if(panel.open||e.metaKey||e.ctrlKey||e.altKey)return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();choose(index+(e.key==='ArrowLeft'?-1:1))}
 if(live&&e.target===object&&['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();gl.rotate(e.key==='ArrowUp'?.2:-.2)}
})
const full=$('.expand')
full.hidden=!document.fullscreenEnabled
full.onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>{full.title=document.fullscreenElement?'退出全屏':'全屏展厅';full.setAttribute('aria-label',full.title)}
function openPanel(type){
 panel.classList.toggle('poster-mode',type==='poster')
 if(type==='poster'){
  $('#inside').innerHTML='<h2 id="panel-title">墨见晋阳</h2><div class="versions"><button data-art="ink">水墨写意</button><button data-art="color">古韵设色</button></div><img id="art" width="840" height="1260" alt=""><a id="save-art" download>保存海报 ↓</a>'
  function setArt(btn){
   const name=btn.dataset.art
   for(const b of panel.querySelectorAll('[data-art]'))b.setAttribute('aria-pressed',String(b===btn))
   $('#art').alt='墨见晋阳 · '+btn.textContent
   $('#art').src='./posters/'+name+'.webp?v=rth1'
   $('#save-art').href='./posters/'+name+'.jpg?v=rth1'
   $('#save-art').download='墨见晋阳-'+btn.textContent+'.jpg'
  }
  for(const b of panel.querySelectorAll('[data-art]'))b.onclick=()=>setArt(b)
  setArt($('[data-art]'))
  panel.setAttribute('aria-labelledby','panel-title')
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
  return
 }
 const book=type==='book',about=type==='about'
 const count=exhibits.filter(x=>earned(x.id)).length
 const title=book?'集印册':about?'关于展厅':'互动工坊'
 const desc=book?'已收集 '+count+' / 3 枚印鉴。可直接生成纪念图，集齐三印解锁完整朱印。':about?'从春秋青铜到北齐陶塑，跟随三组文物走近晋阳。拖动文物旋转观察，点击文物聆听模拟音色，或用方向键左右切换。':'任选一件文物，完成挑战，收集专属印鉴。'
 $('#inside').innerHTML='<div class="kicker">晋阳考古　/　数字展厅</div><h2 id="panel-title">'+title+'</h2><p>'+desc+'</p><div class="entries">'+exhibits.map(x=>'<a href="'+(about?'./'+x.id+'.html':gameLink(x.id))+'"><img alt="" src="./night/'+x.id+'-tiny.webp"><span><strong>'+(about?x.name:x.game)+'</strong><small>'+(about?x.era+' · '+x.type:x.task)+'</small></span>'+(book||earned(x.id)&&!about?'<em class="'+(earned(x.id)?'earned':'pending')+'">'+x.seal+'</em>':'⟶')+'</a>').join('')+'</div>'+(about?'<small>模型依据照片与参考图制作，未见部分存在推定。山水夜景为艺术想象。镇墓兽并列仅供形貌对照。</small>':book&&count===3?'<p>三印齐聚，晋阳夜游圆满。</p>':'')
 if(about){
   const poster=document.createElement('button')
   poster.className='view-art';poster.textContent='墨见晋阳 · 查看展览海报 ↗'
   poster.onclick=()=>{history.replaceState(null,'','#poster');openPanel('poster')}
   $('#inside p').after(poster)
 }
 if(!book&&!about){
   $('.entries').insertAdjacentHTML('afterbegin',[
    ['hunt','探纹寻宝','转动五件文物，点出图中的细节。','wing'],
    ['pose','照影定姿','调节三维视角，对齐参考图。','C2']
   ].map(([mode,name,tip,pic])=>'<a href="./lab.html?mode='+mode+'&select='+exhibits[index].id+'"><img alt="" src="./night/'+pic+'.webp"><span><strong>'+name+'</strong><small>'+tip+'</small></span>⟶</a>').join(''))
   $('#inside p').textContent='在鉴宝台挑战五件文物，或完成三项展厅游戏收集印鉴。'
 }
 if(book){
   const save=document.createElement('button');save.id='keepsake';save.textContent=count===3?'生成三印纪念图':'生成夜游纪念图'
   save.onclick=async()=>{
     save.disabled=true;save.textContent='正在制作纪念图…'
     try{const {saveVisit}=await import('./souvenir.js?v=hd1');if(save.isConnected&&panel.open)save.textContent=await saveVisit()}
     catch(err){console.warn('Souvenir',err);save.textContent='生成未完成，点击重试'}
     finally{save.disabled=false}
   }
   $('#inside').append(save)
 }
 panel.setAttribute('aria-labelledby','panel-title')
 panel.showModal()
}
document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>openPanel(b.dataset.panel))
$('#close').onclick=()=>panel.close()
panel.onclick=e=>{
 const r=panel.getBoundingClientRect()
 if(e.target===panel&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))panel.close()
}
panel.onclose=()=>{
 resumeModel()
 if(['book','workshop','about','poster'].includes(location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search)
}
function openHash(){
 if(['book','workshop','about','poster'].includes(location.hash.slice(1)))openPanel(location.hash.slice(1))
}
addEventListener('hashchange',openHash)
openHash()
addEventListener('pageshow',e=>{if(e.persisted&&panel.open)panel.close()})
choose(index,true)
new ResizeObserver(()=>{if(live)paint()}).observe(object)
