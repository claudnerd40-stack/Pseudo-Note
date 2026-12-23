/* Pseudo Notes Pro — Service Worker (v25) */
const C='pn-v25-20261223';
const SHELL=['./','index.html','manifest.webmanifest','icons/icon-192-v24.png','icons/icon-512-v24.png','icons/maskable-512-v24.png',
  'lib/telegram-web-app.js','lib/pdf.min.js','lib/pdf.worker.min.js','lib/jspdf.umd.min.js','lib/tesseract.min.js'];
const HOSTS=new Set(['fonts.googleapis.com','fonts.gstatic.com','cdn.jsdelivr.net','tessdata.projectnaptha.com','cdnjs.cloudflare.com']);
const put=async(c,req,res)=>{if(res&&(res.ok||res.type==='opaque'))try{await c.put(req,res.clone())}catch(_){}return res};
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(C);
  await Promise.all(SHELL.map(async u=>{try{const r=new Request(u,{cache:'reload'});await put(c,r,await fetch(r))}catch(_){}}));
  await self.skipWaiting()
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k.startsWith('pn-')&&k!==C)await caches.delete(k);
  await self.clients.claim()
})()));
self.addEventListener('message',e=>{if(e.data==='skip')self.skipWaiting()});
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||r.headers.has('range'))return;
  if(u.origin!==location.origin&&!HOSTS.has(u.hostname))return;
  if(r.mode==='navigate'){
    e.respondWith((async()=>{
      const c=await caches.open(C);
      try{const n=await fetch(r,{cache:'no-cache'});if(n.ok){if(/\/(index\.html)?$/.test(u.pathname))e.waitUntil(put(c,'index.html',n));return n}}catch(_){}
      return (await c.match('index.html'))||(await c.match('./'))||Response.error()
    })());return
  }
  e.respondWith((async()=>{
    const c=await caches.open(C),hit=await c.match(r,{ignoreVary:true});
    const net=fetch(r).then(x=>put(c,r,x)).catch(()=>null);
    if(hit){e.waitUntil(net);return hit}
    return (await net)||Response.error()
  })())
});
