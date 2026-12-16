import {exhibits,$,award,dust,motion} from './shared.js'
import {playArtifactSound} from './audio.js'

const kind=document.body.dataset.museumRoom,bird=kind==='bird',item=exhibits.find(x=>x.id===kind)
const stages=bird?[
 ['昂首 · 观其形','点击铜片，顺时针转动九十度。让鸟首朝左，双足朝下。','看弯曲的鸟喙和伸向前方的爪，鸟尊站稳了。鸟的轮廓藏着一件青铜酒器。','bird'],
 ['侧身 · 辨其羽','鸟首朝右。依次点选两块铜片交换位置，让翼面羽纹连成一片。','翼面上的羽纹一层压一层。转到另一侧，还能看见从鸟背跨过的提梁。','wing'],
 ['俯瞰 · 寻其梁','鸟首朝左。先交换铜片，再切换到旋转模式调整方向。位置与方向都正确时锁定。','鸟背上的弧形提梁藏着虎的形象，梁下还有与器身相合的盖。','crest']
]:[
 ['初见 · 认面','翻开两张牌，找出相同的镇墓兽。配错的牌会短暂停留，再翻回去。','第一眼先看头顶，低冠、尖冠和独角把三件镇墓兽区分开来。'],
 ['侧影 · 换面','每件镇墓兽各有一张正面和一张侧面。凭冠形、脸型与獠牙，把它们配成对。','换个角度，冠顶的起伏和颈部的长短，依然是辨认人面镇墓兽的线索。'],
 ['合卷 · 识相','全身像配同一尊的侧影，面部特写配对应的文字。共六对，留意牌面下方的标记。','阔面、长颈与角牙各有特色。把正侧面对照起来，才能看全这三件陶塑的神态。']
]
const faces=['低冠阔面','尖冠长颈','角牙张口']
const board=$('#board'),result=$('#result'),hint=$('#hint'),advance=$('#advance')
const shuffle=deck=>{for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]]}return deck}
const slot='jinyang:quest:2:'+kind
function save(){
 try{
  if(finished){
    if(ending())localStorage.removeItem(slot)
    else localStorage.setItem(slot,JSON.stringify({stage:stage+1,prevSteps:prevSteps+steps}))
    return
  }
  const pieces=tiles.map(t=>bird?[t.part,t.rot]:[t.index,!!t.won])
  localStorage.setItem(slot,JSON.stringify({stage,prevSteps,steps,hints,pieces}))
 }catch{}
}
function resume(){
 try{
  const v=JSON.parse(localStorage.getItem(slot))
  const nat=n=>Number.isSafeInteger(n)&&n>=0
  if(!v||![0,1,2].includes(v.stage)||!nat(v.prevSteps))return
  if(!v.pieces)return v
  const size=bird?(v.stage+2)**2:v.stage===2?12:6
  if(!nat(v.steps)||!nat(v.hints)||!Array.isArray(v.pieces)||v.pieces.length!==size)return
  const keys=new Set()
  for(const [i,n] of v.pieces){
   if(!nat(i)||i>=size||keys.has(i)||(bird?!nat(n):typeof n!=='boolean'))return
   keys.add(i)
  }
  return v
 }catch{}
}
let stage=0,steps,done,total,tiles,pick,locked,finished,hints,timers=[],prevSteps=0
const tell=text=>$('#feedback').textContent=text
const delay=(ms,fn)=>timers.push(setTimeout(fn,ms))
const ending=()=>stage===2
function score(){
 $('#count').textContent=(bird?'归位 ':'配对 ')+done+' / '+total
 $('#steps').textContent=(bird?'操作 ':'翻牌 ')+steps+' 次'
}
function start(record){
 timers.forEach(clearTimeout);timers=[]
 done=0;steps=record?.steps||0;hints=record?.hints||0;pick=null;locked=finished=false;tiles=[]
 document.querySelector(".modes")?.remove();board.replaceChildren();board.className=bird?'mosaic':'deck'
 $('#theme').textContent=stages[stage][0];$('#rules').textContent=stages[stage][1]
 $('.chapters').innerHTML=stages.map((_,i)=>'<span class="'+(stage===i?'current':stage>i?'past':'')+'">第'+'一二三'[i]+'关</span>').join('')
 advance.hidden=true;hint.disabled=false;hint.textContent=bird?'查看原图':'短暂亮牌'
 if(bird)makeMosaic(record?.pieces);else makeDeck(record?.pieces)
 score()
 if(record)tell('已继续上次的挑战 · 第'+'一二三'[stage]+'关')
 save()
}
function finish(){
 finished=true;save();hint.disabled=true;advance.hidden=false;advance.textContent=ending()?'领取印鉴':'下一关 ⟶'
 const saved=ending()&&award(kind)
 tell(ending()?'三关完成，印鉴已解锁。':'本关完成，继续下一关。')
 $('#outcome').textContent=ending()?'三关圆满':'第'+'一二三'[stage]+'关 · 完成'
 $('#fact').textContent=stages[stage][2]
 $('#prize').innerHTML=ending()?'<em>'+item.seal+'</em><span>获得「'+item.seal+'」印<br><small>共用 '+(steps+prevSteps)+' 次'+(bird?'操作':'翻牌')+(saved?'':' · 本机未能存档')+'</small></span>':'本关共'+(bird?'操作':'翻牌')+steps+'次'
 $('#message').textContent=''
 $('#proceed').textContent=ending()?'再玩一局':'下一关 ⟶'
 $('#poster').hidden=!ending()
 delay(motion.matches?0:740,()=>{playArtifactSound(kind);if(!result.open)result.showModal()})
}
function makeMosaic(pieces){
 const n=stage+2;total=n*n
 board.style.setProperty('--cols',n);board.style.setProperty('--photo','url('+stages[stage][3]+'.webp)')
 let swapping=stage>0,selected=null
 const guide=()=>tell(swapping?'依次点击两块铜片交换位置，归位后自动锁定。':'点击铜片旋转，归位后自动锁定。')
 function clear(){
   selected?.b.classList.remove('picked')
   selected=null
 }
 function mode(swap){
   swapping=swap;clear();guide()
   document.querySelectorAll('.modes button').forEach((b,i)=>b.setAttribute('aria-pressed',String(swap===(i===0))))
   tiles.forEach(update)
 }
 if(stage===2){
   const bar=document.createElement('div')
   bar.className='modes';bar.innerHTML='<button aria-pressed="true">⇄　交换</button><button aria-pressed="false">↻　旋转</button>'
   bar.firstChild.onclick=()=>mode(true);bar.lastChild.onclick=()=>mode(false)
   $('#rules').after(bar)
 }
 guide()
 const slots=Array.from({length:total},(_,i)=>i)
 const scrambled=stage===0?slots:shuffle([...slots])
 // Keep at least one fixed piece as a visual anchor.
 if(stage){
   const anchor=Math.floor(Math.random()*total)
   const other=scrambled.indexOf(anchor)
   scrambled[other]=scrambled[anchor];scrambled[anchor]=anchor
   if(scrambled.every((p,i)=>p===i)){
     const a=(anchor+1)%total,b=(anchor+2)%total
     scrambled[a]=b;scrambled[b]=a
   }
 }
 function update(tile){
   const {b,index,part,rot}=tile
   b.style.setProperty('--x',(part%n)*100/(n-1)+'%')
   b.style.setProperty('--y',Math.floor(part/n)*100/(n-1)+'%')
   b.style.setProperty('--a',rot*90+'deg')
   const fit=index===part&&rot%4===0
   b.setAttribute('aria-label','第'+(Math.floor(index/n)+1)+'行第'+(index%n+1)+'列，'+(fit?'已归位':swapping?'选择交换':'旋转九十度'))
   b.lastElementChild.textContent=fit?'✓':swapping?'⇄':'↻'
   if(fit&&!b.disabled){done++;b.classList.add('fit');b.disabled=true}
 }
 function act(tile){
   if(locked||finished||tile.b.disabled)return
   const before=done
   if(swapping){
     if(selected===tile){clear();guide();return}
     if(!selected){selected=tile;tile.b.classList.add('picked');tell('再选一块交换，再点当前铜片可取消。');return}
     const prev=selected;clear()
     const a=prev.part,r=prev.rot
     prev.part=tile.part;prev.rot=tile.rot;tile.part=a;tile.rot=r
     update(prev)
     if(!motion.matches)for(const x of [prev,tile])x.b.animate([{opacity:.22,scale:.88},{opacity:1,scale:1}],{duration:300})
   }else tile.rot++
   steps++;update(tile);score()
   if(done>before){playArtifactSound(kind);tell('归位 '+(done-before)+' 块，还剩 '+(total-done)+' 块。')}
   else if(swapping&&tile.part===tile.index)tell('位置已对，切到旋转模式调整方向。')
   else guide()
   if(stage===2&&swapping&&done<total&&tiles.every(t=>t.part===t.index)){
     mode(false);tell('位置全部正确，已切换到旋转模式。')
   }
   if(done===total)finish();else save()
 }
 for(let index=0;index<total;index++){
   const b=document.createElement('button'),part=scrambled[index]
   const rot=stage===0?(index===0?0:1+Math.floor(Math.random()*3)):stage===1||part===index?0:Math.floor(Math.random()*4)
   b.innerHTML='<i></i><span aria-hidden="true"></span>'
   const tile={b,index,part:pieces?.[index][0]??part,rot:pieces?.[index][1]??rot};tiles.push(tile);b.onclick=()=>act(tile);board.append(b);update(tile)
 }
}
function makeDeck(pieces){
 const pairs=stage===2?6:3;total=pairs
 board.style.setProperty('--cols',pairs===6?4:3)
 tell('先翻一张，记住它的位置。')
 const cards=[]
 for(let i=0;i<pairs;i++)for(let j=0;j<2;j++){
  const letter='ABC'[i%3],detail=i>=3,word=detail&&j===1
  const view=detail?(word?'形貌':'特写'):j===1&&stage!==0?'侧影':'正面'
  const src=letter+(view==='侧影'?'2':'')+'.webp'
  cards.push({id:i,view,src,word,detail})
 }
 const order=pieces?pieces.map(([index])=>cards[index]):shuffle([...cards])
 for(const [i,card] of order.entries()){
  card.index=cards.indexOf(card)
  const b=document.createElement('button');card.b=b;tiles.push(card)
  b.style.setProperty('--order',i)
  b.innerHTML='<span class="back"><img src="./night/emblem.svg" alt=""><small>'+String(i+1).padStart(2,'0')+'</small></span><span class="front '+(card.detail?'closeup':'')+'">'+(card.word?'<strong>'+faces[card.id%3]+'</strong>':'<img src="./night/'+card.src+'" alt="">')+'<small>'+card.view+'</small></span>'
  card.reveal=show=>{
   b.classList.toggle('flipped',show)
   b.setAttribute('aria-label','第'+(i+1)+'张，'+(show?faces[card.id%3]+card.view:'翻牌'))
  }
  if(pieces?.[i][1]){
   card.won=true;b.disabled=true;b.classList.add('match');done+=.5
  }
  card.reveal(!!card.won);board.append(b)
  b.onclick=()=>{
   if(locked||finished||card===pick||card.won)return
   steps++;card.reveal(true);score();save()
   if(!pick){pick=card;tell((card.detail?'细节组':'全身组')+' · '+card.view+'，再翻一张。');return}
   const first=pick;pick=null
   if(first.id===card.id){
    done++;score()
    for(const c of [first,card]){c.won=true;c.b.disabled=true;c.b.classList.add('match')}
    playArtifactSound(kind);tell('配对成功 · '+faces[card.id%3])
    if(done===total)finish();else save()
   }else{
    locked=true;tell('两张不同，记住它们的位置。')
    delay(1180,()=>{first.reveal(false);card.reveal(false);locked=false;tell('再试试，留意头顶和脸型。')})
   }
  }
 }
}
hint.onclick=()=>{
 if(locked||finished)return
 locked=true;hint.disabled=true;hints++;save()
 if(bird)board.classList.add('reference')
 else tiles.forEach(c=>c.reveal(true))
 tell(bird?'原图将在三秒后收起。':'记住还没有配对的牌，三秒后翻回。')
 delay(3000,()=>{
  locked=false;hint.disabled=false
  if(bird)board.classList.remove('reference')
  else tiles.forEach(c=>c.reveal(c.won||c===pick))
  tell('继续挑战 · 本关已用提示 '+hints+' 次')
 })
}
$('#restart').onclick=()=>start()
$('#close').onclick=()=>result.close()
advance.onclick=()=>{if(finished&&!result.open)result.showModal()}
$('#proceed').onclick=()=>{
 result.close()
 prevSteps=ending()?0:prevSteps+steps;stage=(stage+1)%3;start()
}
$('#poster').onclick=async()=>{
 const btn=$('#poster');btn.disabled=true
 try{
 $('#message').textContent='正在生成纪念图…'
 const {shareGamePoster}=await import('./game-poster-v1.js')
 $('#message').textContent=await shareGamePoster({image:'./night/'+kind+'.webp',title:item.game,result:item.name+' · 三关完成',note:'集得「'+item.seal+'」印',filename:item.game+'-晋阳纪念图.png'})}
 catch(err){console.warn(err);$('#message').textContent='纪念图生成失败，请重试。'}finally{btn.disabled=false}
}
dust()
const record=resume()
if(record){stage=record.stage;prevSteps=record.prevSteps}
start(record)
