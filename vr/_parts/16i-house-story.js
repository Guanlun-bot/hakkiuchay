// {% raw %}
/* ================= 許宅的故事：五章、主線、節日，和兩三個人碰面時說的話 =================
   Everything said here is in the back office (vr.yml: stories), one entry to a story, written as it is read:
     許總管：話        somebody speaks          （……）   what happens            ~小標   a new part
     @回答            what 頭家 may say or do; the lines under it, until the next ~ or [ ], are what comes of it
     [條件] … []       only when the condition holds
   gate: words with a space between; all of them must hold
     after:a,b        those are over (a scene of 16c–16h, or a story here); a|b either; a=1 with that answer
     not:a            once a is over this one is passed over          pick:a=1,2   the answer given in a
     slot:dawn,…  dow:6,7  date:2027-02-05 (or 01-01, or from..to)  rain  alone (nobody else about)  adult (neither boy about)
   key    ch.<人>.<n>  頭家 with each of the ten, a chapter a day      nt m sc ft   the nights, the eight long lines, the house together, the feast days:
          asked for from the talk menu of `who`, told on a darkened screen (storyOpen)
          p t go fl    two or three of them talking where they stand (they walk up to each other; 16a's stage)
   HS     what this browser remembers: done {key: when}, pick {key: 1,2,3}, day {key: day}. ?scene=story : no waiting, nothing saved */
const HS_LS='hkStory1', HS_TEST=DR_TEST==='story';
const HS=(()=>{ let s=null; if(!HS_TEST) try{ s=JSON.parse(localStorage.getItem(HS_LS)||'null'); }catch{} return Object.assign({done:{},pick:{},heard:{},said:{}},s||{}); })();
const hsSave=()=>{ if(!HS_TEST) try{ localStorage.setItem(HS_LS,JSON.stringify(HS)); }catch{} };
const STORIES=(Array.isArray(VRD.stories)?VRD.stories:[]).filter(s=>s&&s.key&&s.body).map(s=>({key:String(s.key),title:String(s.title||''),who:String(s.who||'').split(/\s+/).filter(Boolean),gate:String(s.gate||'').split(/\s+/).filter(Boolean),body:String(s.body)})), STORY_OF=Object.fromEntries(STORIES.map(s=>[s.key,s]));
const hsWhen=k=>HS.done[k]||DR.done[k]||0, hsPick=k=>String(HS.pick[k]??DR.pick[k]??'');
const hsHas=(e)=>e.split('|').some(t=>{ const [k,v]=t.split('='); return !!hsWhen(k)&&(v===undefined||hsPick(k)===v); });
// one word of a gate: true, false, or 'gone' (it can never be told any more)
function gateOne(g,S){ const i=g.indexOf(':'), w=i<0?g:g.slice(0,i), a=i<0?'':g.slice(i+1), T=taipeiNow();
  if(w==='after') return a.split(',').every(hsHas); if(w==='not') return hsHas(a)?'gone':true;
  if(w==='pick'){ const [k,v]=a.split('='); return !hsWhen(k)?false:v.split(',').includes(hsPick(k))?true:'gone'; }
  if(w==='slot') return a.split(',').includes(slotOf(T.min)); if(w==='dow') return a.split(',').includes(String(T.dow)); if(w==='rain') return raining();
  if(w==='date'){ const [p,q]=a.split('..'), d=p.length===5?T.day.slice(5):T.day; return d>=p&&d<=(q||p); }
  if(w==='alone'||w==='adult') return !Object.values(NPC).some(n=>!S.who.includes(n.id)&&n.g.visible&&!n.lie&&(w==='alone'||n.kid)&&S.who.some(id=>Math.hypot(n.x-NPC[id].x,n.z-NPC[id].z)<(w==='alone'?4.5:7)));
  return true; }
function gateOf(S){ let ok=true; for(const g of S.gate){ const r=gateOne(g,S); if(r==='gone') return 'gone'; if(!r) ok=false; } return ok; }
// ================= what each of them has to tell now
const CHAPTERS={}, ASKED=[], CHATS=[];
for(const s of STORIES){ const k=s.key.split('.')[0]; if(k==='ch') (CHAPTERS[s.who[0]]=CHAPTERS[s.who[0]]||[]).push(s); else if(['nt','m','sc','ft'].includes(k)) ASKED.push(s); else CHATS.push(s); }
const hsToday=t=>!!t&&!HS_TEST&&dayKey(t)===dayKey(Date.now());
// a chapter a day from each; the long lines go on the day after the part before; a feast comes round every year
function chapterOf(id){ const L=CHAPTERS[id]||[]; if(L.some(s=>hsToday(HS.done[s.key]))) return null; for(const s of L){ if(HS.done[s.key]) continue; const g=gateOf(s); if(g==='gone') continue; return g?s:null; } return null; }
function askedDue(s){ const t=HS.done[s.key]; if(t&&!(s.key.startsWith('ft.')&&Date.now()-t>200*864e5)) return false; if(gateOf(s)!==true) return false; const p=s.key.split('.'); return s.key.startsWith('m.')?!ASKED.some(o=>o.key.startsWith('m.'+p[1]+'.')&&hsToday(HS.done[o.key])):true; }
const storiesOf=id=>[...ASKED.filter(s=>s.who[0]===id&&askedDue(s)).sort((a,b)=>b.key.startsWith('ft')-a.key.startsWith('ft')).slice(0,2),chapterOf(id)].filter(Boolean);
{ const t0=window.__dTop; window.__dTop=(id,top)=>{ t0(id,top); if(NPC[id].ext) return; top.unshift(...storiesOf(id).map(s=>['〈'+s.title+'〉',()=>storyOpen(s.key),NT('st.tag')])); }; }
// ================= the telling: the house goes dark, the words come one at a time, and 頭家 answers
const stEl=dEl('dstory'); stEl.className='inked'; let TELLING=null;
{ const css=document.createElement('style'); css.textContent=`
#dstory{position:fixed;inset:0;display:none;z-index:45;background:rgba(var(--ink-c),.975);color:var(--hud-ink);font-family:"Noto Serif TC","Songti TC",serif;cursor:pointer}
#dstory .t{width:min(720px,86vw);height:100%;margin:0 auto;box-sizing:border-box;padding:9vh 0 72px;display:flex;flex-direction:column}
#dstory h2{flex:none;margin:0 0 20px;font-size:calc(26px*var(--ui));font-weight:600;letter-spacing:.08em}
#dstory .w{flex:1;overflow:auto;scrollbar-width:thin}
#dstory .w p{margin:0 0 .75em;font-size:calc(20px*var(--ui));line-height:1.75;opacity:.62}
#dstory .w p.n{color:var(--hud-soft);font-size:calc(17px*var(--ui))}
#dstory .w p.h{letter-spacing:.1em;margin-top:1.4em}
#dstory .w p.on{opacity:1}
#dstory .w b{margin-right:14px}
#dstory .c{flex:none;margin-top:14px;cursor:default}
#dstory .c button{display:flex;gap:12px;align-items:baseline;width:100%;text-align:left;font:calc(18px*var(--ui))/1.6 "Noto Serif TC","Songti TC",serif;color:var(--hud-ink);background:transparent;border:0;border-top:1px solid var(--hud-rule);padding:10px 12px;cursor:pointer}
#dstory .c button:hover,#dstory .c button:focus-visible{background:var(--hud-on);color:var(--hud-on-ink);outline:0}
#dstory kbd{font:13px "Noto Serif TC",serif;border:1px solid var(--hud-rule);border-radius:3px;padding:0 7px;color:inherit}
#dstory .k{position:absolute;left:0;right:0;bottom:24px;text-align:center;font-size:14px;color:var(--hud-soft)}
#dstory .k span{margin:0 12px}
#dstory .k kbd{margin-right:7px}
@media(prefers-reduced-motion:no-preference){#dstory .w p.on{animation:dst .35s ease-out}@keyframes dst{from{opacity:0}to{opacity:1}}}`; document.head.append(css); }
const fillYou=t=>t.replace(/\{稱呼\}/g,titleFill().稱呼);
// the words cut into steps: {n: what happens} {h: a new part} {who,t} {ask:[{t, L:[…]}]}
function storyParse(body){ const out=[]; let to=out, ask=null, skip=false; for(const raw of body.split('\n')){ const l=raw.trim(); if(!l) continue;
    const c=/^\[(.*)\]$/.exec(l); if(c){ const m=/^(.+?)(!?=)(.+)$/.exec(c[1]); skip=!!m&&(m[3].split(',').includes(hsPick(m[1]))!==(m[2]==='=')); ask=null; to=out; continue; }
    if(l[0]==='~'){ skip=false; ask=null; to=out; out.push({h:l.slice(1)}); continue; } if(skip) continue;
    if(l[0]==='@'){ if(!ask){ ask=[]; out.push({ask}); } const o={t:fillYou(l.slice(1)),L:[]}; ask.push(o); to=o.L; continue; }
    const m=/^([^：「」（）]{1,8})：(.+)$/.exec(l); to.push(m?{who:m[1],t:fillYou(m[2])}:{n:fillYou(l)}); } return out; }
window.__storyOn=()=>!!TELLING;
function storyOpen(key){ const s=STORY_OF[key]; if(!s||TELLING) return; convEnd(); if(document.pointerLockElement===canvas) document.exitPointerLock(); ME.path=[]; keys.clear(); closeChoices();
  TELLING={s,L:storyParse(s.body),i:0,pick:0,asks:null}; stEl.innerHTML=`<div class="t" role="dialog" aria-label="${esc(s.title)}"><h2>${esc(s.title)}</h2><div class="w" aria-live="polite"></div><div class="c"></div></div><div class="k">${keyRow(['E','Esc'],'st.bar')}</div>`; stEl.style.display='block'; stEl.querySelector('.c').onclick=e=>e.stopPropagation(); storyNext(); }
function storyNext(){ const T=TELLING; if(!T||T.asks) return; const x=T.L[T.i++], w=stEl.querySelector('.w'); if(!x) return storyClose(true);
  if(x.ask){ T.asks=x.ask; const c=stEl.querySelector('.c'); c.innerHTML=''; x.ask.forEach((o,i)=>{ const b=document.createElement('button'); b.type='button'; b.innerHTML=`<kbd>${i+1}</kbd><span>${esc(o.t)}</span>`; b.onclick=()=>storyPick(i); c.append(b); }); w.scrollTop=w.scrollHeight; return; }
  w.querySelectorAll('.on').forEach(e=>e.classList.remove('on')); const p=document.createElement('p'); p.className='on'+(x.n?' n':x.h?' h':''); p.innerHTML=x.who?`<b>${esc(x.who===NT('st.boss')?youName():x.who)}</b>${esc(x.t)}`:esc(x.n?x.n.replace(/^（(.*)）$/,'$1'):x.h); w.append(p); w.scrollTop=w.scrollHeight; if(x.h) storyNext(); }
function storyPick(i){ const T=TELLING, o=T&&T.asks&&T.asks[i]; if(!o) return; T.asks=null; T.pick=i+1; stEl.querySelector('.c').innerHTML=''; const said=/^「(.*)」$/.exec(o.t); T.L.splice(T.i,0,said?{who:NT('st.boss'),t:said[1]}:{n:o.t},...o.L); storyNext(); }
function storyClose(over){ const T=TELLING; TELLING=null; stEl.style.display='none'; if(!T||!over) return; const k=T.s.key, id=T.s.who[0]; HS.done[k]=Date.now(); if(T.pick) HS.pick[k]=T.pick; hsSave(); if(NPC[id]) trust(id,1);
  // 來哥's fourth chapter is the hymn book going home: the scene that asks the same is over with it (16f)
  if(k==='ch.shui.4'&&!DR.done.back){ DR.done.back=Date.now(); DR.pick.back=['b','a','c'][T.pick-1]; drSave(); } }
stEl.addEventListener('click',()=>storyNext());
addEventListener('keydown',e=>{ if(!TELLING||e.key==='Tab'&&TELLING.asks||/^F\d/.test(e.key)||e.ctrlKey||e.metaKey||e.altKey) return; e.stopImmediatePropagation(); const k=e.key.toLowerCase(), b=k==='enter'||k===' '; if(b&&document.activeElement&&stEl.contains(document.activeElement)&&document.activeElement.tagName==='BUTTON') return; e.preventDefault(); if(e.repeat) return;
  if(k==='escape') storyClose(false); else if(/^[1-9]$/.test(k)) storyPick(+k-1); else if(k==='e'||b) storyNext(); },true);
// ================= 心事簿: who has something to say; and a word at the edge of the screen when you pass them
{ const d0=bookDraw; bookDraw=()=>{ d0(); const L=NPCS.filter(d=>!d.ext).flatMap(d=>storiesOf(d.id).map(s=>[d.id,s])), g=dBook.querySelector('.g'); if(!g||!L.length) return;
    g.insertAdjacentHTML('afterbegin',`<h3>${esc(NT('st.book'))}</h3>${L.map(([id,s])=>{ const w=NPC[id].g.visible&&whereIs(id); return `<div class="n">〈${esc(s.title)}〉<small>${esc(npcName(id)+(w?'　'+w.工作區:''))}</small></div>`; }).join('')}<div style="height:16px"></div>`); }; }
let hsT=0, hsChat=0; const hsRest=HS_TEST?6e3:150e3;
function hsHint(){ if(ST||DU||window.__dTalking()||mealState().phase==='eat') return; for(const d of NPCS){ const n=NPC[d.id]; if(d.ext||!n||!n.g.visible||n.lie||n.look||mDist(n)>5) continue; const s=storiesOf(d.id)[0]; if(!s||HS.said[s.key]) continue; HS.said[s.key]=1; hsSave(); note(NT('st.hint').replace('{名}',npcName(d.id)),5200); return; } }
// ================= two or three of them, where they stand
const chatFree=n=>canAct(n)&&!n.pose&&!n.seated&&!(n.sSi>=0)&&!standsStill(n)&&!n.meal0&&!n.carry&&!n.pushing&&performance.now()>n.talk;
// everybody who can be fetched: the first stays, the others come up to within an arm or two
function chatSpots(who){ const L=who.map(id=>NPC[id]); for(const A of L){ const B=L.filter(n=>n!==A), P=[]; const a0=Math.atan2(B[0].x-A.x,B[0].z-A.z);
    for(let i=0;i<B.length;i++){ let got=null; for(const j of [0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]){ const a=a0+j+(i?1.05:0), p={x:A.x+Math.sin(a)*1.05,z:A.z+Math.cos(a)*1.05}; if(!walkable(p.x,p.z)||npcZone(p)!==npcZone(A)||P.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.8)||Math.hypot(ME.x-p.x,ME.z-p.z)<.7) continue; got=p; break; } if(!got) break; P.push(got); }
    if(P.length===B.length) return {A,set:Object.fromEntries([[A.id,[P2(A.x,A.z),B[0]]],...B.map((n,i)=>[n.id,[P[i],A]])]),at:P2(A.x,A.z)}; } return null; }
function* chatRun(s){ const S=ST, L=storyParse(s.body), name=Object.fromEntries(s.who.map(id=>[npcName(id),id])); S.total=L.length; for(const id of s.who) npcFace(NPC[id],NPC[s.who.find(o=>o!==id)]);
  for(const x of L){ if(x.h) continue; const ids=x.who?x.who.split('、').map(w=>name[w]).filter(Boolean):[], id=ids[0], t=x.who?x.t:x.n, ms=x.who?speakMs(t):Math.max(1500,700+t.length*110); if(x.who&&!id) continue;
    for(const c of s.who) NPC[c].lookAt=id&&c!==id?id:null; if(id){ const n=NPC[id], to=s.who.find(o=>o!==id); n.lookAt=to; for(const q of ids) NPC[q].mouth=performance.now()+ms-350; if(/！/.test(t)) n.face='smile'; else if(/^……/.test(t)) n.face='hold'; else n.face=null; if(Math.random()<.4) gest(n,/！/.test(t)&&!n.kid?'point':'nod',1500,1,to); }
    S.line={id:id||'',name:id?ids.map(npcName).join('、'):'',t,c:0,at:id?null:S.C.at,until:performance.now()+ms}; if(S.log.push(S.line)>2) S.log.shift(); yield ms+260; } yield 700; }
function chatTick(){ const now=performance.now(); if(now<hsChat) return; hsChat=now+5000; if(ST||DU||window.__dTalking()||panel.classList.contains('open')||mealState().phase||(ME.seat>=0&&String(SEATS[ME.seat].kind).startsWith('cine'))||(DR_TEST&&!HS_TEST)) return; const M=nextMeal(), m=taipeiNow().min; if(M.at>m&&M.at-m<4) return;
  const near=new Set(Object.values(NPC).filter(n=>!n.ext&&mDist(n)<20&&chatFree(n)).map(n=>n.id)); if(near.size<2) return;
  const L=CHATS.filter(s=>s.who.every(id=>near.has(id))&&!(HS.heard[s.key]&&Date.now()-HS.heard[s.key]<6*864e5)&&s.who.some(id=>mDist(NPC[id])<11)&&s.who.every(a=>s.who.every(b=>Math.hypot(NPC[a].x-NPC[b].x,NPC[a].z-NPC[b].z)<12))&&!s.who.some(a=>s.who.some(b=>a<b&&riftOf(a,b)))&&gateOf(s)===true); if(!L.length) return;
  // what has not been heard comes first, and of that what belongs to this hour or to what has happened
  const w=s=>(HS.heard[s.key]?0:4)+(s.gate.length?2:0)+(s.who.length>2?1:0)+Math.random()*2.5; const s=L.map(s=>[w(s),s]).sort((a,b)=>b[0]-a[0])[0][1], P=chatSpots(s.who); if(!P) return;
  const C={daily:1,chat:s.key,cast:s.who,at:P.at,clear:6.5,faint:12,set:P.set,run:()=>chatRun(s),end(){}}; ST={k:'chat',C,ph:'set',t0:now,log:[],heard:0,n:0,wait:null,ready:{},called:true,t1:now}; for(const id of C.cast){ castTake(NPC[id]); const [p,f]=C.set[id]; ST.ready[id]=walkTo(id,p,f,1.15); } }
// a talk is over (16a calls this in place of its own ending)
window.__chatDone=(S,unseen)=>{ const k=S.C.chat; if(!unseen&&S.heard){ HS.heard[k]=Date.now(); HS.done[k]=HS.done[k]||Date.now(); hsSave(); } hsChat=performance.now()+hsRest*(.7+Math.random()*.6); sceneFree(); };
{ const d0=window.__dDaily; window.__dDaily=dt=>{ d0(dt); if(!window.__entered||TELLING) return; const now=performance.now(); if(now>hsT){ hsT=now+2500; hsHint(); } chatTick(); }; }
// the short old lines between two (16-talk.js) are kept for those who have nothing longer to say just now
if(HS_TEST) window.__hs={HS,DR,STORIES,storyOpen,storiesOf,gateOf,storyParse,chatTick,get ST(){ return ST; }};
// {% endraw %}
