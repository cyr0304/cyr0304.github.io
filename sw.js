// Cache only this portfolio's public resources. The player uses native range requests.
const name='yurui-static-v1';
const files=['/assets/sw16-v1.bin','/assets/art-web.webp','/assets/desktop-web.webp','/assets/pump-web.webp'];
self.addEventListener('install',e=>e.waitUntil((async()=>{
 await self.skipWaiting();
 try{
  const c=await caches.open(name);
  const page=await fetch('/',{cache:'force-cache',signal:AbortSignal.timeout(5000)});
  if(page.status===200&&page.headers.get('content-type')?.includes('text/html'))await c.put('/',page)
 }catch{}
})()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',event=>{
 const req=event.request,u=new URL(req.url);
 if(req.method!=='GET'||u.origin!==location.origin||u.search||req.headers.has('range'))return;
 const home=req.mode==='navigate'&&(u.pathname==='/'||u.pathname==='/index.html');
 if(!home&&!files.includes(u.pathname))return;
 const key=home?'/':u.pathname;
 const cached=caches.open(name).then(c=>c.match(key)).catch(()=>null);
 const incoming=(async()=>{
  const prev=await cached;
  if(prev&&!home)return prev;
  const r=await fetch(req);
  if(r.status===200&&(!home||r.headers.get('content-type')?.includes('text/html'))){
   const copy=r.clone();
   const c=await caches.open(name).catch(()=>null);
   if(c)pending(c.put(key,copy).catch(()=>{}))
  }
  return r
 })();
 const jobs=[];
 function pending(p){jobs.push(p)}
 event.waitUntil(incoming.catch(()=>{}).then(()=>Promise.all(jobs)));
 event.respondWith((async()=>{
  const prev=await cached;
  if(!prev)return incoming;
  if(!home)return prev;
  return Promise.race([incoming.then(r=>r.ok?r:prev).catch(()=>prev),new Promise(res=>setTimeout(()=>res(prev),2200))])
 })())
});
