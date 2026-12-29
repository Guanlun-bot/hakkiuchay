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
          asked for from the talk menu of `who`, told face to face (storyOpen); （……） is never shown, only acted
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
for(const s of STORIES){ const k=s.key.split('.')[0]; if(k==='ch') (CHAPTERS[s.who[0]]=CHAPTERS[s.who[0]]||[]).push(s); else if(['nt','m','sc','ft'].includes(k)) ASKED.push(s); else if(s.who.length>1&&s.who.every(id=>NPC[id])) CHATS.push(s); }
const hsToday=t=>!!t&&!HS_TEST&&dayKey(t)===dayKey(Date.now());
// a chapter a day from each; the long lines go on the day after the part before; a feast comes round every year
function chapterOf(id){ const L=CHAPTERS[id]||[]; if(L.some(s=>hsToday(HS.done[s.key]))) return null; for(const s of L){ if(HS.done[s.key]) continue; const g=gateOf(s); if(g==='gone') continue; return g?s:null; } return null; }
function askedDue(s){ const t=HS.done[s.key]; if(t&&!(s.key.startsWith('ft.')&&Date.now()-t>200*864e5)) return false; if(gateOf(s)!==true) return false; const p=s.key.split('.'); return s.key.startsWith('m.')?!ASKED.some(o=>o.key.startsWith('m.'+p[1]+'.')&&hsToday(HS.done[o.key])):true; }
const storiesOf=id=>[...ASKED.filter(s=>s.who[0]===id&&askedDue(s)).sort((a,b)=>b.key.startsWith('ft')-a.key.startsWith('ft')).slice(0,2),chapterOf(id)].filter(Boolean);
const toldOf=id=>STORIES.filter(x=>x.who[0]===id&&/^(ch|nt|m|sc|ft)\./.test(x.key)&&HS.done[x.key]).sort((x,y)=>HS.done[y.key]-HS.done[x.key]);
function toldMenu(id,at){ const L=toldOf(id), pg=L.slice(at,at+6).map(x=>['〈'+(x.title||NT('st.tag'))+'〉',()=>storyOpen(x.key,true)]); if(L.length>at+6) pg.push([NT('tk.more'),()=>toldMenu(id,at+6)]); pg.push([NT('ui.back'),()=>talkMenu(id)]); npcChoices(id,pg); }
{ const t0=window.__dTop; window.__dTop=(id,top)=>{ t0(id,top); if(NPC[id].ext) return; top.unshift(...storiesOf(id).map(s=>['〈'+s.title+'〉',()=>storyOpen(s.key),NT('st.tag')])); if(toldOf(id).length) top.push([NT('st.again'),()=>toldMenu(id,0)]); }; }
// ================= the telling: they say it to 頭家's face. Those who speak come and stand before you, you look at whoever is speaking, and only
// what is said is on the screen; what happens (（……）) is never written out: it is a pause, a gesture, or the screen going dark for "the day after"
const stEl=dEl('dstory'); stEl.className='inked'; let TELLING=null;
{ const css=document.createElement('style'); css.textContent=`
#dstory{position:fixed;inset:0;display:none;z-index:45;color:var(--hud-ink);font-family:"Noto Serif TC","Songti TC","PMingLiU",serif;text-shadow:var(--ink-sh);cursor:pointer}
#dstory .dark{position:absolute;inset:0;background:#0b0908;opacity:0;transition:opacity .32s;pointer-events:none}
#dstory.out .dark{opacity:1}
#dstory .b{position:absolute;left:0;right:0;bottom:0;padding:110px max(5vw,20px) calc(18px*var(--ui));background:linear-gradient(to top,rgba(var(--ink-c),.96) 0,rgba(var(--ink-c),.9) 45%,rgba(var(--ink-c),.52) 72%,rgba(var(--ink-c),0))}
#dstory .l{font-size:calc(21px*var(--ui));line-height:1.65;min-height:1.65em;max-width:min(1100px,100%)}
#dstory .l b{margin-right:16px}
#dstory .k{margin-top:8px;min-height:1.5em;font-size:calc(14px*var(--ui));color:var(--hud-soft);display:flex;gap:24px;flex-wrap:wrap}
#dstory kbd{font:calc(14px*var(--ui)) "Noto Serif TC",serif;color:var(--ink-edge);margin-right:7px}
#dstory .c{position:absolute;right:0;bottom:calc(118px*var(--ui));width:min(calc(480px*var(--ui)),86vw);max-height:56vh;overflow:auto;scrollbar-width:thin;box-sizing:border-box;padding:40px max(2vw,16px) 40px 60px;cursor:default;background:linear-gradient(to left,rgba(var(--ink-c),.88),rgba(var(--ink-c),.76) 66%,rgba(var(--ink-c),0));-webkit-mask-image:linear-gradient(transparent,#000 38px,#000 calc(100% - 38px),transparent);mask-image:linear-gradient(transparent,#000 38px,#000 calc(100% - 38px),transparent)}
#dstory .c:empty{display:none}
#dstory .c button{display:flex;align-items:baseline;gap:10px;width:100%;text-align:left;font:calc(17px*var(--ui))/1.6 "Noto Serif TC","Songti TC",serif;padding:7px 12px 7px 14px;background:transparent;color:var(--hud-ink);border:0;border-left:2px solid transparent;text-shadow:inherit;cursor:pointer}
#dstory .c button:hover,#dstory .c button:focus-visible{border-left-color:#c9484e;color:#fff;background:linear-gradient(90deg,rgba(201,72,78,.2),rgba(201,72,78,0));outline:0}
body.telling #hud,body.telling #npcsub,body.telling #npchint,body.telling #npcbox{opacity:0!important;pointer-events:none!important}`; document.head.append(css); }
const fillYou=t=>t.replace(/\{稱呼\}/g,titleFill().稱呼);
// the words cut into steps: {n: what happens} {h: a new part} {who,t} {ask:[{t, L:[…]}]}
function storyParse(body){ const out=[]; let to=out, ask=null, skip=false; for(const raw of body.split('\n')){ const l=raw.trim(); if(!l) continue;
    const c=/^\[(.*)\]$/.exec(l); if(c){ const m=/^(.+?)(!?=)(.+)$/.exec(c[1]); skip=!!m&&(m[3].split(',').includes(hsPick(m[1]))!==(m[2]==='=')); ask=null; to=out; continue; }
    if(l[0]==='~'){ skip=false; ask=null; to=out; out.push({h:l.slice(1)}); continue; } if(skip) continue;
    if(l[0]==='@'){ if(!ask){ ask=[]; out.push({ask}); } const o={t:fillYou(l.slice(1)),L:[]}; ask.push(o); to=o.L; continue; }
    const m=/^([^：「」（）]{1,8})：(.+)$/.exec(l); to.push(m?{who:m[1],t:fillYou(m[2])}:{n:fillYou(l)}); } return out; }
window.__storyOn=()=>!!TELLING;
const stIds=who=>who===NT('st.boss')?[]:who==='大家'?[...TELLING.on]:who.split('、').map(w=>TELLING.name[w]).filter(Boolean);
// places before you: the first straight ahead, the others to either side of them, on whichever side of you there is room
function stSpots(k){ const F=[[0,1.75],[.5,1.95],[-.5,1.95],[.95,2.1],[-.95,2.1],[.27,2.9],[-.27,2.9],[.7,3],[-.7,3],[0,3.6]], z=npcZone(ME); let best=[];
  for(const t of [0,.4,-.4,.8,-.8,1.3,-1.3,1.9,-1.9,2.5,-2.5,3.14]) for(const near of [1,.75]){ const P=[]; for(const [a,d] of F){ if(P.length>=k) break; const y=ME.yaw+t+a, p={x:ME.x-Math.sin(y)*d*near,z:ME.z-Math.cos(y)*d*near}; if(!walkable(p.x,p.z)||npcZone(p)!==z||P.some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.7)||P.length&&!npcClear(P[0].x,P[0].z,p.x,p.z)||Object.values(NPC).some(n=>n.g.visible&&!TELLING.on.has(n.id)&&Math.hypot(n.x-p.x,n.z-p.z)<.5)) continue; P.push(p); } if(P.length>best.length) best=P; if(best.length>=k) return best; } return best; }
// taken from what they were doing; where they were before this is kept, in case they have to be put back
function stTake(id){ const T=TELLING, n=NPC[id]; if(T.on.has(id)||!n) return; T.on.add(id); if(DU&&n.scene) duoEnd(); if(ST&&ST.C.chat) window.__chatDone(ST,true); T.kept[id]=T.kept[id]||{vis:n.g.visible,away:!!n.away,act:n.act,busy:n.busyUntil}; if(n.follow||n.lead) n.follow=n.lead=null; npcRise(n); castTake(n); n.g.visible=true; }
function stGive(id){ const T=TELLING, n=NPC[id], K=T.kept[id]; T.on.delete(id); castFree(n); n.mouth=0; if(K&&!K.vis){ n.g.visible=false; n.away=K.away; n.act=K.act; n.busyUntil=K.busy; } }
const stSpeakers=L=>{ const s=new Set(); for(const x of L){ if(x.h) break; if(x.who) for(const id of stIds(x.who)) s.add(id); } return [...s].slice(0,9); };
// who is in this part, standing in their places; the lead stays where they are if they already stand before you
function stPlace(ids){ const T=TELLING; for(const id of [...T.on]) if(!ids.includes(id)) stGive(id); for(const id of ids) stTake(id); const P=stSpots(ids.length); ids.forEach((id,i)=>{ const n=NPC[id]; if(P[i]) npcPlace(n,P[i]); n.act='idle'; npcFace(n,ME); n.vy=n.yaw; }); const n=NPC[ids[0]]; if(n&&VIEW.mode==='walk'){ talkFace(n); if(ME.targetYaw!=null){ ME.yaw=ME.targetYaw; ME.pitch=ME.targetPitch; ME.targetYaw=null; } } }
// somebody who speaks and is not here yet: they walk up
function stJoin(id){ const T=TELLING; if(T.on.has(id)) return; stTake(id); const n=NPC[id], P=stSpots(T.on.size), free=P.filter(p=>[...T.on].every(o=>o===id||Math.hypot(NPC[o].x-p.x,NPC[o].z-p.z)>.65)), p=free[0]; if(!p) return; if(mDist(n)>9||npcZone(n)!==npcZone(ME)){ npcPlace(n,p); npcFace(n,ME); } else walkTo(id,p,ME,1.5); }
function stDark(fn){ const T=TELLING; T.hold=true; T.auto=0; stEl.classList.add('out'); stEl.querySelector('.l').innerHTML=''; setTimeout(()=>{ if(TELLING!==T) return; fn(); setTimeout(()=>{ if(TELLING!==T) return; stEl.classList.remove('out'); T.hold=false; storyNext(); },260); },340); }
function storyOpen(key,again){ const s=STORY_OF[key]; if(!s||TELLING) return; convEnd(); if(document.pointerLockElement===canvas) document.exitPointerLock(); ME.path=[]; keys.clear(); closeChoices(); subQ.length=0; subUntil=0; npcSub.style.display='none';
  TELLING={s,again:!!again,L:storyParse(s.body),i:0,pick:0,asks:null,on:new Set(),kept:{},name:Object.fromEntries(NPCS.map(d=>[npcName(d.id),d.id])),last:s.who[0],hold:false,auto:0}; document.body.classList.add('telling');
  stEl.innerHTML=`<div class="dark"></div><div class="c"></div><div class="b" role="dialog" aria-label="${esc(s.title)}"><div class="l" aria-live="polite"></div><div class="k">${keyRow(['E','Esc'],'st.bar')}</div></div>`; stEl.classList.remove('out'); stEl.style.display='block'; stEl.querySelector('.c').onclick=e=>e.stopPropagation();
  const T=TELLING, lead=s.who[0], n=NPC[lead], at=T.L.findIndex(x=>!x.h), ids=[lead,...stSpeakers(T.L.slice(at)).filter(id=>id!==lead)]; T.i=Math.max(0,at);
  if(ids.length===1&&!n.pose&&!n.seated&&!(n.sSi>=0)&&!n.lie&&mDist(n)>1&&mDist(n)<2.8){ stTake(lead); npcFace(n,ME); talkFace(n); storyNext(); } else stDark(()=>stPlace(ids)); }
const ST_CUT=/^（?(隔天|第二天|第三天|三天後|幾天|隔幾天|隔了|當天|那天|這天|過了幾|晚上|半夜|深夜|清晨|早上|傍晚|四點|天亮|後來|下午|同一個時間)/;
const ST_DO=[[/搖頭/,'aside'],[/點頭|點了點頭|鞠/,'nod'],[/遞|推給|放在你|交給|倒了|端/,'give'],[/拿起|拿出|收進|收起|接過|抱/,'take'],[/哭|紅了|眼淚|擦臉/,null,'sad'],[/笑/,'laugh','smile'],[/指/,'point'],[/拍/,'pat'],[/低頭|看著|盯/,'stare'],[/縫|摺|寫/,'fold'],[/抖|愣|停|沒有說話|沒有動|沒有回答|很久/,null,'hold']];
// what happens: seen in whoever it is about, never written
function stDo(t){ const T=TELLING, w=Object.keys(T.name).filter(k=>t.includes(k)).sort((a,b)=>t.indexOf(a)-t.indexOf(b))[0], id=w&&T.on.has(T.name[w])?T.name[w]:/^（?你/.test(t)?null:T.last, n=id&&T.on.has(id)&&NPC[id]; if(!n) return; const d=ST_DO.find(([r])=>r.test(t)); if(d){ if(d[1]) gest(n,d[1],1700,1,null); if(d[2]) n.face=d[2]; } }
function storyNext(){ const T=TELLING; if(!T||T.asks||T.hold) return; T.auto=0; const x=T.L[T.i++], l=stEl.querySelector('.l'); if(!x) return storyClose(true);
  if(x.h){ const ids=stSpeakers(T.L.slice(T.i)); return stDark(()=>{ if(ids.length) stPlace(ids); }); }
  if(x.ask){ T.asks=x.ask; const c=stEl.querySelector('.c'); c.innerHTML=''; x.ask.forEach((o,i)=>{ const b=document.createElement('button'); b.type='button'; b.innerHTML=`<kbd>${i+1}</kbd><span>${esc(o.t)}</span>`; b.onclick=()=>storyPick(i); c.append(b); }); for(const id of T.on) NPC[id].lookAt='me'; return; }
  if(x.n){ let w=x.n; const more=()=>T.L[T.i]&&!T.L[T.i].h&&!T.L[T.i].ask; while(T.L[T.i]&&T.L[T.i].n) w+=T.L[T.i++].n; if(!T.L[T.i]){ stDo(w); l.innerHTML=''; T.auto=performance.now()+1500; return; } if(!T.said){ stDo(w); return storyNext(); } if(ST_CUT.test(x.n)&&more()) return stDark(()=>{}); stDo(w); l.innerHTML=''; T.auto=performance.now()+1000; return; }
  T.said=true; const me=x.who===NT('st.boss'), ids=stIds(x.who), t=x.t.replace(/（[^）]*）/g,'')||'……', now=performance.now(); l.innerHTML=`<b>${esc(me?youName():x.who)}</b>${esc(t)}`; const act=/（([^）]*)）/.exec(x.t);
  if(me){ for(const id of T.on){ NPC[id].lookAt='me'; if(!NPC[id].path.length) npcFace(NPC[id],ME); } return; }
  const nx=T.L[T.i], to=nx&&nx.who&&nx.who!==x.who&&nx.who!==NT('st.boss')?stIds(nx.who)[0]:null, id=ids[0]; if(!id) return; for(const q of ids) stJoin(q); T.last=id; const n=NPC[id];
  for(const q of ids){ const m=NPC[q]; m.mouth=now+speakMs(t)-350; m.face=/！/.test(t)?'smile':/^……/.test(t)?'hold':null; } const o=to&&T.on.has(to)?to:null; n.lookAt=o||'me'; if(!n.path.length) npcFace(n,o?{x:(NPC[o].x+ME.x)/2,z:(NPC[o].z+ME.z)/2}:ME); for(const q of T.on) if(!ids.includes(q)) NPC[q].lookAt=id;
  if(act) stDo(act[1]); else if(Math.random()<.45) gest(n,/！/.test(t)&&!n.kid?'point':/？/.test(t)?'hands':'nod',1500,1,null); if(T.on.size>1||mDist(n)>2.6) talkFace(n); }
function storyPick(i){ const T=TELLING, o=T&&T.asks&&T.asks[i]; if(!o) return; T.asks=null; T.pick=i+1; stEl.querySelector('.c').innerHTML=''; const said=/^「(.*)」$/.exec(o.t); T.L.splice(T.i,0,...(said?[{who:NT('st.boss'),t:said[1]}]:[]),...o.L); storyNext(); }
function storyTick(){ const T=TELLING; if(!T) return; const now=performance.now(); for(const id of T.on){ const n=NPC[id]; n.g.visible=true; n.talk=now+600; } if(T.auto&&now>T.auto&&!T.hold) storyNext(); }
function storyClose(over){ const T=TELLING; if(!T) return; for(const id of [...T.on]) stGive(id); TELLING=null; document.body.classList.remove('telling'); stEl.style.display='none'; stEl.innerHTML=''; if(!over) return; const k=T.s.key, id=T.s.who[0], first=!HS.done[k];
  // told again: the answer given last is the one that counts, but the day it was first told stays
  if(first||k.startsWith('ft.')) HS.done[k]=Date.now(); if(T.pick) HS.pick[k]=T.pick; hsSave(); if(NPC[id]&&!T.again) trust(id,1);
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
  for(const x of L){ if(x.h) continue; if(x.n){ yield 900; continue; } const ids=x.who?x.who.split('、').map(w=>name[w]).filter(Boolean):[], id=ids[0], t=x.t.replace(/（[^）]*）/g,'')||'……', ms=speakMs(t); if(!id) continue;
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
{ const d0=window.__dDaily; window.__dDaily=dt=>{ d0(dt); storyTick(); if(!window.__entered||TELLING) return; const now=performance.now(); if(now>hsT){ hsT=now+2500; hsHint(); } try{ chatTick(); }catch(e){ console.error(e); hsChat=now+60e3; if(ST&&ST.C.chat) sceneFree(); } }; }   // one bad story must not stop the house
// the short old lines between two (16-talk.js) are kept for those who have nothing longer to say just now
if(HS_TEST) window.__hs={HS,DR,STORIES,storyOpen,storiesOf,gateOf,storyParse,chatTick,get ST(){ return ST; }};
// {% endraw %}
