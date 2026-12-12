/* Korean 1.1 — views: navigation, phrasebook, learn hub, alphabet, grammar, speaking, listening, reading, dashboard */
(function(){
"use strict";
const K=window.KL,{h,T,tx,N,EN,btn,shuffle,pick,rnd,toast,speak}=K;
const PR=t=>K.PR(t);
const $=s=>document.querySelector(s);
const PG=()=>K.PG;
const main=$("main"),vTr=$("#v-tr");
const vw=h("div");vw.id="vw";vw.hidden=true;main.append(vw);
const gset=(e,g)=>{e.style.setProperty("--g1",g[0]);e.style.setProperty("--g2",g[1]);return e};
const hero=(t,s,g,e)=>{const x=h("div","hero",h("h2","",t),h("p","",s));x.dataset.e=e;return gset(x,g)};
const head=(title,back)=>{const b=btn("kb","←",()=>{location.hash=back});b.setAttribute("aria-label",tx("পিছনে","Back"));return h("div","kh",b,h("h2","",title))};
const pbar=p=>{const s=h("s");s.style.width=Math.round(Math.min(1,p)*100)+"%";return h("div","pb",s)};
const slw=t=>{const b=h("button","slw","🐢");b.setAttribute("aria-label",tx("ধীরে শুনুন","Slow"));b.onclick=()=>speak(t,{rate:.55});return b};
const listenBtn=t=>{const b=h("button","sp","🔊");b.dataset.s=t;b.setAttribute("aria-label",tx("শুনুন","Listen"));return b};
const R=()=>(location.hash||"").replace(/^#\/?/,"").split("/").filter(Boolean);
const G={alpha:["#f97316","#dc2626"],gram:["#3b82f6","#4f46e5"],speak:["#ec4899","#be185d"],listen:["#0d9488","#0369a1"],read:["#16a34a","#047857"],phr:["#a855f7","#7e22ce"],prog:["#d97706","#b91c1c"]};
const CC=()=>(K.PG.days[K.today()]||{n:0,c:0,s:0});

/* ---------- progress helpers ---------- */
const nAlpha=()=>Object.keys(PG().seen).filter(k=>k.startsWith("al:")).length;
const A_TOT=()=>AL.V.length+AL.W.length+AL.C.length+AL.T.length;
const G_TOT=()=>GR.reduce((a,l)=>a+l.L.length,0);
const nGram=lv=>Object.keys(PG().done).filter(k=>/^g:[BIA]\d+$/.test(k)&&(!lv||k[2]===lv)).length;
const nRead=()=>RD.filter(p=>PG().done["r:"+p.id]).length;
const pSpeak=()=>Math.min(1,Object.keys(PG().tags).filter(k=>k.startsWith("sp:")||k.startsWith("tk:")).length/(DR.length+SC.length));
const pListen=()=>Math.min(1,Object.keys(PG().tags).filter(k=>k.startsWith("li:")).length/5);
function weak(){return Object.keys(PG().tags).map(t=>{const a=K.tagAcc(t);return a?{tag:t,a:a.a,n:a.n}:null}).filter(x=>x&&x.n>=4&&x.a<.7).sort((a,b)=>a.a-b.a).slice(0,5)}
function recommend(){const w=weak();
  if(w.length){const l=K.tagLabel(w[0].tag);return{t:tx("দুর্বল জায়গা অনুশীলন: ","Practice your weak spot: ")+l,f:()=>K.practice(w[0].tag),e:"🎯"}}
  if(nAlpha()<10)return{t:tx("বর্ণমালা দিয়ে শুরু করুন","Start with the alphabet (Hangul)"),f:()=>{location.hash="#/alpha"},e:"🔤"};
  for(const lv of GR)for(let i=0;i<lv.L.length;i++)if(!PG().done["g:"+lv.id+(i+1)])return{t:tx("পরের পাঠ: ","Next lesson: ")+T(lv.L[i].t),f:()=>{location.hash="#/gram/"+lv.id+"/"+(i+1)},e:"📘"};
  return{t:tx("শোনার অনুশীলন করুন","Try a listening round"),f:()=>K.quiz({qs:K.genListen("mix",8),g:G.listen}),e:"🎧"}}

/* ---------- phrasebook ---------- */
let pT="all",pQ="";
function vPhr(){const w=h("div","kv");
  w.append(hero(tx("বাক্যাংশ বই","Phrasebook"),tx("প্রয়োজনীয় কোরিয়ান বাক্য, বিষয় অনুযায়ী সাজানো","Handy Korean sentences, grouped by topic"),G.phr,"💬"));
  const sr=h("div","sr");const inp=h("input");inp.type="search";inp.placeholder=tx("বাক্য খুঁজুন…","Search phrases…");inp.value=pQ;inp.autocomplete="off";sr.append(inp);w.append(sr);
  const chips=h("div","kc"),acts=h("div","krow"),cnt=h("div","kcnt"),list=h("div");w.append(chips,acts,cnt,list);
  function drawChips(){chips.replaceChildren();const mk=(id,label,g)=>{const b=h("button","tb"+(pT===id?" on":""),label);if(g)gset(b,g);b.onclick=()=>{pT=id;draw()};chips.append(b)};
    mk("all","✨ "+tx("সব","All"),G.phr);PHR.forEach(t=>mk(t.id,t.e+" "+T(t.n),t.c))}
  function draw(){drawChips();acts.replaceChildren();
    const tp=PHR.find(t=>t.id===pT);
    if(tp){const g=tp.c;const a=btn("kbtn","🎤 "+tx("বলার অনুশীলন","Practice speaking"),()=>{location.hash="#/speak/drill/phr:"+tp.id}),b=btn("kbtn alt","🎧 "+tx("শোনার কুইজ","Listening quiz"),()=>K.quiz({qs:K.genListen("phr",8,tp.id),g:G.listen}));gset(a,g);acts.append(a,b)}
    const q=pQ.trim().toLowerCase();let n=0;list.replaceChildren();
    PHR.forEach(t=>{if(pT!=="all"&&t.id!==pT)return;t.p.forEach(p=>{if(q&&!(p[0]+" "+p[1]+" "+p[2]).toLowerCase().includes(q))return;n++;
      const c=h("div","ph");c.style.setProperty("--g1",t.c[0]);
      const rec=()=>({t:EN?p[2]:p[1],o:p[0],p:PR(p[0]),k:"",s:EN?"en":"bn",g:"ko"});
      c.append(h("div","k",p[0]),h("div","pr",PR(p[0])),h("div","m1",EN?p[2]:p[1]),h("div","m2",EN?p[1]:p[2]));
      if(pT==="all")c.append(h("span","pill",t.e+" "+T(t.n)));
      const a=h("div","ha");a.append(listenBtn(p[0]),slw(p[0]),cpy(p[0]),stBtn(rec()),K.shareBtn(rec));c.append(a);list.append(c)})});
    cnt.textContent=N(n)+tx("টি বাক্য"," phrases");if(!n)list.append(h("div","kcnt",tx("কিছু পাওয়া যায়নি।","Nothing found.")))}
  inp.oninput=()=>{pQ=inp.value;draw()};draw();return w}

/* ---------- learn hub ---------- */
function mc(glyph,title,sub,g,p,hash){const b=h("button","mc");gset(b,g);b.append(h("div","gl",glyph),h("b","",title),h("small","",sub),pbar(p));b.onclick=()=>{location.hash=hash};return b}
function goalCard(){const d=CC(),g=PG().goal,p=d.n/g;const c=h("div","kbx");gset(c,G.prog);
  c.append(h("h3","","🎯 "+tx("আজকের লক্ষ্য","Today's goal")+" — "+N(Math.min(d.n,g))+"/"+N(g)),pbar(p));c.querySelector(".pb").style.background="var(--chip)";c.querySelector(".pb s").style.background="linear-gradient(90deg,var(--g1),var(--g2))";
  const st=K.streak();c.append(h("div","kcnt","🔥 "+N(st)+tx(" দিনের ধারা"," day streak")+" · "+tx("ড্যাশবোর্ডে বিস্তারিত","details in Progress")));return c}
function vLearn(){const w=h("div","kv");
  w.append(hero(tx("কোরিয়ান শিখুন","Learn Korean"),tx("বর্ণমালা থেকে কথোপকথন — ধাপে ধাপে","From the alphabet to conversations, step by step"),["#7c5cfc","#ec4899"],"🎓"),goalCard());
  const rc=recommend();const r=h("button","lrow");r.append(h("span","n","➜"),h("b","",tx("এরপর: ","Up next: ")+rc.t));r.style.setProperty("--g1","#7c5cfc");r.style.setProperty("--g2","#ec4899");r.onclick=rc.f;w.append(r);
  const g=h("div","kgrid");
  g.append(mc("가",tx("বর্ণমালা","Alphabet"),tx("হানগুলের সম্পূর্ণ গাইড","Complete Hangul guide"),G.alpha,nAlpha()/A_TOT(),"#/alpha"),
    mc("📘",tx("ব্যাকরণ","Grammar"),tx("বেসিক · মধ্যম · অ্যাডভান্সড","Basic · Intermediate · Advanced"),G.gram,nGram()/G_TOT(),"#/gram"),
    mc("🎤",tx("বলা অনুশীলন","Speaking"),tx("উচ্চারণ ও এআই পার্টনার","Pronunciation & AI partner"),G.speak,pSpeak(),"#/speak"),
    mc("🎧",tx("শোনা অনুশীলন","Listening"),tx("বাক্য, সংখ্যা, সংলাপ","Phrases, numbers, dialogues"),G.listen,pListen(),"#/listen"),
    mc("📖",tx("পড়া অনুশীলন","Reading"),tx("শব্দ ও ছোট অনুচ্ছেদ","Words & short passages"),G.read,nRead()/RD.length,"#/read"));
  g.lastChild.style.gridColumn="1 / -1";w.append(g);
  if(!K.voiceOk())w.append(h("div","kcnt","ℹ️ "+tx("কোরিয়ান কণ্ঠ না পেলে ফোনের Text-to-speech সেটিংসে কোরিয়ান ভাষা ইনস্টল করুন।","If you hear no Korean voice, install Korean in your phone's Text-to-speech settings.")));
  return w}

/* ---------- alphabet ---------- */
const ATABS=[["guide","📖",["ভূমিকা","Intro"]],["vow","🅰️",["স্বর","Vowels"]],["con","🔡",["ব্যঞ্জন","Consonants"]],["bat","🔚",["বাচিম","Finals"]],["bld","🧩",["অক্ষর গড়ুন","Build"]],["rul","📐",["নিয়ম","Rules"]],["qz","📝",["কুইজ","Quiz"]]];
let aSel=null,bC=0,bV=0,bF=0;
function letterPanel(l){const g=h("div","kbx det");gset(g,G.alpha);
  g.append(h("div","g",l[0]),h("div","",h("b","",EN?l[2]:l[1]),"  ·  "+(EN?l[1]:l[2])),h("p","",EN?l[4]:l[3]));
  const syl=l[8];const ex=h("div","xp");ex.append(h("div","k",l[5]),h("div","pr",PR(l[5])),h("div","",EN?l[7]:l[6]));
  const a=h("div","ha");a.style.justifyContent="center";a.append(btn("kbtn sm","🔊 "+syl,()=>speak(syl,{rate:.7})),btn("kbtn sm alt","🔊 "+l[5],()=>speak(l[5])));
  g.append(ex,a);return g}
function letterGrid(list,g,key){const gr=h("div","lg");list.forEach(l=>{const b=h("button","lt");gset(b,g);b.append(h("div","g",l[0]),h("small","",EN?l[2]:l[1]));
  b.onclick=()=>{aSel=l[0];K.PG.seen["al:"+l[0]]=1;K.saveP();K.rerender();speak(l[8],{rate:.7})};if(PG().seen["al:"+l[0]])b.style.outline="3px solid #fff8";gr.append(b)});return gr}
function vAlpha(r){const w=h("div","kv"),tab=r[1]||"guide";w.append(head(tx("বর্ণমালা (한글)","Alphabet (한글)"),"#/learn"));
  const c=h("div","kc");ATABS.forEach(t=>{const b=h("button","tb"+(tab===t[0]?" on":""),t[1]+" "+T(t[2]));gset(b,G.alpha);b.onclick=()=>{aSel=null;location.hash="#/alpha/"+t[0]};c.append(b)});w.append(c);
  const sel=()=>[...AL.V,...AL.W,...AL.C,...AL.T].find(l=>l[0]===aSel);
  if(tab==="guide"){
    w.append(hero(tx("হানগুল (한글) পরিচিতি","Meet Hangul (한글)"),tx("পৃথিবীর সবচেয়ে বিজ্ঞানসম্মত বর্ণমালাগুলোর একটি","One of the most logical writing systems in the world"),G.alpha,"가"));
    const B=(t,x)=>w.append(h("div","kbx",h("h3","",t),h("div","expl",x)));
    B("📜 "+tx("ইতিহাস","History"),tx("রাজা সেজং ১৪৪৩ সালে হানগুল তৈরি করেন, যাতে সাধারণ মানুষও সহজে পড়তে-লিখতে পারে। ব্যঞ্জনের আকার উচ্চারণের সময় মুখ ও জিভের আকৃতি থেকে নেওয়া।","King Sejong created Hangul in 1443 so that ordinary people could read and write easily. Consonant shapes copy the shape of your mouth and tongue."));
    B("🔢 "+tx("কয়টি অক্ষর?","How many letters?"),tx("মূল ১৪টি ব্যঞ্জন + ১০টি স্বর = ২৪টি। এর সাথে ৫টি জোরালো ব্যঞ্জন ও ১১টি যৌগিক স্বর যোগ করলে মোট ৪০টি।","14 basic consonants + 10 basic vowels = 24 letters. Add 5 tense consonants and 11 compound vowels for 40 in total."));
    B("🧱 "+tx("ব্লকে লেখা","Written in blocks"),tx("প্রতিটি শব্দাংশ একটি বর্গাকার ব্লক: ব্যঞ্জন + স্বর (+ বাচিম)। যেমন ㅎ + ㅏ + ㄴ = 한।","Each syllable is one square block: consonant + vowel (+ final consonant). For example ㅎ + ㅏ + ㄴ = 한."));
    B("🇧🇩 "+tx("বাংলাভাষীদের জন্য টিপস","Tips for Bangla speakers"),tx("• বাংলার মতো কোরিয়ানে মহাপ্রাণ ও অল্পপ্রাণ ধ্বনির পার্থক্য আছে (ㄱ ≈ ক/গ, ㅋ ≈ খ)।\n• ㅓ ও ㅗ আলাদা: ㅓ খোলা 'অ', ㅗ গোল 'ও'।\n• ㅡ ধ্বনিটি নতুন লাগবে — ঠোঁট গোল না করে 'উ' বলুন।\n• নতুন একটি ধ্বনি আছে: জোরালো ㄲ ㄸ ㅃ ㅆ ㅉ।","• Like Bangla, Korean separates aspirated and unaspirated sounds (ㄱ ≈ plain, ㅋ ≈ aspirated).\n• ㅓ and ㅗ are different: ㅓ is an open 'aw', ㅗ is a round 'oh'.\n• ㅡ will feel new: say 'oo' without rounding your lips.\n• One truly new idea: tense consonants ㄲ ㄸ ㅃ ㅆ ㅉ."));
    B("🗺 "+tx("কীভাবে শিখবেন","How to study"),tx("১) স্বর  ২) ব্যঞ্জন  ৩) 'অক্ষর গড়ুন' দিয়ে ব্লক বানান  ৪) বাচিম  ৫) নিয়ম  ৬) কুইজ। প্রতিদিন ১৫ মিনিটেই এক সপ্তাহে পড়তে পারবেন!","1) Vowels  2) Consonants  3) Build blocks  4) Final consonants  5) Rules  6) Quiz. Fifteen minutes a day is enough to read Hangul in about a week!"));
    w.append(btn("kbtn","🅰️ "+tx("স্বর দিয়ে শুরু","Start with vowels"),()=>{location.hash="#/alpha/vow"}))}
  else if(tab==="vow"||tab==="con"){
    if(sel())w.append(letterPanel(sel()));else w.append(h("div","kcnt","👆 "+tx("যেকোনো অক্ষরে চাপুন — উচ্চারণ শুনুন ও বিস্তারিত দেখুন","Tap any letter to hear it and see details")));
    if(tab==="vow"){w.append(h("div","sech",tx("মূল স্বর (১০)","Basic vowels (10)")),letterGrid(AL.V,["#f97316","#ea580c"]),h("div","sech",tx("যৌগিক স্বর (১১)","Compound vowels (11)")),letterGrid(AL.W,["#ec4899","#be185d"]))}
    else w.append(h("div","sech",tx("মূল ব্যঞ্জন (১৪)","Basic consonants (14)")),letterGrid(AL.C,["#3b82f6","#4f46e5"]),h("div","sech",tx("জোরালো ব্যঞ্জন (৫)","Tense consonants (5)")),letterGrid(AL.T,["#7c3aed","#be185d"]))}
  else if(tab==="bat"){
    w.append(h("div","kbx",h("h3","",tx("বাচিম (받침) — শব্দাংশের শেষ ব্যঞ্জন","Final consonants (받침)")),h("div","expl",tx("শেষে বসা অনেক ব্যঞ্জন মাত্র ৭টি ধ্বনিতে পরিণত হয়। নিচের তালিকা দেখুন, শব্দে চাপ দিয়ে শুনুন।","Many final consonants collapse into just 7 sounds. Tap a word to hear it."))));
    AL.B.forEach(row=>{const c=h("div","kbx");c.append(h("h3","",row[0]+"  →  "+(EN?row[2]:row[1])+" ["+row[2]+"]"));
      row[3].forEach(e=>{const x=h("div","xp"),a=h("div","hd"),b=h("div");b.style.flex="1";b.append(h("span","ko",e[0]),h("span","pr","  "+PR(e[0])),h("div","m2",EN?e[2]:e[1]));a.append(b,listenBtn(e[0]));x.append(a);c.append(x)});w.append(c)})}
  else if(tab==="bld"){
    const syl=K.comp(CHO[bC],JUN[bV],bF?JON[bF]:"");
    const box=h("div","kbx det");gset(box,G.alpha);box.append(h("div","bld",syl),h("div","kcnt",CHO[bC]+" + "+JUN[bV]+(bF?" + "+JON[bF]:"")),h("div","pr",PR(syl)));
    const a=h("div","ha");a.style.justifyContent="center";a.append(btn("kbtn sm","🔊",()=>speak(syl,{rate:.7})));box.append(a);w.append(box);
    const row=(title,arr,cur,set,none)=>{w.append(h("div","sech",title));const c=h("div","chp");arr.forEach((x,i)=>{const b=h("button",i===cur?"on":"",x||"∅");b.onclick=()=>{set(i);K.rerender()};c.append(b)});w.append(c)};
    row(tx("১) শুরুর ব্যঞ্জন","1) Initial consonant"),CHO,bC,i=>bC=i);row(tx("২) স্বর","2) Vowel"),JUN,bV,i=>bV=i);row(tx("৩) বাচিম (ঐচ্ছিক)","3) Final (optional)"),JON,bF,i=>bF=i)}
  else if(tab==="rul"){
    AL.R.forEach(r=>{const c=h("div","kbx",h("h3","",T(r[0])),h("div","expl",T(r[1])));
      r[2].forEach(e=>{const x=h("div","xp"),a=h("div","hd"),b=h("div");b.style.flex="1";b.append(h("span","ko",e[0]),h("span","pr","  →  "+e[1]));a.append(b,listenBtn(e[0]));x.append(a);c.append(x)});w.append(c)})}
  else{
    w.append(hero(tx("বর্ণমালা কুইজ","Alphabet quiz"),tx("শুনে ও দেখে অক্ষর চিনুন","Recognize letters by sight and sound"),G.alpha,"📝"));
    const L=[["al:v",tx("স্বর","Vowels"),"🅰️"],["al:c",tx("ব্যঞ্জন","Consonants"),"🔡"],["al:t",tx("সাধারণ/মহাপ্রাণ/জোরালো","Plain · aspirated · tense"),"💨"],["al:b",tx("বাচিম","Final consonants"),"🔚"],["al:s",tx("অক্ষর গঠন","Build syllables"),"🧩"],["",tx("সব মিলিয়ে (১০টি)","Everything mixed (10)"),"🎲"]];
    L.forEach(x=>{const a=x[0]?K.tagAcc(x[0]):null;const b=h("button","lrow");b.append(h("span","n",x[2]),h("b","",x[1]),h("small","",a?Math.round(a.a*100)+"%":""));gset(b,G.alpha);b.onclick=()=>K.quiz({qs:K.genAlpha(x[0],x[0]?8:10),g:G.alpha});w.append(b)})}
  return w}

/* ---------- grammar ---------- */
function vGram(r){const w=h("div","kv"),lv=r[1]&&GR.find(x=>x.id===r[1]),li=parseInt(r[2]);
  if(lv&&li>=1&&li<=lv.L.length)return vLesson(lv,li-1);
  if(lv){w.append(head(T(lv.n),"#/gram"),hero(lv.e+" "+T(lv.n),T(lv.d),lv.c,lv.e));
    const done=nGram(lv.id);w.append(h("div","kcnt",N(done)+"/"+N(lv.L.length)+tx(" পাঠ শেষ"," lessons done")));
    w.append(btn("kbtn","📝 "+tx("লেভেল কুইজ (১০টি)","Level quiz (10 questions)"),()=>K.quiz({qs:K.gramLevel(lv.id,10),g:lv.c})));
    lv.L.forEach((l,i)=>{const dn=PG().done["g:"+lv.id+(i+1)];const a=K.tagAcc("gr:"+lv.id+(i+1));const b=h("button","lrow"+(dn?" dn":""));gset(b,lv.c);b.append(h("span","n",dn?"✓":N(i+1)),h("b","",T(l.t)),h("small","",a?Math.round(a.a*100)+"%":""));b.onclick=()=>{location.hash="#/gram/"+lv.id+"/"+(i+1)};w.append(b)});return w}
  w.append(head(tx("ব্যাকরণ","Grammar"),"#/learn"),hero(tx("কোরিয়ান ব্যাকরণ","Korean grammar"),tx("সহজ ব্যাখ্যা · বাস্তব উদাহরণ · কুইজ","Easy explanations · real examples · quizzes"),G.gram,"📘"));
  GR.forEach(l=>{const b=h("button","mc");gset(b,l.c);b.style.marginBottom="12px";b.style.width="100%";b.append(h("div","gl",l.e),h("b","",T(l.n)),h("small","",T(l.d)),pbar(nGram(l.id)/l.L.length));b.onclick=()=>{location.hash="#/gram/"+l.id};w.append(b)});
  const wr=K.gramWrong();if(wr.length)w.append(btn("kbtn alt","🔁 "+tx("ভুল প্রশ্নগুলো আবার (","Review my mistakes (")+N(wr.length)+")",()=>K.quiz({qs:wr,g:G.gram})));
  return w}
function vLesson(lv,i){const l=lv.L[i],w=h("div","kv"),key="g:"+lv.id+(i+1);gset(w,lv.c);
  w.append(head(T(lv.n)+" · "+N(i+1)+"/"+N(lv.L.length),"#/gram/"+lv.id));
  w.append(hero(T(l.t),T(lv.n),lv.c,lv.e));
  w.append(h("div","kbx",h("h3","","💡 "+tx("সহজ ব্যাখ্যা","Easy explanation")),h("div","expl",T(l.s))),h("div","fm",l.f));
  const ex=h("div","kbx",h("h3","","✍️ "+tx("বাস্তব উদাহরণ","Practical examples")));
  l.x.forEach(e=>{const x=h("div","xp"),a=h("div","hd"),b=h("div");b.style.flex="1";b.append(h("div","k",e[0]),h("div","pr",PR(e[0])),h("div","m1",EN?e[2]:e[1]));a.append(b,listenBtn(e[0]));x.append(a);ex.append(x)});w.append(ex);
  w.append(h("div","tipb","💬 "+T(l.tip)));
  const dn=PG().done[key];
  const r=h("div","krow");r.append(gset(btn("kbtn","📝 "+tx("এই পাঠের কুইজ","Quiz this lesson"),()=>K.quiz({qs:K.gramLesson(lv.id,i),g:lv.c,onDone:()=>{K.PG.done[key]=1;K.saveP()}})),lv.c),
    btn("kbtn alt",dn?"✓ "+tx("শেষ করা হয়েছে","Marked done"):"☐ "+tx("শেষ বলে চিহ্নিত করুন","Mark as done"),()=>{if(dn)delete K.PG.done[key];else K.PG.done[key]=1;K.saveP();K.rerender()}));w.append(r);
  const n=h("div","krow");if(i>0)n.append(btn("kbtn alt sm","‹ "+T(lv.L[i-1].t),()=>{location.hash="#/gram/"+lv.id+"/"+i}));if(i<lv.L.length-1)n.append(btn("kbtn alt sm",T(lv.L[i+1].t)+" ›",()=>{location.hash="#/gram/"+lv.id+"/"+(i+2)}));w.append(n);return w}

/* ---------- speaking ---------- */
let dIdx=0,dCur="";
function drillItems(id){if(id.startsWith("phr:")){const t=PHR.find(x=>x.id===id.slice(4));return t?{n:t.n,c:t.c,p:t.p}:null}const d=DR.find(x=>x.id===id);return d?{n:d.n,c:d.c,p:d.p}:null}
function vSpeak(r){const w=h("div","kv"),sub=r[1];
  if(sub==="drill"&&r[2])return vDrill(r[2]);
  if(sub==="talk"&&r[2]){const s=SC.find(x=>x.id===r[2]);if(s)return vTalk(s)}
  if(sub==="drill"){w.append(head(tx("উচ্চারণ অনুশীলন","Pronunciation practice"),"#/speak"));
    DR.forEach(d=>{const a=K.tagAcc("sp:"+d.id);const b=h("button","lrow");gset(b,d.c);b.append(h("span","n",d.e),h("b","",T(d.n)),h("small","",a?Math.round(a.a*100)+"%":""));b.onclick=()=>{location.hash="#/speak/drill/"+d.id};w.append(b)});
    w.append(h("div","sech",tx("বাক্যাংশ বই থেকে","From the phrasebook")));
    PHR.forEach(t=>{const b=h("button","lrow");gset(b,t.c);b.append(h("span","n",t.e),h("b","",T(t.n)),h("small","",N(t.p.length)));b.onclick=()=>{location.hash="#/speak/drill/phr:"+t.id};w.append(b)});return w}
  if(sub==="talk"){w.append(head(tx("বাস্তব কথোপকথন","Real-life conversation"),"#/speak"),h("div","kcnt",tx("একটি পরিস্থিতি বেছে নিন। পার্টনার কোরিয়ানে কথা বলবে, আপনি উত্তর বলুন।","Pick a situation. Your partner speaks Korean; you reply.")));
    SC.forEach(s=>{const a=K.tagAcc("tk:"+s.id);const b=h("button","lrow");gset(b,s.c);b.append(h("span","n",s.e),h("b","",T(s.t)+" — "+T(s.g)),h("small","",a?Math.round(a.a*100)+"%":""));b.onclick=()=>{location.hash="#/speak/talk/"+s.id};w.append(b)});return w}
  w.append(head(tx("বলা অনুশীলন","Speaking"),"#/learn"),hero(tx("বলা অনুশীলন","Speak Korean"),tx("উচ্চারণ ঠিক করুন, তারপর বাস্তব কথোপকথন","Fix your pronunciation, then try real conversations"),G.speak,"🎤"));
  const g=h("div","kgrid");
  g.append(mc("🗣",tx("উচ্চারণ অনুশীলন","Pronunciation"),tx("শুনুন, বলুন, স্কোর পান","Listen, speak, get a score"),["#ec4899","#be185d"],pSpeak(),"#/speak/drill"),
    mc("🤖",tx("এআই পার্টনার","AI partner"),tx("বাস্তব জীবনের কথোপকথন","Real-life conversations"),["#7c3aed","#be185d"],pSpeak(),"#/speak/talk"));w.append(g);
  w.append(h("div","kcnt","ℹ️ "+tx("পার্টনারটি ইন্টারনেট ছাড়াই চলে: সে বাস্তবসম্মত স্ক্রিপ্ট অনুসরণ করে এবং আপনার উচ্চারণ মিলিয়ে দেখে। এটি লাইভ চ্যাটবট নয়।","The partner works offline: it follows realistic scripts and checks your speech against them. It is not a live chatbot.")));
  if(!K.hasSR)w.append(h("div","kcnt","⚠️ "+K.srErr("unsupported")));
  return w}
function vDrill(id){const d=drillItems(id),w=h("div","kv");if(!d){return h("div","kv",head("?","#/speak/drill"))}
  if(dCur!==id){dCur=id;dIdx=0}
  const items=d.p,it=items[dIdx],ko=it[0];
  w.append(head(T(d.n),"#/speak/drill"));
  const card=h("div","kbx");gset(card,d.c);
  card.append(h("div","kcnt",N(dIdx+1)+" / "+N(items.length)),h("div","big-k",ko),h("div","pr",PR(ko)),h("div","m1",EN?it[2]:it[1]));
  card.querySelector(".pr").style.textAlign="center";card.lastChild.style.textAlign="center";
  const a=h("div","qa");a.append(btn("","🔊 "+tx("শুনুন","Listen"),()=>speak(ko,{rate:.85})),btn("alt","🐢 "+tx("ধীরে","Slow"),()=>speak(ko,{rate:.55})));gset(a,d.c);card.append(a);
  const mic=h("button","mic","🎤");mic.setAttribute("aria-label",tx("বলুন","Speak"));const res=h("div","");
  let rc=null;const tag="sp:"+id;
  mic.onclick=()=>{if(!K.hasSR){res.replaceChildren(h("div","kcnt",K.srErr("unsupported")),h("div","krow",btn("kbtn","✅ "+tx("ঠিকঠাক বলেছি","I said it well"),()=>{K.record("speaking",tag,true);toast("👍")}),btn("kbtn alt","🔁 "+tx("আবার চেষ্টা","Need more practice"),()=>{K.record("speaking",tag,false)})));return}
    if(rc){try{rc.stop()}catch(e){}return}
    mic.classList.add("on");res.replaceChildren(h("div","kcnt","🎤 "+tx("শুনছি… বলুন","Listening… speak now")));
    rc=K.listen((err,alts)=>{rc=null;mic.classList.remove("on");if(err){res.replaceChildren(h("div","kcnt",K.srErr(err)));return}
      const b=K.bestSim(alts,ko),sc=Math.round(b.s*100),st=K.stars(sc);K.record("speaking",tag,sc>=70);
      const o=h("div","kbx");o.append(h("div","stars","⭐".repeat(st)+"☆".repeat(3-st)),h("div","scn",N(sc)+"%"),h("div","kcnt",tx("আপনি বলেছেন: ","You said: ")+b.t));
      const wd=h("div","");wd.style.textAlign="center";K.wordDiff(b.t,ko).forEach(x=>wd.append(h("span","wd "+x.c,x.w)));o.append(wd);
      o.append(h("div","kcnt",sc>=90?tx("চমৎকার! 🎉","Excellent! 🎉"):sc>=70?tx("ভালো! আরেকটু স্পষ্ট করুন।","Good! Make it a little clearer."):tx("ধীরে শুনে আবার বলুন — 🐢 চাপুন।","Listen slowly with 🐢, then try again.")));res.replaceChildren(o)})};
  const mh=h("div","kcnt",tx("মাইক চেপে বলুন","Tap the mic and say it"));mh.style.textAlign="center";
  card.append(mic,mh,res);w.append(card);
  const n=h("div","krow");n.append(btn("kbtn alt","‹",()=>{dIdx=(dIdx-1+items.length)%items.length;K.rerender()}),btn("kbtn alt",tx("পরেরটি ›","Next ›"),()=>{dIdx=(dIdx+1)%items.length;K.rerender()}));w.append(n);
  w.append(h("div","kcnt",tx("সবুজ = সঠিক · হলুদ = প্রায় · লাল = আবার বলুন","Green = good · Orange = close · Red = try again")));return w}

function vTalk(s){const w=h("div","kv");gset(w,s.c);w.append(head(s.e+" "+T(s.t),"#/speak/talk"));
  w.append(h("div","kcnt","🎯 "+T(s.g)));
  const chat=h("div","chat"),panel=h("div",""),sum=h("div","");w.append(chat,panel,sum);
  let i=0,scores=[],hint=false;const tag="tk:"+s.id;
  const bub=(cls,ko,tr,extra)=>{const b=h("div","bb "+cls,h("div","k",ko));if(tr)b.append(h("div","t",tr));if(cls==="ai"){const m=btn("mini","🔊",()=>speak(ko));b.append(m)}if(extra)b.append(extra);chat.append(b);b.scrollIntoView({block:"nearest",behavior:"smooth"});return b};
  const ai=(line,cb)=>{bub("ai",line[0],EN?line[2]:line[1]);speak(line[0],{rate:.85,end:cb})};
  function finish(){panel.replaceChildren();const avg=scores.length?Math.round(scores.reduce((a,b)=>a+b,0)/scores.length):null;
    const b=h("div","kbx det");b.append(h("div","scn","🎉"),h("h3","",tx("কথোপকথন শেষ!","Conversation complete!")),h("p","",avg==null?tx("আপনি বোতামে চেপে উত্তর দিয়েছেন। মাইক দিয়ে বললে স্কোর পাবেন!","You answered by tapping. Use the mic to get a speaking score!"):tx("গড় উচ্চারণ স্কোর: ","Average speaking score: ")+N(avg)+"%"));
    const r=h("div","krow");r.append(btn("kbtn",tx("আবার করুন","Try again"),()=>K.rerender()),btn("kbtn alt",tx("অন্য পরিস্থিতি","Other situations"),()=>{location.hash="#/speak/talk"}));b.append(r);sum.replaceChildren(b);b.scrollIntoView({block:"nearest",behavior:"smooth"})}
  function reply(text,sc,tapped){bub("me",text,null,sc!=null?h("div","t","🎯 "+N(sc)+"%"):null);i++;
    setTimeout(()=>{if(i<s.T.length){ai(s.T[i].a);draw()}else{ai(s.z);finish()}},500)}
  function attempt(alts){const t=s.T[i];let best={s:0,t:"",o:null};t.u.forEach(o=>{const b=K.bestSim(alts,o[0]);if(b.s>best.s)best={s:b.s,t:b.t,o}});
    if(best.s<.45){hint=true;bub("ai","죄송해요, 다시 한번 말씀해 주세요.",tx("দুঃখিত, আরেকবার বলুন।","Sorry, could you say that again?"));draw();return}
    const sc=Math.round(best.s*100);scores.push(sc);K.record("speaking",tag,sc>=60);reply(best.t||best.o[0],sc)}
  function draw(){panel.replaceChildren();const t=s.T[i];if(!t)return;
    panel.append(h("div","sech","💬 "+tx("আপনার পালা — এর মধ্যে একটি বলুন:","Your turn — say one of these:")));
    const sg=h("div","sug");t.u.forEach(o=>{const b=h("button",hint?"hit":"");b.append(h("div","k",o[0]),h("small","",PR(o[0])),h("small","",EN?o[2]:o[1]));
      const l=h("span","pill","🔊");l.style.marginTop="4px";l.style.display="inline-block";l.onclick=e=>{e.stopPropagation();speak(o[0])};b.append(l);
      b.onclick=()=>{K.activity();reply(o[0],null)};sg.append(b)});panel.append(sg);
    const mic=h("button","mic","🎤");let rc=null;
    mic.onclick=()=>{if(rc){try{rc.stop()}catch(e){}return}
      mic.classList.add("on");rc=K.listen((err,alts)=>{rc=null;mic.classList.remove("on");if(err){toast(K.srErr(err));return}attempt(alts)})};
    const ki=h("div","kin"),inp=h("input");inp.placeholder=tx("অথবা কোরিয়ানে লিখুন…","Or type in Korean…");inp.lang="ko";const go=btn("kbtn sm","➤",()=>{const v=inp.value.trim();if(v){inp.value="";attempt([v])}});inp.onkeydown=e=>{if(e.key==="Enter")go.click()};ki.append(inp,go);
    const mh=h("div","kcnt",K.hasSR?tx("মাইক চেপে বলুন","Tap the mic and speak"):K.srErr("unsupported"));mh.style.textAlign="center";panel.append(mic,mh,ki)}
  ai(s.T[0].a);draw();return w}

/* ---------- listening ---------- */
function vListen(){const w=h("div","kv");w.append(head(tx("শোনা অনুশীলন","Listening"),"#/learn"),hero(tx("শুনে বুঝুন","Train your ear"),tx("যত খুশি আবার শুনুন, ধীরেও শুনুন","Replay as often as you like, even slowly"),G.listen,"🎧"));
  if(!K.hasVoice())w.append(h("div","kcnt","⚠️ "+tx("এই ব্রাউজারে শোনানোর সুবিধা নেই।","This browser cannot play speech.")));
  else if(!K.voiceOk())w.append(h("div","kcnt","ℹ️ "+tx("কোরিয়ান কণ্ঠ না পেলে ফোনের Text-to-speech সেটিংসে কোরিয়ান ইনস্টল করুন।","If you hear no Korean voice, install Korean in your phone's Text-to-speech settings.")));
  const L=[["phr","🗣",["বাক্যের অর্থ","Phrase meanings"],["শুনে অর্থ বাছুন","Hear it, pick the meaning"],8],["rec","👂",["কী শুনলাম?","What did I hear?"],["শুনে কোরিয়ান বাক্য বাছুন","Hear it, pick the sentence"],8],["num","🔢",["সংখ্যা ও দাম","Numbers & prices"],["চীনা-উৎস ও খাঁটি সংখ্যা","Sino and native numbers"],8],["time","⏰",["সময়","Telling time"],["কয়টা বাজে?","What time is it?"],8],["dlg","💬",["সংলাপ","Dialogues"],["ছোট কথোপকথন বুঝুন","Understand short conversations"],6],["mix","🎲",["সব মিলিয়ে","Mixed"],["চারটি ধরন একসাথে","All types together"],10]];
  L.forEach(x=>{const a=K.tagAcc("li:"+x[0]);const b=h("button","lrow");gset(b,G.listen);b.append(h("span","n",x[1]),h("div","",h("b","",T(x[2])),h("br"),h("small","",T(x[3]))),h("small","",a?Math.round(a.a*100)+"%":""));b.firstChild.nextSibling.style.flex="1";b.onclick=()=>K.quiz({qs:K.genListen(x[0],x[4]),g:G.listen});w.append(b)});
  w.append(h("div","sech",tx("সংলাপ শুনুন ও পড়ুন","Listen to and read dialogues")));
  DL.forEach(d=>{const dt=document.createElement("details");dt.className="kbx";const sm=document.createElement("summary");sm.textContent=d.e+" "+T(d.t);sm.style.cursor="pointer";sm.style.fontWeight="600";dt.append(sm);
    dt.append(btn("kbtn sm","▶ "+tx("চালান","Play"),()=>K.speakSeq(d.lines.map(l=>l[0]),.85)));
    d.lines.forEach((l,k)=>dt.append(h("div","dlg",h("div","k",(k%2?"B: ":"A: ")+l[0]),h("div","pr",PR(l[0])),h("div","",EN?l[2]:l[1]))));w.append(dt)});
  return w}

/* ---------- reading ---------- */
const LV=[["","",""],["লেভেল ১ · শুরু","Level 1 · Beginner"],["লেভেল ২ · প্রাথমিক","Level 2 · Elementary"],["লেভেল ৩ · মধ্যম","Level 3 · Intermediate"]];
let rP=null,rT=false;
function vRead(r){const w=h("div","kv"),p=r[1]&&RD.find(x=>x.id===r[1]);
  if(p){const lvc=[[0],["#22c55e","#047857"],["#f59e0b","#d97706"],["#ef4444","#9f1239"]][p.lv];
    if(rP!==p.id){rP=p.id;rT=false}
    w.append(head(T(p.t),"#/read"));const pill=h("span","pill",T(LV[p.lv]));
    w.append(gset(hero(p.e+" "+T(p.t),T(LV[p.lv]),lvc,p.e),lvc));
    const tg=h("div","kc");let sp=p.lv===1;
    const body=h("div","kbx");
    const drawB=()=>{body.replaceChildren();p.s.forEach(s=>{const x=h("div","rs");const k=h("div","rd",s[0]);k.style.cursor="pointer";k.onclick=()=>speak(s[0]);x.append(k);if(sp)x.append(h("div","pr",PR(s[0])));if(rT)x.append(h("div","t",EN?s[2]:s[1]));body.append(x)})};
    const t1=h("button","tb"+(sp?" on":""),"🔤 "+tx("উচ্চারণ","Pronunciation")),t2=h("button","tb","🌐 "+tx("অনুবাদ","Translation"));
    t1.onclick=()=>{sp=!sp;t1.classList.toggle("on",sp);drawB()};t2.onclick=()=>{rT=!rT;t2.classList.toggle("on",rT);drawB()};if(rT)t2.classList.add("on");
    const t3=h("button","tb","🔊 "+tx("সব পড়ে শোনান","Read aloud"));t3.onclick=()=>K.speakSeq(p.s.map(s=>s[0]),.8);
    [t1,t2,t3].forEach(b=>gset(b,lvc));tg.append(t1,t2,t3);w.append(tg,body);drawB();
    w.append(h("div","sech",tx("নতুন শব্দ","Vocabulary")));const vc=h("div","voc");p.v.forEach(v=>{const s=h("span","",h("b","",v[0]),EN?v[2]:v[1]);s.style.cursor="pointer";s.onclick=()=>speak(v[0]);vc.append(s)});w.append(vc);
    w.append(h("div","krow",gset(btn("kbtn","📝 "+tx("বোঝার কুইজ","Comprehension quiz"),()=>K.quiz({qs:K.passQs(p),g:lvc,onDone:()=>{K.PG.done["r:"+p.id]=1;K.saveP()}})),lvc)));return w}
  w.append(head(tx("পড়া অনুশীলন","Reading"),"#/learn"),hero(tx("পড়ে বুঝুন","Read & understand"),tx("শব্দ থেকে অনুচ্ছেদ — ধাপে ধাপে","From words to passages, step by step"),G.read,"📖"));
  w.append(h("div","sech",tx("শব্দ পড়ার অনুশীলন","Word reading drills")));
  const a=h("div","krow");a.append(gset(btn("kbtn","🔎 "+tx("শব্দের অর্থ","Word meanings"),()=>K.quiz({qs:K.genRead("wrd",10),g:G.read})),G.read),gset(btn("kbtn alt","🔤 "+tx("উচ্চারণ চেনা","Read the sound"),()=>K.quiz({qs:K.genRead("pro",10),g:G.read})),G.read));w.append(a);
  w.append(h("div","sech",tx("ছোট অনুচ্ছেদ","Short passages")));
  [1,2,3].forEach(lv=>{w.append(h("div","kcnt","▸ "+T(LV[lv])));RD.filter(p=>p.lv===lv).forEach(p=>{const dn=PG().done["r:"+p.id];const b=h("button","lrow"+(dn?" dn":""));b.className+=" lv"+lv;b.append(h("span","n",dn?"✓":p.e),h("b","",T(p.t)));b.onclick=()=>{location.hash="#/read/"+p.id};w.append(b)})});return w}

/* ---------- dashboard ---------- */
function ring(p,txt,sub){const R=46,C=2*Math.PI*R;const s=document.createElementNS("http://www.w3.org/2000/svg","svg");s.setAttribute("width","110");s.setAttribute("height","110");s.setAttribute("viewBox","0 0 110 110");
  s.innerHTML='<defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f59e0b"/><stop offset="1" stop-color="#ec4899"/></linearGradient></defs><circle cx="55" cy="55" r="46" fill="none" style="stroke:var(--chip)" stroke-width="11"/><circle cx="55" cy="55" r="46" fill="none" stroke="url(#rg)" stroke-width="11" stroke-linecap="round" stroke-dasharray="'+C+'" stroke-dashoffset="'+C*(1-Math.min(1,p))+'"/>';
  const d=h("div","ring");d.append(s,h("div","rn",h("div","",txt,h("small","",sub))));return d}
function vProg(){const w=h("div","kv"),P=PG(),d=CC(),g=P.goal,st=K.streak();
  w.append(hero(tx("আমার অগ্রগতি","My progress"),tx("লক্ষ্য, দক্ষতা ও দুর্বল জায়গা এক নজরে","Goals, skills and weak spots at a glance"),G.prog,"📊"));
  const a=h("div","kbx"),rg=h("div","rg");rg.append(ring(d.n/g,N(Math.min(d.n,g))+"/"+N(g),tx("আজকের লক্ষ্য","today")));
  const rt=h("div","");rt.style.flex="1";rt.append(h("h3","","🎯 "+tx("প্রতিদিনের লক্ষ্য","Daily goal")),h("div","kcnt",tx("প্রতিদিন কয়টি অনুশীলন?","Exercises per day?")));
  const gp=h("div","gp");[10,20,30,50].forEach(v=>{const b=h("button",v===g?"on":"",N(v));b.onclick=()=>{K.PG.goal=v;K.saveP();K.rerender()};gp.append(b)});rt.append(gp);rg.append(rt);a.append(rg);
  const mins=Math.round((d.s||0)/60);a.append(h("div","stt",h("div","",h("b","","🔥 "+N(st)),h("small","",tx("দিনের ধারা","day streak"))),h("div","",h("b","","⭐ "+N(P.xp)),h("small","XP","XP")),h("div","",h("b","","⏱ "+N(mins)),h("small","",tx("মিনিট আজ","min today")))));w.append(a);
  w.append(h("div","krow",btn("kbtn alt sm","⏰ "+tx("রিমাইন্ডার ও উইজেট সেট করুন","Set reminders & widget"),()=>K.reminders()),btn("kbtn alt sm","⚡ "+tx("দ্রুত অনুশীলন","Quick practice"),()=>{location.hash="#/widget"})));
  const rc=recommend();const rb=h("button","lrow");gset(rb,["#7c5cfc","#ec4899"]);rb.append(h("span","n",rc.e),h("b","",tx("প্রস্তাবিত: ","Recommended: ")+rc.t));rb.onclick=rc.f;w.append(rb);
  /* last 7 days */
  const wk=h("div","kbx",h("h3","","📅 "+tx("গত ৭ দিন","Last 7 days"))),bars=h("div","wk");const days=[];for(let i=6;i>=0;i--){const x=new Date();x.setDate(x.getDate()-i);days.push(x)}
  const mx=Math.max(g,...days.map(x=>(P.days[x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0")]||{n:0}).n));
  days.forEach((x,i)=>{const k=x.getFullYear()+"-"+String(x.getMonth()+1).padStart(2,"0")+"-"+String(x.getDate()).padStart(2,"0"),n=(P.days[k]||{n:0}).n;const c=h("div",i===6?"t":""),s=h("s");s.style.height=Math.max(3,n/mx*80)+"px";c.append(h("span","",n?N(n):""),s,h("span","",x.toLocaleDateString(EN?"en-US":"bn-BD",{weekday:"short"})));bars.append(c)});wk.append(bars);w.append(wk);
  /* skills */
  const sk=h("div","kbx",h("h3","","🧠 "+tx("দক্ষতা অনুযায়ী ফলাফল","Skill-wise performance")));
  Object.keys(K.SKN).forEach(k=>{const s=P.skills[k]||{n:0,c:0},acc=s.n?s.c/s.n:0;const row=h("div","br");gset(row,K.SKC[k]);const tr=h("div","tr"),f=h("s");f.style.width=Math.round(acc*100)+"%";tr.append(f);row.append(h("div","lb2",T(K.SKN[k])),tr,h("div","v",s.n?N(Math.round(acc*100))+"%":"—"));sk.append(row,h("div","kcnt",N(s.n)+tx("টি প্রশ্ন/চেষ্টা"," attempts")))});w.append(sk);
  /* weak */
  const wc=h("div","kbx",h("h3","","🎯 "+tx("দুর্বল জায়গা","Weak areas"))),ws=weak();
  if(!ws.length)wc.append(h("div","kcnt",tx("এখনও দুর্বল জায়গা ধরা পড়েনি। প্রতিটি বিষয়ে অন্তত ৪টি প্রশ্ন করুন — তারপর এখানে দেখাবে কোথায় বেশি ভুল হচ্ছে।","No weak areas yet. Answer at least 4 questions in a topic and the lowest-scoring ones will show up here.")));
  ws.forEach(x=>{const r=h("div","wkk",h("b","",K.tagLabel(x.tag)),h("span","bad",N(Math.round(x.a*100))+"%"),btn("kbtn sm",tx("অনুশীলন","Practice"),()=>K.practice(x.tag)));wc.append(r)});
  const wr=K.gramWrong();if(wr.length)wc.append(btn("kbtn alt sm","🔁 "+tx("ভুল ব্যাকরণ প্রশ্ন আবার (","Review grammar mistakes (")+N(wr.length)+")",()=>K.quiz({qs:wr,g:G.gram})));w.append(wc);
  /* course progress */
  const cp=h("div","kbx",h("h3","","🗺 "+tx("কোর্সের অগ্রগতি","Course progress")));
  const line=(l,n,t,g)=>{const row=h("div","br");gset(row,g);const tr=h("div","tr"),f=h("s");f.style.width=Math.round(n/t*100)+"%";tr.append(f);row.append(h("div","lb2",l),tr,h("div","v",N(n)+"/"+N(t)));cp.append(row)};
  line(tx("বর্ণমালা","Alphabet"),nAlpha(),A_TOT(),G.alpha);GR.forEach(l=>line(T(l.n),nGram(l.id),l.L.length,l.c));line(tx("পড়া","Passages"),nRead(),RD.length,G.read);w.append(cp);
  return w}

/* ---------- router + nav ---------- */
K.ring=ring;K.recommend=recommend;
const VIEWS={widget:()=>K.vWidget(),phr:vPhr,learn:vLearn,alpha:vAlpha,gram:vGram,speak:vSpeak,listen:vListen,read:vRead,prog:vProg};
const NAVMAP={widget:"prog",tr:"tr",phr:"phr",learn:"learn",alpha:"learn",gram:"learn",speak:"learn",listen:"learn",read:"learn",prog:"prog"};
const nav=h("nav","nav");nav.setAttribute("aria-label","Main");
[["tr","🌐",["অনুবাদ","Translate"]],["phr","💬",["বাক্যাংশ","Phrases"]],["learn","🎓",["শিখুন","Learn"]],["prog","📊",["অগ্রগতি","Progress"]]].forEach(n=>{const b=h("button","nv",h("i","",n[1]),T(n[2]));b.dataset.v=n[0];b.onclick=()=>{location.hash="#/"+n[0]};nav.append(b)});
document.body.append(nav);
function render(keep){const r=R(),v=VIEWS[r[0]]?r[0]:"tr";K.stopSpeech();
  vTr.hidden=v!=="tr";vw.hidden=v==="tr";
  nav.querySelectorAll(".nv").forEach(b=>b.classList.toggle("on",b.dataset.v===NAVMAP[v]));
  const y=window.scrollY;
  if(v!=="tr")vw.replaceChildren(VIEWS[v](r));
  window.scrollTo(0,keep?y:0)}
K.rerender=()=>render(true);
window.addEventListener("hashchange",()=>render(false));
render(false);
/* study time (approximate) */
setInterval(()=>{if(document.hidden)return;const v=R()[0];if(!v||v==="tr"||v==="phr"||v==="prog"||v==="widget")return;K.dayRec(K.today()).s+=15;K.saveP()},15000);
})();
