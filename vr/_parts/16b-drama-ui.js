// {% raw %}
/* ================= 你和他們：說話、動作、旁聽、心事簿 =================
   The talk: a bar along the foot of the screen with what is said, what you may answer in a column on the right, and under
   their name one line of what you can see of them (no scores). F while facing someone: things to do without a word.
   Near a scene (16a-drama.js): its lines, the clearer the nearer you are. J: 心事簿, what you have on your mind.
   All words are in the back office (npc: ui., tk., hr., nb., do., cue., ask.…). */
{ const css=document.createElement('style'); css.textContent=`
#npcbox,#dact button,#dbar,#dbook{font-family:"Noto Serif TC","Songti TC","PMingLiU",serif;color:var(--hud-ink)}
@keyframes inkin{from{opacity:0}}
/* the words along the foot, on ink that fades out upwards; what you may answer at the right */
#dbar{position:fixed;left:0;right:0;bottom:0;visibility:hidden;opacity:0;transition:opacity .3s,visibility .3s;pointer-events:none;z-index:30;text-shadow:var(--ink-sh);padding:110px max(5vw,20px) calc(18px*var(--ui));background:linear-gradient(to top,rgba(var(--ink-c),.96) 0,rgba(var(--ink-c),.9) 45%,rgba(var(--ink-c),.52) 72%,rgba(var(--ink-c),0))}
#dbar.on{visibility:visible;opacity:1}
#dbar .l{font-size:calc(21px*var(--ui));line-height:1.65;min-height:1.65em;max-width:min(1100px,100%)}
#dbar .l b{margin-right:16px}
#dbar .l.old{opacity:.6;font-size:calc(17px*var(--ui))}
#dbar .l s{text-decoration:none;opacity:.38}
#dbar .k{margin-top:8px;min-height:1.5em;font-size:calc(14px*var(--ui));color:var(--hud-soft);display:flex;gap:24px;flex-wrap:wrap}
#npcbox kbd,#dbar kbd,#dact kbd{font:calc(14px*var(--ui)) "Noto Serif TC",serif;color:var(--ink-edge);margin-right:7px}
#npcbox{position:fixed;right:0;bottom:calc(118px*var(--ui));width:min(calc(440px*var(--ui)),46vw);max-height:56vh;overflow:auto;scrollbar-width:thin;scrollbar-color:#6b6055 transparent;z-index:31;animation:inkin .35s;text-shadow:var(--ink-sh);padding:40px max(2vw,16px) 40px 60px;background:linear-gradient(to left,rgba(var(--ink-c),.88),rgba(var(--ink-c),.76) 66%,rgba(var(--ink-c),0));-webkit-mask-image:linear-gradient(transparent,#000 38px,#000 calc(100% - 38px),transparent);mask-image:linear-gradient(transparent,#000 38px,#000 calc(100% - 38px),transparent)}
#npcbox button{display:flex;align-items:baseline;gap:10px;width:100%;text-align:left;font:calc(17px*var(--ui))/1.6 "Noto Serif TC","Songti TC",serif;padding:7px 12px 7px 14px;background:transparent;color:var(--hud-ink);border:0;border-left:2px solid transparent;text-shadow:inherit;cursor:pointer;transition:border-color .15s,color .15s}
#npcbox button:hover,#npcbox button:focus-visible{border-left-color:#c9484e;color:#fff;background:linear-gradient(90deg,rgba(201,72,78,.2),rgba(201,72,78,0));outline:0}
#npcbox i{font-style:normal;font-size:calc(14px*var(--ui));margin-left:auto;white-space:nowrap;opacity:.75}
#npcbox.songs{bottom:40px;width:max-content;max-width:calc(260px*var(--ui))}   /* a list to choose from while looking at the stage: small, in the corner */
#npcbox.songs button{font-size:calc(14px*var(--ui));line-height:1.5;gap:8px;padding:3px 14px 3px 10px}
#npcbox.songs.pno{max-width:min(calc(560px*var(--ui)),60vw);max-height:78vh}   /* 小穎's pieces: the composer, then the title */
#npcbox em{font-style:normal;flex:none;width:12.5em;opacity:.75}
#npcbox.songs.pno kbd{flex:none;box-sizing:border-box;width:26px;padding-left:0;padding-right:0;text-align:center}
.dcue{position:fixed;display:none;z-index:29;pointer-events:none;color:#fff;background:linear-gradient(90deg,rgba(var(--ink-c),.66),rgba(var(--ink-c),.5) 70%,rgba(var(--ink-c),0));text-shadow:var(--ink-sh);padding:4px 34px 5px 12px;font:calc(15px*var(--ui))/1.55 "Noto Serif TC","Songti TC",serif;max-width:calc(300px*var(--ui));animation:inkin .35s}
.dcue b{font-size:calc(18px*var(--ui));letter-spacing:.06em;display:block}
#dact{position:fixed;left:40%;bottom:32%;transform:translateX(-50%);width:min(720px,92vw);display:none;z-index:31;pointer-events:none;grid-template-columns:auto auto;justify-content:space-between;gap:10px 250px;animation:inkin .35s}
#dact button{pointer-events:auto;justify-self:start;background:linear-gradient(90deg,rgba(var(--ink-c),0),rgba(var(--ink-c),.82) 16%,rgba(var(--ink-c),.82) 84%,rgba(var(--ink-c),0));border:0;text-shadow:var(--ink-sh);font-size:calc(17px*var(--ui));padding:8px 34px;cursor:pointer;white-space:nowrap}
#dact button:nth-child(even){justify-self:end}
#dact button:hover,#dact button:focus-visible{color:#fff;outline:0;text-decoration:underline;text-decoration-color:#c9484e;text-underline-offset:5px}
#npcsub,#npchint{position:fixed;left:50%;transform:translateX(-50%);display:none;pointer-events:none;color:var(--hud-ink);text-shadow:var(--ink-sh);background:linear-gradient(90deg,rgba(var(--ink-c),0),rgba(var(--ink-c),.8) 12%,rgba(var(--ink-c),.8) 88%,rgba(var(--ink-c),0))}
#npcsub{bottom:calc(66px*var(--ui));width:max-content;max-width:min(calc(700px*var(--ui)),86vw);padding:8px 56px;font:calc(17px*var(--ui))/1.65 "Noto Serif TC",serif;z-index:30;animation:inkin .3s}
#npcsub b{margin-right:.7em}
#npchint{bottom:22px;padding:4px 44px;font:calc(15px*var(--ui))/1.6 "Noto Serif TC",serif;z-index:29;white-space:pre}
#dbook{position:fixed;inset:0;display:none;z-index:40;background:rgba(20,16,12,.5);align-items:center;justify-content:center}
#dbook .p{width:min(900px,94vw);height:min(600px,86vh);background:var(--hud-bg);box-shadow:var(--hud-sh);display:grid;grid-template-columns:1fr 1fr;position:relative}
#dbook .g{padding:26px 28px;overflow:auto}
#dbook .g+.g{border-left:1px solid var(--hud-rule)}
#dbook h3{font-size:20px;margin:0 0 14px;letter-spacing:.06em;font-weight:600}
#dbook .n{display:block;width:100%;text-align:left;font:16px/1.65 "Noto Serif TC","Songti TC",serif;color:var(--hud-ink);background:transparent;border:1px solid var(--hud-rule);padding:9px 13px;margin:0 0 9px;cursor:pointer}
#dbook .n.on{border-color:var(--seal);box-shadow:inset 3px 0 0 var(--seal)}
#dbook .n.q{border-style:dashed}
#dbook small{display:block;font-size:13px;color:var(--hud-soft)}
#dbook .r{margin-left:18px;width:1px;height:14px;background:var(--seal);margin-top:-9px}
#dbook .w{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}
#dbook .w button{font:15px "Noto Serif TC","Songti TC",serif;padding:6px 13px;border:1px solid var(--hud-rule);background:transparent;color:var(--hud-ink);cursor:pointer}
#dbook .w button:hover{background:var(--hud-on);color:var(--hud-on-ink)}
#dbook .x{position:absolute;right:10px;top:6px;border:0;background:none;color:var(--hud-soft);font-size:22px;cursor:pointer}
#dbook p{font-size:14px;line-height:1.8;color:var(--hud-soft);margin:8px 0}`; document.head.append(css);
  npcSub.removeAttribute('style'); npcHint.removeAttribute('style'); npcHint.id='npchint'; for(const e of [npcSub,npcHint,npcBox]) e.classList.add('inked'); }
const dEl=(id,cls)=>{ const e=document.createElement('div'); if(id) e.id=id; if(cls) e.className=cls; document.body.append(e); return e; };
const dBar=dEl('dbar'), dCue=dEl('','dcue'), dHear=dEl('','dcue'), dAct=dEl('dact'), dBook=dEl('dbook'); for(const e of [dBar,dCue,dHear,dAct]) e.classList.add('inked');
const nSplit=k=>String(NT(k)).split('|');
const keyRow=(ks,k)=>nSplit(k).map((t,i)=>ks[i]?`<span><kbd>${ks[i]}</kbd>${esc(t)}</span>`:'').join('');
const youName=()=>NT('boss.title');
// ================= the talk
let CONV=null;   // {id, me: you just spoke, idle: when the last words were over, act: the actions are open}
window.__dTalking=()=>!!CONV||!!(window.__storyOn&&window.__storyOn())||dBook.style.display==='flex';
function convStart(id,face){ if(CONV&&CONV.id===id) return; CONV={id,t0:performance.now(),idle:0,x:ME.x,z:ME.z}; dBar.dataset.s=''; dBar.innerHTML=`<div class="l"></div><div class="k"></div>`; document.body.classList.add('dtalk'); if(face) talkFace(NPC[id]); }
// you spoke to them: your eyes go to them, and they stand a little left of the middle, clear of the answers; moving the mouse takes over at once
function talkFace(n){ if(!n||VIEW.mode!=='walk') return; const dx=n.x-ME.x, dz=n.z-ME.z, d=Math.hypot(dx,dz); if(d<.3) return; const half=Math.atan(Math.tan(THREE.MathUtils.degToRad(camera.fov/2))*camera.aspect);
  ME.targetYaw=Math.atan2(-dx,-dz)-Math.atan(.2*Math.tan(half)); ME.targetPitch=Math.max(-.5,Math.min(.4,Math.atan2(n.g.position.y+(n.seated||n.sSi>=0||n.pose?1.0:1.4)*(n.hh||1)-ME.eye,Math.max(.8,d)))); }
// only the keys that do something now: Q once there is something in 心事簿 to ask about, E while they are still speaking
function talkKeys(){ const w=nSplit('tk.bar'), k=dBar.querySelector('.k'), h=[...(CONV.idle||!CONV.said?[]:[['E',NT('tk.next')]]),...(Object.keys(DR.notes).length?[['Q',w[0]]]:[]),['F',w[1]],['J',w[2]],['Esc',w[3]]].map(([a,b])=>`<span><kbd>${a}</kbd>${esc(b)}</span>`).join(''); if(k&&dBar.keys!==h||k&&!k.firstChild) k.innerHTML=dBar.keys=h; }
window.__dWith=()=>CONV&&CONV.id;
function convEnd(){ if(!CONV) return; CONV=null; document.body.classList.remove('dtalk'); closeChoices(); const n=performance.now(); subUntil=Math.min(subUntil,n+400); }
window.__dOpen=id=>{ const n=NPC[id]; if(n&&mDist(n)<4.5&&!n.ext&&!n.scene) convStart(id); };
window.__dLine=(id,text)=>{ if(ST&&ST.ph!=='set'&&NPC[id]&&!NPC[id].scene&&mDist(ST.C.at)<ST.C.faint+2&&!(CONV&&CONV.id===id)) return true;   // a scene is on: small talk around it is not shown
  if(!CONV||(id!==CONV.id&&id!=='me')) return false; const l=dBar.querySelector('.l'); if(l) l.innerHTML=`<b>${esc(id==='me'?youName():npcName(id))}</b>${esc(text)}`; CONV.idle=0; CONV.said=true; return true; };
// what you choose is answered at once: words still waiting to be said are dropped
window.__dPick=()=>{ if(CONV){ subQ.length=0; subUntil=0; } };
window.__dQuiet=()=>{ if(CONV&&!CONV.idle) CONV.idle=performance.now(); };
const npcOnTheWay=n=>n.errand||n.lead||n.lie||(n.act==='walk'&&n.path.length>0&&performance.now()>n.talk);
// E on somebody: in a scene it is walking in on them; in a talk it hurries the line along
window.__dTalk=id=>{ const n=NPC[id]; if(CONV&&CONV.id===id&&CONV.work){ workStep(); return true; } if(ST&&n.scene&&ST.C.chat) window.__chatDone(ST);   // small talk among themselves makes way for you
  if(ST&&n.scene&&ST.C.cast.includes(id)){ if(ST.ph==='play') sceneBreak(); return true; }
  if(DU&&n.scene) duoEnd(); if(CONV&&CONV.id===id){ subUntil=0; return true; } if(!n.ext&&!n.lie&&!n.look) convStart(id,true); return false; };
// the first words: what they saw of you, if they saw you listening; word that has reached them
window.__dGreet=id=>{ if(DR.say[id]){ const t=NT('say.'+DR.say[id]+'.'+id); delete DR.say[id]; drSave(); if(t){ npcSay(id,t); return true; } } for(const k in SCN) if(SCN[k].wit===id&&DR.seen[k]===1&&DR.done[k]){ DR.seen[k]=2; drSave(); askSay('seen.'+k,id,null); return true; } return false; };
// more to talk about, above the everyday things
window.__dTop=(id,top)=>{ if(NPC[id].ext) return; const add=[]; for(const k in NEWS) if(NEWS[k]===id&&DR.miss[k]===1&&NT('news.'+k+'.'+id)) { add.push([NT('tk.news'),()=>{ DR.miss[k]=2; drSave(); npcSay(id,NT('news.'+k+'.'+id)); if(NEWS_GIVE[k]) noteAdd(NEWS_GIVE[k],id); }]); break; }
  if(Object.keys(DR.notes).length) add.push([NT('tk.mine'),()=>askMenu(id,0)]); top.unshift(...add); };
const ASK_AS={}, ASK_DO={};   // the same thing asked under another key (as things stand), and what a choice brings about
const askable=id=>Object.keys(DR.notes).filter(k=>!SECRET.has(k)||NT('ask.'+k+'.'+id)).sort((a,b)=>(NT('ask.'+b+'.'+id)?1:0)-(NT('ask.'+a+'.'+id)?1:0)||DR.notes[b].t-DR.notes[a].t);
function askMenu(id,at){ const L=askable(id), pg=L.slice(at,at+6).map(k=>[NT('n.'+k),()=>askNote(id,k)]); if(L.length>at+6) pg.push([NT('tk.more'),()=>askMenu(id,at+6)]); pg.push([NT('ui.back'),()=>talkMenu(id)]); npcChoices(id,pg); }
function askNote(id,k){ __dPick(); const key=(ASK_AS[k+'.'+id]?ASK_AS[k+'.'+id]():k)+'.'+id, had=DR.know[id]&&DR.know[id][k], from=had&&had.f&&had.f!=='me'?had.f:null; dBook.hold=null;
  if(from&&!had.said){ had.said=1; npcSay(id,NT('heard').replace('{誰}',npcName(from))); }
  if(!NT('ask.'+key)){ sayK(id,'ask.no.'+id); learn(id,k,'me'); return; }
  if(trust(id)<(ASK_NEED[key]||0)){ npcSay(id,NT('ask.lo.'+id)); return; }
  learn(id,k,'me'); askSay('ask.'+key,id,key); }
// what they say, then what you may answer (the tone stands beside it); long silence is an answer too
function askSay(key,id,gk){ npcSay(id,NT(key)); if(gk&&ASK_GIVE[gk]) noteAdd(ASK_GIVE[gk],id); const T=TONES[key]; if(!T) return; const w=nSplit('tk.tone'), W={t:w[0],h:w[1],a:w[2],s:w[3]};
  const L=[...T].map((c,i)=>[NT(key+'.c'+(i+1),0),()=>{ const mine=NT(key+'.c'+(i+1),0); if(c!=='s') npcSay('me',mine.replace(/^「|」$/g,'')); npcSay(id,NT(key+'.c'+(i+1),1)); trust(id,c==='h'?-1:1); if(gk&&ASK_DO[gk+'.'+(i+1)]) ASK_DO[gk+'.'+(i+1)](); if(gk&&ASK_GIVE[gk+'.'+(i+1)]) noteAdd(ASK_GIVE[gk+'.'+(i+1)],id); },W[c]]);
  npcChoices(id,L); if(CONV) CONV.wait=key; }
// ================= things to do without a word
const D_WORK=new Set(['sweep','load','unload','draw','wash','iron','prune','water','prep','stir','noodle','mill','tie','chop','mend2','cook']);
function actList(n){ const L=[]; if(workCan(n)) L.push('join'); else if(D_WORK.has(n.act)) L.push('help'); if(n.kid) L.push('squat'); L.push('tea','nod'); if(!n.pose&&!n.seated&&n.act!=='walk') L.push('walk'); L.push('still','away'); return L.slice(0,6); }
function actOpen(id){ const n=NPC[id]; if(!n||n.scene||n.lie||n.look||n.ext) return; convStart(id); npcFace(n,ME); n.talk=performance.now()+30000; closeChoices(); boxFor=id;
  const L=actList(n).map(k=>[k==='join'?NT('wk.'+id):NT('do.'+k),()=>actDo(id,k)]); npcBox._list=L; CONV.act=L; dAct.innerHTML=''; L.forEach(([t,f],i)=>{ const b=document.createElement('button'); b.type='button'; b.innerHTML=`<kbd>${i+1}</kbd>${esc(t)}`; b.onclick=e=>{ e.stopPropagation(); closeChoices(); f(); }; dAct.append(b); });
  const l=dBar.querySelector('.l'); if(l) l.innerHTML=''; }
function actDo(id,k){ if(k==='join') return workStart(id); const n=NPC[id], day=dayKey(Date.now())+k+id, now=performance.now(), rep=()=>{ const t=NT('do.'+k+'.'+id)||NT('do.nod.'+id); if(t) npcSay(id,t); };
  if(DR.acts.d!==dayKey(Date.now())) DR.acts={d:dayKey(Date.now())}; if(k!=='away'&&!DR.acts[k+id]){ DR.acts[k+id]=1; trust(id,1); }
  n.face=k==='away'?'hold':'smile'; setTimeout(()=>{ if(!n.scene) n.face=null; },6000);
  if(k==='tea'){ objTo('tea','me'); gest(n,'take',2200); setTimeout(()=>{ objTo('tea',id,450); rep(); DOBJ.tea.until=performance.now()+9000; },500); }
  else if(k==='nod'){ gest(n,'nod',1500); rep(); }
  else if(k==='help'){ gest(n,'heavy',3200); setTimeout(rep,900); }
  else if(k==='squat'){ if(!ME.crouch&&ME.seat<0) toggleCrouch(); gest(n,'nod',1300); setTimeout(rep,700); }
  else if(k==='still'){ CONV.still={t:now,x:ME.x,z:ME.z,rep}; n.talk=now+12000; }
  else if(k==='walk'){ const a=n.yaw+(Math.random()<.5?1:-1)*1.3; let p=null; for(let r=9;r>=4&&!p;r-=1) for(let i=0;i<8&&!p;i++){ const b=a+i*.785, q={x:n.x-Math.sin(b)*r,z:n.z-Math.cos(b)*r}; if(walkable(q.x,q.z)&&npcZone(q)!==null) p=q; } if(!p) return rep(); rep(); convEnd(); n.talk=0; doErrand(n,[{to:p,face:()=>ME,dur:3500,on:m=>{ if(mDist(m)<5) trust(id,1); }}]); n.scene0=now; }
  else { gest(n,'aside',2400); rep(); setTimeout(()=>{ if(CONV&&CONV.id===id) convEnd(); },2600); } }
// ================= 心事簿
let nbSel=[];
window.__dNote=()=>{ toast(NT('hr.got'),2600); };
function whenOf(N){ const D=nSplit('nb.day'), d=Math.round((Date.parse(dayKey(Date.now()))-Date.parse(dayKey(N.t)))/864e5); return d<3?D[Math.max(0,d)]:String(D[3]||'').replace('{n}',d); }
function noteSrc(k){ const N=DR.notes[k]; if(k[0]==='q') return NT('nb.you',1); if(!N.w) return NT('nb.you',0); const s=String(NT('nb.when')).replace('{誰}',npcName(N.w)).replace('{日}',whenOf(N)); return N.z?s.replace('{處}',N.z):s.replace(/[，,]?\{處\}/,''); }
function bookOpen(on){ on=on??dBook.style.display!=='flex'; if(!on){ dBook.style.display='none'; return; } convEnd(); nbSel=[]; if(document.pointerLockElement===canvas) document.exitPointerLock(); dBook.style.display='flex'; bookDraw(); }
let bookDraw=function(){ const K=Object.keys(DR.notes).sort((a,b)=>DR.notes[b].t-DR.notes[a].t), card=k=>`<button type="button" class="n${nbSel.includes(k)?' on':''}${k[0]==='q'?' q':''}" data-n="${k}">${esc(NT('n.'+k))}<small>${esc(noteSrc(k))}</small></button>`;
  let r='', about=null; const [a,b]=nbSel; if(!K.length) r=''; else if(!a) r=`<p>${esc(NT('nb.pick'))}</p>`;
  else if(!b){ about=a; r=`<h3>${esc(NT('nb.one'))}</h3><div class="n on">${esc(NT('n.'+a))}</div>`; }
  else { const q=noteLink(a,b); r=(q?`<h3>${esc(NT('nb.link'))}</h3>`:'')+`<div class="n on">${esc(NT('n.'+a))}</div>${q?'<div class="r"></div>':''}<div class="n on">${esc(NT('n.'+b))}</div>`; if(q){ if(!DR.notes[q]){ DR.notes[q]={t:Date.now(),w:'',z:''}; drSave(); } r+=`<div class="r"></div><div class="n q">${esc(NT('n.'+q))}</div>`; about=q; } else r+=`<p>${esc(NT('nb.no'))}</p>`; }
  if(about){ const W=NPCS.filter(d=>!d.ext&&NT('ask.'+about+'.'+d.id)); r+=`<p>${esc(NT('nb.ask'))}</p><div class="w">${W.map(d=>`<button type="button" data-w="${d.id}">${esc(npcName(d.id))}</button>`).join('')}</div><p class="go">${esc(NT('nb.warn'))}</p>`; }
  dBook.innerHTML=`<div class="p" role="dialog" aria-label="${esc(NT('nb.title'))}"><button type="button" class="x" aria-label="Esc">×</button><div class="g"><h3>${esc(NT('nb.title'))}</h3>${K.length?K.map(card).join(''):`<p>${esc(NT('nb.empty'))}</p>`}</div><div class="g">${r}</div></div>`;
  dBook.querySelector('.x').onclick=()=>bookOpen(false); dBook.onclick=e=>{ if(e.target===dBook) bookOpen(false); };
  dBook.querySelectorAll('[data-n]').forEach(e=>e.onclick=()=>{ const k=e.dataset.n; if(nbSel.includes(k)) nbSel=nbSel.filter(x=>x!==k); else nbSel=[...nbSel,k].slice(-2); const s=dBook.querySelector('.g').scrollTop; bookDraw(); dBook.querySelector('.g').scrollTop=s; });
  dBook.querySelectorAll('[data-w]').forEach(e=>e.onclick=()=>{ const id=e.dataset.w, w=NPC[id].g.visible&&whereIs(id); dBook.hold={id,k:about}; const t=String(NT('nb.go',w?0:1)).replace('{名}',npcName(id)).replace('{處}',w?w.工作區:''); if(w&&mDist(NPC[id])<3){ bookOpen(false); convStart(id,true); npcFace(NPC[id],ME); askNote(id,about); return; } dBook.querySelector('.go').textContent=t; }); }
// the old ledger on the top shelf of the 帳房, once you have heard of it
window.__dLedger=()=>{ if(!DR.done[1]) return; const b=document.createElement('p'); b.innerHTML=`<button type="button" id="dOld">${esc(NT('old.btn'))}</button>`; $('#pbody').append(b); b.querySelector('button').onclick=()=>{ const h=String(NT('old.rows')).split('\n').map(x=>x.trim()?`<p style="margin:.2em 0;line-height:2;border-bottom:1px solid var(--rule)">${esc(x)}</p>`:`<p class="meta" style="margin:1.1em 0;line-height:2">${esc(NT('old.gap'))}</p>`).join(''); openPanel(NT('old.title'),h); noteAdd('gap',''); const x=NPC.xu; if(x&&mDist(x)<7&&!x.lie) npcSay('xu',NT('old.after')); setMood('xu','worry'); }; };
// ================= keys (before the others: only while you face someone, talk, listen or read the book)
addEventListener('keydown',e=>{ if(window.__storyOn&&window.__storyOn()) return; if(!window.__entered||e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; const k=e.key.toLowerCase(), eat=()=>{ e.preventDefault(); e.stopImmediatePropagation(); };
  if(dBook.style.display==='flex'){ if(k==='j'||k==='escape'){ eat(); bookOpen(false); } else if(/^[0-9efrq]$/.test(k)) eat(); return; }
  if(panel.classList.contains('open')) return;
  if(k==='j'){ eat(); bookOpen(true); return; }
  if(k==='f'&&(CONV||hintFor)){ const id=CONV?CONV.id:hintFor; if(CONV&&CONV.act&&npcBox._list===CONV.act){ eat(); closeChoices(); CONV.act=null; talkMenu(id); return; } if(!NPC[id].scene&&!NPC[id].ext){ eat(); actOpen(id); } return; }
  if(CONV){ if(k==='escape'){ eat(); convEnd(); } else if(k==='q'){ eat(); if(Object.keys(DR.notes).length) askMenu(CONV.id,0); else toast(NT('tk.none'),2600); } else if(k==='e'&&CONV.work){ eat(); workStep(); } else if(k==='e'&&!hintFor){ eat(); subUntil=0; } return; }
  if(k==='e'&&ST&&ST.ph==='play'&&ST.line&&!hintFor&&mDist(ST.C.at)<ST.C.clear+1){ eat(); sceneBreak(); } },true);
// ================= every frame
const _cv=new THREE.Vector3();
function cueAt(el,n){ const H=n.g.position.y+1.62*(n.hh||1)*(n.pose||n.seated||n.sSi>=0?.78:1); camera.getWorldPosition(_cv); const cx=_cv.x, cz=_cv.z, dx=n.x-cx, dz=n.z-cz, d=Math.hypot(dx,dz)||1; _cv.set(n.x-dz/d*.24,H,n.z+dx/d*.24).project(camera); if(_cv.z>1){ el.style.display='none'; return; }
  const x=Math.max(14,Math.min(innerWidth-300,(_cv.x*.5+.5)*innerWidth)), y=Math.max(60,Math.min(innerHeight*.5,(.5-_cv.y*.5)*innerHeight-22)); el.style.left=x+'px'; el.style.top=y+'px'; el.style.display='block'; }
// a line heard from too far away: some of the words are lost (always the same ones, fewer as you come nearer)
function dimText(t,c){ if(c>.8) return esc(t); let o='', h=7; for(const ch of t){ h=(h*31+ch.charCodeAt(0))%997; o+=/[，。？！、—…「」]/.test(ch)||h/997<c?esc(ch):'<s>⋯</s>'; } return o; }
let dSceneTxt='', saidT=0;
window.__dUi=dt=>{ const now=performance.now(); let bar=false;
  // talking
  if(CONV){ const n=NPC[CONV.id], busy=panel.classList.contains('open'); if(!n||n.lie||n.look||n.scene||mDist(n)>4.2||busy||!n.g.visible) convEnd();
    else { bar=true; talkKeys(); n.talk=Math.max(n.talk,now+600); const acts=!!CONV.act&&npcBox._list===CONV.act; dAct.style.display=acts?'grid':'none'; if(CONV.act&&!acts) CONV.act=null;
      if(CONV.still){ const S=CONV.still; if(Math.hypot(ME.x-S.x,ME.z-S.z)>.5) CONV.still=null; else if(now-S.t>5000){ CONV.still=null; S.rep(); } }
      const t=NT('cue.'+CONV.id+'.'+moodOf(CONV.id)); if(dCue.dataset.t!==t){ dCue.dataset.t=t; dCue.textContent=t; } if(t) cueAt(dCue,n); else dCue.style.display='none';
      // the words are over and nothing is on offer: what else would you like to say? unless they have somewhere to go
      if(CONV.idle&&!npcBox._list&&!CONV.still&&!CONV.work&&now-CONV.idle>250){ if(npcOnTheWay(n)) convEnd(); else if(now-CONV.t0>400) talkMenu(CONV.id); }
      if(CONV&&CONV.wait&&npcBox._list&&CONV.idle&&now-CONV.idle>25000){ CONV.wait=null; closeChoices(); npcSay(CONV.id,NT('ask.lo.'+CONV.id)); } if(CONV&&!npcBox._list) CONV.wait=null; } }
  if(!CONV){ dCue.style.display=dAct.style.display='none'; }
  // listening to a scene
  let hear=false; if(!CONV&&ST&&ST.ph!=='set'&&ST.line&&mDist(ST.C.at)<ST.C.faint+1.5&&!panel.classList.contains('open')){ const S=ST, L=S.line; hear=bar=true;
    const h=S.log.map(l=>{ const c=l.c, body=dimText(l.t,c); return c<.06?`<div class="l"><s>⋯⋯⋯</s></div>`:`<div class="l${l===L?'':' old'}"><b>${esc(l.name)}</b>${body}</div>`; }).join('')+`<div class="k">${S.C.daily||S.C.open?keyRow(['','','','J'],'hr.bar'):keyRow(['W','Z','E','J'],'hr.bar')}</div>`; if(dSceneTxt!==h){ dSceneTxt=h; dBar.innerHTML=h; }
    const near=L.c>.8, saw=S.sawAt&&now-S.sawAt<3500, t=saw?NT('hr.seen').replace('{名}',npcName(S.C.wit)):NT('hr.title',near?0:1)+'|'+NT('hr.note',near?0:1); if(dHear.dataset.t!==t){ dHear.dataset.t=t; const [a,b]=t.split('|'); dHear.innerHTML=b?`<b>${esc(a)}</b>${esc(b)}`:esc(a); }
    if((S.C.daily||S.C.open)&&near) dHear.style.display='none'; else if(saw) cueAt(dHear,NPC[S.C.wit]); else {   // the everyday scenes are nobody's secret
      dHear.style.left='150px'; dHear.style.top='16px'; dHear.style.display='block'; } }
  else { dSceneTxt=''; dHear.style.display='none'; }
  if(dBar.classList.contains('on')!==bar){ dBar.classList.toggle('on',bar); document.body.classList.toggle('dbar',bar); } if(hear) npcSub.style.display='none'; if(bar) npcHint.style.display='none'; };
// a question chosen in 心事簿 comes first when you find the one to ask
{ const g0=window.__dGreet; window.__dGreet=id=>{ const h=dBook.hold; if(h&&h.id===id&&DR.notes[h.k]){ dBook.hold=null; askNote(id,h.k); return true; } return g0(id); }; }
// {% endraw %}
