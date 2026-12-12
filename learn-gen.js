/* Korean 1.1 — question generators */
(function(){
"use strict";
const K=window.KL,{T,tx,shuffle,pick,rnd,EN}=K;
const uniq=(arr,key)=>{const s=new Set(),o=[];arr.forEach(x=>{const k=key(x);if(!s.has(k)){s.add(k);o.push(x)}});return o};
/* build a 4-option question: correct + distractors (all distinct by text) */
function mk(correct,pool,n){const t=x=>T(x);const ds=uniq(shuffle(pool).filter(x=>t(x)!==t(correct)),t).slice(0,n||3);const o=shuffle([correct,...ds]);return{o,c:o.findIndex(x=>t(x)===t(correct))}}

/* ---------- alphabet ---------- */
const CH=CHO,JU=JUN,JO=JON;
const comp=(c,v,f)=>String.fromCharCode(0xac00+(CH.indexOf(c)*21+JU.indexOf(v))*28+(f?JO.indexOf(f):0));
K.comp=comp;
const snd=l=>[l[1],l[2]];
function genAlpha(tag,n){const A=window.AL,out=[];
  const tags=tag?[tag]:["al:v","al:c","al:t","al:b","al:s"];
  for(let i=0;i<n;i++){const t=tags[i%tags.length];let q;
    if(t==="al:v"||t==="al:c"){const L=t==="al:v"?A.V.concat(A.W):A.C;const l=L[rnd(L.length)];
      if(Math.random()<.5){const m=mk(snd(l),L.map(snd));q={p:["এই বর্ণের উচ্চারণ কোনটি?","How is this letter pronounced?"],k:l[0],o:m.o,c:m.c,e:[l[0]+" = "+l[1]+" ("+l[2]+") · "+l[5],l[0]+" = "+l[2]+" · "+l[5]+" ("+l[7]+")"]}}
      else{const syl=t==="al:v"?l[8]:l[8];const m=mk(l[0],L.map(x=>x[0]));q={p:["যা শুনলেন তার বর্ণ কোনটি?","Which letter do you hear in this sound?"],a:syl,o:m.o,c:m.c,ko:true,e:["শব্দটি "+syl+" — এতে "+l[0]+" আছে।","The sound is "+syl+", which contains "+l[0]+"."]}}}
    else if(t==="al:t"){const tr=[["ㄱ","ㅋ","ㄲ"],["ㄷ","ㅌ","ㄸ"],["ㅂ","ㅍ","ㅃ"],["ㅈ","ㅊ","ㅉ"]][rnd(4)],ci=rnd(3),vw=["ㅏ","ㅗ","ㅜ"][rnd(3)];const s=comp(tr[ci],vw);
      q={p:["শুনুন — শুরুতে কোন ব্যঞ্জন?","Listen — which initial consonant?"],a:s,o:tr.slice(),c:ci,ko:true,e:[s+" = "+tr[ci]+" + "+vw+" (সাধারণ · মহাপ্রাণ · জোরালো = "+tr.join(" · ")+")",s+" = "+tr[ci]+" + "+vw+" (plain · aspirated · tense = "+tr.join(" · ")+")"]}}
    else if(t==="al:b"){const rows=A.B,row=rows[rnd(rows.length)],ex=row[3][rnd(row[3].length)];const m=mk([row[1],row[2]],rows.map(r=>[r[1],r[2]]),3);
      q={p:["এই শব্দের শেষ ধ্বনি (বাচিম) কী?","What is the final sound of this word?"],k:ex[0],o:m.o,c:m.c,e:[ex[0]+" ("+ex[1]+") → শেষ ধ্বনি "+row[1]+" · বাচিম "+row[0],ex[0]+" ("+ex[2]+") → final sound "+row[2]+" · letters "+row[0]]}}
    else{const c=["ㄱ","ㄴ","ㄷ","ㅁ","ㅂ","ㅅ","ㅈ","ㅎ"][rnd(8)],v=["ㅏ","ㅓ","ㅗ","ㅜ","ㅣ","ㅡ"][rnd(6)],f=["","ㄴ","ㅁ","ㅂ","ㄹ"][rnd(5)];const ans=comp(c,v,f);
      const pool=[comp(c,v,f===""?"ㄴ":""),comp(c,["ㅏ","ㅓ","ㅗ","ㅜ","ㅣ","ㅡ"].filter(x=>x!==v)[rnd(5)],f),comp(["ㄱ","ㄴ","ㄷ","ㅁ","ㅂ","ㅅ","ㅈ","ㅎ"].filter(x=>x!==c)[rnd(7)],v,f),comp(c,v,f==="ㅁ"?"ㅂ":"ㅁ")];
      const m=mk(ans,pool);q={p:[c+" + "+v+(f?" + "+f:"")+" = ?",c+" + "+v+(f?" + "+f:"")+" = ?"],o:m.o,c:m.c,ko:true,e:[c+" + "+v+(f?" + "+f:"")+" = "+ans,c+" + "+v+(f?" + "+f:"")+" = "+ans]}}
    q.tag=t;q.sk="alphabet";out.push(q)}
  return out}

/* ---------- grammar ---------- */
const GQ={};
function gramAll(){const out=[];window.GR.forEach(lv=>lv.L.forEach((ls,li)=>ls.q.forEach((q,k)=>{const id="g"+lv.id+(li+1)+"-"+k;const o={id,p:[q[0],q[1]],o:q[2],c:q[3],e:[q[4],q[5]],tag:"gr:"+lv.id+(li+1),sk:"grammar"};GQ[id]=o;out.push(o)})));return out}
const GALL=gramAll();
K.gramLesson=(lv,li)=>GALL.filter(q=>q.tag==="gr:"+lv+(li+1));
K.gramLevel=(lv,n)=>pick(GALL.filter(q=>q.tag.startsWith("gr:"+lv)),n||10);
K.gramWrong=()=>Object.keys(K.PG.wrong).map(id=>GQ[id]).filter(Boolean);
K.gramTag=t=>GALL.filter(q=>q.tag===t);

/* ---------- listening ---------- */
const SD=["","일","이","삼","사","오","육","칠","팔","구"];
function sinoSm(n){let s="";const th=Math.floor(n/1000),hu=Math.floor(n%1000/100),te=Math.floor(n%100/10),on=n%10;
  if(th)s+=(th===1?"":SD[th])+"천";if(hu)s+=(hu===1?"":SD[hu])+"백";if(te)s+=(te===1?"":SD[te])+"십";if(on)s+=SD[on];return s}
const sino=K.sino=n=>{if(n===0)return"영";const m=Math.floor(n/10000),r=n%10000;return(m?(m===1?"":sinoSm(m))+"만":"")+sinoSm(r)};
const NT=["","열","스물","서른","마흔","쉰","예순","일흔","여든","아흔"],NU=["","하나","둘","셋","넷","다섯","여섯","일곱","여덟","아홉"];
const native=K.native=n=>NT[Math.floor(n/10)]+NU[n%10];
const HR=["","한","두","세","네","다섯","여섯","일곱","여덟","아홉","열","열한","열두"];
const fmt=n=>n.toLocaleString("en-US");
function numOpts(n,f){const c=new Set([n]);const s=String(n);
  if(s.length===2)c.add(Number(s[1]+s[0]));c.add(n+1);c.add(n>1?n-1:n+2);c.add(n+10);c.add(n>10?n-10:n+20);c.add(n*10>200?n+5:n*10);
  const l=shuffle([...c].filter(x=>x>0&&x!==n)).slice(0,3);return mk(f(n),l.concat(n).map(f))}
function phrasesAll(){const o=[];window.PHR.forEach(t=>t.p.forEach(p=>o.push(p)));return o}
function genListen(mode,n,topic){const out=[];const P=topic?window.PHR.find(t=>t.id===topic).p:phrasesAll(),PA=phrasesAll();
  const md=mode||"mix";const modes=md==="mix"?["phr","rec","num","time"]:[md];
  for(let i=0;i<n;i++){const m=modes[i%modes.length];let q;
    if(m==="dlg"){const d=window.DL[i%window.DL.length];const qq=d.q[rnd(d.q.length)];q={p:[qq[0],qq[1]],o:qq[2],c:qq[3],dlg:d.lines,noauto:false,tag:"li:dlg",e:null};out.push(Object.assign(q,{sk:"listening"}));continue}
    if(m==="phr"){const p=P[rnd(P.length)];const idx=EN?2:1;const mm=mk(p[idx],PA.map(x=>x[idx]));q={p:["শুনুন — এর অর্থ কী?","Listen — what does it mean?"],a:p[0],o:mm.o,c:mm.c,rv:p,tag:"li:phr"}}
    else if(m==="rec"){const p=P[rnd(P.length)];const mm=mk(p[0],PA.filter(x=>Math.abs(x[0].length-p[0].length)<8).map(x=>x[0]));q={p:["আপনি কোনটি শুনলেন?","Which sentence did you hear?"],a:p[0],o:mm.o,c:mm.c,ko:true,rv:p,tag:"li:rec"}}
    else if(m==="num"){const t=rnd(3);
      if(t===0){const v=1+rnd(99),mm=numOpts(v,x=>String(x));q={p:["সংখ্যাটি কত? (চীনা-উৎস)","What number is it? (Sino-Korean)"],a:sino(v),o:mm.o,c:mm.c,e:[sino(v)+" = "+v,sino(v)+" = "+v],tag:"li:num"}}
      else if(t===1){const v=(1+rnd(60))*500,mm=numOpts(v,x=>fmt(x)+"원");q={p:["দামটি কত?","What is the price?"],a:sino(v)+" 원",o:mm.o,c:mm.c,e:[sino(v)+" 원 = "+fmt(v)+"원",sino(v)+" 원 = "+fmt(v)+" won"],tag:"li:num"}}
      else{const v=1+rnd(60),mm=numOpts(v,x=>String(x));q={p:["বয়স/সংখ্যা কত? (খাঁটি কোরিয়ান)","What number is it? (native Korean)"],a:native(v),o:mm.o,c:mm.c,e:[native(v)+" = "+v,native(v)+" = "+v],tag:"li:num"}}}
    else{const hr=1+rnd(12),mi=[0,10,15,20,30,40,45,50][rnd(8)];const f=(a,b)=>a+":"+String(b).padStart(2,"0");
      const sp=hr+"시"===""?"":HR[hr]+" 시"+(mi?" "+sino(mi)+" 분":"");const pool=[f(hr%12+1,mi),f(hr,mi===30?10:30),f(hr>1?hr-1:12,mi),f(hr,(mi+20)%60),f(hr%12+1,(mi+10)%60)];const mm=mk(f(hr,mi),pool);
      q={p:["কয়টা বাজে?","What time is it?"],a:sp,o:mm.o,c:mm.c,e:[sp+" = "+f(hr,mi),sp+" = "+f(hr,mi)],tag:"li:time"}}
    q.sk="listening";out.push(q)}
  return out}
K.genListen=genListen;
K.genAlpha=genAlpha;

/* ---------- reading (words from the built-in dictionary) ---------- */
function wordPool(){if(wordPool.c)return wordPool.c;return wordPool.c=DB.filter(r=>/^[가-힣]{1,4}$/.test(r[0])&&r[2].length<22&&r[3].length<28&&!/[;,]/.test(r[3]))}
function genRead(mode,n){const W=wordPool(),out=[];const md=mode||"mix";
  for(let i=0;i<n;i++){const m=md==="mix"?(i%2?"pro":"wrd"):md;const r=W[rnd(W.length)];let q;
    if(m==="wrd"){const mm=mk(EN?r[3]:r[2],W.map(x=>EN?x[3]:x[2]));q={p:["এই শব্দের অর্থ কী?","What does this word mean?"],k:r[0],o:mm.o,c:mm.c,rv:[r[0],r[2],r[3]],tag:"re:wrd"}}
    else{const f=x=>EN?K.rom(x[0]):x[1];const mm=mk(f(r),W.map(f));q={p:["শব্দটি কীভাবে পড়বেন?","How do you read this word?"],k:r[0],o:mm.o,c:mm.c,rv:[r[0],r[2],r[3]],tag:"re:pro"}}
    q.sk="reading";out.push(q)}
  return out}
K.genRead=genRead;
K.passQs=p=>p.q.map(q=>({p:[q[0],q[1]],o:q[2],c:q[3],tag:"re:pas",sk:"reading"}));

/* ---------- tag labels + practice launcher ---------- */
const TL={"al:v":["স্বরবর্ণ","Vowels"],"al:c":["ব্যঞ্জনবর্ণ","Consonants"],"al:t":["সাধারণ/মহাপ্রাণ/জোরালো","Plain vs tense consonants"],"al:b":["বাচিম (শেষ ধ্বনি)","Final consonants"],"al:s":["অক্ষর গঠন","Building syllables"],
"li:phr":["বাক্যের অর্থ শোনা","Hearing meanings"],"li:rec":["কী শুনলাম চেনা","Recognizing sentences"],"li:num":["সংখ্যা শোনা","Hearing numbers"],"li:time":["সময় শোনা","Hearing the time"],"li:dlg":["সংলাপ বোঝা","Dialogue comprehension"],
"re:wrd":["শব্দের অর্থ পড়া","Word meanings"],"re:pro":["শব্দের উচ্চারণ পড়া","Reading pronunciation"],"re:pas":["অনুচ্ছেদ বোঝা","Passage comprehension"]};
K.tagLabel=t=>{if(TL[t])return T(TL[t]);
  if(t.startsWith("gr:")){const lv=window.GR.find(x=>x.id===t[3]);const l=lv&&lv.L[parseInt(t.slice(4))-1];return l?T(lv.n)+" · "+T(l.t):t}
  if(t.startsWith("sp:")){const id=t.slice(3);const d=window.DR.find(x=>x.id===id);if(d)return T(d.n);const p=window.PHR.find(x=>"phr:"+x.id===id);return p?T(p.n):t}
  if(t.startsWith("tk:")){const s=window.SC.find(x=>x.id===t.slice(3));return s?T(s.t):t}return t};
K.practice=t=>{const g=K.SKC[K.skillOf(t)];const sk=K.skillOf(t);
  if(t.startsWith("al:"))return K.quiz({title:t,qs:genAlpha(t,8),g});
  if(t.startsWith("gr:")){const qs=K.gramTag(t);return K.quiz({title:t,qs:qs.length?qs:K.gramLevel(t[3],8),g,onDone:()=>{K.PG.done[t.replace("gr:","g:")]=1;K.saveP()}})}
  if(t.startsWith("li:"))return K.quiz({title:t,qs:genListen(t.slice(3),8),g});
  if(t.startsWith("re:"))return K.quiz({title:t,qs:genRead(t==="re:pas"?"mix":t.slice(3),8),g});
  if(t.startsWith("sp:"))location.hash="#/speak/drill/"+t.slice(3);
  else if(t.startsWith("tk:"))location.hash="#/speak/talk/"+t.slice(3)};
})();
