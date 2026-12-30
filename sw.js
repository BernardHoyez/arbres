const CACHE_NAME='arbres-cache-v5';
const LOCAL=['./','index.html','style.css','config.js','app.js','stations.json','parcours.json','manifest.json','icon-192.png','icon-512.png','outil.html'];
const CDN=['https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js','https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css','https://cdn.jsdelivr.net/npm/jsqr@1.4.0/dist/jsQR.js','https://cdn.jsdelivr.net/npm/qrcode-generator@1.4.4/qrcode.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{
  const c=await caches.open(CACHE_NAME);
  await c.addAll([...LOCAL.map(u=>new Request(u,{cache:'reload'})),...CDN]);
  const d=await (await c.match('stations.json')).json();
  await c.addAll(d.stations.flatMap(s=>s.indices.map(i=>i.photo).filter(Boolean)));
})())});
self.addEventListener('activate',e=>e.waitUntil(Promise.all([clients.claim(),
  caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('arbres-')&&n!==CACHE_NAME).map(n=>caches.delete(n))))])));
self.addEventListener('fetch',e=>{const r=e.request;
  if(new URL(r.url).hostname==='data.geopf.fr')
    e.respondWith(caches.open('tuiles-arbres').then(async c=>(await c.match(r.url))||fetch(r).then(res=>{if(res.ok)c.put(r.url,res.clone());return res})));
  else if(new URL(r.url).origin===location.origin)
    e.respondWith(fetch(r,{cache:'no-cache'}).then(res=>{if(res.ok){const k=res.clone();caches.open(CACHE_NAME).then(c=>c.put(r,k))}return res})
      .catch(()=>caches.match(r,{ignoreSearch:true})));
  else e.respondWith(caches.match(r).then(h=>h||fetch(r)));
});
