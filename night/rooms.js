import {exhibits,gameLink,$,award,dust} from './shared.js'
const id=document.body.dataset.museumRoom
const index=exhibits.findIndex(x=>x.id===id),item=exhibits[index],next=exhibits[(index+1)%3]
if($('#story')){
  dust()
  const copy=$('#home .copy')
  const shortcut=document.createElement('a')
  shortcut.className='shortcut'
  shortcut.href=gameLink(id);shortcut.textContent=item.game+' ↗'
  copy.append(shortcut)
  const quality=document.createElement('a')
  const target=new URL(location.href)
  const hd=target.searchParams.get('quality')==='hd'
  if(hd)target.searchParams.delete('quality')
  else target.searchParams.set('quality','hd')
  target.hash='home'
  quality.href=target.href
  quality.className='quality'
  quality.textContent=hd?'返回流畅版':'查看高清模型'
  quality.title=hd?'切换至轻量模型':'加载更多纹理与形制细节'
  $('#home .eyebrow').append(quality)
  const loading=$('#loading')
  const pending=()=>document.body.classList.toggle('waiting-3d',!loading.classList.contains('done'))
  new MutationObserver(pending).observe(loading,{attributes:true,attributeFilter:['class']})
  pending()
  const link=document.createElement('a')
  link.href='./'+next.id+'.html';link.className='next-room'
  link.innerHTML='<img src="./night/'+next.id+'-tiny.webp" alt="">下一展厅　'+next.name+' ⟶'
  $('#closing .copy').append(link)
  const arrow=$('#scroll-hint span')
  const nav=$('nav')
  const current=()=>{
    const a=nav.querySelector('[aria-current]')
    if(arrow&&a?.nextElementSibling)arrow.textContent='下一章 · '+a.nextElementSibling.textContent
    document.body.dataset.position=a?.hash.slice(1)||'home'
  }
  new MutationObserver(current).observe(nav,{subtree:true,attributes:true,attributeFilter:['aria-current']});current()
}else if($('#complete')){
  const box=$('#complete')
  const fire=document.createElement('a');fire.className='fire'
  fire.href='./tiger.html#value';fire.textContent='添柴看烟火 ⟶'
  box.querySelector('.row').prepend(fire)
  const meter=document.createElement('progress')
  meter.max=7;meter.value=0;meter.setAttribute('aria-label','安装进度')
  const status=$('#status')
  if(!location.search.includes('detail='))status.before(meter)
  const update=()=>{meter.value=Math.max(0,(window.__assembly?.count||1)-1)}
  new MutationObserver(update).observe(status,{childList:true,subtree:true});update()
  new MutationObserver(()=>{
    if(!box.hidden&&window.__assembly?.count===8){
      box.querySelector('.eyebrow').textContent=award('tiger')?'七件归位 · 获得「炊烟」印':'七件归位 · 炊烟'
    }
  }).observe(box,{attributes:true,attributeFilter:['hidden','class']})
}else if($('.game-shell')){
  const a=document.createElement('a')
  a.href=gameLink(id);a.className='study-back';a.textContent='‹ 返回'+item.game
  $('.intro').before(a)
}
