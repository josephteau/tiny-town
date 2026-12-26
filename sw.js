const VERSION='36be69b540';
const APP='town-'+VERSION,FONTS='town-fonts';
const FILES=['./','manifest.webmanifest','town-icon-192.png','town-icon-512.png','apple-touch-icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>Promise.all(FILES.map(f=>fetch(f+'?v='+VERSION,{cache:'reload'}).then(r=>{if(!r.ok)throw 0;return c.put(f,r)})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('town-')&&n!==APP&&n!==FONTS).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const q=e.request,u=new URL(q.url);
  if(q.method!=='GET')return;
  // The page: newest when online, saved copy when offline or the signal is slow
  if(q.mode==='navigate'&&u.origin===location.origin){
    const net=fetch(u.origin+u.pathname+'?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;const c=r.clone();e.waitUntil(caches.open(APP).then(k=>k.put('./',c)));return r});
    const slow=new Promise(r=>setTimeout(r,3000)).then(()=>caches.match('./')).then(r=>r||net);
    e.respondWith(Promise.race([net,slow]).catch(()=>caches.match('./')).then(r=>r||net));
    return;
  }
  // The lettering: saved the first time it loads
  if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)){
    e.respondWith(caches.match(q).then(h=>h||fetch(q).then(r=>{const c=r.clone();e.waitUntil(caches.open(FONTS).then(k=>k.put(q,c)));return r})));
    return;
  }
  if(u.pathname.endsWith('sw.js'))return;
  if(u.origin===location.origin)e.respondWith(caches.match(q).then(h=>h||fetch(q)));
});
