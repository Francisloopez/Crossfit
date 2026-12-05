const C='wod-v5',F=['./','index.html','style.css','data.js','engine.js','app.js','manifest.json','icon-192.png','icon-512.png','icon-180.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F.map(u=>new Request(u,{cache:'reload'})))));self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()));});
// Sirve la copia guardada y la refresca en segundo plano (la nueva versión aparece en la siguiente apertura)
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
  e.respondWith(caches.open(C).then(async c=>{const r=await c.match(e.request);
    const n=fetch(e.request).then(x=>{if(x.ok)c.put(e.request,x.clone());return x;}).catch(()=>r);return r||n;}));});
