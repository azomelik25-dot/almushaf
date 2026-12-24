self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(clients.claim()));
async function getCfg(){const c=await caches.open('cfg');const r=await c.match('cfg');return r?r.json():null}
async function setCfg(v){const c=await caches.open('cfg');await c.put('cfg',new Response(JSON.stringify(v)))}
async function check(){
 const c=await getCfg();if(!c||!c.on)return;
 const n=new Date(),day=n.getFullYear()+'-'+(n.getMonth()+1)+'-'+n.getDate();
 if(c.last===day)return;
 const p=(c.time||'20:00').split(':').map(Number),diff=n.getHours()*60+n.getMinutes()-(p[0]*60+p[1]);
 if(diff>=0&&diff<=240){
  await self.registration.showNotification('المصحف',{body:'حان موعد قراءتك اليومية من القرآن الكريم.',tag:'daily',icon:'icon-192.png',badge:'icon-192.png',lang:'ar',dir:'rtl'});
  c.last=day;await setCfg(c)}}
self.addEventListener('periodicsync',e=>{if(e.tag==='reminder')e.waitUntil(check())});
self.addEventListener('message',e=>{if(e.data==='check')e.waitUntil(check())});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(l=>l.length?l[0].focus():clients.openWindow('./')))});
/* تخزين صفحات وضع الصورة عند أول تحميلها لتفتح أسرع وبلا اتصال */
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);
 if(u.origin!==location.origin||!/\/pg\/(\d{3}\.webp|all\.json)$/.test(u.pathname))return;
 e.respondWith(caches.open('pg1').then(async c=>{const m=await c.match(e.request);if(m)return m;
  const r=await fetch(e.request);if(r.ok)c.put(e.request,r.clone());return r}))});
