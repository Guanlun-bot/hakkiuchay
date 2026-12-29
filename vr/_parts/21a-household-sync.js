// {% raw %}
/* ================= 一屋子的人，大家看到的都一樣 =================
   The people of the house are thought out on one computer in the room and drawn alike on all: whoever has been in the house longest
   (jn in the presence) runs them; the others only draw what comes over (NET.bcast, k:'npc'): where each one is, what they are at, what
   they hold, whom they look at. Positions are drawn a moment late and evenly, like the visitors' (07b-motion.js), and everything else
   changes at the moment it belongs to on that same line.
   Speaking to somebody, calling them or giving them something to do takes that one person over: from then on this computer thinks for
   them (cl in the presence, the latest wins) until they have nothing more to do here; then the house has them back and they take up the
   work they were at. A page nobody is looking at runs nobody: its frames stand still, so the next one in line does.
   Alone in the room, on the spare servers, or with only older pages about, everything is as it always was. */
const HH=(()=>{
  const now=()=>performance.now(), all=Object.values(NPC), CL={}, IN=new Map();   // CL: people taken over by me {id: when}; IN: what has come in, by person and sender
  let jn=0, host=null, guest=false, sent=0, fullAt=0, uAct=-1e9, dozed=false, inNear=false, since=0, line=null; const heard=new Map(), got=new Set();
  const live=()=>NET.cf&&room&&NET.peers, story=()=>!!window.__storyOn?.();
  const awake=()=>!document.hidden&&now()-(ME.at||0)<2500&&!story();
  window.__hhP=()=>{ if(!window.__entered||!NET.cf) return {}; const up=awake(); if(!jn||up&&dozed) jn=Date.now(); dozed=!up; if(!up) for(const k in CL) delete CL[k]; return {jn,hw:up?1:0,cl:{...CL}}; };   // back from another tab: last in line again

  /* ---- who runs the house, and who a person belongs to just now ---- */
  function elect(){ if(!live()) return null; const t=now(); let b=awake()&&jn?{k:null,jn}:null;
    for(const [k,v] of NET.peers){ const p=v.p||{}; if(!(num(p.jn)>0)||p.hw!==1||Date.now()-(v.fast||0)>7000) continue; if(since&&t-since>7000&&t-(heard.get(k)??since)>7000) continue;   // there, but not a word about the house: the next one
      if(!b||p.jn<b.jn||p.jn===b.jn&&k<(b.k||MY_PID)) b={k,jn:p.jn}; } return b?b.k:null; }
  function ownerOf(id){ let o=host, t=0; if(CL[id]){ o=null; t=CL[id]; } if(live()) for(const [k,v] of NET.peers){ const p=v.p, c=p&&p.hw===1&&p.cl&&typeof p.cl==='object'?num(p.cl[id]):0; if(c>t&&Date.now()-(v.fast||0)<7000){ t=c; o=k; } } if(o!==null&&CL[id]) delete CL[id]; return o; }
  window.__hhRank=()=>{ if(!live()) return null; for(const [,v] of NET.peers) if(!(num(v.p?.jn)>0)) return null; return host===null?0:1; };

  /* ---- what is said of a person ---- */
  const PLAIN=['act','pose','lie','atBed','sSi','seated','mealSi','carry','away','inSauna','task','tend','face','pushing','prop','wh','fp','mus','musK','myaw','zen','noLook','meal','meal0','scene','errand','gather','cineW','kPoker','snackJob','gmJob','kJob','hauling','spot','writeUntil','pace'];
  const WHILE=['talk','mouth'];   // till when, on this computer's clock
  const DRIVE=['follow','lead','butler','greet','teaRun','teaBack','job'];   // only the computer that runs them has to do with these
  const r3=v=>typeof v==='number'?Math.round(v*1000)/1000:v, at=q=>q==null?null:q==='me'||q===ME?'@':typeof q==='string'?q:NPC[q.id]===q?q.id:isFinite(q.x)?{x:r3(q.x),z:r3(q.z)}:null;
  const plain=v=>v==null||typeof v!=='object'?v:(k=>k.length<=4&&k.every(e=>typeof v[e]!=='object'&&typeof v[e]!=='function')?v:1)(Object.keys(v));
  function tell(n){ const o={}, t=now(), put=(k,v)=>{ if(v!==undefined&&v!==null&&v!==false&&typeof v!=='function') o[k]=v; };
    for(const k of PLAIN) put(k,plain(n[k])); for(const k of WHILE) if(n[k]>t) o[k]=Math.round(n[k]);
    put('look',n.look); if(!n.g.visible) o.hid=1; if(n.tl) o.tl=1; if(n.lantern?.visible) o.lan=1; if(n.doorKey&&Date.now()<n.doorUntil) o.door=n.doorKey; const m=moodOf(n.id); if(m!=='calm') o.md=m;
    put('at',at(n.lookAt)); if(n.talk>t) o.to=at(n.talkTo&&t<n.talkToT?n.talkTo:ME);
    if(n.dp) o.dp=[n.dp.k,Math.round(n.dp.t0),n.dp.ms,n.dp.away,at(n.dp.to)];
    if(n.hb&&t-n.hb.seen<1500) o.hb=[n.hb.sit,n.hb.st,n.hb.hab,Math.round(n.hb.t0),Math.round(n.hb.ms),n.hb.i]; if(n.wkh&&t-n.wkh.seen<1500) o.wk=[n.wkh.k,n.wkh.i]; if(n.tk&&n.talk>t) o.tk=[n.tk.k,n.tk.say,n.tk.i,Math.round(n.tk.t0),Math.round(n.tk.t1)];
    return o; }
  // the other's words, at their moment. d: from their clock to mine
  const them=k=>({get x(){ return others.get(k)?.av.g.position.x??ME.x; },get z(){ return others.get(k)?.av.g.position.z??ME.z; }}), THEM=new Map(), who=k=>THEM.get(k)||(THEM.set(k,them(k)),THEM.get(k)), of=(v,k)=>v==null?null:v==='@'?who(k):v;
  function hear(n,o,d,k){ for(const e of PLAIN) n[e]=o[e]??(e==='sSi'?-1:null); for(const e of WHILE) n[e]=o[e]?o[e]+d:0;
    if((n.look||null)!==(o.look||null)) npcBathLook(n,o.look||null); n.g.visible=!o.hid; n.tl=o.tl?1:null; n.rlan=!!o.lan; n.doorKey=o.door||null; n.doorUntil=o.door?Infinity:0; n.rmd=o.md||'calm'; n.rst=o.st||n.rst;
    n.lookAt=of(o.at,k); const q=of(o.to,k); n.talkTo=typeof q==='string'?NPC[q]:q; n.talkToT=q?Infinity:0; n.rme=who(k);
    n.dp=Array.isArray(o.dp)?{k:o.dp[0],t0:o.dp[1]+d,ms:o.dp[2],away:o.dp[3],to:o.dp[4]}:null; const t=now();
    if(Array.isArray(o.hb)) n.hb={sit:o.hb[0],st:o.hb[1],hab:o.hb[2],t0:o.hb[3]+d,ms:o.hb[4]+(o.hb[2]?0:900),i:o.hb[5],seen:t}; if(Array.isArray(o.wk)) n.wkh={k:o.wk[0],i:o.wk[1],seen:t}; if(Array.isArray(o.tk)) n.tk={k:o.tk[0],say:o.tk[1],i:o.tk[2],t0:o.tk[3]+d,t1:o.tk[4]+d+600}; }

  /* ---- sending: five times a second who moved or changed, everything every three seconds and to whoever comes in ---- */
  function send(){ const t=now(); if(t-sent<195) return; sent=t; if(!live()||!NET.peers.size||!window.__entered||story()) return;
    for(const k of NET.peers.keys()) if(!got.has(k)){ got.add(k); fullAt=0; } for(const k of got) if(!NET.peers.has(k)) got.delete(k);
    const full=t-fullAt>3000; if(full) fullAt=t; const s={}; let any=false;
    for(const n of all){ if(n.rem) { n._tx=null; continue; } const o=tell(n), X=n._tx, F=full||!X, v=[r3(n.x),r3(n.z),r3(n.yaw)], mv=!X||v.some((e,i)=>Math.abs(e-X.v[i])>.003), ch={}; let c=false;
      if(F){ o.st=nState(n); Object.assign(ch,o); c=true; } else { for(const k in o){ const j=JSON.stringify(o[k]); if(X.j[k]!==j){ ch[k]=o[k]; c=true; } } for(const k in X.j) if(!(k in o)&&k!=='st'){ ch[k]=null; c=true; } }
      const j={}; for(const k in o) j[k]=JSON.stringify(o[k]); const g=X?Math.max(.05,(t-X.t)/1000):1, go=mv&&X&&n.act==='walk'; if(!c&&!mv&&!X.go){ X.t=t; continue; }
      s[n.id]=[...v,go?r3((v[0]-X.v[0])/g):0,go?r3((v[1]-X.v[1])/g):0,...(c?[ch,...(F?[X?1:2]:[])]:[])]; n._tx={v,j,t,go}; any=true; }
    const m={k:'npc',t:Math.round(ME.at*10)/10}; if(any) m.s=s; if(host===null&&(full||shared()!==shared.was)){ shared.was=shared(); m.h=JSON.parse(shared.was); if(full) m.h.o=Object.fromEntries(Object.entries(DOBJ).filter(([,o])=>o.at&&!o.mv).map(([k,o])=>[k,at(o.at)&&typeof o.at==='object'?{x:o.at.x,y:o.at.y,z:o.at.z}:at(o.at)])); any=true; }
    if(any||full) NET.bcast?.(m);
    if(ST&&ST.line&&ST.line!==line&&NPC[ST.line.id]){ line=ST.line; say('n',line.id,line.t); } }
  // what the household's work leaves standing about: the cake and the tea, the dishes on the table, the 柑仔 in the yard
  const shared=()=>JSON.stringify({c:[NS.cake.st,NS.cake.t],a:NS.tea.st,k:[COOK.C.id,COOK.C.took,COOK.C.laid].map(v=>v??null),y:['put','got','car','cur'].map(k=>FRONTYARD.S[k]??null),i:[...FRONTYARD.IN]});
  function shareIn(h){ if(Array.isArray(h.c)&&(NS.cake.st!==h.c[0]||NS.cake.t!==h.c[1])) NS.cake={...(NS.cake.st===h.c[0]?NS.cake:{}),st:num(h.c[0]),t:num(h.c[1])}; if(typeof h.a==='string') NS.tea.st=h.a;
    if(Array.isArray(h.k)&&h.k[0]===COOK.C.id){ COOK.C.took=h.k[1]; COOK.C.laid=h.k[2]; } if(Array.isArray(h.y)) ['put','got','car','cur'].forEach((k,i)=>{ if(h.y[i]!=null) FRONTYARD.S[k]=h.y[i]; }); if(Array.isArray(h.i)){ FRONTYARD.IN.clear(); h.i.forEach(e=>FRONTYARD.IN.add(e)); } }
  const say=(o,id,t)=>{ if(live()&&NET.peers.size) NET.bcast?.({k:'npcs',o,id,t:String(t).slice(0,400)}); };

  /* ---- receiving ---- */
  window.__npcRecv=(d,k)=>{ if(!d||typeof d!=='object') return; if(d.k==='npcs'){ const n=NPC[d.id]; if(n&&!CONV&&!story()&&Math.hypot(ME.x-n.x,ME.z-n.z)<9) say0(d.id,str(d.t,400)); return; }
    if(d.k==='npco'){ if(DOBJ[d.id]) obj0(d.id,objAt(d.a,k),num(d.ms)); return; } if(d.k!=='npc') return; heard.set(k,now());
    if(d.s&&typeof d.s==='object') for(const id in d.s){ const n=NPC[id], v=d.s[id]; if(!n||!Array.isArray(v)) continue; let R=IN.get(id); if(!R) IN.set(id,R=new Map()); let K=R.get(k); if(!K||v[6]===2) R.set(k,K={trk:trkNew(),ev:[],cur:null,at:0}); K.at=now();
      trkPut(K.trk,num(d.t),{x:num(v[0]),z:num(v[1]),r:num(v[2]),y:0,vx:num(v[3]),vz:num(v[4])}); if(v[5]&&typeof v[5]==='object') K.ev.push({t:num(d.t),c:v[5],f:!!v[6]}); }
    if(d.h&&typeof d.h==='object'&&k===host){ shareIn(d.h); if(d.h.o) for(const e in DOBJ){ const a=d.h.o[e], o=DOBJ[e]; if(!a&&o.at&&!o.until&&!o.mv) obj0(e,null); else if(a&&!o.at) obj0(e,objAt(a,k)); } } };
  const objAt=(a,k)=>a==='@'?'@'+k:typeof a==='string'?(NPC[a]?a:null):a&&typeof a==='object'?{x:num(a.x),y:num(a.y),z:num(a.z)}:null;

  /* ---- drawn from what came in (in place of the thinking, 11-npc.js tickNPC1) ---- */
  function draw(n,dt){ const K=IN.get(n.id)?.get(n.rem); n.path=[]; n.next=n.then=n.goal=null; n.busyUntil=Infinity; n.tc=null; for(const k of DRIVE) n[k]=null;
    if(!K){ if(n.act==='walk') n.act='idle'; return; } const q=trkAt(K.trk,dt), d=K.trk.so+K.trk.d; let c=false;
    while(K.ev.length&&(!K.cur||K.ev[0].t<=K.trk.pt+1)){ const e=K.ev.shift(); if(e.f||!K.cur) K.cur={...e.c}; else Object.assign(K.cur,e.c); c=true; }
    if(K.cur) hear(n,K.cur,d,n.rem); if(n.lantern) n.lantern.visible=!!n.rlan; if(q){ n.x=q.x; n.z=q.z; n.yaw=q.r; } }
  window.__npcRem=draw;

  /* ---- changing hands ---- */
  const FLAGS=['errand','gather','cineW','kPoker','snackJob','gmJob','kJob'], KEEP=['act','busyUntil','next','then','goal','x','z','yaw','pose','lie','atBed','sSi','seated','mealSi','carry','prop','task','tend','fp','wh','tl','look','scene','mus','musK','myaw','zen','inSauna','away',...FLAGS];
  const save=n=>{ const s={}; for(const k of KEEP) s[k]=n[k]; s.vis=n.g.visible; return s; };
  function mine(n){ n.rem=null; n.path=[]; n.next=n.then=null; n.dp=null; n.face=n.lookAt=null; n.scene=false; n.talkTo=null; n.talk=n.mouth=n.talkToT=0; n.doorKey=null; n.doorUntil=0; n.rmd=null; n._tx=null; n.tl=null; if(n.act==='walk') n.act='idle'; n.busyUntil=0; }
  function drop(n){ for(const k of DRIVE) n[k]=null; for(const k of FLAGS) n[k]=null; n.errand=false; n.task=null; }
  // back from somebody: they go on with what they were at
  function resume(n,S){ mine(n); drop(n); for(const k of FLAGS) n[k]=S[k]; n.g.visible=S.vis; n.away=S.away; const near=Math.hypot(n.x-S.x,n.z-S.z)<.35, same=near&&n.pose==S.pose&&!!n.lie===!!S.lie&&!!n.seated===!!S.seated, still=S.pose||S.lie||S.seated||S.sSi>=0||S.look, until=S.busyUntil===Infinity&&S.scene?0:S.busyUntil;
    if(S.scene){ drop(n); return; } if(S.tl){ n.tl=S.tl; n.busyUntil=Infinity; n.look!==S.look&&npcBathLook(n,S.look||null); return; }
    if(same||S.act==='walk'&&!still){ for(const k of ['carry','prop','task','tend','fp','wh','mus','musK','myaw','zen','sSi','mealSi','atBed']) n[k]=S[k]; if(S.act==='walk'&&S.goal){ go0(n,S.goal,S.then); n.next=S.next; n.busyUntil=until; return; } n.act=S.act; n.yaw=S.yaw; n.busyUntil=until; n.next=S.next; return; }
    if(still){ drop(n); leave0(n); n.act='idle'; return; }
    n.carry=S.carry; n.prop=S.prop; n.task=S.task; go0(n,{x:S.x,z:S.z},m=>{ m.act=S.act; m.yaw=S.yaw; m.fp=S.fp; m.wh=S.wh; m.next=S.next; m.busyUntil=Math.max(Date.now()+1500,until); }); }
  function claim(n){ if(!n.rem) return; const e=!!n.errand; mine(n); for(const k of DRIVE) n[k]=null; n._sv=null; n.ce=e; CL[n.id]=Date.now(); IN.delete(n.id); }
  function claimDone(n){ const t=now(); return Date.now()-CL[n.id]>1500&&t>n.talk&&!(CONV&&CONV.id===n.id)&&boxFor!==n.id&&!DRIVE.some(k=>n[k])&&!n.tc&&!n.scene&&!n.tl&&!n.next&&!(n.act==='walk'&&n.path.length)&&Date.now()>(n.busyUntil||0)&&(!n.errand||n.ce); }
  function sort(){ const was=guest; host=elect(); guest=host!==null; if(guest&&!was){ since=now(); heard.clear(); if(DU) duoEnd(); if(ST){ if(ST.C.chat) window.__chatDone(ST,true); else sceneFree(); } } else if(!guest){ since=0; if(was) npcRestore(); }
    if(story()) return; for(const n of all){ if(CL[n.id]&&claimDone(n)){ delete CL[n.id]; n._sv=null; if(guest) IN.delete(n.id); }
      const o=ownerOf(n.id), r=n.rem||null; if(o===r) continue;
      if(o!==null){ if(!r) n._sv=guest?null:save(n); const K=IN.get(n.id)?.get(o); if(K&&now()-K.at>1000) IN.get(n.id).delete(o); n.rem=o; if(r) n._sv=n._sv||null; }
      else if(n._sv){ const S=n._sv; n._sv=null; resume(n,S); } else { mine(n); drop(n); n.mus=null; n.busyUntil=Date.now()+300+Math.random()*1500; } } }

  /* ---- the old ways in: for somebody run elsewhere nothing happens here, unless you have just asked for it yourself ---- */
  for(const ev of ['pointerdown','click']) addEventListener(ev,()=>{ uAct=now(); },true); addEventListener('keydown',e=>{ if(!/^(w|a|s|d|shift|arrow.*|control|alt| )$/i.test(e.key)) uAct=now(); },true);
  window.__hhAct=()=>{ uAct=now(); }; window.__hhMine=()=>{ for(const n of all) if(n.rem) mine(n); };   // a story is told to you alone: they are yours while it lasts (16i)
  const ok=n=>{ if(!n||!n.rem) return true; if(now()-uAct>1800||inNear) return false; claim(n); return true; };
  const go0=npcGo, leave0=leaveSpot, seat0=seatAt, err0=doErrand, place0=npcPlace, plan0=npcPlan, talk0=npcTalk, act0=actOpen, kid0=callKid, xu0=xuCome, lead0=leadStart, lie0=goLie, say0=npcSay, obj0=objTo, st0=stageTick, du0=duoTick, ch0=chatTick, cake0=cakeSet, tea0=teaSet, prox0=npcProximity, state0=nState, tick0=tickNPC1;
  npcGo=function(n){ if(ok(n)) return go0.apply(this,arguments); }; leaveSpot=function(n){ if(ok(n)) return leave0.apply(this,arguments); }; seatAt=function(n){ if(ok(n)) return seat0.apply(this,arguments); }; doErrand=function(n){ if(ok(n)) return err0.apply(this,arguments); };
  npcPlace=function(n){ if(ok(n)) return place0.apply(this,arguments); }; goLie=function(n){ if(ok(n)) return lie0.apply(this,arguments); }; npcTalk=function(id){ uAct=now(); const n=NPC[id]; if(n&&n.rem&&!n.lie&&!n.look) ok(n); return talk0.apply(this,arguments); };
  actOpen=function(id){ uAct=now(); const n=NPC[id]; if(n&&n.rem&&!n.lie&&!n.look) ok(n); return act0.apply(this,arguments); }; callKid=function(id){ if(ok(NPC[id])) return kid0.apply(this,arguments); }; xuCome=function(){ if(ok(NPC.xu)) return xu0.apply(this,arguments); }; leadStart=function(){ if(ok(NPC.xu)) return lead0.apply(this,arguments); };
  npcPlan=function(n){ if(n.rem||guest&&!story()) return; return plan0(n); };
  stageTick=dt=>{ if(!guest||story()) st0(dt); }; duoTick=()=>{ if(!guest||story()) du0(); }; chatTick=()=>{ if(!guest||story()) ch0(); };
  cakeSet=st=>{ if(!guest||CL.chun||CL.cai||CL.huo) cake0(st); }; teaSet=st=>{ if(!guest||CL.cai) tea0(st); };
  // what they say is heard by whoever stands near, on every computer; a word of greeting only by the one who came up to them
  npcSay=function(id,t){ const n=NPC[id]; if(n&&n.rem&&!inNear&&now()-uAct>6000&&!(CONV&&CONV.id===id)) return; say0(id,t); if(n&&!n.rem&&!inNear&&t) say('n',id,t); };
  npcProximity=function(){ inNear=true; try{ prox0.apply(this,arguments); } finally{ inNear=false; } };
  nState=n=>n.rem&&n.rst?n.rst:state0(n);
  objTo=function(k,a,ms=0){ obj0(k,a,ms); if(live()&&NET.peers.size) NET.bcast?.({k:'npco',id:k,a:a===undefined||a===null?null:typeof a==='object'?{x:a.x,y:a.y,z:a.z}:at(a),ms}); };
  let sortAt=0; tickNPC1=function(dt){ if(now()>sortAt){ sortAt=now()+100; sort(); } if(story()&&all.some(n=>n.rem)) for(const n of all) if(n.rem) mine(n); tick0(dt); send(); CRE.tick(host,live()); };
  return {CL,IN,claim,sort,get host(){ return host; },get guest(){ return guest; }}; })(); window.__hh=HH;
// {% endraw %}
