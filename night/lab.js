import {qualityTier} from './quality.js'
import {$,dust,motion} from './shared.js'
import {playArtifactSound} from './audio.js'
dust()
const params=new URLSearchParams(location.search),hunt=params.get('mode')!=='pose',mode=hunt?'hunt':'pose'
const list=[
 {id:'bird',name:'赵卿鸟尊',title:'翼上的回旋',pose:[-1.46,.18],spot:[.27,.535,.105],crop:.33,radius:.102,tip:'沿着鸟颈向下，在翅膀前端寻找内卷的浮雕。',story:'翼面的大卷纹向内回旋，胸前的羽片则一层层叠压，两种纹样在肩部相遇。',view:'舒翼侧影',note:'让鸟喙朝左，露出完整的翅膀和一线背盖。'},
 {id:'tiger',name:'虎形灶',title:'釜上的衔环',pose:[-1.45,.07],spot:[.153,.367,0],crop:.235,radius:.069,tip:'先找到上方敞口的甑。它下方的釜，侧面有一只垂环。',story:'釜居下，甑在上。釜上的小环与灶身下方成对的提链位置不同。',view:'俯看釜甑',note:'从高处看清甑口，烟筒靠左，灶门斜向右前方。',goal:[.82,.86]},
 {id:'guardians',unit:'A',name:'低冠人面镇墓兽',title:'耳垂与披肩',pose:[-.95,.13],spot:[.145,.777,.168],crop:.248,radius:.08,tip:'看人面两侧，沿着长耳向下，找到紧贴肩部的末端。',story:'低冠与宽面形成平缓的轮廓，两侧长耳下垂，接近肩上的装饰。',view:'低冠回望',note:'转向后侧，观察肩背向尾部落下的弧线。',goal:[-2.35,.29]},
 {id:'guardians',unit:'B',name:'尖冠人面镇墓兽',title:'冠尖上的光',pose:[.38,.35],spot:[.013,.963,.165],crop:.208,radius:.065,tip:'沿着额头正中向上，找到最高处收尖的冠顶。',story:'这件人面镇墓兽颈部细长。冠顶向上收尖，与低冠人面的轮廓差异鲜明。',view:'尖冠侧相',note:'让鼻尖朝右，稍稍仰视，比较长颈与前肢的轮廓。',goal:[1.29,-.13]},
 {id:'guardians',unit:'C',name:'兽面镇墓兽',title:'口边的獠牙',pose:[-.6,.03],spot:[.097,.747,.313],crop:.23,radius:.065,tip:'沿鼻翼向下看，找从上颌伸出的尖牙。',story:'突出的鼻吻和下伸的獠牙让兽面格外醒目。再转到侧面，还能看见背上的突起。',view:'角与背脊',note:'从斜上方看，分辨头上的角与沿背部排列的突起。',goal:[-1.18,.83]}
]
const start=Math.max(0,list.findIndex(i=>i.id===params.get('select')))
const rounds=list.slice(start).concat(list.slice(0,start))
document.body.dataset.mode=mode
$('#'+mode).className='here';$('#'+mode).setAttribute('aria-current','page')
for(const a of document.querySelectorAll('nav a'))a.href+='&select='+rounds[0].id
$('.identity').href='./?select='+rounds[0].id
const canvas=$('.lens canvas'),go=$('#advance'),help=$('#help'),info=$('#info'),sample=$('#sample'),status=$('#status')
let gl,scope,item,index,score,tries,hints,drag,ready,won,yaw,tilt,zoom,frame,busy=false,err=false,goal
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const angle=x=>Math.atan2(Math.sin(x),Math.cos(x))
const error=()=>Math.hypot(angle(yaw-goal[0]),tilt-goal[1])*180/Math.PI
function message(t){info.textContent=t}
function meter(){
 const pct=Math.max(0,Math.floor(100-error()/1.8+1e-7))
 $('#meter').style.width=pct+'%'
 message('吻合度 '+pct+'%　'+(error()<=9?'角度合适，按下定格。':hints?direction():'拖动调整方向与俯仰，达到 95% 即可。'))
}
function direction(){
 const x=angle(goal[0]-yaw),y=goal[1]-tilt
 return Math.abs(x)>Math.abs(y)?(x>0?'向右拖动 →':'向左拖动 ←'):(y>0?'向上拖动 ↑':'向下拖动 ↓')
}
function draw(){
 if(!ready)return
 scope.draw(yaw,tilt,zoom,won||hunt&&hints>=2)
 if(!hunt&&!won)meter()
 $('#ratio').textContent=Math.round(zoom*100)+'%'
}
function request(){if(!frame)frame=requestAnimationFrame(()=>{frame=0;draw()})}
function reset(){
 yaw=hunt?-.22:angle(goal[0]+(index%2?-1:1)*(1.28+index*.25));tilt=hunt?.15:.12;zoom=1;draw()
}
function fail(e){
 console.error(e);ready=false;err=true;busy=false
 status.hidden=false;status.textContent='暂时无法显示三维文物'
 message('请检查网络与浏览器的三维显示支持，或返回展厅体验拼图。')
 go.textContent='重新载入';go.disabled=false;help.disabled=true
}
async function begin(i){
 if(busy)return
 busy=true;ready=won=err=false;drag=null;index=i;item=rounds[i];goal=hunt?item.pose:item.goal||item.pose
 hints=tries=0
 if(!i)score=0
 status.hidden=false;status.textContent='正在准备文物…';canvas.style.opacity=0;sample.style.visibility='hidden'
 $('#title').textContent='第 '+(i+1)+' / 5 关　·　'+item.name
 $('#steps').innerHTML=rounds.map((_,j)=>'<i class="'+(i>j?'done':i===j?'now':'')+'"></i>').join('')
 $('h1').textContent=hunt?item.title:item.view
 $('#eyebrow').textContent=hunt?'纹饰线索':'目标视角'
 $('h2').textContent=hunt?'找到圈中细节':'对照样图'
 $('#mission').textContent=hunt?'拖动旋转文物，点击与图中金圈对应的部位。':item.note
 $('#accuracy').hidden=hunt
 help.hidden=hunt;help.disabled=false
 go.textContent=hunt?'查看提示':'定格验影';go.disabled=true
 document.body.dataset.current=item.id
 message('正在读取本关参考图…')
 try{
  if(!gl){const {viewer}=await import('./viewer.js?v=hd1');gl=viewer(canvas);scope=gl.optics()}
  scope.sideLight(false);$('#rake').setAttribute('aria-pressed','false')
  const tier=gl.tier(item.id)||qualityTier()
  const model=await gl.load(item.id,undefined,undefined,tier).catch(error=>{
   if(tier==='quick')throw error
   return gl.load(item.id)
  })
  sample.src=scope.make(model,hunt?item:{...item,pose:goal,spot:null,crop:null})
  sample.style.visibility='visible';status.hidden=true;canvas.style.opacity=1
  ready=true;busy=false;go.disabled=false
  message('左右转动，上下俯仰。也可以放大观察。')
  reset()
 }catch(e){fail(e)}
}
function finish(){
 const key='jinyang:lab:'+mode
 let best=score
 try{best=Math.max(score,Number(localStorage.getItem(key))||0);localStorage.setItem(key,String(best))}catch{}
 $('#result h2').textContent=hunt?'五宝寻齐':'五影合璧'
 $('#summary').textContent='本次 '+score+' / 500 分，最佳 '+best+' 分。每关满分 100 分，每次提示扣 15 分，误判扣 5 分，每关最低 20 分。'
 $('#strip').innerHTML=rounds.map(r=>'<img alt="'+r.name+'" src="./night/'+(r.unit||r.id)+'.webp">').join('')
 $('#other').href=hunt?$('#pose').href:$('#hunt').href;$('#other').textContent=hunt?'照影定姿 ↗':'探纹寻宝 ↗'
 $('#result').showModal()
}
function win(){
 won=true;drag=null
 const points=Math.max(20,100-hints*15-tries*5)
 score+=points
 playArtifactSound(item.id)
 yaw=goal[0];tilt=goal[1];zoom=1;draw()
 if(!motion.matches)$('#halo').animate([{filter:'brightness(2.6)',transform:'rotate(-8deg)'},{filter:'brightness(1)',transform:'rotate(0deg)'}],{duration:620})
 $('#eyebrow').textContent='本关 +'+points+' 分';$('h2').textContent=hunt?'寻宝成功':'定格成功'
 $('#mission').textContent=item.story
 message('已完成 '+(index+1)+' / 5　·　累计 '+score+' 分')
 $('#accuracy').hidden=true;help.hidden=true
 go.disabled=false;go.textContent=index===4?'查看成绩':'下一关　⟶'
}
function hint(){
 if(!ready||won)return
 hints=Math.min(2,hints+1)
 if(hunt){
  if(hints===1){message(item.tip);go.textContent='标出位置'}
  else{yaw=goal[0];tilt=goal[1];zoom=1;draw();message('点击文物上的金圈，完成寻宝。');go.textContent='回到提示位置'}
 }else{
  if(hints===2){yaw=goal[0]+.32;tilt=goal[1];help.disabled=true}
  draw()
 }
}
help.onclick=hint
go.onclick=()=>{
 if(err)return location.reload()
 if(!ready)return
 if(won)return index===4?finish():begin(index+1)
 if(hunt)return hint()
 if(error()<=9)return win()
 tries++;message('还差约 '+Math.round(error())+'°，'+direction()+' 再试一次。')
}
$('#again').onclick=()=>begin(0)
$('#restart').onclick=()=>{$('#result').close();begin(0)}
$('#rake').onclick=e=>{
 if(!ready)return
 const on=e.target.getAttribute('aria-pressed')!=='true'
 e.target.setAttribute('aria-pressed',String(on))
 scope.sideLight(on);request()
}
$('#reset').onclick=reset
function scale(step){zoom=clamp(zoom+step,.75,1.45);request()}
$('#less').onclick=()=>scale(-.15);$('#more').onclick=()=>scale(.15)
canvas.onpointerdown=e=>{
 if(!ready||!e.isPrimary||e.button)return
 canvas.setPointerCapture(e.pointerId)
 drag={x:e.clientX,y:e.clientY,id:e.pointerId,yaw,tilt,moved:false}
}
canvas.onpointermove=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const dx=e.clientX-drag.x,dy=e.clientY-drag.y
 if(!drag.moved&&Math.hypot(dx,dy)<5)return
 drag.moved=true
 yaw=drag.yaw+dx*4.6/canvas.clientWidth;tilt=clamp(drag.tilt-dy*2.8/canvas.clientHeight,-1.2,1.4);request()
}
canvas.onpointerup=e=>{
 if(!drag||drag.id!==e.pointerId)return
 const click=!drag.moved;drag=null
 if(!click||!hunt||won)return
 draw()
 const hit=scope.locate(e.clientX,e.clientY,item.radius)
 if(hit==='found')return win()
 if(hit!=='empty')tries++
 message({near:'很接近了。看看相邻的纹理。',far:'再转一转，对照线索图中的轮廓。',empty:'请点在文物表面。'}[hit])
}
canvas.onlostpointercapture=()=>drag=null
canvas.onkeydown=e=>{
 if(!ready)return
 const i=['ArrowLeft','ArrowRight','ArrowDown','ArrowUp'].indexOf(e.key)
 if(i<0)return
 e.preventDefault()
 if(i<2)yaw+=i?.09:-.09
 else tilt=clamp(tilt+(i===2?-.08:.08),-1.2,1.4)
 request()
}
new ResizeObserver(request).observe($('.lens'))
begin(0)
