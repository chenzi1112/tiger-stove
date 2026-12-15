// Release-scoped cache. Bump VERSION when replacing un-hashed files.
const VERSION='fast-1'
const ASSETS='jinyang-assets-'+VERSION
const PAGES='jinyang-pages-'+VERSION
const scope=new URL(self.registration.scope)
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 const keys=await caches.keys()
 await Promise.all(keys.filter(k=>/^jinyang-(assets|pages)-/.test(k)&&k!==ASSETS&&k!==PAGES).map(k=>caches.delete(k)))
 // Refresh only the exhibition posters, keeping all visited 3D models.
 const cache=await caches.open(ASSETS)
 const old=(await cache.keys()).filter(r=>r.url.startsWith(scope.href+'posters/')&&!r.url.endsWith('?v=rth1'))
 await Promise.all(old.map(r=>cache.delete(r)))
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 const request=event.request, url=new URL(request.url)
 if(request.method!=='GET'||request.headers.has('range')||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return
 const page=request.mode==='navigate'||url.pathname.endsWith('.html')
 if(!page&&!/\.(js|css|glb|woff2?|png|webp|svg|jpe?g|m4a)$/.test(url.pathname))return
 // Queries on these static pages only affect client-side navigation.
 if(page){url.search='';if(url.pathname===scope.pathname)url.pathname+='index.html'}
 const key=page?url.href:request
 const cache=caches.open(page?PAGES:ASSETS)
 const match=cache.then(c=>c.match(key)).catch(()=>null)
 const network=match.then(hit=>{
   if(hit&&!page&&request.cache!=='reload')return null
   return fetch(request)
 })
 const update=network.then(async response=>{
  if(response?.status===200&&response.type==='basic'&&!response.redirected){
   const copy=response.clone()
   await (await cache).put(key,copy)
  }
 })
 event.waitUntil(update.catch(()=>{}))
 event.respondWith(match.then(hit=>hit&&request.cache!=='reload'?hit:network.catch(e=>{if(hit)return hit;throw e})))
})
