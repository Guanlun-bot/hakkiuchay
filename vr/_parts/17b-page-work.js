// {% raw %}
/* ================= 書僮叫過來以後能做的事 =================
   阿睿 and 阿恩, once called (15-staff-pages.js), take one job at a time: n.job={k,…}. While a job is on, the walking behind
   you (the FOLLOW loop) leaves him alone; when it is over (job=null) he comes back by himself. Everything here is seen only
   by the one who asked, like the calling itself.
   Both: 請人來, 捉迷藏, 在這裡等. 阿睿: 下一班火車, 找一本書, 背書接龍. 阿恩: 泡茶, 開關燈, 唱歌, 餵錦鯉, 猜謎.
   They also say a word about a room when you walk into it with them. Words: npc › kid.*, fu.*, lai.* */
const KIDS2=['fu','lai'], kSay=(id,key,fill)=>{ const t=npcLine(key,Object.assign(titleFill(),fill||{})); if(t) npcSay(id,t); return !!t; };
const kLines=(key,i=0)=>String(NT(key,i)).split(/\n+/).map(s=>s.trim()).filter(Boolean), kAny=a=>a[Math.floor(Math.random()*a.length)];
// start a job: he need not have been called first
function jobOn(id,k){ const n=NPC[id]; jobOff(n); if(!n.follow){ leaveSpot(n); n.next=null; n.then=null; n.errand=false; n.task=null; n.carry=null; n.follow=true; }
  else if(n.sSi>=0) npcStand(n,SEATS[n.sSi].ap);
  FOLLOW.last={x:ME.x,z:ME.z,t:Date.now()}; n.teaRun=n.teaBack=false; n.path=[]; n.then=null; n.act='idle'; n.busyUntil=Infinity; return n.job={k,t0:Date.now()}; }
function jobOff(n){ const J=n.job; if(!J) return; n.job=null; n.prop=null; n.path=[]; n.then=null; n.fT=null; if(n.follow){ n.act='idle'; n.busyUntil=Infinity; } if(J.k==='hide') hideLost(n.id); }
// walk somewhere for the job; lost on the way (npcUnstick gives up): the watch below sets off again, three times at most
function jobGo(n,to,then){ const J=n.job; if(!J) return; J.go={to,then,tries:(J.go&&J.go.to===to?J.go.tries:0)+1}; const p=typeof to==='function'?to():to;
  npcGo(n,p,()=>{ if(n.job!==J) return; J.go=null; n.act='idle'; n.busyUntil=Infinity; then(); }); }
function jobIn(n,ms,then){ const J=n.job; setTimeout(()=>{ if(J&&n.job===J) then(); },ms); }
// back to you, wherever you have got to meanwhile
function jobBack(n,then,k=0){ jobGo(n,()=>nearMe(1.15),()=>{ if(mDist(n)>2.4&&k<6) return jobBack(n,then,k+1); npcFace(n,ME); then(); }); }
{ let t=0; ZL_ANIM.push(()=>{ const now=Date.now(); if(now-t<700) return; t=now;
    for(const id of KIDS2){ const n=NPC[id], J=n.job; if(!J) continue;
      if(!n.follow){ jobOff(n); continue; }   // sent off, gathered, or called away by somebody else
      if(J.k!=='stay'&&J.k!=='hide'&&now-J.t0>4*60000){ jobOff(n); continue; }
      if(J.go&&!n.then&&!n.path.length&&n.act!=='walk'){ if(J.go.tries>=3){ if(J.k==='hide'){ const f=J.go.then; J.go=null; f(); } else jobOff(n); } else jobGo(n,J.go.to,J.go.then); } } }); }

/* ---- 請人來 ---- */
function kidFetch(id,who){ const k=NPC[who], 名=npcName(who); if(k.lie||k.look||k.pose==='ssit'||k.away||!k.g.visible||k.scene||k.lead||k.gather) return kSay(id,'kid.fetchNo',{名});
  const n=NPC[id]; jobOn(id,'fetch'); kSay(id,'kid.fetchGo',{名}); let tries=0;
  const go=()=>jobGo(n,()=>({x:k.x+.7,z:k.z+.4}),()=>{ if(Math.hypot(k.x-n.x,k.z-n.z)>2&&tries++<6) return go(); npcFace(n,k); if(near(n,9)) kSay(id,'kid.fetchSay',{名});
    jobIn(n,1600,()=>{ if(k.lie||k.look||k.scene||k.lead||k.gather) return jobBack(n,()=>{ kSay(id,'kid.fetchNo',{名}); jobOff(n); });
      if(who==='xu') xuCome(); else if(KIDS2.includes(who)){ if(!k.follow) callKid(who); else jobOff(k); } else doErrand(k,[{to:()=>nearMe(1.3),face:()=>ME,dur:45000,on:m=>sayK(m.id,'ui.o.come')}]);
      jobBack(n,()=>{ kSay(id,'kid.fetchDone',{名}); jobOff(n); }); }); }); go(); }
function fetchMenu(id){ npcChoices(id,NPCS.filter(d=>d.id!==id&&!d.ext&&!d.troupe).map(d=>[npcName(d.id),()=>{ kidFetch(id,d.id); convEnd(); }]).concat([[NT('ui.back'),()=>kidMenu(id)]])); npcBox._far=60; }

/* ---- 在這裡等 ---- */
function kidStay(id){ const n=NPC[id]; if(n.job&&n.job.k==='stay'){ jobOff(n); kSay(id,'kid.stayEnd'); return; } jobOn(id,'stay'); npcFace(n,ME); kSay(id,'kid.stay'); }

/* ---- 捉迷藏：數到零，兩人分頭躲進不同的地方；走近（同一間）或按 E 就算找到 ---- */
const HIDES=[P(28.75,21.55),P(29.4,1.5),P(9.9,-3.05),P(23,19.6),P(-6.3,20.7),P(-5.5,2.5),P(6.5,-1),P(26.4,12),P(17.36,8.38),P(22.8,13.2),P(44,6.6),P(-11,9.8),P(9.8,9.8),P(39.2,-.6),P(43.6,14.25),P(3.2,2.6)];
const hidePlace=p=>{ const r=planRoom(p.x,p.z); return r?roomName(r):placeName(p); };
let HG=null;   // {t0, until: the counting is over, left: [who is still hidden], n, hint}
const COUNT_S=35;
function hideStart(id){ const m=taipeiNow().min; if(kidAsleep(m)){ kSay(id,'kid.late'); return; } if(HG) return;
  const both=KIDS2.filter(k=>k===id||NPC[k].follow&&!NPC[k].job), used=new Set(); convEnd(); kSay(id,'kid.hideGo');
  HG={t0:Date.now(),until:Date.now()+COUNT_S*1000,left:both.slice(),n:both.length,hint:0,seek:false};
  const L=HIDES.filter(p=>{ const d=mDist(p); return d>8&&d<48; }).sort(()=>Math.random()-.5);
  both.forEach((k,i)=>{ const n=NPC[k], s=L.find(p=>!used.has(hidePlace(p)))||L[i]||HIDES[i]; used.add(hidePlace(s)); const J=jobOn(k,'hide'); J.at=s; jobIn(n,600+i*700,()=>jobGo(n,s,()=>{ J.in=true; })); });
  toast(HF('kid.count',{秒:COUNT_S},0),6000); }
function hideLost(id){ if(!HG) return; HG.left=HG.left.filter(k=>k!==id); if(!HG.left.length) HG=null; }
function hideFound(id){ const G=HG, n=NPC[id], J=n.job; if(!G||!J||J.k!=='hide') return; const last=G.left.length===1, min=Math.max(1,Math.round((Date.now()-G.until)/60000)); npcFace(n,ME); jobOff(n); kSay(id,'kid.found.'+id); gest(n,'laugh',1600);
  if(last) toast(HF('kid.hideAll',{人:G.n,分:min},0),6000); else toast(HF('kid.hideLeft',{人:HG?HG.left.length:0},0),4000); }
{ let t=0; ZL_ANIM.push(()=>{ if(!HG) return; const now=Date.now(); if(now-t<250) return; t=now; const G=HG;
    if(!G.seek){ const L=G.left.map(id=>NPC[id]);
      if(!G.peek&&now-G.t0>9000){ const p=L.find(n=>n.job&&!n.job.in&&n.path.length&&mDist(n)<4.5); if(p){ G.peek=true; kSay(p.id,'kid.peek'); } }
      if(now<G.until) return; const all=L.every(n=>n.job&&n.job.in); if(!all&&now<G.until+40000){ for(const n of L) if(n.job&&!n.job.in&&mDist(n)>14){ const s=npcSpotFor(n,n.job.at); if(mDist(s)>10){ n.job.go=null; n.then=null; npcPlace(n,s); n.act='idle'; n.job.in=true; } } return; }
      G.seek=true; G.until=now; G.hint=now+70000; toast(HT2('kid.count',1),5000); return; }
    for(const id of G.left.slice()){ const n=NPC[id], d=mDist(n); if(d<2.1&&roomOf(n)===roomOf(ME)&&((n.x-ME.x)*-Math.sin(ME.yaw)+(n.z-ME.z)*-Math.cos(ME.yaw))/Math.max(.1,d)>.35){ hideFound(id); return; } }
    if(now>G.hint){ G.hint=now+60000; const id=kAny(G.left); toast(HF('kid.hint',{地:hidePlace(NPC[id])},0),6000); }
    if(now-G.until>6*60000){ const L=G.left.slice(); kSay(L[0],'kid.hideWin'); for(const id of L) jobOff(NPC[id]); HG=null; } }); }
// E on one who is hiding is finding him
{ const t0=window.__dTalk; window.__dTalk=id=>{ if(HG&&HG.seek&&HG.left.includes(id)){ hideFound(id); return true; } return t0?t0(id):false; }; }

/* ---- 一問一答：阿睿唸上句，你接下句；阿恩出謎題（kid.quiz 甲、乙，一行一題，「／」隔開）---- */
const QZ={};
function quiz(id){ const all=kLines('kid.quiz',id==='fu'?0:1).map(l=>l.split(/[／/]/).map(s=>s.trim())).filter(a=>a[0]&&a[1]); if(all.length<3) return;
  const q=QZ[id]||(QZ[id]={seen:[],ok:0,n:0}); if(q.seen.length>=all.length) q.seen=[]; const i=kAny(all.map((_,k)=>k).filter(k=>!q.seen.includes(k))), [up,down]=all[i]; q.seen.push(i);
  const wrong=all.map(a=>a[1]).filter(d=>d!==down).sort((a,b)=>Math.abs(a.length-down.length)-Math.abs(b.length-down.length)||Math.random()-.5).slice(0,4).sort(()=>Math.random()-.5).slice(0,2);
  npcSay(id,HF(id+'.quizQ',{題:up})); npcChoices(id,[down,...wrong].sort(()=>Math.random()-.5).map(d=>[d,()=>{ const ok=d===down; q.n++; if(ok) q.ok++; kSay(id,id+(ok?'.quizOk':'.quizNo'),{答:down}); if(ok) gest(NPC[id],'nod',1300);
    npcChoices(id,[[NT('kid.again'),()=>quiz(id)],[NT('kid.enough'),()=>{ npcSay(id,HF(id+'.quizEnd',{題:q.n,對:q.ok})); QZ[id]=null; talkMenu(id); }]]); }])); }

/* ---- 阿睿：下一班火車（fu.trains 一行一班：時刻　方向　車種）---- */
function nextTrain(){ const m=taipeiNow().min, L=kLines('fu.trains').map(l=>{ const a=/^(\d{1,2})[:：](\d{2})\s+(\S+)\s+(\S+)/.exec(l); return a?{at:+a[1]*60+ +a[2],to:a[3],car:a[4]}:null; }).filter(Boolean).sort((a,b)=>a.at-b.at);
  if(!L.length) return; const nx=L.filter(t=>t.at>m), f=t=>({時:hhmm(t.at),往:t.to,車:t.car,分:Math.max(1,Math.ceil(t.at-m))});
  if(!nx.length) return kSay('fu','fu.trainNo',f(L[0])); kSay('fu','fu.train',f(nx[0])); if(nx[1]) npcSay('fu',HF('fu.train2',f(nx[1]))); }

/* ---- 阿睿：找一本書來 ---- */
{ const g=NPC.fu.propG, r=NPC.fu.propRoot; if(g&&r){ const h=new THREE.Group(), b=npcTool('book'); b.rotation.x=-Math.PI/2; h.add(b); h.visible=false; r.add(h); g.book=h; } }
function kidBook(){ const n=NPC.fu, ids=[...bookIndex.keys()]; if(!ids.length) return kSay('fu','fu.bookNo'); let i, w, at;
  for(let k=0;k<12;k++){ i=kAny(ids); w=bookWorld(i); if(!w) continue; const d=new THREE.Vector3(0,0,1).applyQuaternion(caseObjs[w.ci].grp.quaternion); at={x:w.p.x+d.x*.75,z:w.p.z+d.z*.75}; if(walkable(at.x,at.z)) break; }
  if(!at) return kSay('fu','fu.bookNo'); jobOn('fu','book'); kSay('fu','fu.bookGo');
  jobGo(n,at,()=>{ npcFace(n,w.p); n.act='load'; jobIn(n,3200,()=>{ n.act='idle'; n.prop='book'; jobBack(n,()=>{ const b=BOOKS[i]; npcSay('fu',HF(b[1]?'fu.bookHere':'fu.bookHere2',{書:b[0],作者:b[1]||''}));
    npcChoices('fu',[[NT('fu.bookLook'),()=>{ jobOff(n); showBook(i); }],[NT('fu.bookMore'),()=>{ kidBook(); convEnd(); }],[NT('fu.bookBack'),()=>{ jobOff(n); kSay('fu','fu.bookBye'); }]]); jobIn(n,40000,()=>jobOff(n)); }); }); }); }

/* ---- 阿恩：這間的燈 ---- */
function kidLight(){ const n=NPC.lai, r=planRoomAt(), s=r&&LSWITCH.find(l=>l[0]===r); if(!r) return kSay('lai','lai.lightNo'); const want=planLit(r)?0:1; jobOn('lai','light'); kSay('lai','lai.lightGo');
  const press=()=>{ planSet([r],want); jobIn(n,900,()=>{ kSay('lai',want?'lai.lightOn':'lai.lightOff'); jobOff(n); }); };
  if(!s) return press(); const a=s[3], at={x:s[1]+Math.sin(a)*.5,z:s[2]+Math.cos(a)*.5}; jobGo(n,at,()=>{ npcFace(n,{x:s[1],z:s[2]}); n.act='blind'; jobIn(n,900,press); }); }

/* ---- 阿恩：唱最低的那一部；阿睿也在旁邊的話，跟著唱上面一點的音 ---- */
function voice(n,notes,vol){ const v=vol*Math.max(0,1-mDist(n)/14); if(v<=0) return 0; let end=0; try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); const T=actx.currentTime+.15, out=actx.createGain(); out.gain.value=v; out.connect(actx.destination);
    // an "oo": a soft buzz through three narrow bands, two throats a hair apart, a slow waver
    const mix=actx.createGain(); for(const [f,q,g] of [[320,5,1],[760,7,.34],[2300,9,.05]]){ const b=actx.createBiquadFilter(), k=actx.createGain(); b.type='bandpass'; b.frequency.value=f; b.Q.value=q; k.gain.value=g; mix.connect(b).connect(k).connect(out); }
    const low=actx.createBiquadFilter(), lk=actx.createGain(); low.type='lowpass'; low.frequency.value=240; lk.gain.value=.55; mix.connect(low).connect(lk).connect(out);
    let t=T; for(const [f,d] of notes){ if(f) for(const c of [-5,4]){ const o=actx.createOscillator(), g=actx.createGain(), l=actx.createOscillator(), lg=actx.createGain(); o.type='sawtooth'; o.frequency.value=f; o.detune.value=c; l.frequency.value=4.6; lg.gain.setValueAtTime(0,t); lg.gain.linearRampToValueAtTime(7,t+d*.6); l.connect(lg).connect(o.detune);
        g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(.5,t+Math.min(.7,d*.3)); g.gain.setValueAtTime(.5,t+d*.75); g.gain.linearRampToValueAtTime(0,t+d+.25); o.connect(g).connect(mix); o.start(t); o.stop(t+d+.3); l.start(t); l.stop(t+d+.3); } t+=d; } end=t-T; }catch(e){ console.warn(e); } n.mouth=performance.now()+end*1000; return end; }
function kidSing(){ const n=NPC.lai, f=NPC.fu; jobOn('lai','sing'); kSay('lai','lai.sing'); const with2=f.follow&&!f.job&&Math.hypot(f.x-n.x,f.z-n.z)<6;
  const words=()=>subQ.some(q=>q.id==='lai')||performance.now()<subUntil-900, ready=f=>jobIn(n,700,()=>words()?ready(f):f());   // the words first, then the song
  ready(()=>{ npcFace(n,ME); const s=voice(n,[[98,4.6],[98,4.2],[87.3,3.4],[98,5.4]],.5); if(with2){ jobOn('fu','sing'); jobIn(f,4600,()=>voice(f,[[147,4.2],[130.8,3.4],[147,5.2]],.3)); }
    jobIn(n,(s||6)*1000+900,()=>{ if(with2&&f.job){ jobOff(f); kSay('fu','fu.sing'); } kSay('lai','lai.singEnd'); jobOff(n); }); }); }

/* ---- 阿恩：餵錦鯉。他先走，等你到池邊才撒 ---- */
function kidKoi(){ const n=NPC.lai, at=P(17.0,10.1), pool=P(16.6,12.2); jobOn('lai','koi'); kSay('lai','lai.koiGo'); convEnd();
  jobGo(n,at,()=>{ npcFace(n,mDist(n)<6?pool:ME); let k=0; const wait=()=>{ if(mDist(n)>5.5&&k++<25) return jobIn(n,1000,wait); npcFace(n,pool); n.act='feed'; CRE.say('koi',{f:[pool.x,pool.z]});
      if(near(n,8)) kSay('lai','lai.koi'); jobIn(n,7000,()=>{ CRE.say('koi',{f:[pool.x+.3,pool.z+.2]}); jobIn(n,5000,()=>{ if(near(n,8)) kSay('lai','lai.koiEnd'); jobOff(n); }); }); }; wait(); }); }

/* ---- 能吩咐的事：對他說話時「請他幫忙」，或選單的人手 › 他的那一頁 ---- */
function kidJobs(id){ const n=NPC[id], J=n.job; if(J&&J.k!=='stay') return [[NT('kid.stop'),()=>{ jobOff(n); kSay(id,'kid.stopped'); }]];
  const own=id==='fu'?[['fu.trainL',nextTrain],['fu.bookL2',()=>{ kidBook(); convEnd(); }],['fu.quizL',()=>quiz('fu')]]
    :[['lai.teaL',()=>{ if(!n.follow||J){ jobOn('lai','tea'); jobOff(n); } teaRun(); convEnd(); }],['lai.lightL',kidLight],['lai.singL',kidSing],['lai.koiL',kidKoi],['lai.quizL',()=>quiz('lai')]];
  return own.concat([['kid.fetchL',()=>fetchMenu(id)],['kid.hideL',()=>hideStart(id)],['kid.stayL',()=>kidStay(id),J?1:0]]).map(([k,f,i])=>[NT(k,i||0),f]); }
function kidMenu(id){ npcChoices(id,kidJobs(id).concat([[NT('ui.back'),()=>talkMenu(id)]])); }
{ const t0=window.__dTop; window.__dTop=(id,top)=>{ if(t0) t0(id,top); if(KIDS2.includes(id)) top.unshift([NT('kid.do'),()=>kidMenu(id)]); }; }
{ const base=PANES.who; PANES.who=(pane,id)=>{ base(pane,id); const n=NPC[id]; if(!KIDS2.includes(id)||!n.follow||n.teaRun) return;
    const rest=[...pane.children].slice(2), g=grp(pane,NT('kid.do')); for(const [l,f] of kidJobs(id)) nav(g,l,'',()=>{ closePanel(); f(); if(npcBox._list) npcBox._far=60; }); pane.append(...rest); }; }

/* ---- 走進一間房，跟在身後的人說一句（每間一次進門只說一回；kid.at.<房間> 甲阿睿、乙阿恩）---- */
{ let t=0, was='', quiet=Date.now()+20000; const said=new Set();
  ZL_ANIM.push(()=>{ const now=Date.now(); if(now-t<1200||!window.__entered) return; t=now; const r=planRoom(ME.x,ME.z)||'j'+jinOf(ME); if(r!==was){ was=r; quiet=Math.max(quiet,now+2500); return; }
    if(now<quiet||HG||CONV||ST||subQ.length||performance.now()<subUntil||panel.classList.contains('open')) return;
    const L=KIDS2.filter(id=>NPC[id].follow&&!NPC[id].job&&!NPC[id].teaRun&&near(NPC[id],4)&&!said.has(r+id)&&NT('kid.at.'+r,id==='fu'?0:1)); if(!L.length) return;
    const id=kAny(L); said.add(r+id); quiet=now+40000; npcSay(id,String(NT('kid.at.'+r,id==='fu'?0:1)).replace(/\{稱呼\}/g,titleFill().稱呼)); }); }
// {% endraw %}
