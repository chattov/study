// 공부방 오프라인 지원: 페이지는 인터넷 우선(새 내용 먼저), 끊기면 저장본으로 보여 줌
const CACHE='study-v1';
const CORE=['./','index.html','manifest.webmanifest','favicon.svg','favicon-32.png','apple-touch-icon.png','icon-192.png','icon-512.png','keep-scroll.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  const r=e.request;
  if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin!==location.origin)return; // 깃허브 연동(api.github.com) 등 바깥 요청은 건드리지 않음
  const key=u.origin+u.pathname; // #·? 없이 저장
  e.respondWith(
    fetch(r).then(res=>{
      if(res.ok){const cp=res.clone();caches.open(CACHE).then(c=>c.put(key,cp));}
      return res;
    }).catch(async()=>{
      return (await caches.match(key))||(await caches.match(r,{ignoreSearch:true}))||(r.mode==='navigate'?await caches.match('index.html'):Response.error());
    })
  );
});
