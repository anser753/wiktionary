const base=self.registration.scope
const prefix='wiktionary-shell:'+base+':'
const name=prefix+'1.1.0'
const assets=['index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'].map(file=>new URL(file,base).href)
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(name)
 await cache.addAll(assets.map(url=>new Request(url,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==name)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return
 const u=new URL(e.request.url)
 u.search='';u.hash=''
 const key=u.href===base?assets[0]:u.href
 if(!assets.includes(key))return
 e.respondWith((async()=>{
 const cache=await caches.open(name)
 try{
 const res=await fetch(e.request,{cache:'no-cache'})
 if(res.ok){await cache.put(key,res.clone()).catch(()=>{});return res}
 return await cache.match(key)||res
 }catch(err){const stored=await cache.match(key);if(stored)return stored;throw err}
 })())
})
