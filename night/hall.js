import {exhibits,gameLink,$,dust,earned,motion} from './shared.js'
import {playArtifactSound} from './audio.js'
dust()
const params=new URLSearchParams(location.search)
let index=Math.max(0,exhibits.findIndex(x=>x.id===params.get('select')))
const object=$('#object'),panel=$('#panel'),scene=$('.view'),fallback=$('.fallback')
let gl,live=false,spin=false,drag=null,last=0,rotationFrame,active,queue=[]
const ready=new Set(),failed=new Set()
const tabs=exhibits.map((item,i)=>{
 const btn=document.createElement('button')
 btn.innerHTML='<img alt="" src="./night/'+item.id+'.webp"><span><small>'+item.era+'</small>'+item.name+'</span>'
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
 $('#enter').href='./'+item.id+'.html';$('.play').href=gameLink(item.id);$('.play span').textContent=item.game
 tabs.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
 fallback.src='./night/'+active+'.webp';fallback.alt=item.name
 if(!start){
  const url=new URL(location.href);url.searchParams.set('select',active);history.replaceState(null,'',url)
  if(!motion.matches)for(const el of [object,$('#intro')])el.animate([{opacity:.15,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:510,easing:'ease-out'})
 }
 live=false;drag=null;setSpin(false);paint()
 if(gl&&!ready.has(active)&&!failed.has(active))enqueue(active,true)
}
function paint(){
 const ok=ready.has(active)&&!!gl
 if(ok)gl.show(active,object.clientWidth,object.clientHeight)
 live=ok
 scene.classList.toggle('live',ok)
 $('#loading').hidden=ok
 $('#loading').innerHTML=failed.has(active)?'静态预览　<button id="retry">重试三维</button>':'正在载入三维文物'
 if($('#retry'))$('#retry').onclick=()=>{if(!gl)return location.reload();failed.delete(active);paint();enqueue(active,true)}
}
let loading=false
function enqueue(id,urgent=false){
 if(ready.has(id))return
 queue=queue.filter(x=>x!==id)
 if(urgent)queue.unshift(id);else queue.push(id)
 if(!loading)pump()
}
async function pump(){
 loading=true
 while(queue.length){
  const id=queue.shift()
  if(ready.has(id))continue
  try{await gl.load(id);ready.add(id)}catch(e){failed.add(id);console.warn(e)}
  if(active===id)paint()
 }
 loading=false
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
 const book=type==='book',about=type==='about'
 const count=exhibits.filter(x=>earned(x.id)).length
 const title=book?'集印册':about?'关于展厅':'互动工坊'
 const desc=book?'已收集 '+count+' / 3 枚印鉴。集齐可领取夜游纪念图，记录保存在本机。':about?'从春秋青铜到北齐陶塑，跟随三组文物走近晋阳。拖动文物旋转观察，点击文物聆听模拟音色，或用方向键左右切换。':'任选一件文物，完成挑战，收集专属印鉴。'
 $('#inside').innerHTML='<div class="kicker">晋阳考古　/　数字展厅</div><h2 id="panel-title">'+title+'</h2><p>'+desc+'</p><div class="entries">'+exhibits.map(x=>'<a href="'+(about?'./'+x.id+'.html':gameLink(x.id))+'"><img alt="" src="./night/'+x.id+'.webp"><span><strong>'+(about?x.name:x.game)+'</strong><small>'+(about?x.era+' · '+x.type:x.task)+'</small></span>'+(book||earned(x.id)&&!about?'<em class="'+(earned(x.id)?'earned':'pending')+'">'+x.seal+'</em>':'⟶')+'</a>').join('')+'</div>'+(about?'<small>模型依据照片与参考图制作，未见部分存在推定。山水夜景为艺术想象。镇墓兽并列仅供形貌对照。</small>':book&&count===3?'<p>三印齐聚，晋阳夜游圆满。</p>':'')
 if(!book&&!about){
   $('.entries').insertAdjacentHTML('afterbegin',[
    ['hunt','探纹寻宝','转动五件文物，点出图中的细节。','wing'],
    ['pose','照影定姿','调节三维视角，对齐参考图。','C2']
   ].map(([mode,name,tip,pic])=>'<a href="./lab.html?mode='+mode+'&select='+exhibits[index].id+'"><img alt="" src="./night/'+pic+'.webp"><span><strong>'+name+'</strong><small>'+tip+'</small></span>⟶</a>').join(''))
   $('#inside p').textContent='在鉴宝台挑战五件文物，或完成三项展厅游戏收集印鉴。'
 }
 if(book&&count===3){
   const save=document.createElement('button');save.id='keepsake';save.textContent='保存三印纪念图 ↓'
   save.onclick=async()=>{
     save.disabled=true;save.textContent='正在制作纪念图…'
     try{const {saveVisit}=await import('./souvenir.js');save.textContent=await saveVisit()}
     catch{save.textContent='保存未完成，点击重试'}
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
 if(['book','workshop','about'].includes(location.hash.slice(1)))history.replaceState(null,'',location.pathname+location.search)
}
if(['book','workshop','about'].includes(location.hash.slice(1)))openPanel(location.hash.slice(1))
addEventListener('pageshow',e=>{if(e.persisted&&panel.open)panel.close()})
choose(index,true)
new ResizeObserver(()=>{if(live)paint()}).observe(object)
try{
 const {viewer}=await import('./viewer.js')
 gl=viewer($('canvas'));enqueue(active)
 if(!navigator.connection?.saveData)for(const x of exhibits)if(x.id!==active)enqueue(x.id)
}catch(e){exhibits.forEach(x=>failed.add(x.id));paint();console.warn(e)}
