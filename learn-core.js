/* Korean 1.2 — core: helpers, storage, speech, romanizer, scoring, quiz engine, share, backup, settings */
(function(){
"use strict";
const EN=window.LANG==="en";
const KL=window.KL={EN};
const tx=KL.tx=(b,e)=>EN?e:b;
const T=KL.T=x=>Array.isArray(x)?(EN?x[1]:x[0]):x;
const N=KL.N=n=>EN?String(n):String(n).replace(/\d/g,d=>"০১২৩৪৫৬৭৮৯"[d]);
const $=KL.$=s=>document.querySelector(s);
const h=KL.h=(t,c,...k)=>{const e=document.createElement(t);if(c)e.className=c;k.flat(9).forEach(x=>{if(x==null||x===false)return;e.append(x.nodeType?x:document.createTextNode(String(x)))});return e};
KL.btn=(c,t,f)=>{const b=h("button",c,t);if(f)b.onclick=f;return b};
const shuffle=KL.shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
KL.pick=(a,n)=>shuffle(a).slice(0,n);
KL.rnd=n=>Math.floor(Math.random()*n);
const hasHg=s=>/[가-힯㄰-㆏]/.test(s);
KL.hasHg=hasHg;

/* ---------- toast ---------- */
let tt=0;
const toast=KL.toast=m=>{let e=$("#toast");if(!e){e=h("div","toast");e.id="toast";e.setAttribute("role","status");document.body.append(e)}e.textContent=m;e.hidden=false;clearTimeout(tt);tt=setTimeout(()=>{e.hidden=true},2800)};

/* ---------- progress store ---------- */
const PK="kbt-prog";
const fresh=()=>({v:1,goal:20,days:{},skills:{},tags:{},done:{},seen:{},wrong:{},xp:0});
function loadP(){try{const o=JSON.parse(LS.getItem(PK));if(o&&typeof o==="object")return Object.assign(fresh(),o)}catch(e){}return fresh()}
let PG=KL.PG=loadP();
const saveP=KL.saveP=()=>{try{LS.setItem(PK,JSON.stringify(PG))}catch(e){}};
const dkey=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const today=KL.today=()=>dkey(new Date());
const dayRec=KL.dayRec=k=>PG.days[k]||(PG.days[k]={n:0,c:0,s:0});
KL.reloadP=()=>{PG=KL.PG=loadP()};
KL.resetP=()=>{PG=KL.PG=fresh();saveP()};
function goalCheck(before){const d=dayRec(today());if(before<PG.goal&&d.n>=PG.goal)toast(tx("🎉 আজকের লক্ষ্য পূর্ণ হয়েছে!","🎉 Daily goal reached!"))}
KL.activity=()=>{const d=dayRec(today()),b=d.n;d.n++;saveP();goalCheck(b)};
KL.record=(skill,tag,ok,qid)=>{
  const d=dayRec(today()),b=d.n;d.n++;if(ok)d.c++;
  const s=PG.skills[skill]||(PG.skills[skill]={n:0,c:0});s.n++;if(ok)s.c++;
  const t=PG.tags[tag]||(PG.tags[tag]={n:0,c:0,k:skill,h:""});t.n++;if(ok)t.c++;t.h=((t.h||"")+(ok?"1":"0")).slice(-12);
  PG.xp+=ok?10:2;
  if(qid){if(ok)delete PG.wrong[qid];else PG.wrong[qid]=1}
  saveP();goalCheck(b)};
KL.streak=()=>{let n=0;const d=new Date();if(!(PG.days[dkey(d)]||{n:0}).n)d.setDate(d.getDate()-1);
  while((PG.days[dkey(d)]||{n:0}).n>0){n++;d.setDate(d.getDate()-1)}return n};
KL.tagAcc=t=>{const x=PG.tags[t];if(!x||!x.h)return null;const a=x.h.split("").filter(c=>c==="1").length/x.h.length;return{a,n:x.h.length,tot:x.n}};

/* ---------- speech (text to speech) ---------- */
let koVoice=null,seqTok=0;
function loadVoices(){try{koVoice=speechSynthesis.getVoices().find(x=>/^ko/i.test(String(x.lang).replace("_","-")))||null}catch(e){}}
if(window.speechSynthesis){loadVoices();try{speechSynthesis.addEventListener("voiceschanged",loadVoices)}catch(e){}}
KL.hasVoice=()=>!!window.speechSynthesis;
KL.voiceOk=()=>{loadVoices();return !!koVoice};
const clean=t=>String(t).replace(/_+/g,"").replace(/[~·]/g," ");
const speak=KL.speak=(text,o)=>{o=o||{};if(!window.speechSynthesis||!text){if(!window.speechSynthesis)toast(tx("এই ব্রাউজারে শোনানোর সুবিধা নেই","Speech playback is not supported here"));return false}
  seqTok++;try{speechSynthesis.cancel()}catch(e){}
  const u=new SpeechSynthesisUtterance(clean(text));u.lang="ko-KR";u.rate=o.rate||.85;u.pitch=o.pitch||1;if(koVoice)u.voice=koVoice;if(o.end)u.onend=o.end;
  try{speechSynthesis.speak(u)}catch(e){return false}return true};
KL.speakSeq=(lines,rate,onLine,done)=>{if(!window.speechSynthesis)return;seqTok++;const tok=seqTok;try{speechSynthesis.cancel()}catch(e){}
  let i=0;const next=()=>{if(tok!==seqTok)return;if(i>=lines.length){if(done)done();return}
    const idx=i++;if(onLine)onLine(idx);
    const u=new SpeechSynthesisUtterance(clean(lines[idx]));u.lang="ko-KR";u.rate=rate||.85;u.pitch=idx%2?.85:1.15;if(koVoice)u.voice=koVoice;
    u.onend=()=>setTimeout(next,250);u.onerror=()=>{};try{speechSynthesis.speak(u)}catch(e){}};
  next()};
KL.stopSpeech=()=>{seqTok++;try{speechSynthesis.cancel()}catch(e){}};

/* ---------- speech recognition ---------- */
const SRC=window.SpeechRecognition||window.webkitSpeechRecognition;
KL.hasSR=!!SRC;
KL.srErr=c=>c==="not-allowed"||c==="service-not-allowed"?tx("মাইক্রোফোনের অনুমতি দেওয়া নেই। ব্রাউজারের সাইট সেটিংস থেকে চালু করুন।","Microphone permission is off. Turn it on in your browser's site settings."):
  c==="no-speech"?tx("কোনো কথা শোনা যায়নি। আবার চেষ্টা করুন।","I didn't hear anything. Please try again."):
  c==="audio-capture"?tx("মাইক্রোফোন পাওয়া যায়নি।","No microphone was found."):
  c==="network"?tx("কথা চেনার জন্য ইন্টারনেট দরকার।","Speech recognition needs an internet connection."):
  c==="unsupported"?tx("এই ব্রাউজারে কথা চেনা চলে না — Android Chrome ব্যবহার করুন।","Speech recognition is not supported in this browser. Try Android Chrome."):
  tx("ভয়েস চেনায় সমস্যা হয়েছে।","Speech recognition had a problem.");
KL.listen=cb=>{if(!SRC){cb("unsupported");return null}
  let r;try{r=new SRC()}catch(e){cb("unsupported");return null}
  r.lang="ko-KR";r.interimResults=false;r.continuous=false;r.maxAlternatives=3;let fin=false;
  const done=(e,a)=>{if(fin)return;fin=true;cb(e,a)};
  r.onresult=e=>{const a=[];for(let i=0;i<e.results.length;i++)for(let j=0;j<e.results[i].length;j++)a.push(e.results[i][j].transcript);done(null,a)};
  r.onerror=e=>done(e.error||"error");
  r.onend=()=>done("no-speech");
  KL.stopSpeech();
  try{r.start()}catch(e){done("error");return null}
  return r};

/* ---------- Hangul jamo helpers, scoring ---------- */
const CHOS=CHO,JUNS=JUN,JONS=JON;
const jam=KL.jam=s=>{const o=[];for(const ch of String(s).replace(/[\s.,!?~…'"“”‘’()\-:;·]/g,"")){const c=ch.charCodeAt(0)-0xac00;if(c>=0&&c<=11171){o.push(CHOS[Math.floor(c/588)],JUNS[Math.floor((c%588)/28)]);const f=JONS[c%28];if(f)o.push(f)}else o.push(ch.toLowerCase())}return o};
function lev(a,b){const m=a.length,n=b.length;if(!m)return n;if(!n)return m;let p=[];for(let j=0;j<=n;j++)p[j]=j;
  for(let i=1;i<=m;i++){const c=[i];for(let j=1;j<=n;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));p=c}return p[n]}
const simK=KL.simK=(a,b)=>{const x=jam(a),y=jam(b);if(!x.length&&!y.length)return 1;return 1-lev(x,y)/Math.max(x.length,y.length)};
KL.bestSim=(alts,target)=>{let b=0,t="";(alts||[]).forEach(a=>{const s=simK(a,target);if(s>=b){b=s;t=a}});return{s:b,t}};
KL.wordDiff=(heard,target)=>{const hw=String(heard).split(/\s+/).filter(Boolean);
  return String(target).split(/\s+/).filter(Boolean).map(w=>{let b=0;hw.forEach(x=>{b=Math.max(b,simK(x,w))});if(!hw.length)b=simK(heard,w);return{w,c:b>=.85?"g":b>=.5?"o":"r"}})};
KL.stars=sc=>sc>=90?3:sc>=70?2:sc>=40?1:0;

/* ---------- romanization (used for the English interface) ---------- */
const RC={"ㄱ":"g","ㄲ":"kk","ㄴ":"n","ㄷ":"d","ㄸ":"tt","ㄹ":"r","ㅁ":"m","ㅂ":"b","ㅃ":"pp","ㅅ":"s","ㅆ":"ss","ㅇ":"","ㅈ":"j","ㅉ":"jj","ㅊ":"ch","ㅋ":"k","ㅌ":"t","ㅍ":"p","ㅎ":"h"};
const RV=["a","ae","ya","yae","eo","e","yeo","ye","o","wa","wae","oe","yo","u","wo","we","wi","yu","eu","ui","i"];
const RF={"ㄱ":"k","ㄴ":"n","ㄷ":"t","ㄹ":"l","ㅁ":"m","ㅂ":"p","ㅇ":"ng"};
function phon(w){const sy=[];let other="";
  for(const ch of w){const c=ch.charCodeAt(0)-0xac00;if(c>=0&&c<=11171){sy.push({o:other,c:CHO[Math.floor(c/588)],v:Math.floor((c%588)/28),f:JON[c%28]});other=""}else{if(sy.length)sy[sy.length-1].t=(sy[sy.length-1].t||"")+ch;else other+=ch}}
  for(let i=0;i<sy.length;i++){const s=sy[i],n=sy[i+1];if(!s.f||!n||s.t)continue;
    if(n.c==="ㅇ"&&!n.o){if(s.f==="ㅇ")continue;
      if(s.f==="ㅎ"){s.f=""}else if(s.f==="ㄶ"){s.f="ㄴ"}else if(s.f==="ㅀ"){s.f="ㄹ"}
      else if(SPL[s.f]){const p=SPL[s.f];s.f=p[0];n.c=p[1]}else{n.c=s.f;s.f=""}continue}
    let f=REP[s.f];
    if(n.c==="ㄴ"||n.c==="ㅁ"){if(f==="ㄱ")f="ㅇ";else if(f==="ㄷ")f="ㄴ";else if(f==="ㅂ")f="ㅁ"}
    else if(n.c==="ㄹ"){if(f==="ㄱ"){f="ㅇ";n.c="ㄴ"}else if(f==="ㄷ"){f="ㄴ";n.c="ㄴ"}else if(f==="ㅂ"){f="ㅁ";n.c="ㄴ"}else if(f==="ㅁ"||f==="ㅇ")n.c="ㄴ";else if(f==="ㄴ"){f="ㄹ"}}
    else if(f==="ㄹ"&&n.c==="ㄴ"){n.c="ㄹ"}
    else if((f==="ㄱ"||f==="ㄷ"||f==="ㅂ")&&TENSE[n.c]){n.c=TENSE[n.c];n.tn=1}
    s.f=f}
  return{sy,other}}
const rom=KL.rom=text=>String(text).split(/(\s+)/).map(w=>{
  if(!/[가-힯]/.test(w))return w;
  const{sy,other}=phon(w);let pf="";
  const parts=sy.map((s,i)=>{let c=RC[s.c]||"";if(s.c==="ㄹ"&&pf==="ㄹ")c="l";
    let v=RV[s.v];if(s.c==="ㅅ"&&s.v===20)c="sh";
    const f0=s.f?(REP[s.f]||s.f):"";const nx=sy[i+1];
    let f=RF[f0]||"";if(nx&&nx.tn&&(f==="k"||f==="t"||f==="p"))f="";
    pf=f0;return(s.o||"")+c+v+f+(s.t||"")});
  return other+parts.join("-")}).join("");
/* pronunciation in the language of the interface */
KL.PR=t=>EN?rom(t):pron(t);

/* ---------- quiz engine ---------- */
let QZ=null,qEls=null;
const SKN={alphabet:["বর্ণমালা","Alphabet"],grammar:["ব্যাকরণ","Grammar"],speaking:["বলা","Speaking"],listening:["শোনা","Listening"],reading:["পড়া","Reading"]};
KL.SKN=SKN;
KL.SKC={alphabet:["#f97316","#dc2626"],grammar:["#3b82f6","#4f46e5"],speaking:["#ec4899","#be185d"],listening:["#0d9488","#0369a1"],reading:["#16a34a","#047857"]};
const skillOf=t=>t.startsWith("al:")?"alphabet":t.startsWith("gr:")?"grammar":t.startsWith("li:")?"listening":t.startsWith("re:")?"reading":"speaking";
KL.skillOf=skillOf;
function qBuild(){if(qEls)return;
  const ov=h("div","ov q");ov.id="qz";ov.hidden=true;
  const sh=h("div","qs");sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");
  const x=KL.btn("kb","✕",()=>qClose());x.setAttribute("aria-label",tx("বন্ধ করুন","Close"));
  const bar=h("div","qp");const fill=h("s");bar.append(fill);const cnt=h("small");cnt.style.color="var(--mut)";
  const top=h("div","qt",x,bar,cnt);const body=h("div","qb");const foot=h("div","qf");
  sh.append(top,body,foot);ov.append(sh);document.body.append(ov);qEls={ov,sh,fill,cnt,body,foot}}
function qClose(){KL.stopSpeech();ovClose();QZ=null;if(KL.rerender)KL.rerender()}
KL.quiz=o=>{if(!o.qs||!o.qs.length){toast(tx("এখনও প্রশ্ন নেই","No questions yet"));return}
  qBuild();QZ={o,qs:o.qs,i:0,ok:0,bad:[]};
  const g=o.g||["#7c5cfc","#ec4899"];qEls.sh.style.setProperty("--g1",g[0]);qEls.sh.style.setProperty("--g2",g[1]);
  ovOpen("qz");qShow()};
function qShow(){const q=QZ.qs[QZ.i],E=qEls;E.body.replaceChildren();E.foot.replaceChildren();QZ.done=false;
  E.fill.style.width=(QZ.i/QZ.qs.length*100)+"%";E.cnt.textContent=N(QZ.i+1)+"/"+N(QZ.qs.length);
  E.body.append(h("div","qq",T(q.p)));
  if(q.k)E.body.append(h("div","qk",q.k));
  if(q.a||q.dlg){const a=h("div","qa");
    const play=r=>{if(q.dlg)KL.speakSeq(q.dlg.map(l=>l[0]),r);else speak(q.a,{rate:r})};
    a.append(KL.btn("",q.dlg?"▶ "+tx("সংলাপ শুনুন","Play dialogue"):"🔊 "+tx("শুনুন","Listen"),()=>play(q.r||.85)),KL.btn("alt","🐢 "+tx("ধীরে","Slow"),()=>play(.6)));
    E.body.append(a);setTimeout(()=>{if(QZ&&QZ.qs[QZ.i]===q&&!q.noauto)play(q.r||.85)},350)}
  const order=shuffle(q.o.map((_,i)=>i));const btns=[];
  order.forEach(i=>{const t=T(q.o[i]);const b=h("button","op"+(q.ko||(typeof q.o[i]==="string"&&hasHg(t)&&t.length<18)?" ko-o":""),t);b.onclick=()=>qAnswer(q,i,b,btns);btns.push([i,b]);E.body.append(b)});
  const sk=q.sk||QZ.o.skill||skillOf(q.tag||"");E.body.dataset.sk=sk}
function qAnswer(q,i,b,btns){if(QZ.done)return;QZ.done=true;const ok=i===q.c,E=qEls;KL.stopSpeech();
  btns.forEach(([j,x])=>{x.disabled=true;if(j===q.c)x.classList.add("ok");else if(x===b)x.classList.add("no")});
  const tag=q.tag||"misc";KL.record(q.sk||QZ.o.skill||skillOf(tag),tag,ok,q.id);
  if(ok)QZ.ok++;else QZ.bad.push(q);
  const fb=h("div","fb "+(ok?"ok":"no"),h("b","",ok?"✅ "+tx("সঠিক!","Correct!"):"❌ "+tx("আবার দেখুন","Not quite")));
  if(!ok)fb.append(h("div","",tx("সঠিক উত্তর: ","Correct answer: ")+T(q.o[q.c])));
  if(q.e)fb.append(h("div","",T(q.e)));
  if(q.rv){const r=q.rv;fb.append(h("div","dlg",h("div","k",r[0]),h("div","",KL.PR(r[0])),h("div","",EN?r[2]:r[1])));
    fb.append(KL.btn("kbtn sm","🔊",()=>speak(r[0])))}
  if(q.dlg){const box=h("div","");q.dlg.forEach((l,k)=>box.append(h("div","dlg",h("div","k",(k%2?"B: ":"A: ")+l[0]),h("div","",EN?l[2]:l[1]))));fb.append(box)}
  E.body.append(fb);fb.scrollIntoView({block:"nearest",behavior:"smooth"});
  const last=QZ.i>=QZ.qs.length-1;
  E.foot.append(KL.btn("kbtn",last?tx("ফলাফল দেখুন","See result"):tx("পরের প্রশ্ন ›","Next ›"),()=>{if(last)qEnd();else{QZ.i++;qShow()}}))}
function qEnd(){const E=qEls,n=QZ.qs.length,ok=QZ.ok,pc=Math.round(ok/n*100);E.fill.style.width="100%";E.body.replaceChildren();E.foot.replaceChildren();
  if(QZ.o.onDone)QZ.o.onDone(ok,n);
  const em=pc>=90?"🏆":pc>=70?"🎉":pc>=50?"👍":"💪";
  const box=h("div","sm2",h("div","scn",em),h("h2","",N(ok)+" / "+N(n)),h("p","",pc>=90?tx("অসাধারণ!","Outstanding!"):pc>=70?tx("দারুণ কাজ!","Great job!"):pc>=50?tx("ভালো চেষ্টা — আবার করুন।","Good try — practice more."):tx("চালিয়ে যান, অনুশীলনেই উন্নতি।","Keep going — practice makes progress.")),h("p","kcnt","+"+N(ok*10+(n-ok)*2)+" XP"));
  if(QZ.bad.length){const w=h("div","kbx",h("h3","",tx("যা ভুল হয়েছিল","What you missed")));QZ.bad.forEach(q=>w.append(h("div","dlg",T(q.p)+(q.k?" "+q.k:"")+" → "+T(q.o[q.c]))));box.append(w)}
  E.body.append(box);
  if(QZ.bad.length)E.foot.append(KL.btn("kbtn alt",tx("ভুলগুলো আবার করুন","Retry mistakes"),()=>{const o=QZ.o,bad=QZ.bad;KL.quiz(Object.assign({},o,{qs:bad,onDone:null}))}));
  E.foot.append(KL.btn("kbtn",tx("শেষ","Done"),qClose))}
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&QZ){KL.stopSpeech();QZ=null;setTimeout(()=>KL.rerender&&KL.rerender(),0)}});

/* ---------- share (WhatsApp / Messenger / other apps) ---------- */
const NAME=tx("কোরিয়ান অনুবাদক","Korean Translator");
KL.shareText=r=>{const L=[r.t,"→ "+r.o];if(r.g==="ko"){if(r.p)L.push("("+r.p+")")}else if(r.k){L.push("🇰🇷 "+r.k);if(r.p)L.push("("+r.p+")")}L.push("— "+NAME);return L.join("\n")};
let shEl=null;
KL.share=text=>{
  if(!shEl){const ov=h("div","ov");ov.id="shv";ov.hidden=true;
    const sh=h("div","sheet");sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");
    const hd=h("div","sh",h("b","","📤 "+tx("শেয়ার করুন","Share")),KL.btn("tb xc","✕"));hd.lastChild.setAttribute("aria-label",tx("বন্ধ করুন","Close"));
    const pre=h("pre");const bx=h("div","shv");sh.append(hd,bx);ov.append(sh);document.body.append(ov);shEl={ov,pre,bx}}
  const{ov,pre,bx}=shEl;pre.textContent=text;bx.replaceChildren(pre);
  bx.append(KL.btn("kbtn wa","WhatsApp",()=>{window.open("https://wa.me/?text="+encodeURIComponent(text),"_blank","noopener")}));
  bx.append(KL.btn("kbtn ms","Messenger",()=>{copy(text);toast(tx("কপি হয়েছে — Messenger-এ পেস্ট করুন","Copied — paste it into Messenger"));setTimeout(()=>window.open("https://www.messenger.com/","_blank","noopener"),700)}));
  if(navigator.share)bx.append(KL.btn("kbtn alt",tx("অন্য অ্যাপে…","Other apps…"),()=>{navigator.share({text}).catch(()=>{})}));
  bx.append(KL.btn("kbtn alt","📋 "+tx("কপি","Copy"),()=>{copy(text);toast(tx("কপি হয়েছে","Copied"))}));
  ovOpen("shv")};
KL.shareBtn=r=>{const b=h("button","shb","📤");b.setAttribute("aria-label",tx("শেয়ার","Share"));b.onclick=()=>KL.share(KL.shareText(typeof r==="function"?r():r));return b};

/* ---------- backup / export / import ---------- */
function download(name,mime,data){const a=h("a");a.href=URL.createObjectURL(new Blob([data],{type:mime}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1500)}
KL.exportJson=full=>{const o={app:"korean-translator",version:"1.1",exported:new Date().toISOString(),saved:SAVED};
  if(full){o.history=HIST;o.progress=PG;o.settings={lang:window.LANG,z:(()=>{try{return LS.getItem("kbt-z")}catch(e){return null}})(),theme:(()=>{try{return LS.getItem("kbt-theme")}catch(e){return null}})()}}
  download((full?"korean-backup-":"korean-saved-")+today()+".json","application/json",JSON.stringify(o,null,1));
  toast(full?tx("পুরো ব্যাকআপ ডাউনলোড হচ্ছে","Full backup downloading"):tx("সেভ করা অনুবাদ ডাউনলোড হচ্ছে","Saved translations downloading"))};
KL.exportCsv=()=>{const q=s=>'"'+String(s==null?"":s).replace(/"/g,'""')+'"';
  const rows=[["Source language","Target language","Original","Translation","Korean","Pronunciation","Saved on"].map(q).join(",")];
  SAVED.forEach(r=>rows.push([LN[r.s]||r.s,LN[r.g]||r.g,r.t,r.o,r.g==="ko"?r.o:(r.k||""),r.p||"",r.d?new Date(r.d).toISOString().slice(0,10):""].map(q).join(",")));
  download("korean-saved-"+today()+".csv","text/csv;charset=utf-8","﻿"+rows.join("\r\n"));toast(tx("CSV ডাউনলোড হচ্ছে (Excel-এ খুলবে)","CSV downloading (opens in Excel)"))};
const okRec=r=>r&&typeof r.t==="string"&&typeof r.o==="string"&&LN[r.s]&&LN[r.g];
const cleanRec=r=>({t:r.t.slice(0,1000),o:r.o.slice(0,1000),p:String(r.p||"").slice(0,1000),k:String(r.k||"").slice(0,1000),s:r.s,g:r.g,d:Number(r.d)||Date.now()});
KL.importFile=file=>{const fr=new FileReader();
  fr.onerror=()=>toast(tx("ফাইল পড়া যায়নি","Could not read the file"));
  fr.onload=()=>{let o;try{o=JSON.parse(String(fr.result))}catch(e){toast(tx("এটি সঠিক ব্যাকআপ ফাইল নয়","This is not a valid backup file"));return}
    if(!o||typeof o!=="object"||!Array.isArray(o.saved)){toast(tx("এটি সঠিক ব্যাকআপ ফাইল নয়","This is not a valid backup file"));return}
    let add=0;o.saved.filter(okRec).forEach(r=>{const c=cleanRec(r);if(!SAVED.some(x=>hk(x)===hk(c))){SAVED.push(c);add++}});
    SAVED.sort((a,b)=>(b.d||0)-(a.d||0));if(SAVED.length>1000)SAVED.length=1000;savedPut();
    let extra="";
    if(Array.isArray(o.history)){let hn=0;o.history.filter(okRec).forEach(r=>{const c=cleanRec(r);if(!HIST.some(x=>hk(x)===hk(c))){HIST.push(c);hn++}});HIST.sort((a,b)=>(b.d||0)-(a.d||0));if(HIST.length>200)HIST.length=200;histPut();if(hn)extra+=" · "+tx("ইতিহাস +","history +")+N(hn)}
    if(o.progress&&typeof o.progress==="object"&&o.progress.days&&confirm(tx("ব্যাকআপে শেখার অগ্রগতিও আছে। এখনকার অগ্রগতি বদলে ফেলবেন?","This backup also has learning progress. Replace your current progress?"))){PG=KL.PG=Object.assign(fresh(),o.progress);saveP();extra+=" · "+tx("অগ্রগতি ফিরিয়ে আনা হয়েছে","progress restored")}
    toast(tx("ইমপোর্ট শেষ: নতুন ","Imported: ")+N(add)+tx("টি সেভ করা অনুবাদ"," saved translation(s)")+extra);
    if(!$("#sv").hidden)savedDraw();if(KL.rerender)KL.rerender()};
  fr.readAsText(file)};
function ensureImp(){let f=$("#fimp");if(!f){f=h("input");f.type="file";f.id="fimp";f.accept=".json,application/json";f.hidden=true;f.onchange=()=>{const x=f.files&&f.files[0];f.value="";if(x)KL.importFile(x)};document.body.append(f)}return f}
KL.pickImport=()=>ensureImp().click();

/* ---------- settings sheet ---------- */
const SZ=[[.9,["ছোট","Small"]],[1,["মাঝারি","Normal"]],[1.15,["বড়","Large"]],[1.3,["অনেক বড়","Extra large"]]];
const KFS={std:['"Noto Sans KR"',["স্ট্যান্ডার্ড","Standard"],"Noto Sans KR"],round:['"Jua","Noto Sans KR"',["গোলাকার","Rounded"],"Jua"],hand:['"Gaegu","Noto Sans KR"',["হাতের লেখা","Handwriting"],"Gaegu"],serif:['"Noto Serif KR","Noto Sans KR"',["বইয়ের মতো","Book serif"],"Noto Serif KR"]};
const lsGet2=k=>{try{return LS.getItem(k)}catch(e){return null}},lsSet2=(k,v)=>{try{LS.setItem(k,v)}catch(e){}};
KL.applyZ=z=>{document.documentElement.style.setProperty("--z",z);lsSet2("kbt-z",String(z))};
KL.applyKF=id=>{if(!KFS[id])id="std";document.documentElement.style.setProperty("--kf",KFS[id][0]);lsSet2("kbt-kf",id)};
let stEl=null;
KL.settings=()=>{
  if(!stEl){const ov=h("div","ov");ov.id="stv";ov.hidden=true;const sh=h("div","sheet");sh.setAttribute("role","dialog");sh.setAttribute("aria-modal","true");
    const hd=h("div","sh",h("b","","⚙️ "+tx("সেটিংস","Settings")),KL.btn("tb xc","✕"));hd.lastChild.setAttribute("aria-label",tx("বন্ধ করুন","Close"));
    const body=h("div","setp");sh.append(hd,body);ov.append(sh);document.body.append(ov);stEl={ov,body}}
  const B=stEl.body;B.replaceChildren();
  const grp=(title,items,cur,fn,cls)=>{B.append(h("h4","",title));const g=h("div",cls||"opt3");items.forEach(([id,label,style])=>{const b=h("button",id===cur?"on":"",label);if(style)b.style.cssText=style;b.onclick=()=>{fn(id);KL.settings()};g.append(b)});B.append(g)};
  grp("🌐 "+tx("অ্যাপের ভাষা","App language"),[["bn","বাংলা"],["en","English"]],window.LANG,id=>{if(id!==window.LANG){lsSet2("kbt-lang",id);location.reload()}});
  const z=parseFloat(lsGet2("kbt-z"))||1;
  grp("🔠 "+tx("লেখার আকার","Text size"),SZ.map(([v,l],i)=>[v,T(l),"font-size:"+(13+i*2.5)+"px"]),SZ.some(s=>s[0]===z)?z:1,v=>KL.applyZ(v));
  const kf=lsGet2("kbt-kf")||"std";
  grp("가 "+tx("কোরিয়ান লেখার ফন্ট","Korean font style"),Object.keys(KFS).map(id=>[id,T(KFS[id][1]),"font-family:"+KFS[id][0]]),KFS[kf]?kf:"std",id=>KL.applyKF(id));
  B.append(h("h4","","🎨 "+tx("থিম","Theme")),KL.btn("kbtn alt","🎨 "+tx("থিম বদলান","Change theme"),()=>ovOpen("tv")));
  B.append(h("h4","","⏰ "+tx("রিমাইন্ডার ও শেখার সময়","Reminders & learning time")),
    h("div","kcnt",tx("শেখার সময় ঠিক করুন, ফোনের অনুমতি নিয়ে অ্যালার্ম/রিমাইন্ডার সেট করুন, এবং হোম স্ক্রিনের জন্য অগ্রগতি উইজেট চালু করুন।","Set your learning time, allow phone notifications for alarms/reminders, and turn on the progress widget for your home screen.")),
    KL.btn("kbtn","⏰ "+tx("অ্যালার্ম, রিমাইন্ডার ও উইজেট","Alarms, reminders & widget"),()=>{if(KL.reminders)KL.reminders()}));
  B.append(h("h4","","💾 "+tx("ব্যাকআপ ও রিস্টোর","Backup & restore")),
    h("div","kcnt",tx("সেভ করা অনুবাদ, ইতিহাস ও শেখার অগ্রগতি একটি ফাইলে রাখুন, বা ফাইল থেকে ফিরিয়ে আনুন।","Keep your saved translations, history and learning progress in one file, or restore from a file.")));
  const r=h("div","krow");r.append(KL.btn("kbtn","⬇ "+tx("সম্পূর্ণ ব্যাকআপ","Full backup"),()=>KL.exportJson(true)),KL.btn("kbtn alt","⬆ "+tx("ফাইল থেকে ফেরান","Restore from file"),KL.pickImport));B.append(r);
  B.append(h("h4","","📚 "+tx("শেখার অগ্রগতি","Learning progress")),KL.btn("kbtn alt","🗑 "+tx("অগ্রগতি রিসেট","Reset progress"),()=>{if(confirm(tx("সব শেখার অগ্রগতি মুছে ফেলবেন? সেভ করা অনুবাদ থাকবে।","Erase all learning progress? Saved translations stay."))){KL.resetP();toast(tx("রিসেট হয়েছে","Progress reset"));if(KL.rerender)KL.rerender()}}));
  B.append(h("div","nt","Korean 1.2"));
  ovOpen("stv")};

})();
