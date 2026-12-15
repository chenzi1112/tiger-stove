// 夜游晋阳，三印齐聚，一眼千年，触见晋阳
export const exhibits=[
 {id:'bird',name:'赵卿鸟尊',era:'春秋',type:'青铜酒器',line:'青铜凝羽，一尊生姿',story:'循着层叠的羽纹，找一找藏在鸟背上的虎。',game:'拼羽成尊',task:'转动、交换铜片，拼回鸟尊的三种姿态。',seal:'凝羽'},
 {id:'tiger',name:'虎形灶',era:'春秋',type:'青铜炊具',line:'一灶伏虎，炊见春秋',story:'从虎口添一把柴，看烟气如何沿虎尾升起。',game:'合灶生火',task:'将釜、甑和烟筒归位，再去添柴。',seal:'炊烟'},
 {id:'guardians',name:'镇墓兽',era:'北齐',type:'彩绘陶塑',line:'凝土为形，守望千年',story:'看冠顶、辨眉眼，读懂三张不同的面孔。',game:'守望辨影',task:'翻开面牌，靠记忆配对正面和侧影。',seal:'守望'}
]
export const gameLink=id=>id==='tiger'?'./assemble.html':'./'+id+'-game.html'
export const $=s=>document.querySelector(s)
export const motion=matchMedia('(prefers-reduced-motion: reduce)')
export function award(id){try{localStorage.setItem('jinyang:seal:'+id,'1');return true}catch{return false}}
export function earned(id){try{return !!localStorage.getItem('jinyang:seal:'+id)}catch{return false}}
export function dust(){
 if(motion.matches)return
 const div=document.createElement('div');div.className='dust';div.ariaHidden=true
 for(let i=0;i<45;i++){
  let mote=document.createElement('i')
  mote.style.cssText='left:'+Math.random()*100+'%;top:'+Math.random()*106+'%;animation-duration:'+(5+Math.random()*10)+'s;animation-delay:-'+Math.random()*14+'s;scale:'+(Math.random()+.48)
  div.append(mote)
 }
 document.body.prepend(div)
}
if('serviceWorker' in navigator&&isSecureContext)navigator.serviceWorker.register('./sw.js').catch(()=>{})
