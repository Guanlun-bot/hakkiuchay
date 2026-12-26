// {% raw %}
/* ================= 南廳的音樂：竹石南管班、小穎的鋼琴 =================
   南管: the menu (影音) sends for the society. The five of them come up the road, are at the gate a minute later, walk
   to the little stage in the 南廳, take up the instruments and ask the master what to play from the list in the back office
   (nanguan); after it they ask again, until he has heard enough.
   鋼琴: 小穎 plays at the hours in piano.times (甲 = from-to, several with 、; 乙 = every how many days), or when she is asked: from the
   menu she comes, sits down and asks what to play; or a piece is chosen while talking to her. The list (piano: composer, title, file, talk)
   is shown by composer and title; talk is what she says about the piece, a line at a time. After a piece she was asked for she asks again;
   without an answer she plays on her own (WAIT) or gets up (MORE). Whoever has nothing better to do comes and listens; meals come first.
   If a meal (not the late one) is on, or begins within music.near minutes of the end of the playing, the five stay for it: they wait on
   the stage, eat at the small table (EATAT) and then go home; if the master has not yet been asked, they come back and ask.
   What is going on is HOUSE.mus = {k:'nan'|'pno'|'off', t0, end, q}; the hours of 小穎 follow the clock, so every visitor sees the
   same. A list without sound files is played in silence for music.len minutes (甲 = 南管, 乙 = 鋼琴).
   To see it at once, in a TEST- room: &nanguan=1 or &piano=1. */
{ const GATE_S=60, WALK=1.05, ROAD=P(67,3.8), GATE=P(52.6,9.8), OUT=P(108,3.8), HALL=P(14.9,9.8), HX=[5.8,13.8], HZ=[4.68,14.92];
  const LEAD={nan:150,pno:75}, SRC={nan:{x:7.2,z:12.77}}, GAP=6;   // seconds from the call to the first note; where the sound comes from; seconds between two pieces
  const COME=GATE_S-Math.hypot(ROAD.x-GATE.x,ROAD.z-GATE.z)/WALK-7;                    // when they come into sight on the road
  const TR=NPCS.filter(d=>d.troupe).map(d=>NPC[d.id]), CH=NPC.chun;
  // where each stands on the boards before sitting down
  const DECK={pai:P(7.1,12.77),pipa:P(7.3,13.18),xiao:P(7.3,12.36),sanxian:P(7.74,13.14),erxian:P(7.74,12.4)};
  const list=k=>{ const L=k==='nan'?VRD.nanguan:VRD.piano; return Array.isArray(L)?L.filter(c=>c&&c.file):[]; };
  const urlOf=f=>f.startsWith('/')||/^https?:/.test(f)?encodeURI(decodeURI(f)):'music/'+encodeURIComponent(f);
  // how long each piece is: null while the file is still being asked, 0 if it cannot be played
  const LEN={}; const lenOf=f=>{ if(!(f in LEN)){ LEN[f]=null; const a=new Audio(); a.preload='metadata'; a.onloadedmetadata=()=>{ LEN[f]=isFinite(a.duration)?a.duration:240; }; a.onerror=()=>{ LEN[f]=0; }; a.src=urlOf(f); } return LEN[f]; };
  const dayNo=()=>Math.floor(Date.parse(taipeiNow().day+'T00:00:00Z')/864e5);

  /* ---- what is on ---- */
  const HOURS=String(NT('piano.times',0)).split(/[、,，\n]+/).map(s=>/(\d{1,2})[:：](\d{2})\s*[-–~～至]\s*(\d{1,2})[:：](\d{2})/.exec(s)).filter(Boolean).map(m=>[+m[1]*60+ +m[2],+m[3]*60+ +m[4]]), EVERY=Math.max(1,parseInt(NT('piano.times',1),10)||1);
  const auto=()=>{ if(dayNo()%EVERY) return null; const m=taipeiNow().min, w=HOURS.find(([a,b])=>m>=a&&m<b); return w?{k:'pno',t0:Date.now()-(m-w[0])*60000,cap:(w[1]-w[0])*60,auto:true}:null; };
  const cur=()=>{ const m=HOUSE.mus; if(!m) return auto(); if(m.k!=='off') return m; return Date.now()-m.t0<40*60000?null:auto(); };
  // the programme: [file, seconds, starts at], from the first note. 小穎 begins further down her list each day and stops in time
  const programme=m=>{ let L=list(m.k); if(m.f&&m.f!=='*') L=L.filter(c=>c.file===m.f); if(m.k==='pno'&&L.length>1){ const r=dayNo()%L.length; L=L.slice(r).concat(L.slice(0,r)); }
    const cap=m.k==='pno'?(m.cap||20*60)-LEAD.pno:Infinity, out=[]; let t=0; for(const c of L){ const d=lenOf(c.file)??240; if(!d) continue; if(t+d>cap&&!m.f) continue; out.push([c.file,d,t]); t+=d+GAP; }     // what is too long for the time left is only played when asked for
    if(!out.length) t=Math.min(cap,Math.max(1,parseFloat(NT('music.len',m.k==='nan'?0:1))||5)*60); return {out,total:t}; };
  const state=()=>{ const m=cur(); if(!m) return null; const now=Date.now(), el=(now-m.t0)/1000; if(m.k==='nan') return stateNan(m,now,el); if(!m.auto) return statePno(m,now,el);
    const pr=programme(m), s=m.t0+LEAD.pno*1000, end=m.end||s+pr.total*1000, at=(now-s)/1000, ph=now>=end?'leave':at>=0?'play':'come', song=ph==='play'?pr.out.find(p=>at>=p[2]&&at<p[2]+p[1]):null;
    return {m,k:'pno',ph,el,at,end,song,sound:ph==='play'&&(!!song||!pr.out.length)}; };
  // asked to play: m.q = {f: the file, or '*' for what she likes; at: when it was chosen}
  const WAIT=90, MORE=60;
  function statePno(m,now,el){ const q=m.q, own=!q||q.f==='*', s=Math.max(m.t0+LEAD.pno*1000,q?q.at+3000:m.t0+(LEAD.pno+WAIT)*1000), pr=programme(own?{k:'pno'}:{k:'pno',f:q.f});
    const free=s+pr.total*1000, end=m.end||free+(own?0:MORE*1000), at=(now-s)/1000, ph=now>=end?'leave':now>=s&&now<free?'play':el>=LEAD.pno?'ready':'come', song=ph==='play'?pr.out.find(p=>at>=p[2]&&at<p[2]+p[1]):null;
    return {m,k:'pno',ph,el,at,end,song,round:q?q.at:0,open:ph==='ready'&&!(q&&now<s),sound:ph==='play'&&(!!song||!pr.out.length)}; }
  // the society plays nothing unasked: m.q = {f: the file, or '*' for the whole list; at: when it was chosen}. Seated ('ready') they wait for
  // the word, play it, and wait again; after ASK seconds without an answer they go home
  const ASK=600, BREATH=4, NEAR=(parseFloat(NT('music.near',0))||40)*60000, SHORT=5*60000;   // with less than SHORT of a meal left they do not sit down any more
  function stateNan(m,now,el){ const L=list('nan'), q=m.q; for(const c of L) lenOf(c.file);
    let s=m.t0+LEAD.nan*1000, free=s, out=[], none=false; if(q){ s=q.at+BREATH*1000; const pr=programme({k:'nan',f:q.f}); out=pr.out; none=!out.length; free=s+pr.total*1000; }
    // the meals of today, as moments: [from, to]
    const T=taipeiNow(), W=MEALS.filter(M=>M.k!=='n').map(M=>[now+(M.at-T.min)*60000,now+(M.at+M.eat-T.min)*60000]);
    let end=m.end||free+ASK*1000; if(!m.end){ const w=W.find(([a,b])=>a<end&&free<b-SHORT); if(w) end=Math.max(end,w[1]+ASK*1000); }     // the time at table does not count as waiting
    const w=W.find(([a,b])=>end>=a-NEAR&&end<b-SHORT), go=w?w[1]:end;
    const at=(now-s)/1000, ph=now>=go?'leave':now>=end?'stay':q&&now>=s&&now<free?'play':el>=LEAD.nan?'ready':el>=COME?'come':'call', song=ph==='play'?out.find(p=>at>=p[2]&&at<p[2]+p[1]):null;
    return {m,k:'nan',ph,el,at,end,go,song,round:q?q.at:0,open:ph==='ready'&&!(q&&now<s),sound:ph==='play'&&(!!song||none)}; }
  let S=null;

  /* ---- the five of 遏雲軒 ---- */
  const hide=n=>{ n.away=true; n.g.visible=false; n.act='away'; n.path=[]; n.busyUntil=Date.now()+1500; };
  const show=(n,p)=>{ n.away=false; n.g.visible=true; n.act='idle'; npcPlace(n,p); };
  const sit=n=>{ const q=NANGUAN[n.troupe]; n.path=[]; n.then=null; npcPlace(n,q.at,q.yaw); n.myaw=q.yaw; n.pose='nanguan'; n.act='staff'; n.busyUntil=Date.now()+1000; };
  const via=(n,pts,then)=>npcGo(n,pts[0],m=>pts.length>1?via(m,pts.slice(1),then):then(m));
  const say=(n,key)=>{ if(near(n,14)) sayK(n.id,key); };
  TR.forEach((n,i)=>{ n.i=i; hide(n); });
  // at table: the small one, brought out for them, next to each other; if visitors sit there, the free place at the big one
  const EATAT=[12,13,14,15,16,17,3], plate=()=>{ const T=new Set(Object.values(DINE_SEAT)); return EATAT.map(i=>DINE.seats[i].si).find(si=>!T.has(si)&&ME.seat!==si&&!occupied(si)); };
  function dines(n,ph){ const M=mealState(), eat=M.phase==='eat'&&M.k!=='n';
    if(DINE_SEAT[n.id]!=null){ if(eat) return window.__mealPlan(n); if(n.seated) mealStand(n); delete DINE_SEAT[n.id]; return false; }
    if(!eat||!DINE.out||n.away||n.pose!=='nanguan'||(ph!=='ready'&&ph!=='stay')||n.meal===M.id||M.endMs-Date.now()<SHORT||M.r*60<(4-n.i)*1.7) return false;
    const si=plate(); if(si==null) return false; n.pose=null; npcPlace(n,DECK[n.troupe]); DINE_SEAT[n.id]=si; return window.__mealPlan(n); }
  function troupe(n){ const now=Date.now(), nan=S&&S.k==='nan', ph=nan?S.ph:'off';
    if(dines(n,ph)) return;
    if(ph==='come'||ph==='ready'||ph==='play'||ph==='stay'){
      if(n.pose==='nanguan'){ n.busyUntil=now+1000; return; }
      if(n.away){ if(ph!=='come'){ show(n,DECK[n.troupe]); sit(n); return; }
        if(S.el<COME+25){ show(n,{x:ROAD.x+n.i*1.15,z:ROAD.z}); return via(n,[{x:50.4+n.i*.25,z:9.8},DECK[n.troupe]],sit); }     // in at the gate, one behind the other
        show(n,{x:HALL.x+n.i*.7,z:HALL.z}); }
      npcGo(n,DECK[n.troupe],sit); return; }
    if(n.away){ n.busyUntil=now+1000; return; }
    // home again, the ones at the front of the stage first
    if(n.pose){ const wait=(4-n.i)*1700; if(nan&&now<S.go+wait+(n.i?0:1500)){ n.busyUntil=now+300; return; } n.pose=null; npcPlace(n,DECK[n.troupe]); }
    via(n,[ROAD,OUT],hide); }
  const ext0=window.__extPlan; window.__extPlan=n=>{ if(!n.troupe) return ext0?ext0(n):false; troupe(n); return true; };

  /* ---- 小穎 at the piano, and those who listen ---- */
  const BENCH=SEATS.findIndex(s=>s.kind==='ntbench'), sofa=(x,z)=>SEATS.findIndex(s=>s.kind==='ntsofa'&&Math.hypot(s.x-x,s.z-z)<.1);
  // everything about the piano is reckoned from its bench, whichever way it stands: f metres before the player, r to the right (the open side of the lid)
  const byPiano=(f,r)=>{ const b=SEATS[BENCH], s=Math.sin(b.yaw), c=Math.cos(b.yaw); return {x:b.x-s*f+c*r,z:b.z-c*f-s*r}; };
  SRC.pno=byPiano(.75,0);
  const level=p=>[[.22,0],[-.22,0],[0,.22],[0,-.22]].every(([x,z])=>(floorY(p.x+x,p.z+z)||0)===(floorY(p.x,p.z)||0));   // not astride the edge of a step
  // open floor in the hall, clear of the axis and of the way to the bench, at least so far from the others
  const stand=(L,near)=>{ const out=[]; for(const [f,r] of L) for(const e of [1,-1]){ const p=byPiano(f,r*e), a=SEATS[BENCH].ap; if(out.length<2&&p.x>HX[0]+.4&&p.x<HX[1]-.35&&p.z>HZ[0]+.35&&p.z<HZ[1]-.35&&Math.abs(p.z-9.8)>.9&&Math.hypot(p.x-a.x,p.z-a.z)>.75&&walkable(p.x,p.z)&&level(p)&&!out.concat(near||[]).some(q=>Math.hypot(q.x-p.x,q.z-p.z)<.8)) out.push(p); } return out; };
  const KIDS=stand([[.87,1.4],[1.77,1.4],[.87,1.72],[1.77,1.72],[.4,1.4],[1.3,1.7],[2.2,1.5],[0,1.6]]), GROWN=stand([[-1.4,1.55],[-.4,2.15],[.8,2.3],[1.8,2.4],[-1.6,.6],[-1.2,2.4],[2.6,2.4]],KIDS);
  // the middle of the settee and one pair of armchairs stay free for whoever visits
  const PLACES={pno:[...KIDS.map(p=>({kid:1,p})),{si:sofa(12.07,13.99)},{si:sofa(13.36,12.17)},{si:sofa(13.36,13.37)},...GROWN.map(p=>({p}))],
    nan:[{kid:1,p:P(9.5,12.0)},{kid:1,p:P(9.6,13.6)},{si:sofa(13.36,12.17)},{si:sofa(13.36,13.37)},{si:sofa(12.07,13.99)},{si:sofa(12.07,11.55)},{p:P(10.0,11.0)},{p:P(10.0,14.2)}]};
  const ORDER=['lai','fu','li','he','shui','cai','huo','chun','yu'];
  const mealNow=()=>{ const p=mealState().phase; return p==='serve'||p==='eat'; };
  const free=n=>canAct(n)&&!n.mus&&!n.seated&&(!n.pose||n.pose==='dsit'||n.pose==='tea')&&!(n.musNo>Date.now())&&!(n.id==='huo'&&mealState().phase);
  const seatFree=si=>si>=0&&ME.seat!==si&&!occupied(si);
  // taken by an errand, a scene or a roll call: whoever it is gets up, and the music has no more claim on them
  const leave0=leaveSpot; leaveSpot=function(n){ if(n.mus){ n.mus=null; n.myaw=null; n.musNo=Date.now()+60000; } return leave0(n); };
  const take=(n,as)=>{ leaveSpot(n); n.mus=as; n.errand=true; n.task=null; n.next=null; n.then=null; n.carry=null; n.prop=null; n.path=[]; n.act='idle'; n.busyUntil=Infinity; };
  const release=n=>{ if(!n.mus) return; leaveSpot(n); n.musNo=0; n.errand=false; n.path=[]; n.then=null; n.act='idle'; n.busyUntil=Date.now()+300+Math.random()*2500; };
  const chair=(n,si,pose,at)=>{ const s=SEATS[si]; n.sSi=si; npcGo(n,s.ap,m=>{ if(!m.mus) return; npcPlace(m,at||{x:s.x,z:s.z},s.yaw); m.myaw=s.yaw; m.sSi=si; m.pose=pose; m.act='staff'; m.busyUntil=Infinity; }); };
  const spots={}; let hear=0;
  function people(){ const now=Date.now(), on=S&&S.ph!=='leave'&&S.ph!=='stay'&&S.ph!=='call'&&!mealNow();
    for(const id in NPC){ const n=NPC[id]; if(n.mus&&!n.errand){ n.mus=null; n.myaw=null; n.musNo=now+10*60000; } if(n.mus&&n.musK!==(S&&S.k)) release(n); }     // sent back to work by the steward; or the music has changed
    if(!on){ for(const id in NPC) release(NPC[id]); return; }
    if(S.k==='pno'&&!CH.mus&&free(CH)&&seatFree(BENCH)){ take(CH,'play'); CH.musK='pno'; chair(CH,BENCH,'piano',byPiano(.07,0)); }
    // the others hear it and come, one after the other
    if(S.k==='pno'?CH.pose!=='piano':S.el<LEAD.nan-25) return; if(now<hear) return; hear=now+3500;
    const L=PLACES[S.k]; for(const q of L) if(spots[q.p?q.p.x+','+q.p.z:q.si]&&!Object.values(NPC).some(n=>n.mus==='hear'&&n.spot===q)) spots[q.p?q.p.x+','+q.p.z:q.si]=0;
    for(const id of ORDER){ const n=NPC[id]; if(!free(n)) continue; const q=L.find(q=>!!q.kid===!!n.kid&&!spots[q.p?q.p.x+','+q.p.z:q.si]&&(q.p||seatFree(q.si))); if(!q) continue;
      take(n,'hear'); n.musK=S.k; n.spot=q; spots[q.p?q.p.x+','+q.p.z:q.si]=1; if(q.p) npcGo(n,q.p,m=>{ if(!m.mus) return; npcFace(m,SRC[m.musK]); m.myaw=m.yaw; m.act='idle'; m.busyUntil=Infinity; }); else chair(n,q.si,'dsit'); return; } }

  /* ---- the instruments: in the hands while they sit there, back on the chairs when they get up ----
     o: where the foot of the instrument is in the frame of the trunk (x to the right, y from the floor when standing, −z to the front), y: which way its neck goes, z: which way its face looks */
  const HOLD={pipa:{o:[.2,1.05,-.235],y:[-.96,.27,-.03],z:[-.02,.2,-.98]},sanxian:{o:[.14,1.0,-.235],y:[-.84,.54,-.05],z:[-.04,.12,-.99]},erxian:{o:[-.1,.975,-.2],y:[0,1,-.06],z:[0,-.06,-1]},xiao:{},pai:{o:[0,1.17,-.36],y:[1,0,0],z:[0,.94,-.34]}};
  const V=a=>new THREE.Vector3(...a).normalize(), M4=new THREE.Matrix4();
  for(const k in HOLD){ const h=HOLD[k]; if(!h.y) continue; const y=V(h.y), z=V(h.z); z.addScaledVector(y,-z.dot(y)).normalize(); h.q=new THREE.Quaternion().setFromRotationMatrix(M4.makeBasis(new THREE.Vector3().crossVectors(y,z),y,z)); }
  const rest=o=>({p:o.position.clone(),q:o.quaternion.clone()}), back=(o,r)=>{ o.position.copy(r.p); o.quaternion.copy(r.q); };
  const F0=rest(NANGUAN.xiao.f), P0=NANGUAN.pai.slips.map(rest), XQ=new THREE.Quaternion().setFromRotationMatrix(M4.makeBasis(V([0,.86,.5]),V([0,.5,-.86]),V([-1,0,0])));
  function hold(n,k){ const q=NANGUAN[k], U=n.g.userData.parts.U; if(q.with===n) return; q.with=n; U.add(q.I);
    if(HOLD[k].o){ q.I.position.set(...HOLD[k].o); q.I.quaternion.copy(HOLD[k].q); } else { n.g.userData.parts.head.add(q.I); q.I.position.set(0,-.325,-.29); q.I.quaternion.copy(XQ); q.f.position.set(0,0,0); q.f.quaternion.identity(); } }
  function putBack(k){ const q=NANGUAN[k]; if(!q.with) return; q.with=null; q.home.add(q.I); q.I.position.set(0,0,0); q.I.quaternion.identity(); if(q.f) back(q.f,F0); if(q.slips) q.slips.forEach((o,i)=>back(o,P0[i])); if(q.bow) q.bow.position.x=0; }
  const live=()=>!!(S&&S.sound);
  /* ---- how they play. Everything keeps one time (BEAT beats a second), so the plucking, the bow, the clappers and the swaying go together ----
     step(): where a hand has got to that moves on from one place to the next every so many beats and rests there in between; from −1 to 1
     stroke(): one pluck: drawn back slowly (0), across the strings at once (1) */
  const BEAT=.95, SM=THREE.MathUtils.smoothstep, rnd1=(n,k)=>{ const q=Math.sin(n*127.1+k*311.7)*43758.5453; return (q-Math.floor(q))*2-1; };
  const step=(t,every,k,go=.4)=>{ const u=t/every, n=Math.floor(u); return rnd1(n-1,k)+(rnd1(n,k)-rnd1(n-1,k))*SM(u-n,0,go); };
  const stroke=t=>{ const f=t-Math.floor(t); return f<.18?SM(f,0,.18):1-SM(f,.18,.95); };
  const FING=['cup','pinch','soft','lap'], finger=(t,k)=>FING[Math.floor((rnd1(Math.floor(t),k)+1)*1.999)];     // the fingers come down on another note
  // between two phrases the plucking hand leaves the strings and comes back
  const breath=(t,k)=>{ const f=((t+k)%16)/16; return SM(f,.84,.89)-SM(f,.94,1); };
  // the clappers: apart through the bar, together on the beat
  const clap=t=>{ const f=(t/4)%1; return f<.8?SM(f,.02,.7):1-SM(f,.8,.86); };
  const PLAY={
    pipa:(n,t,on)=>{ const u=on?stroke(t*2):0, b=on?breath(t,0):0, l=on?step(t,2,1):0; handTo(n,1,{p:[.03+.02*u,1.165-.085*u+.05*b,-.36-.075*b-.02*(1-u)*on],n:[.12,-.1,1],g:[-.75,-.35-.5*u,0],sh:on&&u>.5?'cup':'soft',pole:[1,-.35,.2],quick:!!on});
      handTo(n,0,{p:[.31+.075*l,1.155-.02*l,-.245],n:[0,.35,-1],g:[-.1,1,.3],sh:on?finger(t*2,2):'cup',grip:true,pole:[.7,-1,.2]}); },
    sanxian:(n,t,on)=>{ const u=on?stroke(t*2+.5):0, b=on?breath(t,1):0, l=on?step(t,2,3):0; handTo(n,1,{p:[.04+.025*u,1.125-.09*u+.05*b,-.36-.075*b-.02*(1-u)*on],n:[.1,-.1,1],g:[-.8,-.3-.5*u,0],sh:on&&u>.5?'cup':'soft',pole:[1,-.3,.2],quick:!!on});
      handTo(n,0,{p:[.32+.1*l,1.28+.064*l,-.265],n:[0,.3,-1],g:[-.45,1,.3],sh:on?finger(t*2+.5,4):'cup',grip:true,pole:[.8,-1,.2]}); },
    // a long bow, a short one, a long one; the left hand slides down the rod and trembles on the held notes
    erxian:(n,t,on)=>{ const q=on?.125*Math.sin(t*Math.PI/2+.6*Math.sin(t*Math.PI/8)):0, l=on?step(t,2,5):0, bow=NANGUAN.erxian.bow; if(bow) bow.position.x=-q; handTo(n,1,{p:[.175+q,1.12-.012*Math.abs(q)*8,-.305],n:[-.35,.85,.1],g:[-.8,-.1,-.55],sh:'pinch',pole:[1,-.5+q*2,.2],quick:!!on});
      handTo(n,0,{p:[.085,1.33+.06*l+(on?.006*Math.sin(t*33):0),-.3],n:[-.95,.05,-.2],g:[-.2,.35,-.9],sh:on?finger(t*2,6):'cup',grip:true,quick:!!on,pole:[.9,-1,.1]}); },
    // the flute goes with the head (hold() puts it there), the hands with the flute
    xiao:(n,t,on)=>{ handTo(n,0,{head:true,p:[.012,-.29,-.32],n:[-.8,.05,.55],g:[-.75,.25,-.6],sh:on?(rnd1(Math.floor(t*2),7)>0?'flat':'cup'):'soft',pole:[1,-.7,.1],quick:!!on}); handTo(n,1,{head:true,p:[.012,-.43,-.385],n:[-.8,.05,.55],g:[-.75,.2,-.6],sh:on?(rnd1(Math.floor(t*2+.5),8)>0?'flat':'cup'):'soft',pole:[1,-.7,.1],quick:!!on}); },
    pai:(n,t,on)=>{ const c=on?clap(t):.1, o=.02+.125*c, y=.055*Math.sin(c*Math.PI/2); NANGUAN.pai.slips.forEach((s,i)=>{ const L=i<2; s.quaternion.identity(); s.rotation.x=(L?1:-1)*.28*c; s.position.set(0,(L?-o:o)+(L?-.012+i*.011:(i-2)*.011),y); }); for(const i of [0,1]) handTo(n,i,{p:[.032+o,1.13+y,-.35],n:[-1,0,0],g:[-.12+.25*c,.45,-.9],sh:'flat',quick:true,pole:[1,-.9,.2]}); } };
  const beats=w=>w*BEAT;
  NHAND_POSE.nanguan=(n,w)=>PLAY[n.troupe](n,beats(w),live()?1:0);
  // 小穎: the left hand keeps the bass going, wide and even; the right one runs and leaps above it; both lift clear of the keys at the end of a phrase
  NHAND_POSE.piano=(n,w)=>{ const on=live()?1:0, t=beats(w), b=on?breath(t,3):0; for(const i of [0,1]){ const r=i?t*3:t*1.5, f=r-Math.floor(r), up=on*Math.sin(Math.PI*f), x=on?(i?.2+.13*step(t,2,9,.3)+.03*step(t,1/3,10):.23+.1*step(t,2/3,11,.6)):.19;
      handTo(n,i,{p:[Math.max(.06,x),1.112+(i?.03:.045)*up+.12*b,-.47+.05*b],n:[0,-1,.05-.35*b],g:[-.12,-.22+.3*up,-1],sh:on?(f<.35?'lap':f<.7?'soft':'cup'):'soft',pole:[.6+.3*b,-1,.3],quick:!!on}); } };
  const pose0=window.__staffPose; window.__staffPose=(n,P,dt,w)=>{ pose0(n,P,dt,w);
    if(n.pose==='piano') n.g.position.y=floorY(n.x,n.z)||0;     // the piano may stand on a platform
    if(n.pose==='nanguan'||n.pose==='piano'){ P.F.position.y=-.33; P.legs[0].rotation.x=P.legs[1].rotation.x=1.5; n._hy=n._turn=0; const on=live()?1:0, t=beats(w), c=Math.PI*2, bar=Math.sin(t*c/8+(n.i||0)*.5), nod=on*stroke(t/2);
      if(n.pose==='piano'){ n._lean=.07+on*(.075*bar+.03*Math.sin(t*c/4)); n._turn=on*.1*Math.sin(t*c/16); n._hy=on*.16*Math.sin(t*c/16+.6); P.head.rotation.x=.24+on*(.13*Math.sin(t*c/8+1)+.05*nod); }
      else { const xiao=n.troupe==='xiao', pai=n.troupe==='pai'; n._lean=.03+on*(xiao?.085:.06)*bar; n._turn=on*(xiao?.1:n.troupe==='erxian'?.09:.06)*Math.sin(t*c/8+1.2+n.i);
        P.head.rotation.x=(xiao?.03:pai?-.03:.12)+on*(xiao?.09*bar:pai?.05*bar+.05*clap(t):.05*bar+.07*nod); n._hy=(n.troupe==='pipa'?-.18:0)+on*(pai?.14:.09)*Math.sin(t*c/16+n.i);
        if(pai&&on&&Math.sin(t*c/8+.4)>-.55) n.mouth=performance.now()+220; } }
    else if(n.mus==='hear'&&n.myaw!=null&&n.act!=='walk'){ const s=SRC[n.musK]; let q=Math.atan2(-(s.x-n.x),-(s.z-n.z))-n.myaw; q=Math.atan2(Math.sin(q),Math.cos(q)); n._hy=Math.max(-1.05,Math.min(1.05,q)); P.head.rotation.x=.02; } };

  /* ---- the sound: loud in the hall, fainter through the courts ---- */
  const AUD={a:null,f:null};
  function sound(){ const s=S&&S.song&&(S.k==='nan'||CH.pose==='piano')?S.song:null, f=s?s[0]:null;
    if(f!==AUD.f){ if(AUD.a) AUD.a.pause(); AUD.f=f; AUD.a=f?new Audio(urlOf(f)):null; }
    const a=AUD.a; if(!a) return; const at=S.at-s[2], q=SRC[S.k], d=Math.hypot(ME.x-q.x,ME.z-q.z), inside=ME.x>HX[0]&&ME.x<HX[1]&&ME.z>HZ[0]&&ME.z<HZ[1];
    a.volume=(inside?Math.max(.5,Math.min(1,1.12-d*.07)):Math.max(0,Math.min(.4,.5-(d-4)*.021)))*(window.__cine&&window.__cine.L.inRoom&&window.__cine.S.p?0:1);
    if(a.readyState>=1&&Math.abs(a.currentTime-at)>1.5&&at<a.duration) a.currentTime=Math.max(0,at); if(a.paused&&!a.ended) a.play().catch(()=>{}); }

  /* ---- what shall it be? asked of the master before anything is played, by the one who sings; whoever walks off and comes back can ask them for the list again */
  const inHall=()=>ME.x>HX[0]&&ME.x<HX[1]&&ME.z>HZ[0]&&ME.z<HZ[1];
  function which(){ const L=list('nan'), id=TR[0].id, tell=(t,f)=>{ if(!HOUSE.mus||HOUSE.mus.k!=='nan'||!S||!S.open) return; npcSay(id,t); hAct({mus:{...HOUSE.mus,q:{f,at:Date.now()}}}); };
    npcSay(id,HF('music.which',{},S.round?1:0));
    npcChoices(id,L.slice(0,7).map(c=>[c.title||c.file,()=>tell(HF('music.go',{曲:c.title||''},0),c.file)]).concat([[NT('music.pick',0),()=>tell(NT('music.go',1),'*')],[NT('music.pick',1),()=>{ if(HOUSE.mus&&HOUSE.mus.k==='nan') hAct({mus:{...HOUSE.mus,end:Date.now()}}); }]]));
    npcBox._far=11; npcBox.className='songs'; }
  /* ---- 小穎's pieces, by composer and title ---- */
  const pieces=()=>{ const L=list('pno'), by=[...new Set(L.map(c=>c.composer||''))]; return by.flatMap(w=>L.filter(c=>(c.composer||'')===w)); };
  const named=c=>(c.composer||'')+'〈'+(c.title||c.file)+'〉', pieceOf=f=>list('pno').find(c=>c.file===f);
  // she is asked for a piece ('*' = what she likes): at the piano she goes straight on, from elsewhere she comes first
  function playIt(f){ const now=Date.now(), c=pieceOf(f), on=S&&S.k==='pno'&&S.ph!=='leave'&&CH.mus==='play', at=on&&CH.pose==='piano';
    if(S&&S.k==='nan'&&S.ph!=='leave'){ npcSay('chun',NT('piano.no',0)); return; }
    if(!on&&(!free(CH)||mealNow())){ npcSay('chun',NT('piano.no',1)); return; }
    npcSay('chun',c?HF('piano.go',{曲:c.title||''},0):NT('piano.go',1)); hAct({mus:{k:'pno',t0:at?now-LEAD.pno*1000:on?S.m.t0:now,q:{f,at:now}}}); }
  function songList(more,pick){ const L=pieces(); npcChoices('chun',L.map(c=>[c.title||c.file,()=>pick(c)]).concat(more)); npcBox._far=11; npcBox.className='songs pno';
    [...npcBox.children].forEach((b,i)=>{ if(i>8) b.querySelector('kbd').style.visibility='hidden'; if(i<L.length){ const w=document.createElement('em'); w.textContent=i&&L[i-1].composer===L[i].composer?'':L[i].composer||''; b.querySelector('kbd').after(w); } }); }
  // one piece: hear about it, or have it played
  function piece(c){ const says=String(c.talk||'').split(/\n+/).map(x=>x.trim()).filter(Boolean); lenOf(c.file); for(const x of says) npcSay('chun',x);
    npcChoices('chun',[[NT('piano.pick',0),()=>playIt(c.file)],[NT('piano.other',0),()=>songs()],[NT('ui.back'),()=>talkMenu('chun')]]); }
  function songs(){ songList([[NT('ui.back'),()=>talkMenu('chun')]],piece); }
  // at the piano: what shall it be?
  function pnoAsk(){ npcSay('chun',NT('music.which',S.round?1:0).replace(/\{稱呼\}/g,titleFill().稱呼)); atPiano(); }
  function atPiano(){ songList([[NT('piano.pick',1),()=>playIt('*')],[NT('piano.other',1),stopPno]],c=>playIt(c.file)); npcBox._list.ap=true; }
  function stopPno(){ const m=S&&S.k==='pno'?S.m:null; if(m) hAct({mus:m.auto?{k:'off',t0:Date.now()}:{...m,end:Date.now()}}); }
  { const top0=window.__dTop; window.__dTop=(id,top)=>{ if(top0) top0(id,top); if(id==='chun'&&list('pno').length) top.push([NT('piano.talk',0),songs]); }; }
  let shown=null, t1=0, said=0, bye=0, stay=0, asked=false, asked2=null;
  ZL_ANIM.push(()=>{ if(!window.__entered) return; const t=performance.now();
    for(const n of TR){ if(n.pose==='nanguan'&&!n.away) hold(n,n.troupe); else putBack(n.troupe); if(n.pose&&n.myaw!=null) n.yaw=n.myaw; }
    for(const id in NPC){ const n=NPC[id]; if(n.mus&&n.myaw!=null&&n.act!=='walk') n.yaw=n.myaw; }
    if(t<t1) return; t1=t+400; S=state(); people(); sound();
    if(!asked){ asked=true; const q=/[?&](nanguan|piano)=1/.exec(location.search); if(q&&/^TEST/.test(playRoom)) hAct({mus:{k:q[1]==='piano'?'pno':'nan',t0:Date.now()}}); }
    // the name of what she has begun to play
    { const f=S&&S.k==='pno'&&S.song&&CH.pose==='piano'?S.song[0]:null; if(f!==shown&&(!f||inHall())){ shown=f; const c=f&&pieceOf(f); if(c) toast(named(c),6000); } }
    if(npcBox._list&&npcBox._list.ap&&!(S&&S.k==='pno'&&S.ph!=='leave')) closeChoices();     // she has got up: too late to choose
    if(S&&S.k==='pno'){ if(!inHall()) asked2=null; const id='p'+S.m.t0+S.round;
      if(S.open&&CH.pose==='piano'&&list('pno').length&&asked2!==id&&inHall()&&!npcBox._list&&!panel.classList.contains('open')&&t>=subUntil){ asked2=id; pnoAsk(); } }
    if(S&&S.k==='nan'){ const L=TR[0], id=S.m.t0;
      if((S.ph==='ready'||S.ph==='play')&&S.el>LEAD.nan+25) for(const n of TR) if(!n.pose&&DINE_SEAT[n.id]==null&&!near(n,9)){ n.away=false; n.g.visible=true; sit(n); }     // held up on the way, and nobody there to see
      if(!inHall()) asked2=null;
      if(S.open&&L.pose==='nanguan'&&asked2!==S.round+id&&inHall()&&!npcBox._list&&!panel.classList.contains('open')&&t>=subUntil){ asked2=S.round+id; which(); }     // he comes into the hall, or a piece has ended
      if(!S.open&&boxFor===L.id) closeChoices();
      if(said!==id&&S.ph==='come'&&!L.away&&L.x<53){ said=id; say(L,'music.come'); }
      if(stay!==id&&S.ph==='stay'&&L.pose){ stay=id; if(near(L,14)) npcSay(L.id,HF('music.meal',{},0)); }
      if(bye!==id&&S.ph==='leave'&&Date.now()-S.go<8000&&(L.pose||L.act==='eat'||S.go>S.end)){ bye=id; if(S.go>S.end){ if(near(L,14)) npcSay(L.id,HF('music.meal',{},1)); } else say(L,'music.bye'); } }
    // the one who keeps the shared state clears it when they are well down the road
    const m=HOUSE.mus; if(m&&hRank()===0&&(m.k==='off'?Date.now()-m.t0>40*60000:S&&S.ph==='leave'&&Date.now()-(S.go||S.end)>(m.k==='nan'?100000:3000))) hAct({mus:m.k==='pno'&&auto()?{k:'off',t0:Date.now()}:null}); });     // she does not sit down again at once if this was within her own hours

  /* ---- talking: not while they play ---- */
  const talkD=window.__dTalk; window.__dTalk=id=>{ const n=NPC[id]; if(n.pose==='nanguan'&&S&&S.open){ which(); return true; } if(id==='chun'&&n.pose==='piano'&&S&&S.k==='pno'&&S.ph!=='leave'&&list('pno').length){ const c=S.song&&pieceOf(S.song[0]); if(c) toast(named(c),6000); atPiano(); return true; }
    if(n.pose==='nanguan'||n.pose==='piano'){ toast(NT('music.hush',0),2600); return true; } if(n.mus==='hear'&&n.act!=='walk'){ npcSay(id,NT('music.hush',1)); return true; } return talkD?talkD(id):false; };
  const talk0=window.__npcTalk2; window.__npcTalk2=id=>{ if(!NPC[id].troupe) return talk0?talk0(id):false; sayK(id,'mt.'+id); return true; };

  /* ---- the steward's buttons ---- */
  const lab=(k,i)=>HT2(k,i).replace('{社}',NT('nt.soc',0)), done=(key,mus)=>()=>{ hAct({mus}); if(key) npcSay('xu',HF(key).replace('{社}',NT('nt.soc',0)).replace('{地}',NT('nt.soc',1))); closePanel(); };
  function buttons(){ const s=state(), now=Date.now(), on=s&&s.ph!=='leave'?s.k:null, out=[]; if(s&&s.ph==='stay') return out;     // they are staying to eat; nothing to call or stop
    out.push(on==='nan'?[lab('music.nan',1),done('music.stop',s.ph==='call'?null:{...s.m,end:now})]:[lab('music.nan',0),done('music.call',{k:'nan',t0:now})]);
    if(on==='pno') out.push([lab('music.pno',1),done('',s.m.auto?{k:'off',t0:now}:{...s.m,end:now})]);
    else if(on!=='nan') out.push([lab('music.pno',0),()=>{ if(!free(CH)||mealNow()){ npcSay('xu',HF('music.no')); return; } done('music.ask',{k:'pno',t0:now})(); }]);
    return out; }
  window.__music={state:()=>S,SRC,buttons,TR,DECK,HOLD,PLACES,HOURS}; }
// {% endraw %}
