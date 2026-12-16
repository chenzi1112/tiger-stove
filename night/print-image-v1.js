// All remote images must be read with CORS permission before drawing on canvas.
// Packaged images and renderer captures use short-lived, origin-clean blob URLs.
export function inlineBlob(data) {
  const [prefix,b64]=data.split(',')
  const type=prefix.substring(5,prefix.indexOf(';'))
  return new Blob([Uint8Array.from(atob(b64),s=>s.charCodeAt(0))],{type})
}
export async function artwork(source){
  let file
  if(source instanceof Blob)file=source
  else if(source.startsWith('data:'))file=inlineBlob(source)
  else{
    const stop=new AbortController()
    const timer=setTimeout(()=>stop.abort(),12000)
    try{
      const response=await fetch(source,{mode:'cors',credentials:'omit',signal:stop.signal})
      if(!response.ok)throw Error('Image HTTP '+response.status)
      file=await response.blob()
    }finally{clearTimeout(timer)}
  }
  const img=new Image(),url=URL.createObjectURL(file)
  try{
    await new Promise((resolve,reject)=>{
      img.onload=resolve
      img.onerror=()=>reject(Error('Cannot decode souvenir image'))
      img.src=url
    })
    return img
  }finally{URL.revokeObjectURL(url)}
}
const qrData='data:image/png;base64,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'
export function qrImage(){return artwork(qrData)}
export async function preview(canvas,filename,title,caption=''){
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('PNG export failed')),'image/png'))
  const url=URL.createObjectURL(blob)
  const box=document.createElement('dialog')
  box.id='jy-preview'
  box.setAttribute('aria-labelledby','jy-preview-title')
  box.innerHTML=`<style>
  #jy-preview{position:fixed;inset:0;box-sizing:border-box;margin:auto;width:min(94vw,490px);max-width:96vw;max-height:96vh;max-height:96dvh;height:fit-content;overflow:auto;overscroll-behavior:contain;padding:16px 18px 18px;background:#082321;color:#fff1cf;border:1px solid #b39962;box-shadow:0 15px 80px #000a;font:15px/1.5 "PingFang SC","Microsoft Yahei",sans-serif;letter-spacing:0;text-align:center}
  #jy-preview[open]{animation:none}
  #jy-preview::backdrop{background:#00100ee0}
  #jy-preview .jy-row{display:flex;align-items:center;justify-content:space-between;gap:10px}
  #jy-preview #jy-preview-title{margin:0;font:500 21px/1.4 "Songti SC",STSong,serif;letter-spacing:.1em;color:#f2d399}
  #jy-preview img{position:static;display:block;width:auto;max-width:100%;max-height:62vh;max-height:62dvh;height:auto;margin:10px auto 12px;object-fit:contain;pointer-events:auto;touch-action:auto;-webkit-touch-callout:default!important;-webkit-user-select:auto;user-select:auto}
  #jy-preview button,#jy-preview a{position:static;display:block;background:#102d2a;color:#f3d59d;min-height:44px;width:auto;margin:0;border:1px solid #cba96d99;padding:10px 12px;line-height:22px;font-size:16px;letter-spacing:.06em;border-radius:2px;cursor:pointer;text-decoration:none;box-sizing:border-box}
  #jy-preview button[hidden]{display:none}
  #jy-preview #jy-dismiss{width:42px;min-height:38px;padding:5px;border:0;font-size:26px;background:transparent}
  #jy-preview #jy-note{color:#c9d6ca;font:14px/1.5 sans-serif;margin:10px 0 14px;letter-spacing:0}
  #jy-preview #jy-download{background:#e9c689;color:#15221c;flex:1}
  #jy-preview #jy-share{flex:1}
  </style><div class="jy-row"><h2 id="jy-preview-title"></h2><button type="button" id="jy-dismiss" aria-label="关闭纪念图">×</button></div>
  <img alt="纪念图预览" draggable="true"><div id="jy-note" role="status"></div>
  <div class="jy-row"><a id="jy-download">保存图片 ↓</a><button type="button" id="jy-share" hidden>系统分享 ↗</button></div>`
  const find=s=>box.querySelector(s)
  const picture=find('img'),download=find('#jy-download'),share=find('#jy-share'),note=find('#jy-note')
  find('#jy-preview-title').textContent=title
  picture.alt=title
  note.textContent=navigator.maxTouchPoints?'长按上图可保存，也可使用下方按钮。':'纪念图已生成，可保存为高清 PNG。'
  download.href=url
  download.download=filename
  find('#jy-dismiss').onclick=()=>box.close()
  box.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();e.stopPropagation();box.close()}})
  box.addEventListener('close',()=>{box.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)},{once:true})
  try{
    const file=new File([blob],filename,{type:'image/png'})
    const payload={files:[file],title,...(caption?{text:caption}:{})}
    if(navigator.share&&navigator.canShare?.(payload)){
      share.hidden=false
      share.onclick=async()=>{
        try{await navigator.share(payload)}
        catch(e){if(e.name!=='AbortError')note.textContent='系统分享不可用，请长按图片保存。'}
      }
    }
  }catch{}
  try{
    picture.src=url
    await picture.decode()
    document.body.append(box)
    box.showModal()
  }catch(err){box.remove();URL.revokeObjectURL(url);throw err}
  return '再次生成纪念图'
}
