const C='parley-2bb7590000',F=['./','manifest.webmanifest','icon-192.png','icon-512.png'];
addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting()))});
addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('parley-')&&x!==C).map(x=>caches.delete(x)))).then(()=>clients.claim()))});
addEventListener('fetch',e=>{const q=e.request;if(q.method!=='GET'||new URL(q.url).origin!==location.origin)return;
if(q.mode==='navigate'){e.respondWith(fetch(q).then(r=>{if(r.ok){const k=r.clone();caches.open(C).then(c=>c.put('./',k))}return r}).catch(()=>caches.open(C).then(c=>c.match('./'))));return}
e.respondWith(caches.open(C).then(c=>c.match(q)).then(r=>r||fetch(q)))});
