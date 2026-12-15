const C='pn-v8-20261215';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const LIBS=["https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js","https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js","https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js","https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.0.5/tesseract.min.js","https://telegram.org/js/telegram-web-app.js","https://fonts.googleapis.com/css2?family=Cairo:wght@500;800&family=Tajawal:wght@500;800&family=Amiri:wght@400;700&family=Reem+Kufi:wght@500;700&family=Aref+Ruqaa:wght@400;700&family=Noto+Naskh+Arabic:wght@500;700&family=Caveat:wght@500;700&family=Roboto:wght@500;700&family=Poppins:wght@500;700&family=Montserrat:wght@500;800&family=Playfair+Display:wght@500;800&family=Merriweather:wght@400;700&family=Oswald:wght@500;700&family=Roboto+Mono:wght@500;700&family=Dancing+Script:wght@500;700&family=Lobster&family=Pacifico&family=Patrick+Hand&family=Indie+Flower&display=swap"];
const HOSTS=new Set(['cdnjs.cloudflare.com','fonts.googleapis.com','fonts.gstatic.com','telegram.org','tessdata.projectnaptha.com']);
async function cacheOne(c,u){try{const r=await fetch(u,{mode:'no-cors',cache:'no-cache'});if(r.ok||r.type==='opaque')await c.put(u,r)}catch(_){}}
self.addEventListener('install',e=>e.waitUntil((async()=>{const c=await caches.open(C);await Promise.all(SHELL.map(u=>cacheOne(c,u)));await Promise.all(LIBS.map(u=>cacheOne(c,u)));await self.skipWaiting()})()));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pn-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const keep=async(req,res)=>{if(res.ok||res.type==='opaque')try{(await caches.open(C)).put(req,res.clone())}catch(_){}return res};
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||(u.origin!==location.origin&&!HOSTS.has(u.hostname)))return;
  if(r.mode==='navigate'){e.respondWith((async()=>{const cached=await caches.match('index.html');try{const net=await fetch(r,{cache:'no-cache'});if(net.ok){e.waitUntil(keep('index.html',net));return net}}catch(_){}return cached||Response.error()})());return}
  e.respondWith((async()=>{const cached=await caches.match(r,{ignoreVary:true});const net=fetch(r).then(x=>keep(r,x));if(cached){e.waitUntil(net.catch(()=>{}));return cached}try{return await net}catch(_){return Response.error()}})())
});
