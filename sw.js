'use strict';
const CACHE='starvalley-shell-v1.5';
const ASSETS=['./index.html','./style.css?v=1.5','./script.js?v=1.5','./manifest.webmanifest','./icons/icon-192.png','./icons/icon-512.png','./icons/icon-maskable.png','./icons/apple-touch-icon.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('starvalley-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const r=event.request;if(r.method!=='GET'||new URL(r.url).origin!==self.location.origin)return;
 if(r.mode==='navigate'){
  event.respondWith(fetch(r).then(res=>{if(!res.ok)throw Error('navigation failed');return res;}).catch(()=>caches.match('./index.html')));return;
 }
 if(ASSETS.some(a=>new URL(a,self.registration.scope).href===r.url))event.respondWith(caches.match(r).then(cached=>cached||fetch(r)));
});
