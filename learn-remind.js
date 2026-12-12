/* Korean 1.2 — study reminders (alarms), learning time, home-screen widget card */
(function(){
"use strict";
const K=window.KL,{h,tx,N,EN,toast}=K,T=K.T;
const RK="kbt-rem",DC="./kbt-rem.json";
const DAYS_EN=["Sun","Mon","Tue","Wed","Thu","Fri","Sat"],DAYS_BN=["রবি","সোম","মঙ্গল","বুধ","বৃহ","শুক্র","শনি"],ICS=["SU","MO","TU","WE","TH","FR","SA"];
const dn=i=>EN?DAYS_EN[i]:DAYS_BN[i];
const pad=n=>String(n).padStart(2,"0");
const dkey=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
const def=()=>({v:1,on:false,items:[],mins:15,skipDone:true,pin:false,badge:false,fired:{}});
function load(){try{const o=JSON.parse(LS.getItem(RK));if(o&&typeof o==="object"){const s=Object.assign(def(),o);if(!Array.isArray(s.items))s.items=[];
  s.items=s.items.filter(i=>i&&typeof i.id==="string"&&/^\d{2}:\d{2}$/.test(i.t)&&Array.isArray(i.d)).slice(0,8);if(!s.fired||typeof s.fired!=="object")s.fired={};return s}}catch(e){}return def()}
let S=load();

/* ---------- helpers ---------- */
const supported=()=>"Notification" in window;
const perm=()=>supported()?Notification.permission:"unsupported";
const info=()=>{const d=K.PG.days[K.today()]||{n:0,c:0,s:0};return{n:d.n,g:K.PG.goal,mins:Math.round((d.s||0)/60),st:K.streak()}};
const swReg=()=>("serviceWorker" in navigator)?Promise.race([navigator.serviceWorker.ready,new Promise(r=>setTimeout(()=>r(null),1500))]).catch(()=>null):Promise.resolve(null);
const fmtT=t=>{const p=t.split(":").map(Number),ap=p[0]>=12?"PM":"AM";return N((p[0]%12||12)+":"+pad(p[1]))+" "+ap};
const title=()=>"📚 "+tx("কোরিয়ান শেখার সময়!","Time to practise Korean!");
const bodyOf=it=>{if(it&&it.m)return it.m;const i=info();return tx("আজকের লক্ষ্য ","Today's goal ")+N(i.n)+"/"+N(i.g)+" · 🔥 "+N(i.st)+tx(" দিন"," days")};
const actions=()=>[{action:"practice",title:tx("অনুশীলন","Practice")}];

async function notify(t,o){const reg=await swReg();o=Object.assign({icon:"icon-192.png",badge:"icon-192.png"},o);
  try{if(reg){await reg.showNotification(t,o);return true}}catch(e){}
  try{new Notification(t,o);return true}catch(e){}return false}

/* ---------- storage (page + a copy the service worker can read) ---------- */
function mirror(){if(!window.caches)return;const i=info();
  const o=Object.assign({},S,{title:title(),act:tx("অনুশীলন","Practice"),doneDay:(S.skipDone&&i.n>=i.g)?K.today():""});
  caches.open("kbt-data").then(c=>c.put(DC,new Response(JSON.stringify(o),{headers:{"Content-Type":"application/json"}}))).catch(()=>{})}
function save(){const ids={};S.items.forEach(i=>{ids[i.id]=1});Object.keys(S.fired).forEach(k=>{if(!ids[k])delete S.fired[k]});
  try{LS.setItem(RK,JSON.stringify(S))}catch(e){}mirror()}
async function periodic(){try{const reg=await swReg();if(!reg||!reg.periodicSync)return;
  if(S.on&&S.items.length){const st=await navigator.permissions.query({name:"periodic-background-sync"});if(st.state==="granted")await reg.periodicSync.register("kbt-remind",{minInterval:60*60*1000})}
  else await reg.periodicSync.unregister("kbt-remind")}catch(e){}}
const skipToday=it=>{const now=new Date(),p=it.t.split(":");if(Number(p[0])*60+Number(p[1])<=now.getHours()*60+now.getMinutes())S.fired[it.id]=dkey(now);else delete S.fired[it.id]};

/* ---------- firing reminders (while the app is open / alive) ---------- */
function tick(){if(!S.on||perm()!=="granted")return;
  const now=new Date(),dk=dkey(now),cur=now.getHours()*60+now.getMinutes(),dow=now.getDay(),i=info();let ch=false;
  S.items.forEach(it=>{if(!it.on||it.d.indexOf(dow)<0||S.fired[it.id]===dk)return;
    const p=it.t.split(":"),at=Number(p[0])*60+Number(p[1]);if(cur<at)return;
    S.fired[it.id]=dk;ch=true;
    if(cur-at>120)return;                       /* too late — skip quietly */
    if(S.skipDone&&i.n>=i.g)return;             /* goal already done today */
    notify(title(),{body:bodyOf(it),tag:"kbt-rem-"+it.id+"-"+dk,data:{url:"#/widget"},actions:actions()})});
  if(ch)save()}

/* ---------- widget helpers: badge + pinned progress card ---------- */
function badge(){try{if(!S.badge||!navigator.setAppBadge)return;const i=info(),left=Math.max(0,i.g-i.n);
  (left>0?navigator.setAppBadge(left):navigator.clearAppBadge()).catch(()=>{})}catch(e){}}
async function pinned(force){if(!S.pin&&!force)return;const reg=await swReg();if(!reg)return;
  try{if(!S.pin||perm()!=="granted"){(await reg.getNotifications({tag:"kbt-progress"})).forEach(n=>n.close());return}
    const i=info(),left=Math.max(0,i.g-i.n);
    await reg.showNotification("🎯 "+N(Math.min(i.n,i.g))+"/"+N(i.g)+tx(" আজ"," today")+" · 🔥 "+N(i.st),{
      body:left?tx("আর "+N(left)+"টি অনুশীলন বাকি · ⏱ "+N(i.mins)+"/"+N(S.mins)+" মিনিট",N(left)+" exercises to go · ⏱ "+N(i.mins)+"/"+N(S.mins)+" min"):tx("🎉 আজকের লক্ষ্য পূর্ণ!","🎉 Today's goal reached!"),
      icon:"icon-192.png",badge:"icon-192.png",tag:"kbt-progress",silent:true,requireInteraction:true,data:{url:"#/widget"},actions:actions()})}catch(e){}}
function updateWidgets(){mirror();badge();pinned()}
let ut=0;const bump=()=>{clearTimeout(ut);ut=setTimeout(updateWidgets,700)};
const commit=()=>{save();periodic();updateWidgets()};
["record","activity"].forEach(n=>{const f=K[n];K[n]=function(){const r=f.apply(this,arguments);bump();return r}});

/* ---------- phone alarm (Clock app) and calendar file ---------- */
function clockAlarm(it){
  if(!/Android/i.test(navigator.userAgent)){toast(tx("ফোনের ক্লক অ্যাপ শুধু Android-এ খোলে — 📅 ক্যালেন্ডার ব্যবহার করুন","Opening the Clock app works on Android only — use 📅 calendar instead"));return}
  const p=it.t.split(":"),msg=it.m||tx("কোরিয়ান শেখার সময়","Time to practise Korean");
  toast(tx("ক্লক অ্যাপ খুলছে — সেখানে সেভ করুন ও দিন বেছে নিন","Opening the Clock app — save it there and pick repeat days"));
  setTimeout(()=>{location.href="intent:#Intent;action=android.intent.action.SET_ALARM;i.android.intent.extra.alarm.HOUR="+Number(p[0])+";i.android.intent.extra.alarm.MINUTES="+Number(p[1])+";S.android.intent.extra.alarm.MESSAGE="+encodeURIComponent(msg)+";B.android.intent.extra.alarm.SKIP_UI=false;end"},600)}
const esc=s=>String(s).replace(/([,;\\])/g,"\\$1").replace(/[\r\n]+/g," ");
function icsFile(list){const n=new Date(),stamp=n.getUTCFullYear()+pad(n.getUTCMonth()+1)+pad(n.getUTCDate())+"T"+pad(n.getUTCHours())+pad(n.getUTCMinutes())+pad(n.getUTCSeconds())+"Z";
  const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Korean Translator//Reminders//EN","CALSCALE:GREGORIAN"];
  list.forEach(it=>{const p=it.t.split(":"),d=new Date();d.setHours(Number(p[0]),Number(p[1]),0,0);
    for(let k=0;k<8&&!(it.d.indexOf(d.getDay())>=0&&d>new Date());k++)d.setDate(d.getDate()+1);
    const txt=esc(it.m||"Korean practice");
    L.push("BEGIN:VEVENT","UID:kbt-"+it.id+"@korean-translator","DTSTAMP:"+stamp,"DTSTART:"+d.getFullYear()+pad(d.getMonth()+1)+pad(d.getDate())+"T"+pad(d.getHours())+pad(d.getMinutes())+"00","DURATION:PT15M",
      it.d.length>=7?"RRULE:FREQ=DAILY":"RRULE:FREQ=WEEKLY;BYDAY="+it.d.slice().sort().map(x=>ICS[x]).join(","),
      "SUMMARY:📚 "+esc(EN?"Korean practice":"কোরিয়ান অনুশীলন"),"DESCRIPTION:"+txt,"BEGIN:VALARM","TRIGGER:PT0S","ACTION:DISPLAY","DESCRIPTION:"+txt,"END:VALARM","END:VEVENT")});
  L.push("END:VCALENDAR");return L.join("\r\n")}
function download(name,mime,data){const a=h("a");a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}

/* ---------- next reminder ---------- */
function nextRem(){let best=null;const now=new Date();
  S.items.forEach(it=>{if(!it.on)return;const p=it.t.split(":");
    for(let k=0;k<8;k++){const d=new Date(now);d.setDate(d.getDate()+k);if(it.d.indexOf(d.getDay())<0)continue;d.setHours(Number(p[0]),Number(p[1]),0,0);if(d<=now)continue;if(!best||d<best.d)best={d,it};break}});
  return best}
function nextText(){const b=nextRem();if(!S.on||!b)return null;const t0=new Date(),tm=new Date(t0);tm.setDate(t0.getDate()+1);
  const lab=b.d.toDateString()===t0.toDateString()?tx("আজ","Today"):b.d.toDateString()===tm.toDateString()?tx("আগামীকাল","Tomorrow"):dn(b.d.getDay());
  return lab+" "+fmtT(pad(b.d.getHours())+":"+pad(b.d.getMinutes()))}

/* ---------- permission ---------- */
async function askPerm(){if(!supported()){toast(tx("এই ব্রাউজারে নোটিফিকেশন চলে না","Notifications aren't supported in this browser"));return"unsupported"}
  let r=perm();if(r==="default"){try{r=await Notification.requestPermission()}catch(e){r=perm()}}
  if(r==="granted")toast(tx("✅ নোটিফিকেশনের অনুমতি পাওয়া গেছে","✅ Notifications allowed"));
  else if(r==="denied")toast(tx("নোটিফিকেশন বন্ধ আছে — ফোনের সেটিংস থেকে চালু করুন","Notifications are blocked — turn them on in phone settings"));
  return r}

/* ---------- reminders & widget sheet ---------- */
let rmEl=null;
K.reminders=()=>{
  if(!rmEl){const ov=h("div","ov");ov.id="rmv";ov.hidden=true;const sh=h("div","sheet");sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");
    const bk=K.btn("tb","←",()=>K.settings());bk.setAttribute("aria-label",tx("সেটিংসে ফিরুন","Back to settings"));
    const xc=K.btn("tb xc","✕");xc.setAttribute("aria-label",tx("বন্ধ করুন","Close"));
    const hd=h("div","sh",bk,h("b","","⏰ "+tx("রিমাইন্ডার ও উইজেট","Reminders & widget")),xc);
    const body=h("div","setp");sh.append(hd,body);ov.append(sh);document.body.append(ov);rmEl={ov,body}}
  draw();ovOpen("rmv")};

function draw(){const B=rmEl.body,keep=B.scrollTop;B.replaceChildren();
  const sec=(t,d)=>{B.append(h("h4","",t));if(d)B.append(h("div","kcnt",d))};
  const tog=(label,sub,val,fn)=>{const b=h("button","swt"+(val?" on":""));b.setAttribute("role","switch");b.setAttribute("aria-checked",val?"true":"false");b.setAttribute("aria-label",label);b.onclick=()=>fn(!val);
    const l=h("div","",h("b","",label));if(sub)l.append(h("div","kcnt",sub));l.style.flex="1";return h("div","tg",l,b)};
  const chips=(vals,cur,fn)=>{const g=h("div","gp");vals.forEach(v=>{const b=h("button",v===cur?"on":"",N(v));b.onclick=()=>fn(v);g.append(b)});return g};

  /* permission */
  const p=perm();
  if(p==="unsupported")B.append(h("div","stat bad",tx("এই ব্রাউজারে নোটিফিকেশন চলে না। নিচের 📱 ফোন অ্যালার্ম বা 📅 ক্যালেন্ডার ব্যবহার করুন।","Notifications aren't supported in this browser. Use the 📱 phone alarm or 📅 calendar options below.")));
  else if(p==="granted")B.append(h("div","stat ok","✅ "+tx("নোটিফিকেশনের অনুমতি দেওয়া আছে","Notifications are allowed")));
  else if(p==="denied")B.append(h("div","stat bad","🚫 "+tx("নোটিফিকেশন বন্ধ আছে। ফোনের Settings → Apps → (Chrome বা এই অ্যাপ) → Notifications থেকে চালু করে ফিরে আসুন।","Notifications are blocked. Open phone Settings → Apps → (Chrome or this app) → Notifications, allow them, then come back.")));
  else{B.append(h("div","stat wait","🔔 "+tx("রিমাইন্ডার পেতে নোটিফিকেশনের অনুমতি দিন।","Allow notifications so reminders can reach you.")),K.btn("kbtn",""+"🔔 "+tx("অনুমতি দিন","Allow notifications"),async()=>{await askPerm();draw()}))}

  /* learning time targets */
  sec("🎯 "+tx("শেখার লক্ষ্য","Learning targets"));
  B.append(h("div","kcnt",tx("প্রতিদিন কত মিনিট পড়বেন?","Study minutes per day?")),chips([10,15,30,45,60],S.mins,v=>{S.mins=v;commit();draw()}));
  B.append(h("div","kcnt",tx("প্রতিদিন কয়টি অনুশীলন?","Exercises per day?")),chips([10,20,30,50],K.PG.goal,v=>{K.PG.goal=v;K.saveP();commit();draw();if(K.rerender)K.rerender()}));

  /* reminders */
  sec("⏰ "+tx("শেখার সময় ও অ্যালার্ম","Learning times & alarms"),tx("কখন শিখতে বসবেন ঠিক করুন — সেই সময়ে রিমাইন্ডার আসবে।","Pick when you want to study — you'll get a reminder at that time."));
  B.append(tog(tx("রিমাইন্ডার চালু","Reminders on"),null,S.on,async v=>{if(v&&perm()==="default")await askPerm();S.on=v;
    if(v&&!S.items.length){const it={id:"r"+Date.now().toString(36),t:"18:00",d:[0,1,2,3,4,5,6],m:"",on:true};S.items.push(it);skipToday(it)}commit();draw()}));
  B.append(tog(tx("লক্ষ্য পূর্ণ হলে রিমাইন্ডার বাদ","Skip if today's goal is done"),null,S.skipDone,v=>{S.skipDone=v;commit();draw()}));
  S.items.forEach(it=>{const row=h("div","rm-row"+(it.on?"":" off"));
    const ti=h("input");ti.type="time";ti.value=it.t;ti.setAttribute("aria-label",tx("সময়","Time"));
    ti.onchange=()=>{if(/^\d{2}:\d{2}$/.test(ti.value)){it.t=ti.value;skipToday(it);commit();draw()}};
    const sw=h("button","swt"+(it.on?" on":""));sw.setAttribute("role","switch");sw.setAttribute("aria-checked",it.on?"true":"false");sw.setAttribute("aria-label",tx("চালু/বন্ধ","On/off"));
    sw.onclick=()=>{it.on=!it.on;skipToday(it);commit();draw()};
    row.append(h("div","rm-top",ti,sw));
    const lab=h("input","rm-lab");lab.type="text";lab.maxLength=80;lab.value=it.m||"";lab.placeholder=tx("নোট (ঐচ্ছিক) — যেমন: ব্যাকরণ রিভিশন","Note (optional) — e.g. Review grammar");
    lab.onchange=()=>{it.m=lab.value.trim().slice(0,80);commit()};row.append(lab);
    const dc=h("div","dch");for(let d=0;d<7;d++){const b=h("button",it.d.indexOf(d)>=0?"on":"",dn(d));b.onclick=()=>{const k=it.d.indexOf(d);if(k>=0){if(it.d.length>1)it.d.splice(k,1)}else it.d.push(d);skipToday(it);commit();draw()};dc.append(b)}row.append(dc);
    const ac=h("div","krow");
    ac.append(K.btn("kbtn alt sm","📱 "+tx("ফোন অ্যালার্ম","Phone alarm"),()=>clockAlarm(it)),
      K.btn("kbtn alt sm","🗑 "+tx("মুছুন","Delete"),()=>{S.items=S.items.filter(x=>x!==it);if(!S.items.length)S.on=false;commit();draw()}));
    row.append(ac);B.append(row)});
  const ar=h("div","krow");
  ar.append(K.btn("kbtn","➕ "+tx("রিমাইন্ডার যোগ করুন","Add a reminder"),async()=>{if(S.items.length>=8){toast(tx("সর্বোচ্চ ৮টি","Maximum 8 reminders"));return}
    if(!S.on&&perm()==="default")await askPerm();S.on=true;const it={id:"r"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:"18:00",d:[0,1,2,3,4,5,6],m:"",on:true};S.items.push(it);skipToday(it);commit();draw()}));
  B.append(ar);
  const nt=nextText();if(nt)B.append(h("div","kcnt","⏭ "+tx("পরের রিমাইন্ডার: ","Next reminder: ")+nt));
  const tr=h("div","krow");
  tr.append(K.btn("kbtn alt","🔔 "+tx("টেস্ট নোটিফিকেশন","Send a test"),async()=>{if(perm()==="default")await askPerm();
      if(perm()!=="granted"){toast(tx("আগে নোটিফিকেশনের অনুমতি দিন","Allow notifications first"));draw();return}
      const ok=await notify(title(),{body:tx("রিমাইন্ডার এভাবেই আসবে 👍","This is how your reminder will look 👍"),tag:"kbt-test",data:{url:"#/widget"},actions:actions()});
      toast(ok?tx("পাঠানো হয়েছে","Sent"):tx("নোটিফিকেশন দেখানো যায়নি","Couldn't show the notification"));draw()}));
  if(S.items.length)tr.append(K.btn("kbtn alt","📅 "+tx("ফোন ক্যালেন্ডারে যোগ করুন","Add to phone calendar"),()=>{download("korean-reminders.ics","text/calendar",icsFile(S.items.filter(i=>i.on).length?S.items.filter(i=>i.on):S.items));toast(tx("ডাউনলোড হয়েছে — ফাইলটি খুললে ক্যালেন্ডারে যোগ হবে","Downloaded — open the file to add it to your calendar"))}));
  B.append(tr);
  B.append(h("div","tipb",tx("ℹ️ রিমাইন্ডার নোটিফিকেশন হিসেবে আসে যখন অ্যাপটি খোলা বা সম্প্রতি ব্যবহার করা হয়েছে। ফোন ব্যাকগ্রাউন্ডে ওয়েব অ্যাপ বন্ধ করে দিতে পারে। যে অ্যালার্ম সবসময় বাজবে, তার জন্য 📱 ফোন অ্যালার্ম বা 📅 ক্যালেন্ডার ব্যবহার করুন।","ℹ️ Reminders arrive as notifications while the app is open or was used recently — phones can pause web apps in the background. For an alarm that always rings, use 📱 Phone alarm or 📅 calendar.")));

  /* widget */
  sec("📌 "+tx("হোম স্ক্রিন উইজেট","Home-screen widget"),tx("ওয়েব অ্যাপ থেকে ফোনের আসল উইজেট বানানো যায় না। এগুলো সবচেয়ে কাছাকাছি উপায়:","A web app can't create a true phone widget. These are the closest options:"));
  B.append(tog("🎯 "+tx("নোটিফিকেশনে অগ্রগতি কার্ড","Progress card in notifications"),tx("আজকের লক্ষ্য, ধারা ও অনুশীলন বাটন — সরিয়ে না দেওয়া পর্যন্ত থাকে","Today's goal, streak and a Practice button — stays until you swipe it away"),S.pin,async v=>{
    if(v&&perm()==="default")await askPerm();
    if(v&&perm()!=="granted"){toast(tx("আগে নোটিফিকেশনের অনুমতি দিন","Allow notifications first"));draw();return}
    S.pin=v;save();pinned(true);draw()}));
  B.append(tog("🔴 "+tx("আইকনে ব্যাজ","Badge on the app icon"),tx("আজ আর কয়টি অনুশীলন বাকি তা আইকনে দেখায় (কিছু ফোনে)","Shows how many exercises are left today (some phones)"),S.badge,v=>{S.badge=v;save();if(v)badge();else{try{navigator.clearAppBadge&&navigator.clearAppBadge().catch(()=>{})}catch(e){}}draw()}));
  B.append(h("div","krow",K.btn("kbtn","⚡ "+tx("দ্রুত অনুশীলন পেজ খুলুন","Open the quick-practice page"),()=>{ovClose();location.hash="#/widget"})));
  B.append(h("div","tipb",tx("📲 হোম স্ক্রিনে আলাদা আইকন: ফোনের হোম স্ক্রিনে এই অ্যাপের আইকন চেপে ধরে রাখুন → “দ্রুত অনুশীলন” শর্টকাটটি টেনে হোম স্ক্রিনে রাখুন। খুললেই আজকের অগ্রগতি ও এক-টাচ অনুশীলন পাবেন। (শর্টকাট দেখা যেতে এক দিন লাগতে পারে, বা অ্যাপটি আবার ইনস্টল করুন।)","📲 Separate home-screen icon: long-press this app's icon on your home screen → drag the “Quick practice” shortcut onto the home screen. It opens today's progress with one-tap practice. (The shortcut can take a day to appear, or reinstall the app.)")));
  B.scrollTop=keep}

/* ---------- quick-practice (widget) page ---------- */
K.vWidget=()=>{const w=h("div","kv"),i=info();
  const hero=h("div","hero",h("h2","","⚡ "+tx("দ্রুত অনুশীলন","Quick practice")),h("p","",tx("আজকের অগ্রগতি ও এক-টাচ অনুশীলন","Today's progress and one-tap practice")));
  hero.dataset.e="🎯";hero.style.setProperty("--g1","#7c5cfc");hero.style.setProperty("--g2","#ec4899");w.append(hero);
  const a=h("div","kbx"),rg=h("div","rg");rg.append(K.ring(i.n/i.g,N(Math.min(i.n,i.g))+"/"+N(i.g),tx("আজকের লক্ষ্য","today")));
  const rt=h("div","");rt.style.flex="1";
  rt.append(h("h3","",i.n>=i.g?"🎉 "+tx("লক্ষ্য পূর্ণ!","Goal reached!"):"🎯 "+tx("আজকের লক্ষ্য","Today's goal")),h("div","kcnt","🔥 "+N(i.st)+tx(" দিনের ধারা"," day streak")+" · ⭐ "+N(K.PG.xp)+" XP"));
  rg.append(rt);a.append(rg);
  const row=h("div","br");row.style.setProperty("--g1","#0d9488");row.style.setProperty("--g2","#0369a1");
  const tr=h("div","tr"),f=h("s");f.style.width=Math.round(Math.min(1,i.mins/S.mins)*100)+"%";tr.append(f);
  row.append(h("div","lb2","⏱ "+tx("পড়ার সময়","Study time")),tr,h("div","v",N(i.mins)+"/"+N(S.mins)));a.append(row);
  const nt=nextText();a.append(h("div","kcnt","⏰ "+(nt?tx("পরের রিমাইন্ডার: ","Next reminder: ")+nt:tx("রিমাইন্ডার সেট করা নেই","No reminder set"))));
  w.append(a);
  const rc=K.recommend(),rb=h("button","lrow");rb.style.setProperty("--g1","#7c5cfc");rb.style.setProperty("--g2","#ec4899");
  rb.append(h("span","n",rc.e),h("b","",tx("প্রস্তাবিত: ","Recommended: ")+rc.t));rb.onclick=rc.f;w.append(rb);
  const q=(e,t,g,f)=>{const b=h("button","kbtn",e+" "+t);b.style.setProperty("--g1",g[0]);b.style.setProperty("--g2",g[1]);b.onclick=f;return b};
  const SC=K.SKC;
  w.append(h("div","sech",tx("এক টাচে অনুশীলন","One-tap practice")));
  w.append(h("div","krow",
    q("🔤",tx("বর্ণমালা","Alphabet"),SC.alphabet,()=>K.practice(Math.random()<.5?"al:v":"al:c")),
    q("🎧",tx("শোনা","Listening"),SC.listening,()=>K.quiz({qs:K.genListen("mix",8),g:SC.listening})),
    q("📖",tx("পড়া","Reading"),SC.reading,()=>K.quiz({qs:K.genRead("mix",8),g:SC.reading})),
    q("🎤",tx("বলা","Speaking"),SC.speaking,()=>{location.hash="#/speak"}),
    q("📘",tx("ব্যাকরণ","Grammar"),SC.grammar,()=>{location.hash="#/gram"}),
    q("💬",tx("বাক্যাংশ","Phrases"),["#a855f7","#7e22ce"],()=>{location.hash="#/phr"})));
  const wr=K.gramWrong?K.gramWrong():[];
  if(wr.length)w.append(h("div","krow",K.btn("kbtn alt","🔁 "+tx("ভুল ব্যাকরণ প্রশ্ন আবার (","Review grammar mistakes (")+N(wr.length)+")",()=>K.quiz({qs:wr,g:SC.grammar}))));
  w.append(h("div","krow",
    K.btn("kbtn alt","📊 "+tx("পুরো অগ্রগতি","Full progress"),()=>{location.hash="#/prog"}),
    K.btn("kbtn alt","⏰ "+tx("রিমাইন্ডার","Reminders"),()=>K.reminders()),
    K.btn("kbtn alt","🌐 "+tx("অনুবাদক","Translator"),()=>{location.hash="#/"})));
  return w};

/* ---------- start ---------- */
if("serviceWorker" in navigator)navigator.serviceWorker.addEventListener("message",e=>{if(e.data&&typeof e.data.kbtGo==="string")location.hash=e.data.kbtGo});
document.addEventListener("visibilitychange",()=>{if(!document.hidden){tick();updateWidgets()}});
window.addEventListener("focus",tick);
setInterval(tick,20000);
tick();updateWidgets();periodic();
})();
