// 오프라인 보기용 서비스 워커. 화면 파일은 새 버전을 먼저 받고, 연결이 없으면 저장본을 씁니다.
const C='planner-shell-v3', T='planner-tiles-v1';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png',
  'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js',
  'https://cdn.jsdelivr.net/npm/sortablejs@1.15.2/Sortable.min.js',
  'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(SHELL.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k!==T).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
async function netFirst(req){const c=await caches.open(C);
  try{const r=await fetch(req,{cache:'no-cache'});if(r.ok&&!new URL(req.url).search)c.put(req,r.clone());return r}
  catch(e){const m=await c.match(req,{ignoreSearch:true});if(m)return m;throw e}}
async function cacheFirst(req,name,max){const c=await caches.open(name);const m=await c.match(req);if(m)return m;
  const r=await fetch(req);if(r.ok||r.type==='opaque'){c.put(req,r.clone());if(max)c.keys().then(ks=>{if(ks.length>max)ks.slice(0,ks.length-max).forEach(k=>c.delete(k))})}return r}
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const u=new URL(req.url);
  if(u.origin===location.origin)e.respondWith(netFirst(req));
  else if(u.hostname==='unpkg.com'||u.hostname==='cdn.jsdelivr.net')e.respondWith(cacheFirst(req,C));
  else if(u.hostname==='tile.openstreetmap.org')e.respondWith(cacheFirst(req,T,400));
});
