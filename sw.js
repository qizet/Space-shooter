/* Space Shooter Service Worker — офлайн-кеш */
const CACHE='space-shooter-v4';
const ASSETS=[
  './',
  './index.html',
  './manifest.json'
];

self.addEventListener('install',e=>{
  e.waitUntil(
    caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())
  );
});

self.addEventListener('activate',e=>{
  e.waitUntil(
    caches.keys().then(keys=>
      Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))
    ).then(()=>self.clients.claim())
  );
});

self.addEventListener('fetch',e=>{
  const req=e.request;
  /* Не кешируем API-запросы к облаку */
  if(req.url.includes('jsonbin.io')){
    e.respondWith(fetch(req).catch(()=>new Response('{}',{status:200,
      headers:{'Content-Type':'application/json'}})));
    return;
  }
  /* Cache-first для всего остального */
  e.respondWith(
    caches.match(req).then(cached=>{
      if(cached)return cached;
      return fetch(req).then(res=>{
        if(res.ok&&req.method==='GET'){
          const copy=res.clone();
          caches.open(CACHE).then(c=>c.put(req,copy));
        }
        return res;
      }).catch(()=>caches.match('./index.html'));
    })
  );
});
