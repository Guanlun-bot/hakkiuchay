// {% raw %}
/* ================= 過廳：生火、點餐、拉桿、西洋棋 =================
   What can be done in the 過廳 (furniture in 18a-guoting-hall.js). Shared through the house state (17-steward.js:
   HOUSE.kfire, HOUSE.kq, HOUSE.chess), so everyone in the house sees the same fire, the same orders, the same game.
   - The fireplace: click it to light it or put it out. Flames, glowing embers, a flickering light; crackling when near.
     A few minutes before lights-out 阿財 comes and puts it out.
   - Ordering: a brass bell on each table (and on the counter), or ask 阿春 in the 過廳. Up to three things a time from the
     menu (back office kissa.m.*: coffee, fruit, cake, sundaes). 阿春 makes it behind the bar and brings it on her trolley
     (across the counter for the stools); it stays on the table to be eaten, and she clears it later. Closed while she sleeps.
   - The taps on the counter: pull one for a glass of nitro cold brew or chocolate, carried in your hand like a coffee.
   - Chess: sit at the board. Play 許總管 (two strengths; he comes over and sits opposite) or wait for someone to sit across.
     Full rules; tap a piece, then its square. The game is not kept: it clears when both have left. A third chair to watch. */
{ const inGT=p=>p.x>25.25&&p.x<33.55&&p.z>4.58&&p.z<15.02;
  const mat=(c,r=.6,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const Cy=(r1,r2,h,m,x,y,z,par=scene,seg=18)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m); o.position.set(x,y,z); par.add(o); return o; };
  const Lt=(pts,m,x,y,z,par=scene,seg=20)=>{ const o=lathe(pts,m,seg); o.position.set(x,y,z); par.add(o); return o; };
  const Sp=(r,m,x,y,z,par=scene,ws=10,hs=8)=>{ const o=new THREE.Mesh(new THREE.SphereGeometry(r,ws,hs),m); o.position.set(x,y,z); par.add(o); return o; };
  const brass=mat(0xc39b4c,.3,{metalness:.85}), glassM=new THREE.MeshStandardMaterial({color:0xeef6f6,transparent:true,opacity:.25,roughness:.05,depthWrite:false,side:THREE.DoubleSide});
  const lines=k=>String(NT(k)||'').split(/[,，、]/).map(s=>s.trim()).filter(Boolean);
  const chunOK=()=>{ const n=NPC.chun; return n&&n.g.visible&&!n.lie&&!asleepAt(taipeiNow().min); };

  /* ---------------- the fire ---------------- */
  { const FX=25.83, FZ=6.835;
    const flameTex=textCanvas(64,128,(c,w,h)=>{ const g=c.createRadialGradient(w/2,h*.78,2,w/2,h*.62,h*.6); g.addColorStop(0,'rgba(255,250,215,1)'); g.addColorStop(.22,'rgba(255,205,90,.95)'); g.addColorStop(.55,'rgba(240,100,25,.65)'); g.addColorStop(1,'rgba(120,20,0,0)');
      c.fillStyle=g; c.beginPath(); c.moveTo(w/2,0); c.quadraticCurveTo(w*.95,h*.55,w*.82,h*.86); c.quadraticCurveTo(w/2,h*1.02,w*.18,h*.86); c.quadraticCurveTo(w*.05,h*.55,w/2,0); c.fill(); });
    const flames=[]; for(let i=0;i<8;i++){ const m=new THREE.SpriteMaterial({map:flameTex,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}); const s=new THREE.Sprite(m); s.visible=false; scene.add(s); ZL_DYN.push(s);
      flames.push({s,ph:i*1.7,dz:(i-3.5)*.05,dx:(i%2)*.04,h:.2+((i*37)%5)*.025}); }
    const emberM=new THREE.MeshStandardMaterial({color:0x1a0a04,emissive:0xff5a10,emissiveIntensity:0,roughness:1}); ZL_LIVE.push(emberM);
    const ember=new THREE.Mesh(new THREE.BoxGeometry(.12,.02,.34),emberM); ember.position.set(FX-.03,.088,FZ); scene.add(ember); ZL_DYN.push(ember);
    const light=new THREE.PointLight(0xff8a3a,0,6.5,2); light.position.set(FX+.45,.55,FZ); scene.add(light);
    const hit=new THREE.Mesh(new THREE.BoxGeometry(.3,.85,1.3),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})); hit.position.set(FX-.1,.5,FZ); hit.userData={type:'kissa',k:'fire'}; scene.add(hit); pickables.push(hit); ZL_DYN.push(hit);
    let k=0, crack=0, last=performance.now();
    ZL_ANIM.push(()=>{ const t=performance.now()/1000, dt=Math.min(1,t-last/1000); last=t*1000; const on=!!HOUSE.kfire; k+=((on?1:0)-k)*Math.min(1,dt*1.5);
      for(const f of flames){ f.s.visible=k>.02; if(!f.s.visible) continue; const fl=.75+.25*Math.sin(t*9+f.ph)+.15*Math.sin(t*23+f.ph*2);
        f.s.material.opacity=k*.9*Math.min(1,fl); const hh=f.h*(.8+.35*fl)*k; f.s.scale.set(.11+.03*Math.sin(t*5+f.ph),hh,1); f.s.position.set(FX+f.dx,.13+hh/2,FZ+f.dz+.01*Math.sin(t*7+f.ph)); }
      emberM.emissiveIntensity=k*(.9+.3*Math.sin(t*3.1)+.15*Math.sin(t*7.7)); light.intensity=k*(2.4+.5*Math.sin(t*11)+.3*Math.sin(t*17.3));
      if(k>.5){ const d=Math.hypot(ME.x-FX,ME.z-FZ); crack-=dt; if(d<7&&crack<=0){ crack=.08+Math.random()*.5; try{ noiseBurst(.02+Math.random()*.05,1500+Math.random()*3000,3+Math.random()*4,.035*(1-d/7)*k); }catch{} } } });
    KISSA.fireToggle=()=>{ const on=!HOUSE.kfire; hAct({kfire:on?Date.now():0}); toast(NT('kissa.fire',on?0:1),2500); };
    // 阿財 puts it out a few minutes before lights-out; a fire lit in the night goes out by itself after an hour
    let douseAt=0; setInterval(()=>{ if(!window.__entered||!HOUSE.kfire) return; const m=taipeiNow().min, toSleep=((DAY.sleep-m)%1440+1440)%1440, now=Date.now();
      if(toSleep<6&&now-douseAt>10*60000){ douseAt=now; const n=NPC.cai; const out=()=>{ if(HOUSE.kfire&&hRank()===0) hAct({kfire:0}); };
        if(n&&n.g.visible&&!n.lie&&freeForRun('cai')){ doErrand(n,[{to:{x:26.6,z:6.95},face:{x:25.8,z:6.85},act:'prep',dur:4500,on:m2=>{ if(near(m2,9)) npcSay('cai',npcLine('kissa.douse',titleFill())); setTimeout(out,4000); }}]); } else setTimeout(out,60000); }
      if(asleepAt(m)&&now-HOUSE.kfire>3600e3&&hRank()===0) hAct({kfire:0}); },10000); }

  /* ---------------- ordering ---------------- */
  const CATS=['coffee','fruit','cake','sundae'];
  const menu=()=>CATS.map(c=>lines('kissa.m.'+c));
  const STOOLS=[11.47,12.0,12.53,13.06];
  const SPOT={sofa:{c:{x:31.68,y:.452,z:6.38},r:.3,stand:{x:31.68,z:7.08}},fire:{c:{x:27.42,y:.718,z:7.98},r:.17,stand:{x:27.42,z:8.62}},read:{c:{x:26.66,y:.655,z:5.06},r:.13,stand:{x:26.62,z:5.86}}};
  const spotOf=o=>o.spot==='bar'?{c:{x:27.4,y:1.0,z:STOOLS[o.st|0]},r:.0,stand:{x:26.42,z:STOOLS[o.st|0]},bar:true}:SPOT[o.spot]||SPOT.sofa;
  // bells: on the counter and on each table
  { const bell=(x,y,z,spot)=>{ const g=new THREE.Group(); g.position.set(x,y,z); scene.add(g); Cy(.035,.04,.012,mat(0x3a2416,.5),0,.006,0,g); Lt([[0,0],[.03,0],[.031,.005],[.026,.02],[.015,.032],[0,.036]],brass,0,.012,0,g,20); Cy(.003,.003,.012,brass,0,.052,0,g,6); Sp(.006,brass,0,.06,0,g);
      g.traverse(o=>{ if(o.isMesh){ o.userData={type:'kissa',k:'bell',spot}; pickables.push(o); } }); };
    bell(27.45,1.0,11.25,'bar'); bell(32.18,.452,6.2,'sofa'); bell(27.27,.718,7.86,'fire'); bell(26.78,.655,5.18,'read'); }
  const nearestStool=()=>{ let b=0; STOOLS.forEach((z,i)=>{ if(Math.abs(ME.z-z)<Math.abs(ME.z-STOOLS[b])) b=i; }); return b; };
  const mySpot=()=>{ const s=ME.seat>=0?SEATS[ME.seat]:null; if(s&&s.kind==='kissabar') return {spot:'bar',st:nearestStool()};
    let best='sofa', bd=1e9; for(const k in SPOT){ const d=Math.hypot(ME.x-SPOT[k].c.x,ME.z-SPOT[k].c.z); if(d<bd){ bd=d; best=k; } } if(ME.x<28.4&&ME.z>10.8) return {spot:'bar',st:nearestStool()}; return {spot:best}; };
  const live=()=>(HOUSE.kq||[]).filter(o=>Date.now()<oT(o).end);
  // the times of an order, the same in every browser: 阿春 takes them one after another
  function oT(o){ const L=(HOUSE.kq||[]).slice().sort((a,b)=>a.t0-b.t0); let free=0, me=null;
    for(const q of L){ const start=Math.max(q.t0,free), prep=45000+12000*Math.max(0,(q.it||[]).length-1), served=start+prep+(q.spot==='bar'?6000:24000); const T={start,ready:start+prep,served,clear:served+20*60000,end:served+20*60000+40000};
      free=served+(q.spot==='bar'?2000:15000); if(q.id===o.id) me=T; }
    return me||{start:o.t0,ready:o.t0,served:o.t0,clear:o.t0,end:o.t0}; }
  function orderMenu(where){ if(!chunOK()){ toast(NT('kissa.closed'),3500); return; }
    if(live().length>=4){ npcSay('chun',npcLine('kissa.full',titleFill())); toast(NT('kissa.full'),3500); return; }
    const M=menu(), cats=lines('kissa.cats'), pick=[];
    const body=openPanel(NT('kissa.menu.t',0)||'喫茶',`<div class="bp">${M.map((L,c)=>`<h4>${esc(cats[c]||'')}</h4><div class="bl">${L.map((n,i)=>`<button type="button" data-c="${c}" data-i="${i}">${esc(n)}</button>`).join('')}</div>`).join('')}
      <p class="meta" id="kpick">${esc(NT('kissa.menu.t',1))}</p><div class="bl"><button type="button" id="ksend" class="pri">${esc(NT('kissa.send',0))}</button></div></div>`);
    const show=()=>{ body.querySelector('#kpick').textContent=pick.length?NT('kissa.send',1)+pick.map(([c,i])=>M[c][i]).join('、'):NT('kissa.menu.t',1); body.querySelectorAll('[data-c]').forEach(b=>{ const on=pick.some(([c,i])=>c==+b.dataset.c&&i==+b.dataset.i); b.style.boxShadow=on?'0 0 0 2px #8a5a2a inset':''; b.style.fontWeight=on?'bold':''; }); };
    body.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ const c=+b.dataset.c, i=+b.dataset.i, j=pick.findIndex(p=>p[0]===c&&p[1]===i); if(j>=0) pick.splice(j,1); else if(pick.length<3) pick.push([c,i]); show(); });
    body.querySelector('#ksend').onclick=()=>{ if(!pick.length) return; closePanel(); const w=where||mySpot(), now=Date.now();
      const o={id:MY_PID.slice(0,6)+now.toString(36),t0:now,by:myName||'',spot:w.spot,st:w.st|0,it:pick.slice()};
      hAct({kq:live().concat([o])}); try{ LEDGER.add('kissa'); }catch{} npcSay('chun',npcLine('kissa.ok',titleFill())); }; show(); }
  window.__kissaOpt=()=>inGT(ME)?[NT('kissa.order'),()=>orderMenu()]:null;

  // what is set on the table, by kind and number in the menu (the names are the back office's; the looks keep their order)
  const porc=porcelain, cream=mat(0xf6efdc,.6), dark=mat(0x2a160c,.2), milky=mat(0x8a5a3a,.3), sponge=mat(0xe7c27a,.85);
  function cupG(par,liq,top){ const g=new THREE.Group(); par.add(g); Lt([[0,0],[.06,.002],[.065,.008],[.03,.01],[0,.012]],porc,0,0,0,g,20); Lt([[0,0],[.022,0],[.03,.008],[.038,.035],[.041,.055],[.039,.056],[.034,.02],[0,.012]],porc,0,.01,0,g,20);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.04,.002,4,24),gilt); ring.rotation.x=Math.PI/2; ring.position.y=.066; g.add(ring); const hd=new THREE.Mesh(new THREE.TorusGeometry(.013,.004,6,12,Math.PI*1.4),porc); hd.position.set(.042,.04,0); hd.rotation.z=-.7; g.add(hd);
    const l=new THREE.Mesh(new THREE.CircleGeometry(.036,20),liq); l.rotation.x=-Math.PI/2; l.position.y=.058; g.add(l); if(top) Sp(.03,cream,0,.064,0,g,12,8).scale.set(1,.5,1); return g; }
  function plateG(par){ const g=new THREE.Group(); par.add(g); Cy(.09,.075,.012,porc,0,.006,0,g,24); const r=new THREE.Mesh(new THREE.TorusGeometry(.085,.003,4,28),gilt); r.rotation.x=Math.PI/2; r.position.y=.012; g.add(r); return g; }
  function tallG(par,layers,top,cherry){ const g=new THREE.Group(); par.add(g); Cy(.035,.04,.01,porc,0,.005,0,g); Lt([[0,.01],[.01,.01],[.006,.03],[.006,.06],[.02,.07],[.04,.15],[.045,.2],[0,.2]],glassM,0,0,0,g,18);
    let y=.07; for(const [h,c] of layers){ Cy(.04*(y+h)/.2+.004,.04*y/.2+.003,h,mat(c,.45),0,y+h/2,0,g,14); y+=h; } if(top) Sp(.035,cream,0,y+.01,0,g,12,8).scale.set(1,.7,1); if(cherry) Sp(.011,mat(0xc8202c,.35),0,y+.035,0,g); return g; }
  function dish(cat,i){ const g=new THREE.Group();
    if(cat===0){ if(i===3){ Lt([[0,0],[.032,0],[.035,.13],[0,.13]],glassM,0,0,0,g,16); Cy(.03,.028,.1,dark,0,.055,0,g,14); for(let k=0;k<3;k++) Sp(.012,glassM,(k-1)*.012,.1,.005,g,6,5); }
      else if(i===4){ Lt([[0,0],[.025,0],[.006,.02],[.006,.05],[.045,.07],[.05,.1],[0,.1]],glassM,0,0,0,g,16); for(let k=0;k<6;k++){ const b=new THREE.Mesh(new THREE.BoxGeometry(.018,.018,.018),dark); b.position.set(Math.cos(k)*.022,.08,Math.sin(k)*.022); g.add(b); } Sp(.025,cream,0,.095,0,g,10,8).scale.set(1,.6,1); }
      else cupG(g,(i===1||i===5)?milky:dark,i===2); }
    else if(cat===1){ plateG(g); const C=[[0xc83a2a,0xe8902a,0xb8c040,0x7a2a4a],[0xc8e0a0],[0xd8303a],[0xf0d040],[0xf0a030],[0xe8703a],[0xf0e8d0,0xc02a2a],[0xf0b0a0],[0x5a2a5a],[0xc8202c]][i%10];
      for(let k=0;k<7;k++){ const a=k/7*Math.PI*2, c=C[k%C.length]; const p=i===8||i===9?Sp(.014,mat(c,.4),Math.cos(a)*.04,.025,Math.sin(a)*.04,g):(()=>{ const b=new THREE.Mesh(new THREE.BoxGeometry(.04,.02,.022),mat(c,.5)); b.position.set(Math.cos(a)*.045,.022,Math.sin(a)*.045); b.rotation.y=-a; g.add(b); return b; })(); } }
    else if(cat===2){ plateG(g); if(i===0){ const b=new THREE.Mesh(new THREE.BoxGeometry(.09,.045,.05),sponge); b.position.y=.035; g.add(b); const t=new THREE.Mesh(new THREE.BoxGeometry(.09,.008,.05),mat(0x5a3016,.6)); t.position.y=.06; g.add(t); }
      else if(i===6){ Lt([[.035,0],[.03,.02],[.032,.025],[.022,.05],[.024,.06],[.01,.08],[0,.085]],mat(0x7a4a2a,.85),0,.012,0,g,14); Sp(.009,mat(0x5a2a14,.5),0,.1,0,g); }
      else if(i===7){ for(const [dx,dz] of [[-.025,0],[.025,0],[0,.03]]) Sp(.024,mat(0xd8a85a,.75),dx,.03,dz,g,10,8).scale.set(1,.8,1); }
      else if(i===8){ Cy(.06,.055,.02,mat(0xc89858,.7),0,.022,0,g,20); for(let k=0;k<8;k++){ const a=k/8*Math.PI*2; Sp(.011,mat([0xc8202c,0x3a2a5a,0xe8902a,0x7aa040][k%4],.4),Math.cos(a)*.035,.036,Math.sin(a)*.035,g,6,5); } }
      else if(i===9){ Lt([[0,0],[.03,0],[.026,.045],[.018,.05],[0,.051]],mat(0xf0c860,.35),0,.012,0,g,16); Cy(.018,.018,.004,mat(0x6a3410,.3),0,.064,0,g,12); Sp(.01,cream,0,.07,0,g); }
      else { const col=[0,0xe7c27a,0xf6efdc,0x4a2a1a,0xd8a85a,0xf2e2b0][i]||0xe7c27a; const sh=new THREE.Shape(); sh.moveTo(0,0); sh.absarc(0,0,.075,-.45,.45,false); sh.lineTo(0,0);
        const w=new THREE.Mesh(new THREE.ExtrudeGeometry(sh,{depth:.055,bevelEnabled:false}),mat(col,.7)); w.rotation.x=-Math.PI/2; w.position.set(-.035,.012,0); g.add(w);
        if(i===2){ Sp(.012,mat(0xc8202c,.4),.0,.075,0,g); } if(i===4){ const sw=new THREE.Mesh(new THREE.CircleGeometry(.03,16),cream); sw.position.set(.04,.04,0); sw.rotation.y=Math.PI/2; g.add(sw); } } }
    else { if(i===4){ Lt([[0,0],[.03,0],[.033,.16],[0,.16]],glassM,0,0,0,g,16); Cy(.03,.028,.13,new THREE.MeshStandardMaterial({color:0x6ad060,roughness:.1,transparent:true,opacity:.85}),0,.072,0,g,14); Sp(.03,cream,0,.17,0,g,10,8); Sp(.01,mat(0xc8202c,.35),0,.2,0,g); }
      else if(i===5){ Lt([[0,0],[.03,0],[.01,.02],[.01,.04],[.055,.06],[.06,.07],[0,.07]],glassM,0,0,0,g,16); for(const [dx,dz] of [[-.02,0],[.02,.01],[0,-.02]]) Sp(.025,cream,dx,.085,dz,g,10,8); }
      else { const L=[[[.03,0xc8202c],[.03,0xf6efdc],[.03,0xe8a02a]],[[.03,0x4a2a1a],[.03,0xf6efdc],[.03,0x4a2a1a]],[[.03,0x2a160c],[.03,0xf6efdc],[.02,0x2a160c]],[[.03,0xe87080],[.03,0xf6efdc],[.03,0xc8202c]]][i%4]; tallG(g,L,true,true); } }
    return g; }
  const SHOWN=new Map(), BITES=new Map(), RUN=new Map();
  function show(o){ if(SHOWN.has(o.id)) return; const S=spotOf(o), g=new THREE.Group(); g.position.set(S.c.x,S.c.y,S.c.z); scene.add(g); const n=(o.it||[]).length;
    (o.it||[]).forEach(([c,i],k)=>{ const d=dish(c,i); let x=0, z=0; if(S.bar){ x=(k-(n-1)/2)*.03; z=(k-(n-1)/2)*.14; } else { const a=k/Math.max(1,n)*Math.PI*2+.6; x=Math.cos(a)*S.r; z=Math.sin(a)*S.r; } d.position.set(x,0,z); g.add(d);
      d.traverse(m=>{ if(m.isMesh){ m.userData={type:'kissa',k:'dish',oid:o.id,i:k}; pickables.push(m); } }); });
    SHOWN.set(o.id,g); }
  function hide(id){ const g=SHOWN.get(id); if(!g) return; scene.remove(g); g.traverse(m=>{ if(m.isMesh){ const j=pickables.indexOf(m); if(j>=0) pickables.splice(j,1); } }); SHOWN.delete(id); }
  // 阿春 and her trolley: she pushes it from the handle end, the trolley a little ahead of her
  const TH=()=>KISSA.trolleyHome, TP={x:28.34,z:14.0};
  ZL_ANIM.push(()=>{ const t=KISSA.trolley, n=NPC.chun; if(!t) return; if(KISSA.push&&n){ const y=n.yaw||0; t.position.set(n.x-Math.sin(y)*.55,0,n.z-Math.cos(y)*.55); t.rotation.y=y-Math.PI/2; }
    else if(t.position.x!==TH().x||t.position.z!==TH().z){ t.position.set(TH().x,0,TH().z); t.rotation.y=0; } });
  const job=(steps,done)=>{ const n=NPC.chun; leaveSpot(n); n.kJob=true; doErrand(n,steps,m=>{ m.kJob=false; KISSA.push=false; if(done) done(m); }); };
  const trip=(o,act,on)=>{ const S=spotOf(o); if(S.bar) return [{to:{x:S.stand.x,z:S.stand.z},face:{x:28,z:S.stand.z},act,dur:2600,on}];
    return [{to:TP,face:{x:TP.x,z:14.6},act:'load',dur:1500,on:()=>{ KISSA.push=true; }},{to:S.stand,face:S.c,act,dur:3200,on},{to:TP,face:{x:TP.x,z:14.6},act:'unload',dur:1200,on:()=>{ KISSA.push=false; }}]; };
  setInterval(()=>{ if(!window.__entered) return; const now=Date.now(), L=HOUSE.kq||[], chun=NPC.chun, free=chun&&(freeForRun('chun')||chun.kJob)&&!chun.kJob;
    for(const o of L){ const T=oT(o); let R=RUN.get(o.id); if(!R){ R={st:0}; RUN.set(o.id,R); }
      if(now>=T.end){ hide(o.id); continue; }
      if(now>=T.served&&now<T.clear) show(o);
      if(R.st<1&&now>=T.start&&now<T.ready-3000){ if(free){ R.st=1; job([{to:()=>NP.prep,face:{x:25.6,z:NP.prep.z},act:'prep',dur:Math.max(3000,T.ready-now)}]); } else R.st=1; }
      if(R.st<2&&now>=T.ready&&now<T.served+60000){ R.st=2; if(chunOK()&&(freeForRun('chun')||chun.kJob)){ job(trip(o,'unload',m=>{ show(o); if(near(m,9)) npcSay('chun',npcLine('kissa.served',titleFill())); })); } }
      if(R.st<3&&now>=T.clear){ R.st=3; if(chunOK()&&freeForRun('chun')) job(trip(o,'load',()=>hide(o.id))); else setTimeout(()=>hide(o.id),20000); } }
    for(const id of [...SHOWN.keys()]) if(!L.some(o=>o.id===id)) hide(id);
    if(hRank()===0&&L.some(o=>now>=oT(o).end+5000)) hAct({kq:L.filter(o=>now<oT(o).end+5000)}); },1000);
  // eating: click a dish, a few bites
  const eat=u=>{ const o=(HOUSE.kq||[]).find(q=>q.id===u.oid); if(!o) return; const [c,i]=(o.it||[])[u.i]||[]; const nm=(menu()[c]||[])[i]||''; const key=u.oid+':'+u.i; let left=BITES.has(key)?BITES.get(key):4;
    if(left===4) toast(String(NT('snack.eat')).replace('{菜}',nm),2000); left--; BITES.set(key,left); try{ noiseBurst(.05,1600,4,.04); }catch{}
    const kinds=FOOD.kindOf(nm); if(c===3) kinds.push('cool'); if(left===3) setTimeout(()=>FOOD.fx(kinds,nm),600); else if(left>0) toast(NT('food.bited').replace('{名}',nm),1500);
    if(left<=0){ const g=SHOWN.get(o.id); if(g&&g.children[u.i]) g.children[u.i].visible=false; toast(NT('food.done').replace('{名}',nm),2200); } };

  /* ---------------- the taps ---------------- */
  const tapBase=DRINKS.length; for(const nm of lines('kissa.taps').slice(0,2)) DRINKS.push([nm,'',nm]);
  let pouring=null;
  const tap=u=>{ const T=KISSA.taps&&KISSA.taps[u.i]; if(!T||pouring) return; const di=tapBase+u.i; if(!DRINKS[di]) return; pouring={T,t0:performance.now(),di};
    const gl=Lt([[0,0],[.03,0],[.034,.12],[0,.12]],glassM,T.x+.03,1.0,T.z,scene,16), liq=Cy(.029,.027,.001,u.i?mat(0x4a2414,.3):mat(0x2a160c,.25),T.x+.03,1.005,T.z,scene,14); pouring.gl=gl; pouring.liq=liq;
    try{ noiseBurst(2.2,700,1.2,.03); }catch{} };
  ZL_ANIM.push(()=>{ if(!pouring) return; const e=(performance.now()-pouring.t0)/1000, P=pouring;
    P.T.pv.rotation.x=e<2.4?Math.min(.6,e*3):Math.max(0,.6-(e-2.4)*3);
    const h=Math.min(.11,e/2.2*.11); P.liq.scale.y=Math.max(.001,h)/.001; P.liq.position.y=1.005+h/2;
    if(e>2.8){ scene.remove(P.gl); scene.remove(P.liq); P.T.pv.rotation.x=0; pouring=null; setDrink(P.di); toast(String(NT('kissa.pour')).replace('{名}',DRINKS[P.di][0]),2500); } });

  /* ---------------- chess ---------------- */
  const BD=KISSA.board, sq=BD.sq;
  const sqPos=i=>({x:BD.cx+.1925-(i%8)*sq,z:BD.cz-.1925+(i>>3)*sq});
  const V={p:100,n:320,b:330,r:500,q:900,k:0};
  const START={b:'RNBQKBNRPPPPPPPP'+'.'.repeat(32)+'pppppppprnbqkbnr',t:'w',c:'KQkq',ep:-1,h:0};
  const isW=c=>c===c.toUpperCase();
  function attacked(b,s,byW){ const f=s%8, r=s>>3, is=(c,t)=>c!=='.'&&c.toLowerCase()===t&&isW(c)===byW;
    const pr=byW?r-1:r+1; if(pr>=0&&pr<8) for(const df of [-1,1]){ const ff=f+df; if(ff>=0&&ff<8&&is(b[pr*8+ff],'p')) return true; }
    for(const [a,c] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]){ const ff=f+a, rr=r+c; if(ff>=0&&ff<8&&rr>=0&&rr<8&&is(b[rr*8+ff],'n')) return true; }
    for(const [a,c] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){ let ff=f+a, rr=r+c, first=true; while(ff>=0&&ff<8&&rr>=0&&rr<8){ const d=b[rr*8+ff]; if(d!=='.'){ if(isW(d)===byW){ const t=d.toLowerCase(), diag=a&&c; if(t==='q'||(diag&&t==='b')||(!diag&&t==='r')||(first&&t==='k')) return true; } break; } first=false; ff+=a; rr+=c; } }
    return false; }
  function apply(st,m){ const b=st.b.split(''), c=b[m.f], w=st.t==='w', t=c.toLowerCase(); let ep=-1, cr=st.c;
    const cap=b[m.t]!=='.'||(t==='p'&&m.t===st.ep);
    if(t==='p'&&m.t===st.ep) b[m.t+(w?-8:8)]='.';
    if(t==='p'&&Math.abs(m.t-m.f)===16) ep=(m.f+m.t)/2;
    if(t==='k'&&Math.abs(m.t-m.f)===2){ if(m.t>m.f){ b[m.f+1]=b[m.f+3]; b[m.f+3]='.'; } else { b[m.f-1]=b[m.f-4]; b[m.f-4]='.'; } }
    b[m.t]=m.p?(w?m.p.toUpperCase():m.p):c; b[m.f]='.';
    if(t==='k') cr=cr.replace(w?/[KQ]/g:/[kq]/g,''); for(const [s,ch] of [[0,'Q'],[7,'K'],[56,'q'],[63,'k']]) if(m.f===s||m.t===s) cr=cr.replace(ch,'');
    return Object.assign({},st,{b:b.join(''),t:w?'b':'w',c:cr,ep,h:(t==='p'||cap)?0:(st.h||0)+1,last:[m.f,m.t]}); }
  function moves(st){ const b=st.b, w=st.t==='w', out=[];
    for(let i=0;i<64;i++){ const c=b[i]; if(c==='.'||isW(c)!==w) continue; const f=i%8, r=i>>3, t=c.toLowerCase(), foe=d=>d!=='.'&&isW(d)!==w;
      const add=(j,p)=>out.push({f:i,t:j,p:p||''}), ray=(df,dr,slide)=>{ let ff=f+df, rr=r+dr; while(ff>=0&&ff<8&&rr>=0&&rr<8){ const j=rr*8+ff, d=b[j]; if(d==='.') add(j); else { if(foe(d)) add(j); break; } if(!slide) break; ff+=df; rr+=dr; } };
      if(t==='p'){ const dir=w?1:-1, r1=r+dir; if(r1<0||r1>7) continue; const last=r1===7||r1===0, j=r1*8+f;
        if(b[j]==='.'){ add(j,last?'q':''); if(r===(w?1:6)&&b[(r+2*dir)*8+f]==='.') add((r+2*dir)*8+f); }
        for(const df of [-1,1]){ const ff=f+df; if(ff<0||ff>7) continue; const k2=r1*8+ff; if(foe(b[k2])) add(k2,last?'q':''); else if(k2===st.ep) add(k2); } }
      else if(t==='n') for(const [a,c2] of [[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]) ray(a,c2,false);
      else if(t==='k'){ for(const [a,c2] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]) ray(a,c2,false);
        const home=w?4:60; if(i===home&&!attacked(b,i,!w)){ const R=w?'R':'r';
          if(st.c.includes(w?'K':'k')&&b[i+1]==='.'&&b[i+2]==='.'&&b[i+3]===R&&!attacked(b,i+1,!w)&&!attacked(b,i+2,!w)) add(i+2);
          if(st.c.includes(w?'Q':'q')&&b[i-1]==='.'&&b[i-2]==='.'&&b[i-3]==='.'&&b[i-4]===R&&!attacked(b,i-1,!w)&&!attacked(b,i-2,!w)) add(i-2); } }
      else { const D=[]; if(t!=='r') D.push([1,1],[1,-1],[-1,1],[-1,-1]); if(t!=='b') D.push([1,0],[-1,0],[0,1],[0,-1]); for(const [a,c2] of D) ray(a,c2,true); } }
    return out.filter(m=>{ const n=apply(st,m); return !attacked(n.b,n.b.indexOf(w?'K':'k'),!w); }); }
  function status(st){ const w=st.t==='w', chk=attacked(st.b,st.b.indexOf(w?'K':'k'),!w); if(!moves(st).length) return chk?'mate':'stale';
    if((st.h||0)>=100) return 'draw'; const rest=st.b.replace(/[.kK]/g,''); if(!rest||/^[nNbB]$/.test(rest)) return 'draw'; return chk?'check':''; }
  const PST=[0,0,0,0,0,0,0,0,5,10,10,-20,-20,10,10,5,5,-5,-10,0,0,-10,-5,5,0,0,0,20,20,0,0,0,5,5,10,25,25,10,5,5,10,10,20,30,30,20,10,10,50,50,50,50,50,50,50,50,0,0,0,0,0,0,0,0];
  const CEN=i=>{ const f=i%8, r=i>>3; return 14-2*(Math.abs(3.5-f)+Math.abs(3.5-r)); };
  function evalW(b){ let s=0; for(let i=0;i<64;i++){ const c=b[i]; if(c==='.') continue; const w=isW(c), t=c.toLowerCase(), j=w?i:(7-(i>>3))*8+i%8; let v=V[t]+(t==='p'?PST[j]:t==='k'?0:CEN(i)*(t==='n'?2:1)); s+=w?v:-v; } return s; }
  function search(st,d,a,bb){ if(d===0) return (st.t==='w'?1:-1)*evalW(st.b); const ms=moves(st); if(!ms.length){ const w=st.t==='w'; return attacked(st.b,st.b.indexOf(w?'K':'k'),!w)?-99999-d:0; }
    ms.sort((x,y)=>(st.b[y.t]!=='.'?V[st.b[y.t].toLowerCase()]:0)-(st.b[x.t]!=='.'?V[st.b[x.t].toLowerCase()]:0));
    for(const m of ms){ const v=-search(apply(st,m),d-1,-bb,-a); if(v>a) a=v; if(a>=bb) break; } return a; }
  function bestMove(st,lv){ const ms=moves(st); let bm=ms[0], bv=-1e9; for(const m of ms){ let v=-search(apply(st,m),lv?2:0,-1e9,1e9); v+=Math.random()*(lv?8:140); if(v>bv){ bv=v; bm=m; } } return bm; }
  // the pieces: turned ivory and ebony, rebuilt from the shared position whenever it changes
  const PROF={p:[[0,0],[.017,0],[.017,.004],[.012,.008],[.008,.012],[.005,.024],[.01,.027],[.005,.029],[0,.03]],r:[[0,0],[.019,0],[.019,.005],[.014,.01],[.012,.038],[.016,.041],[.016,.052],[0,.052]],
    n:[[0,0],[.019,0],[.019,.005],[.014,.01],[.011,.022],[.015,.025],[0,.025]],b:[[0,0],[.018,0],[.018,.005],[.012,.01],[.007,.032],[.012,.035],[.007,.038],[.011,.048],[.008,.056],[.003,.062],[0,.064]],
    q:[[0,0],[.02,0],[.02,.005],[.014,.01],[.008,.042],[.014,.046],[.009,.05],[.014,.064],[.01,.066],[0,.068]],k:[[0,0],[.02,0],[.02,.005],[.014,.01],[.008,.046],[.014,.05],[.009,.054],[.013,.068],[0,.07]]};
  const TPL={}; for(const w of [true,false]) for(const t of 'prnbqk'){ const m=w?BD.ivory:BD.ebony, g=new THREE.Group(); g.add(lathe(PROF[t],m,14));
    if(t==='p') Sp(.009,m,0,.036,0,g); if(t==='r') for(let i=0;i<4;i++){ const a=i/4*Math.PI*2, b=new THREE.Mesh(new THREE.BoxGeometry(.007,.008,.007),m); b.position.set(Math.cos(a)*.011,.056,Math.sin(a)*.011); g.add(b); }
    if(t==='n'){ const fw=w?1:-1, nk=new THREE.Mesh(new THREE.BoxGeometry(.014,.032,.02),m); nk.position.set(0,.04,fw*.002); nk.rotation.x=fw*.25; g.add(nk); const hd=new THREE.Mesh(new THREE.BoxGeometry(.013,.013,.026),m); hd.position.set(0,.055,fw*.009); hd.rotation.x=fw*.35; g.add(hd); }
    if(t==='b') Sp(.004,m,0,.066,0,g,6,5); if(t==='q'){ for(let i=0;i<6;i++){ const a=i/6*Math.PI*2; Sp(.003,m,Math.cos(a)*.011,.069,Math.sin(a)*.011,g,5,4); } Sp(.005,m,0,.072,0,g,6,5); }
    if(t==='k'){ const a=new THREE.Mesh(new THREE.BoxGeometry(.004,.018,.004),m); a.position.y=.078; g.add(a); const c=new THREE.Mesh(new THREE.BoxGeometry(.012,.004,.004),m); c.position.y=.081; g.add(c); }
    TPL[(w?'W':'B')+t]=g; }
  const PIECES=new THREE.Group(); scene.add(PIECES); ZL_DYN.push(PIECES);
  const MARK=new THREE.Group(); scene.add(MARK); ZL_DYN.push(MARK); const markM=new THREE.MeshBasicMaterial({color:0x6ad080,transparent:true,opacity:.75,depthWrite:false}), selM=new THREE.MeshBasicMaterial({color:0xf0d060,transparent:true,opacity:.8,depthWrite:false}), lastM=new THREE.MeshBasicMaterial({color:0xe0a040,transparent:true,opacity:.35,depthWrite:false});
  { const p=new THREE.Mesh(new THREE.PlaneGeometry(8*sq,8*sq),new THREE.MeshBasicMaterial({transparent:true,opacity:0,depthWrite:false})); p.rotation.x=-Math.PI/2; p.position.set(BD.cx,BD.top+.004,BD.cz); p.userData={type:'kissa',k:'board'}; scene.add(p); pickables.push(p); ZL_DYN.push(p); }
  let drawn='', sel=-1;
  const cur=()=>HOUSE.chess||Object.assign({},START,{pw:null,pb:null});
  function draw(){ const st=cur(), key=st.b+sel+(st.last||[]).join(); if(key===drawn) return; drawn=key;
    PIECES.clear(); for(let i=0;i<64;i++){ const c=st.b[i]; if(c==='.') continue; const g=TPL[(isW(c)?'W':'B')+c.toLowerCase()].clone(); const p=sqPos(i); g.position.set(p.x,BD.top+.002,p.z); g.traverse(o=>{ if(o.isMesh) o.userData={type:'kissa',k:'board'}; }); PIECES.add(g); }
    MARK.clear(); const ring=(i,m,r)=>{ const p=sqPos(i), o=new THREE.Mesh(new THREE.RingGeometry(r*.55,r,20),m); o.rotation.x=-Math.PI/2; o.position.set(p.x,BD.top+.003,p.z); MARK.add(o); };
    for(const i of st.last||[]) ring(i,lastM,sq*.48);
    if(sel>=0){ ring(sel,selM,sq*.48); for(const m of moves(st)) if(m.f===sel){ const p=sqPos(m.t), d=new THREE.Mesh(new THREE.CircleGeometry(sq*.16,14),markM); d.rotation.x=-Math.PI/2; d.position.set(p.x,BD.top+.004,p.z); MARK.add(d); } } }
  // who plays: the two chess chairs (south = white, north = black); 許總管 plays the side nobody sits on
  const S0=KISSA.chessSeats[0], S1=KISSA.chessSeats[1];
  const mySide=()=>ME.seat===S0?'w':ME.seat===S1?'b':null;
  const hud=document.createElement('div'); hud.style.cssText='position:fixed;left:50%;bottom:18px;transform:translateX(-50%);background:rgba(30,22,16,.86);color:#f3ead4;padding:8px 14px;border-radius:8px;font:14px "Noto Serif TC",serif;display:none;z-index:30;gap:10px;align-items:center';
  hud.innerHTML='<span id="kch"></span><button type="button" id="kchr" style="margin-left:10px"></button><button type="button" id="kchq"></button>'; document.body.appendChild(hud);
  const setChess=st=>hAct({chess:st});
  function xuSit(side){ const n=NPC.xu; if(!n||n.look) return; const si=side==='w'?S0:S1; if(n.sSi===si) return; leaveSpot(n); n.errand=true; n.task=null; n.next=null; n.carry=null; n.kChess=true; seatAt(n,si,'dsit',Infinity); }
  function xuLeave(){ const n=NPC.xu; if(!n||!n.kChess) return; n.kChess=false; leaveSpot(n); n.errand=false; n.busyUntil=0; n.act='idle'; }
  function start(side,opp,lv){ const st=Object.assign({},START,{pw:side==='w'?MY_PID:opp,pb:side==='b'?MY_PID:opp,nw:side==='w'?myName:'',nb:side==='b'?myName:'',lv:lv|0,res:''});
    if(opp==='xu'){ st[side==='w'?'nb':'nw']=npcName('xu'); } setChess(st); if(opp==='xu') npcSay('xu',npcLine('kissa.xu.start',titleFill())); }
  function choose(side){ const st=HOUSE.chess, other=side==='w'?'pb':'pw', me=side==='w'?'pw':'pb';
    if(st&&st[other]&&st[other]!=='xu'&&!st[me]){ setChess(Object.assign({},st,{[me]:MY_PID,['n'+side]:myName})); return; }
    if(st&&st[me]===MY_PID) return;
    const P=lines('kissa.chess.pick'); const body=openPanel(NT('kissa.chess.t'),`<div class="bp"><div class="bl"><button type="button" data-x="0">${esc(NT('kissa.chess.pick',0))}</button><button type="button" data-x="1">${esc(NT('kissa.chess.pick',1))}</button><button type="button" data-x="2">${esc(NT('kissa.chess.wait'))}</button></div></div>`);
    body.querySelectorAll('[data-x]').forEach(b=>b.onclick=()=>{ closePanel(); const x=+b.dataset.x; if(x<2) start(side,'xu',x); else setChess(Object.assign({},START,{[me]:MY_PID,['n'+side]:myName,pw:side==='w'?MY_PID:null,pb:side==='b'?MY_PID:null,lv:0,res:''})); }); }
  let wasSide=null, thinking=false;
  function leave(side){ const st=HOUSE.chess; if(!st) return; const me=side==='w'?'pw':'pb', other=side==='w'?'pb':'pw'; if(st[me]!==MY_PID) return;
    if(!st[other]||st[other]==='xu') setChess(null); else setChess(Object.assign({},st,{[me]:null})); }
  const resText=st=>{ const s=status(st), C=lines('kissa.chess.color'); if(s==='mate') return String(NT('kissa.chess.res',0)).replace('{色}',st.t==='w'?C[1]:C[0]); if(s==='stale'||s==='draw') return NT('kissa.chess.res',1); return ''; };
  function moved(st0,st){ setChess(st); const s=status(st); if(s==='check') toast(NT('kissa.chess.check'),1500); if(s==='mate'||s==='stale'||s==='draw') toast(resText(st),4000);
    const xuSide=st.pw==='xu'?'w':st.pb==='xu'?'b':null; if(xuSide){ if(s==='mate') npcSay('xu',npcLine(st.t===xuSide?'kissa.xu.lose':'kissa.xu.win',titleFill())); else if(s==='check'&&st.t!==xuSide) npcSay('xu',npcLine('kissa.xu.check',titleFill())); } }
  hud.querySelector('#kchr').onclick=()=>{ const st=HOUSE.chess; if(!st) return; setChess(Object.assign({},START,{pw:st.pw,pb:st.pb,nw:st.nw,nb:st.nb,lv:st.lv,res:''})); sel=-1; };
  hud.querySelector('#kchq').onclick=()=>{ const st=HOUSE.chess, side=mySide(); if(!st||!side||status(st)==='mate') return; const C=lines('kissa.chess.color'); toast(String(NT('kissa.chess.res',0)).replace('{色}',side==='w'?C[1]:C[0]),4000); setChess(Object.assign({},START,{pw:st.pw,pb:st.pb,nw:st.nw,nb:st.nb,lv:st.lv,res:''})); sel=-1; };
  const board=h=>{ const side=mySide(), st=HOUSE.chess; if(!side||!st||st.t!==side||(side==='w'?st.pw:st.pb)!==MY_PID){ if(side&&st&&st.t!==side) toast(NT('kissa.chess.turn',1),1200); return; }
    if(status(st)==='mate'||status(st)==='stale'||status(st)==='draw') return;
    const f=Math.round((BD.cx+.1925-h.point.x)/sq), r=Math.round((h.point.z-(BD.cz-.1925))/sq); if(f<0||f>7||r<0||r>7) return; const i=r*8+f, c=st.b[i];
    if(sel>=0){ const m=moves(st).find(m=>m.f===sel&&m.t===i); if(m){ sel=-1; try{ noiseBurst(.04,900,3,.05); }catch{} moved(st,apply(st,m)); return; } }
    sel=(c!=='.'&&isW(c)===(side==='w'))?i:-1; drawn=''; };
  ZL_ANIM.push(()=>{ draw(); const side=mySide(), st=HOUSE.chess;
    if(side!==wasSide){ if(wasSide) leave(wasSide); if(side) choose(side); wasSide=side; sel=-1; drawn=''; }
    // 許總管 at the board: every browser seats him while a game with him is on; the player's browser makes his moves
    const xuSide=st&&(st.pw==='xu'?'w':st.pb==='xu'?'b':null); if(xuSide) xuSit(xuSide); else xuLeave();
    if(st&&xuSide&&st.t===xuSide&&!thinking&&(st.pw===MY_PID||st.pb===MY_PID)&&!status(st).match(/mate|stale|draw/)){ thinking=true; const b0=st.b;
      setTimeout(()=>{ thinking=false; const s2=HOUSE.chess; if(!s2||s2.b!==b0) return; const m=bestMove(s2,s2.lv); if(m) moved(s2,apply(s2,m)); },1200+Math.random()*2200); }
    if(side&&st){ hud.style.display='flex'; const C=lines('kissa.chess.color'), res=resText(st); hud.querySelector('#kch').textContent=res||String(NT('kissa.chess.t',1)).replace('{色}',side==='w'?C[0]:C[1])+'　'+NT('kissa.chess.turn',st.t===side?0:1);
      hud.querySelector('#kchr').textContent=NT('kissa.chess.reset',0); hud.querySelector('#kchq').textContent=NT('kissa.chess.reset',1); } else hud.style.display='none'; });
  // a player who has left the house gives up their side; the oldest browser tidies
  setInterval(()=>{ const st=HOUSE.chess; if(!st||hRank()!==0) return; const here=new Set([...((NET.peers&&NET.peers.keys&&NET.peers.keys())||[]),MY_PID]);
    const gone=p=>p&&p!=='xu'&&!here.has(p); if(gone(st.pw)||gone(st.pb)){ const n=Object.assign({},st); if(gone(n.pw)) n.pw=null; if(gone(n.pb)) n.pb=null; const humans=[n.pw,n.pb].filter(p=>p&&p!=='xu'); setChess(humans.length?n:null); } },15000);
  // while he is at the board, 許總管 waits for the game to end
  { const base=xuCome; xuCome=function(){ if(NPC.xu&&NPC.xu.kChess){ toast(NT('kissa.xu.busy'),3000); return; } return base.apply(this,arguments); }; }

  /* ---------------- clicks ---------------- */
  window.__kissaAct=(u,h)=>{ if(u.k==='fire') return KISSA.fireToggle();
    if(u.k==='bell'){ try{ noiseBurst(.6,2600,40,.05); noiseBurst(.6,3900,40,.03,.02); }catch{} return orderMenu(u.spot==='bar'?{spot:'bar',st:nearestStool()}:{spot:u.spot}); }
    if(u.k==='dish') return eat(u); if(u.k==='tap') return tap(u); if(u.k==='board') return board(h); };
}
// {% endraw %}
