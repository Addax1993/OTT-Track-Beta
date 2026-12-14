const CACHE='ott-track-beta-v4';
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
 const title=String(data.title||'OTT Track Bêta');
 const options={body:String(data.body||'Nouvelle sortie proposée.'),icon:'./ott-run-192-v2.png',badge:'./ott-run-192-v2.png',tag:String(data.tag||'ott-outing'),data:{url:'./?tab=outings'}};
 event.waitUntil(self.registration.showNotification(title,options));
});
self.addEventListener('notificationclick',event=>{
 event.notification.close();
 event.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(windows=>{
  const existing=windows.find(w=>w.url.includes('/OTT-Track-Beta/'));
  if(existing)return existing.focus();
  return clients.openWindow('./?tab=outings');
 }));
});
