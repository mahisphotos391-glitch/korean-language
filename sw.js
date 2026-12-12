const V="kbt-v7",SHELL=["./","index.html","learn.css","data-phrases.js","data-grammar.js","data-learn.js","learn-core.js","learn-gen.js","learn-remind.js","learn-views.js","manifest.webmanifest","icon-192.png","icon-512.png"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!=="kbt-data").map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  const u=new URL(e.request.url);
  const same=u.origin===location.origin,font=/(^|\.)(fonts\.googleapis\.com|fonts\.gstatic\.com)$/.test(u.hostname);
  if(!same&&!font)return; // translation requests always go to the network
  e.respondWith(caches.match(e.request).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(V).then(c=>c.put(e.request,cp))}return r})
      .catch(()=>hit||(e.request.mode==="navigate"?caches.match("index.html"):undefined));
    return hit||net;
  }));
});

/* ---- reminders (Korean 1.2) ---- */
self.addEventListener("notificationclick",e=>{
  e.notification.close();
  const go=(e.notification.data&&e.notification.data.url)||"#/widget";
  e.waitUntil(self.clients.matchAll({type:"window",includeUncontrolled:true}).then(cs=>{
    if(cs.length){cs[0].postMessage({kbtGo:go});return cs[0].focus()}
    return self.clients.openWindow(new URL("./"+go,self.registration.scope).href)}))});
self.addEventListener("periodicsync",e=>{if(e.tag==="kbt-remind")e.waitUntil(remind())});
async function remind(){
  const c=await caches.open("kbt-data"),r=await c.match("./kbt-rem.json");if(!r)return;
  let S;try{S=await r.json()}catch(x){return}
  if(!S||!S.on||!Array.isArray(S.items))return;
  const n=new Date(),p2=x=>String(x).padStart(2,"0"),dk=n.getFullYear()+"-"+p2(n.getMonth()+1)+"-"+p2(n.getDate()),cur=n.getHours()*60+n.getMinutes();
  S.fired=S.fired||{};let ch=false;
  for(const it of S.items){
    if(!it.on||it.d.indexOf(n.getDay())<0||S.fired[it.id]===dk)continue;
    const p=it.t.split(":"),at=Number(p[0])*60+Number(p[1]);if(cur<at)continue;
    S.fired[it.id]=dk;ch=true;
    if(cur-at>180)continue;
    if(S.skipDone&&S.doneDay===dk)continue;
    await self.registration.showNotification(S.title||"Korean",{body:it.m||"",icon:"icon-192.png",badge:"icon-192.png",tag:"kbt-rem-"+it.id+"-"+dk,data:{url:"#/widget"},actions:[{action:"practice",title:S.act||"Practice"}]});
  }
  if(ch)await c.put("./kbt-rem.json",new Response(JSON.stringify(S),{headers:{"Content-Type":"application/json"}}));
}
