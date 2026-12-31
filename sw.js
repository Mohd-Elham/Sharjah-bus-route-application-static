// App files are cached for offline use. Map tiles are kept only for places you have already viewed.
const APP="app-v11", TILES="tiles-v2", MAX=300;
const FILES=["./","index.html","data.js","places.js","jub_times.js","metro_buses.js","plan_data.js","planner.js","leaflet.js","leaflet.css","maplibre-gl.js","maplibre-gl.css","leaflet-maplibre-gl.js","manifest.webmanifest","icon-180.png","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener("activate",e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!==APP&&n!==TILES).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET") return;
  const u=new URL(e.request.url);
  if(u.hostname==="tiles.openfreemap.org" && (u.pathname.startsWith("/styles/") || u.pathname==="/planet")){
    // the style and tile index: newest when online, cached copy when not
    e.respondWith(fetch(e.request).then(res=>{ if(res.ok){const copy=res.clone(); caches.open(APP).then(c=>c.put(e.request,copy));} return res; }).catch(()=>caches.match(e.request)));
  } else if(u.hostname==="tiles.openfreemap.org" || u.hostname==="tile.openstreetmap.org"){
    e.respondWith(caches.open(TILES).then(async c=>{
      const hit=await c.match(e.request); if(hit) return hit;
      const res=await fetch(e.request);
      if(res.ok||res.type==="opaque"){ await c.put(e.request,res.clone()); const k=await c.keys(); if(k.length>MAX) await c.delete(k[0]); }
      return res;
    }));
  } else if(u.origin===location.origin){
    // newest version when online, cached copy when not
    e.respondWith(fetch(e.request).then(res=>{ if(res.ok){const copy=res.clone(); caches.open(APP).then(c=>c.put(e.request,copy));} return res; }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match("index.html"))));
  }
});
