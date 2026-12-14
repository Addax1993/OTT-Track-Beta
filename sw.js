const CACHE='ott-track-beta-v5';
const ASSETS=['./','./index.html','./manifest.webmanifest','./ott-track-banner.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>Promise.all(ASSETS.map(a=>c.add(a).catch(()=>{})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('ott-track-beta-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET')return;
 const url=new URL(e.request.url);
 if(url.origin!==self.location.origin)return;
 if(e.request.mode==='navigate'){
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put('./index.html',copy)))}return r}).catch(()=>caches.match('./index.html')));return;
 }
 e.respondWith(caches.match(e.request).then(c=>c||fetch(e.request)));
});

self.addEventListener('push',event=>{
 let data={};try{data=event.data?.json()||{}}catch(e){data={body:event.data?.text()||''}}
 const outing=String(data.outing||'');
 const options={body:String(data.body||'Une nouvelle sortie est disponible.'),icon:'./ott-run-192-v2.png',badge:'./ott-run-192-v2.png',tag:String(data.tag||'ott-outing'),data:{outing}};
 event.waitUntil(self.registration.showNotification(String(data.title||'OTT Track Bêta · Nouvelle sortie'),options));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 const outing=event.notification.data?.outing||'';
 const destination=new URL('./?tab=outings'+(outing?'&outing='+encodeURIComponent(outing):''),self.registration.scope).href;
 event.waitUntil((async()=>{
  const windows=await clients.matchAll({type:'window',includeUncontrolled:true});
  const existing=windows.find(w=>w.url.startsWith(self.registration.scope));
  if(existing){await existing.focus();existing.postMessage({type:'OTT_OPEN_OUTING',outing});return;}
  await clients.openWindow(destination);
 })());
});
