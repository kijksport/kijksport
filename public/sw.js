// Cachet de app na een online bezoek. Werkt vanaf elke basismap (bijvoorbeeld /kijksport/ op GitHub Pages).
// Eigen cachenaam: de vorige versie van de app draait op hetzelfde adres en ruimt alleen 'kijksport-' op.
// Snelheid (1.9.7):
// - Bestanden in assets/ hebben een unieke naam per versie en veranderen nooit: die komen direct uit de cache, zonder netwerkvraag.
// - De startpagina blijft eerst van het netwerk komen (zo opent altijd de nieuwste versie), maar het ophalen begint al
//   terwijl de service worker opstart (navigation preload). Bij een traag of hangend netwerk opent na 3 seconden de bewaarde versie.
const CACHE='speelveld-v43';
const BASE=self.registration.scope;
const WACHT=3000;
// Bij installatie: de startpagina plus de scripts en stijlen waar die naar verwijst, zodat de app meteen offline opent.
self.addEventListener('install',event=>{event.waitUntil((async()=>{const c=await caches.open(CACHE);const page=await fetch(BASE,{cache:'no-cache'});const html=await page.clone().text();await c.put(BASE,page);const assets=[...html.matchAll(/(?:src|href)="([^"]+\/assets\/[^"]+)"/g)].map(m=>new URL(m[1],BASE).href);await c.addAll([...new Set([...assets,BASE+'manifest.webmanifest',BASE+'icon-192.png',BASE+'icon-512.png'])])})());self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil((async()=>{if(self.registration.navigationPreload)try{await self.registration.navigationPreload.enable()}catch{/* niet ondersteund */}const keys=await caches.keys();await Promise.all(keys.filter(k=>k.startsWith('speelveld-')&&k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim()})())});
const bewaar=(event,request,response)=>{if(response&&response.ok&&response.type==='basic'){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(c=>c.put(request,copy)))}return response};
self.addEventListener('fetch',event=>{
 const req=event.request,url=new URL(req.url);
 if(req.method!=='GET'||url.origin!==self.location.origin)return;
 // Vaste bestanden van deze versie: cache eerst.
 if(url.href.startsWith(BASE+'assets/')){event.respondWith(caches.match(req).then(hit=>hit||fetch(req).then(r=>bewaar(event,req,r))));return}
 // Startpagina: netwerk eerst (met preload), na WACHT ms of zonder netwerk de bewaarde versie. Het netwerkantwoord vult de cache alsnog.
 if(req.mode==='navigate'){event.respondWith((async()=>{
  const net=Promise.resolve(event.preloadResponse).then(p=>p||fetch(req)).then(r=>bewaar(event,req,r));
  event.waitUntil(net.catch(()=>{}));
  const bewaard=()=>caches.match(req).then(hit=>hit||caches.match(BASE));
  const traag=new Promise(ok=>setTimeout(ok,WACHT)).then(bewaard);
  try{const r=await Promise.race([net,traag]);if(r)return r;return await net}catch{return (await bewaard())||Response.error()}
 })());return}
 // Overige bestanden (manifest, iconen): netwerk eerst, anders de cache.
 event.respondWith(fetch(req).then(r=>bewaar(event,req,r)).catch(()=>caches.match(req).then(hit=>hit||Response.error())));
});
