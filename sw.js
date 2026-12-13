const C='pn-v2';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','icon-512.png'];
const LIBS=["https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js", "https://cdnjs.cloudflare.com/ajax/libs/pdf.js", "https://cdnjs.cloudflare.com/ajax/libs/tesseract.js/5.0.5/tesseract.min.js", "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js", "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js", "https://telegram.org/js/telegram-web-app.js", "https://fonts.googleapis.com/css2?family=Cairo:wght@500;800&family=Tajawal:wght@500;800&family=Amiri:wght@400;700&family=Reem+Kufi:wght@500;700&family=Aref+Ruqaa:wght@400;700&family=Noto+Naskh+Arabic:wght@500;700&family=Caveat:wght@500;700&family=Roboto:wght@500;700&family=Poppins:wght@500;700&family=Montserrat:wght@500;800&family=Playfair+Display:wght@500;800&family=Merriweather:wght@400;700&family=Oswald:wght@500;700&family=Roboto+Mono:wght@500;700&family=Dancing+Script:wght@500;700&family=Lobster&family=Pacifico&family=Patrick+Hand&family=Indie+Flower&display=swap"];
const HOSTS=['cdnjs.cloudflare.com','cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com','telegram.org','tessdata.projectnaptha.com'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(async c=>{
  await c.addAll(SHELL);
  await Promise.allSettled(LIBS.map(async u=>c.put(u,await fetch(u,{mode:'no-cors'}))));
  await self.skipWaiting()
})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pn-')&&n!==C).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
const keep=async(req,res)=>{if(res.ok||res.type==='opaque')(await caches.open(C)).put(req,res.clone());return res};
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||(u.origin!==location.origin&&!HOSTS.includes(u.hostname)))return;
  if(r.mode==='navigate'){
    const net=fetch(r).then(x=>x.ok?keep('index.html',x):Promise.reject());
    const slow=new Promise((_,no)=>setTimeout(no,4000));
    e.respondWith(Promise.race([net,slow]).catch(()=>caches.match('index.html').then(m=>m||net)));
    return
  }
  e.respondWith(caches.match(r,{ignoreVary:true}).then(m=>{
    const net=fetch(r).then(x=>keep(r,x));
    if(!m)return net;
    e.waitUntil(net.catch(()=>{}));return m
  }))
});
