// {% raw %}
/* ================= 過廳：生火、點餐、拉桿、立鐘 =================
   What can be done in the 過廳 (furniture in 18a-guoting-hall.js; the poker table in 18c-guoting-poker.js). Shared through
   the house state (17-steward.js: HOUSE.kfire, HOUSE.kq), so everyone in the house sees the same fire and the same orders.
   - The fireplace: click it to light it or put it out. Flames, glowing embers, a flickering light; crackling when near.
     A few minutes before lights-out 阿翔 comes and puts it out.
   - Ordering: a brass bell on each table (and on the counter), or ask 小穎 in the 過廳. Up to three things a time from the
     menu, shown in Chinese (back office kissa.m.*: espresso, pour-over, kissaten classics, fruit, cake, sundaes; the English
     names in 乙). Every coffee asks for a bean: fourteen origins by region (kissa.region, kissa.bean.*). 小穎 takes the
     beans from their jar, grinds them, makes it behind the bar and brings it on her trolley (across the counter for the
     stools); it stays on the table, under its English name and bean, to be drunk or eaten; she clears it later.
     Closed while she sleeps.
   - The taps on the counter: pull one for a glass of nitro cold brew or chocolate, carried in your hand (English names).
   - The grinder: click it to hear it. The long-case clock ticks within the hall and strikes the hours. */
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
    // 阿翔 puts it out a few minutes before lights-out; a fire lit in the night goes out by itself after an hour
    let douseAt=0; setInterval(()=>{ if(!window.__entered||!HOUSE.kfire) return; const m=taipeiNow().min, toSleep=((DAY.sleep-m)%1440+1440)%1440, now=Date.now();
      if(toSleep<6&&now-douseAt>10*60000){ douseAt=now; const n=NPC.cai; const out=()=>{ if(HOUSE.kfire&&hRank()===0) hAct({kfire:0}); };
        if(n&&n.g.visible&&!n.lie&&freeForRun('cai')){ doErrand(n,[{to:{x:26.6,z:6.95},face:{x:25.8,z:6.85},act:'prep',dur:4500,on:m2=>{ if(near(m2,9)) npcSay('cai',npcLine('kissa.douse',titleFill())); setTimeout(out,4000); }}]); } else setTimeout(out,60000); }
      if(asleepAt(m)&&now-HOUSE.kfire>3600e3&&hRank()===0) hAct({kfire:0}); },10000); }

  /* ---------------- ordering ---------------- */
  // six categories; 甲 holds the Chinese names (shown on the menu), 乙 the English ones (what is served is called by them)
  const CATS=['espresso','pour','classic','fruit','cake','sundae'], COFFEE=3;
  const linesB=k=>String(NT(k,1)||'').split(/[,，、]/).map(x=>x.trim()).filter(Boolean);
  const menu=()=>CATS.map(c=>lines('kissa.m.'+c)), menuEN=()=>CATS.map(c=>linesB('kissa.m.'+c));
  const ORIG=()=>KISSA.origins||[], REG=()=>lines('kissa.region');
  const beanOf=b=>ORIG()[b]||null;
  // what a served thing is called: coffee by its English name and bean, the rest by the menu's name
  function itemName(it){ const [c,i,b]=it||[]; if(c<COFFEE){ const en=(menuEN()[c]||[])[i]||(menu()[c]||[])[i]||'', bn=beanOf(b); return (en+(bn&&bn[1]?' · '+bn[1]:'')).toUpperCase(); } return (menu()[c]||[])[i]||''; }
  const STOOLS=KISSA.stools;
  const SPOT={sofa:{c:{x:31.68,y:.452,z:6.38},r:.3,stand:{x:31.68,z:7.08}},fire:{c:{x:27.85,y:.718,z:7.98},r:.17,stand:{x:27.85,z:8.62}},read:{c:{x:26.66,y:.655,z:5.06},r:.13,stand:{x:26.62,z:5.86}}};
  const spotOf=o=>o.spot==='bar'?{c:{x:27.32,y:1.0,z:STOOLS[Math.min(STOOLS.length-1,o.st|0)]},r:.0,stand:{x:26.42,z:STOOLS[Math.min(STOOLS.length-1,o.st|0)]},bar:true}:SPOT[o.spot]||SPOT.sofa;
  // bells: on the counter and on each table
  { const bell=(x,y,z,spot)=>{ const g=new THREE.Group(); g.position.set(x,y,z); scene.add(g); Cy(.035,.04,.012,mat(0x3a2416,.5),0,.006,0,g); Lt([[0,0],[.03,0],[.031,.005],[.026,.02],[.015,.032],[0,.036]],brass,0,.012,0,g,20); Cy(.003,.003,.012,brass,0,.052,0,g,6); Sp(.006,brass,0,.06,0,g);
      g.traverse(o=>{ if(o.isMesh){ o.userData={type:'kissa',k:'bell',spot}; pickables.push(o); } }); };
    bell(27.32,1.0,11.08,'bar'); bell(32.18,.452,6.2,'sofa'); bell(27.7,.718,7.86,'fire'); bell(26.78,.655,5.18,'read'); }
  const nearestStool=()=>{ let b=0; STOOLS.forEach((z,i)=>{ if(Math.abs(ME.z-z)<Math.abs(ME.z-STOOLS[b])) b=i; }); return b; };
  const mySpot=()=>{ const s=ME.seat>=0?SEATS[ME.seat]:null; if(s&&s.kind==='kissabar') return {spot:'bar',st:nearestStool()};
    let best='sofa', bd=1e9; for(const k in SPOT){ const d=Math.hypot(ME.x-SPOT[k].c.x,ME.z-SPOT[k].c.z); if(d<bd){ bd=d; best=k; } } if(ME.x<28.4&&ME.z>10.8) return {spot:'bar',st:nearestStool()}; return {spot:best}; };
  const live=()=>(HOUSE.kq||[]).filter(o=>Date.now()<oT(o).end);
  // the times of an order, the same in every browser: 小穎 takes them one after another
  function oT(o){ const L=(HOUSE.kq||[]).slice().sort((a,b)=>a.t0-b.t0); let free=0, me=null;
    for(const q of L){ const start=Math.max(q.t0,free), prep=45000+12000*Math.max(0,(q.it||[]).length-1), served=start+prep+(q.spot==='bar'?6000:24000); const T={start,ready:start+prep,served,clear:served+20*60000,end:served+20*60000+40000};
      free=served+(q.spot==='bar'?2000:15000); if(q.id===o.id) me=T; }
    return me||{start:o.t0,ready:o.t0,served:o.t0,clear:o.t0,end:o.t0}; }
  function orderMenu(where){ if(!chunOK()){ toast(NT('kissa.closed'),3500); return; }
    if(live().length>=4){ npcSay('chun',npcLine('kissa.full',titleFill())); toast(NT('kissa.full'),3500); return; }
    const M=menu(), cats=lines('kissa.cats'), pick=[];
    const body=openPanel(NT('kissa.menu.t',0)||'喫茶','<div class="bp" id="kmenu"></div>'), root=body.querySelector('#kmenu');
    const label=([c,i,b])=>M[c][i]+(c<COFFEE&&beanOf(b)?'（'+beanOf(b)[0]+'）':'');
    function list(){ root.innerHTML=`${M.map((L,c)=>`<h4>${esc(cats[c]||'')}</h4><div class="bl">${L.map((n,i)=>`<button type="button" data-c="${c}" data-i="${i}">${esc(n)}</button>`).join('')}</div>`).join('')}
      <p class="meta" id="kpick"></p><div class="bl"><button type="button" id="ksend" class="pri">${esc(NT('kissa.send',0))}</button></div>`;
      root.querySelector('#kpick').textContent=pick.length?NT('kissa.send',1)+pick.map(label).join('、'):NT('kissa.menu.t',1);
      root.querySelectorAll('[data-c]').forEach(bt=>{ const c=+bt.dataset.c, i=+bt.dataset.i, on=pick.some(p=>p[0]===c&&p[1]===i); bt.style.boxShadow=on?'0 0 0 2px #8a5a2a inset':''; bt.style.fontWeight=on?'bold':'';
        bt.onclick=()=>{ const j=pick.findIndex(p=>p[0]===c&&p[1]===i); if(j>=0){ pick.splice(j,1); list(); return; } if(pick.length>=3) return; if(c<COFFEE&&ORIG().length) beans(c,i); else { pick.push([c,i]); list(); } }; });
      root.querySelector('#ksend').onclick=()=>{ if(!pick.length) return; closePanel(); const w=where||mySpot(), now=Date.now();
        const o={id:MY_PID.slice(0,6)+now.toString(36),t0:now,by:myName||'',spot:w.spot,st:w.st|0,it:pick.slice()};
        hAct({kq:live().concat([o])}); try{ LEDGER.add('kissa'); }catch{} npcSay('chun',npcLine('kissa.ok',titleFill())); }; }
    // the bean for a coffee: the fourteen origins by region, each with where it grows and how it tastes
    function beans(c,i){ const O=ORIG(), R2=REG(); let k=0; const groups=[0,1,2,3,4].map(r=>{ const n=String(NT('kissa.bean.'+r)||'').split(/[；;]/).map(x=>x.trim()).filter(Boolean).length, idx=[]; for(let j=0;j<n;j++) idx.push(k++); return {r,idx}; }).filter(g=>g.idx.length);
      root.innerHTML=`<p class="meta">${esc(String(NT('kissa.bean.t',0)).replace('{名}',M[c][i]))}</p>${groups.map(g=>`<h4>${esc(R2[g.r]||'')}</h4><ul class="list menu">${g.idx.map(j=>{ const o=O[j]||[]; return `<li data-b="${j}"><b>${esc(o[0]||'')}</b>　${esc(o[1]||'')}<br><span class="meta">${esc(o[2]||'')}・${esc(o[3]||'')}</span></li>`; }).join('')}</ul>`).join('')}
        <div class="bl"><button type="button" id="kback">${esc(NT('kissa.bean.t',1))}</button></div>`;
      root.querySelectorAll('li[data-b]').forEach(li=>li.onclick=()=>{ pick.push([c,i,+li.dataset.b]); list(); }); root.querySelector('#kback').onclick=list; }
    list(); }
  window.__kissaOpt=()=>inGT(ME)?[NT('kissa.order'),()=>orderMenu()]:null;

  // what is set on the table, by kind and number in the menu (the names are the back office's; the looks keep their order).
  // userData says how it is drunk, for the hand that takes it (HAND, 12c-in-hand.js): way, cup (what goes up to the lips; the rest stays),
  // h and r the rim's height and radius, tip the end of the straw, level(f) how much is left. The fruit and the cakes are HAND's own
  const porc=porcelain, cream=mat(0xf6efdc,.6), dark=mat(0x2a160c,.2), milky=mat(0xa87850,.3), latteM=mat(0xb08060,.3), chocoM=mat(0x4a2414,.3), foamM=mat(0xf3e6d0,.7), strawM=mat(0xb8463a,.5);
  const lower=(l,y,d)=>f=>{ l.visible=f>0; l.position.y=y-d*(1-f); l.scale.setScalar(1-.42*(1-f)); }, sink=(l)=>f=>{ l.visible=f>0; l.scale.y=Math.max(.02,f); };
  const says=(g,o)=>{ g.userData=Object.assign(g.userData,o,{eat:o.level}); return g; };
  // a cup on its saucer; top: whipped cream, foam or a dot of milk
  function cupG(par,liq,top,s=1){ const g=new THREE.Group(), c=new THREE.Group(), l=new THREE.Group(); par.add(g); Lt([[0,0],[.06,.002],[.065,.008],[.03,.01],[0,.012]],porc,0,0,0,g,20).scale.setScalar(s); c.scale.setScalar(s); c.position.y=.01*s; g.add(c); Lt([[0,0],[.022,0],[.03,.008],[.038,.035],[.041,.055],[.039,.056],[.034,.02],[0,.012]],porc,0,0,0,c,20);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.04,.002,4,24),gilt); ring.rotation.x=Math.PI/2; ring.position.y=.056; c.add(ring); const hd=new THREE.Mesh(new THREE.TorusGeometry(.013,.004,6,12,Math.PI*1.4),porc); hd.position.set(.042,.03,0); hd.rotation.z=-.7; c.add(hd);
    l.position.y=.048; c.add(l); const q=new THREE.Mesh(new THREE.CircleGeometry(.036,20),liq); q.rotation.x=-Math.PI/2; l.add(q);
    if(top==='cream') for(let k=0;k<3;k++) Sp(.028-k*.008,cream,0,.004+k*.009,0,l,14,8).scale.y=.45; else if(top==='foam') Sp(.0305,foamM,0,0,0,l,18,8).scale.y=.3; else if(top==='dot') Sp(.015,foamM,0,0,0,l,12,6).scale.y=.22; else if(top==='art') for(let k=0;k<4;k++){ const r=new THREE.Mesh(new THREE.RingGeometry(.004+k*.006,.0068+k*.006,20,1,.35,Math.PI*2-.7),foamM); r.rotation.set(-Math.PI/2,0,Math.PI*1.5); r.position.y=.001; l.add(r); }
    return says(par,{way:'cup',cup:c,h:.066*s,r:.041*s,level:lower(l,.048,.034)}); }
  // a straight glass with what is in it; ice, and a straw
  function glassG(g,liq,h,r,o={}){ const l=new THREE.Group(); Lt([[0,0],[r,0],[r+.004,h],[0,h]].slice(0,3),glassM,0,0,0,g,18); l.position.y=.004; g.add(l); Cy(r+.0015,r-.002,h*.82,liq,0,h*.41,0,l,16); if(o.foam) Cy(r+.002,r+.0015,.012,foamM,0,h*.82+.005,0,l,16);
    if(o.ice) for(let k=0;k<4;k++){ const b=new THREE.Mesh(new THREE.BoxGeometry(.017,.017,.017),glassM); b.position.set(Math.cos(k*1.7)*r*.45,h*.82-.002+(k%2)*.004,Math.sin(k*1.7)*r*.45); b.rotation.set(k,k*2,0); l.add(b); } if(o.scoop){ Sp(.027,cream,0,h*.82+.012,0,l,14,10); if(o.cherry) Sp(.009,mat(0xc8202c,.35),.006,h*.82+.043,0,l); }
    let tip=null; if(o.straw){ const s=Cy(.0026,.0026,h+.055,strawM,.012,(h+.055)/2+.006,-.006,g,8); s.rotation.z=-.14; tip=[.012+Math.sin(.14)*(h+.055)/2,.006+(h+.055)/2*(1+Math.cos(.14)),-.006]; }
    return says(g,{way:tip?'straw':'glass',cup:g.children.slice(),h,r:r+.004,tip,level:sink(l)}); }
  // a sundae glass on its foot, in layers; eaten with a spoon
  function tallG(g,layers){ const l=new THREE.Group(); Cy(.035,.04,.01,porc,0,.005,0,g); Lt([[0,.01],[.01,.01],[.006,.03],[.006,.06],[.02,.07],[.04,.15],[.045,.2]],glassM,0,0,0,g,18); l.position.y=.07; g.add(l);
    let y=0; for(const [h,c] of layers){ Cy(.04*(y+h+.07)/.2+.004,.04*(y+.07)/.2+.003,h,mat(c,.45),0,y+h/2,0,l,14); y+=h; } Sp(.035,cream,0,y+.01,0,l,12,8).scale.set(1,.7,1); Sp(.011,mat(0xc8202c,.35),0,y+.035,0,l); return says(g,{level:sink(l)}); }
  // a low coupe of ice
  function coupeG(g,balls,sauce){ const l=new THREE.Group(); Lt([[0,0],[.03,0],[.01,.02],[.01,.04],[.055,.06],[.06,.07]],glassM,0,0,0,g,16); l.position.y=.055; g.add(l); if(sauce) Cy(.042,.03,.012,dark,0,.006,0,l,18); for(const [x,z,c] of balls) Sp(.024,c,x,.026,z,l,14,10); if(sauce) Sp(.0245,dark,balls[0][0],.029,balls[0][1],l,14,8).scale.set(.94,.92,.94); return says(g,{level:sink(l)}); }
  // espresso drinks (0), pour-over (1), the kissaten classics (2), fruit (3), cake (4), sundaes and ices (5)
  function dish(cat,i){ if(cat===3||cat===4) return HAND.dish(`k.${cat}.${i%10}`); const g=new THREE.Group(), c1=cream;
    if(cat===0){ if(i===0) cupG(g,dark,'',.72); else if(i===1){ cupG(g,dark,'',.86); } else if(i===2) cupG(g,dark,'dot',.72); else if(i===3) glassG(g,latteM,.08,.03,{foam:1}); else if(i===4) cupG(g,milky,'foam'); else if(i===5) glassG(g,latteM,.13,.032,{foam:1}); else if(i===6) cupG(g,latteM,'art'); else if(i===7) cupG(g,chocoM,'cream'); else cupG(g,dark); }
    else if(cat===1){ cupG(g,dark); const sv=new THREE.Group(); sv.position.set(.1,0,.02); g.add(sv); Lt([[0,0],[.04,0],[.045,.02],[.04,.08],[.03,.1],[.035,.12],[0,.12]],glassM,0,0,0,sv,16); Cy(.038,.04,.03,dark,0,.018,0,sv,14); }
    else if(cat===2){ if(i===0) cupG(g,dark,'cream'); else if(i===1) glassG(g,dark,.13,.032,{ice:1,straw:1}); else if(i===3) cupG(g,milky,'',1.12); else if(i===4) glassG(g,dark,.16,.03,{scoop:1,straw:1});
      else if(i===2){ const l=new THREE.Group(); Lt([[0,0],[.025,0],[.006,.02],[.006,.05],[.045,.07],[.05,.1]],glassM,0,0,0,g,16); l.position.y=.062; g.add(l); for(let k=0;k<11;k++){ const b=new THREE.Mesh(new THREE.BoxGeometry(.018,.018,.018),dark), q=k<4?.012:.026; b.position.set(Math.cos(k*2.4)*q,k<4?.01:.021,Math.sin(k*2.4)*q); b.rotation.y=k; l.add(b); } Sp(.022,cream,0,.036,0,l,12,8).scale.y=.5; says(g,{level:sink(l)}); }
      else coupeG(g,[[-.016,0,c1],[.018,.004,c1]],1); }
    else if(i===4) glassG(g,sodaM,.16,.03,{scoop:1,cherry:1,straw:1}); else if(i===5) coupeG(g,[[-.02,0,c1],[.02,.01,c1],[0,-.02,c1]]);
    else tallG(g,[[[.03,0xc8202c],[.03,0xf6efdc],[.03,0xe8a02a]],[[.03,0x4a2a1a],[.03,0xf6efdc],[.03,0x4a2a1a]],[[.03,0x2a160c],[.03,0xf6efdc],[.02,0x2a160c]],[[.03,0xe87080],[.03,0xf6efdc],[.03,0xc8202c]]][i%4]);
    return g; }
  const sodaM=new THREE.MeshStandardMaterial({color:0x6ad060,roughness:.1,transparent:true,opacity:.85}); KISSA.dish=dish; for(const [c,i] of [[0,4],[2,1],[2,5],[5,0],[5,4]]) HAND_SAMPLES.add(dish(c,i));
  const SHOWN=new Map(), BITES=new Map(), RUN=new Map();
  function show(o){ if(SHOWN.has(o.id)) return; const S=spotOf(o), g=new THREE.Group(); g.position.set(S.c.x,S.c.y,S.c.z); scene.add(g); const n=(o.it||[]).length;
    (o.it||[]).forEach(([c,i],k)=>{ const d=dish(c,i); let x=0, z=0; if(S.bar){ x=(k-(n-1)/2)*.03; z=(k-(n-1)/2)*.14; } else { const a=k/Math.max(1,n)*Math.PI*2+.6; x=Math.cos(a)*S.r; z=Math.sin(a)*S.r; } d.position.set(x,0,z); g.add(d); HAND.table.add(d);
      d.traverse(m=>{ if(m.isMesh){ m.userData={type:'kissa',k:'dish',oid:o.id,i:k}; pickables.push(m); } }); });
    SHOWN.set(o.id,g); }
  function hide(id){ const g=SHOWN.get(id); if(!g) return; for(const d of g.children) HAND.table.delete(d); scene.remove(g); g.traverse(m=>{ if(m.isMesh){ const j=pickables.indexOf(m); if(j>=0) pickables.splice(j,1); } }); SHOWN.delete(id); }
  // 小穎 and her trolley: she pushes it from the handle end, the trolley a little ahead of her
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
      if(R.st<1&&now>=T.start&&now<T.ready-3000){ if(free){ R.st=1; const left=Math.max(3000,T.ready-now), coffee=(o.it||[]).some(it=>it[0]<COFFEE);
          // for coffee she takes the beans from their jar and grinds them first, then makes it all at her worktop
          job(coffee&&left>16000?[{to:{x:26.12,z:12.25},face:{x:25.4,z:12.25},act:'prep',dur:2600},
            {to:{x:26.0,z:14.05},face:{x:25.9,z:14.9},act:'prep',dur:4000,on:()=>{ if(inGT(ME)) try{ grind(2.4); }catch{} }},
            {to:()=>NP.prep,face:{x:25.6,z:NP.prep.z},act:'prep',dur:Math.max(3000,left-14000)}]
            :[{to:()=>NP.prep,face:{x:25.6,z:NP.prep.z},act:'prep',dur:left}]); } else R.st=1; }
      if(R.st<2&&now>=T.ready&&now<T.served+60000){ R.st=2; if(chunOK()&&(freeForRun('chun')||chun.kJob)){ job(trip(o,'unload',m=>{ show(o); if(near(m,9)) npcSay('chun',npcLine('kissa.served',titleFill())); })); } }
      if(R.st<3&&now>=T.clear){ R.st=3; if(chunOK()&&freeForRun('chun')) job(trip(o,'load',()=>hide(o.id))); else setTimeout(()=>hide(o.id),20000); } }
    for(const id of [...SHOWN.keys()]) if(!L.some(o=>o.id===id)) hide(id);
    if(hRank()===0&&L.some(o=>now>=oT(o).end+5000)) hAct({kq:L.filter(o=>now<oT(o).end+5000)}); },1000);
  // eating: click a dish, a few bites
  const eat=u=>{ const o=(HOUSE.kq||[]).find(q=>q.id===u.oid); if(!o||!FOOD.ready()) return; const it=(o.it||[])[u.i]||[], [c,i]=it, g=SHOWN.get(o.id), d=g&&g.children[u.i]; const nm=itemName(it), zh=(menu()[c]||[])[i]||nm; const key=u.oid+':'+u.i; let left=Math.min(BITES.has(key)?BITES.get(key):4,HAND.leftOf(d)); if(left<=0) return;
    if(left===4) toast(String(NT('snack.eat')).replace('{菜}',nm),2000); left--; BITES.set(key,left); FOOD.mark(left,4,'p',`k.${c}.${i}.${3-left}`,HAND.top(d)); try{ noiseBurst(.05,1600,4,.04); }catch{}
    const kinds=FOOD.kindOf(c<COFFEE?'咖啡'+zh:zh); if(c===5||(c===2&&i>=1&&i!==3)) kinds.push('cool'); if(left===3) setTimeout(()=>FOOD.fx(kinds,nm),1300); else if(left>0) toast(NT('food.bited').replace('{名}',nm),1500);
    if(left<=0) setTimeout(()=>{ if(d) d.visible=false; toast(NT('food.done').replace('{名}',nm),2200); },2600); };

  /* ---------------- the taps ---------------- */
  const tapBase=DRINKS.length; for(const nm of lines('kissa.taps').slice(0,2)) DRINKS.push([nm.toUpperCase(),'',nm]);   // past DRINKS_BASE: carried without a bean
  let pouring=null;
  const tap=u=>{ const T=KISSA.taps&&KISSA.taps[u.i]; if(!T||pouring) return; const di=tapBase+u.i; if(!DRINKS[di]) return; pouring={T,t0:performance.now(),di};
    const gl=Lt([[0,0],[.03,0],[.034,.12],[0,.12]],glassM,T.x+.03,1.0,T.z,scene,16), liq=Cy(.029,.027,.001,u.i?mat(0x4a2414,.3):mat(0x2a160c,.25),T.x+.03,1.005,T.z,scene,14); pouring.gl=gl; pouring.liq=liq;
    try{ noiseBurst(2.2,700,1.2,.03); }catch{} };
  ZL_ANIM.push(()=>{ if(!pouring) return; const e=(performance.now()-pouring.t0)/1000, P=pouring;
    P.T.pv.rotation.x=e<2.4?Math.min(.6,e*3):Math.max(0,.6-(e-2.4)*3);
    const h=Math.min(.11,e/2.2*.11); P.liq.scale.y=Math.max(.001,h)/.001; P.liq.position.y=1.005+h/2;
    if(e>2.8){ scene.remove(P.gl); scene.remove(P.liq); P.T.pv.rotation.x=0; pouring=null; setDrink(P.di); toast(String(NT('kissa.pour')).replace('{名}',DRINKS[P.di][0]),2500); } });

  /* ---------------- the long-case clock: a tick each beat within the hall, the hours struck ---------------- */
  { const C=KISSA.clock; let lastS=0, struck=-1;
    const gong=(t0,f,g0)=>{ const t=actx.currentTime+t0; for(const [m,a] of [[1,1],[2.76,.35],[5.4,.15]]){ const o=actx.createOscillator(), gn=actx.createGain(); o.type='sine'; o.frequency.value=f*m; gn.gain.setValueAtTime(0,t); gn.gain.linearRampToValueAtTime(g0*a,t+.01); gn.gain.exponentialRampToValueAtTime(.0001,t+2.6/m); o.connect(gn); gn.connect(actx.destination); o.start(t); o.stop(t+3); } };
    ZL_ANIM.push(()=>{ if(!C||!inGT(ME)) return; const sn=Math.sign(Math.sin(performance.now()/1000*Math.PI)); if(sn!==lastS){ lastS=sn; const d=Math.hypot(ME.x-C.x,ME.z-C.z); if(d<7) try{ noiseBurst(.012,sn>0?3400:2900,9,.022*(1-d/7)); }catch{} } });
    setInterval(()=>{ if(!window.__entered) return; const T=taipeiNow(), h=Math.floor(T.min/60); if(T.min%60!==0){ if(struck===h) struck=-1; return; } if(struck===h||!inGT(ME)) return; struck=h;
      try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); const n=h%12||12, d=Math.hypot(ME.x-C.x,ME.z-C.z), g0=.09*Math.max(.25,1-d/9); for(let k=0;k<n;k++) gong(k*1.9,196,g0); }catch{} },2000); }
  /* ---------------- clicks ---------------- */
  window.__kissaAct=(u,h)=>{ if(u.k==='fire') return KISSA.fireToggle();
    if(u.k==='bell'){ try{ noiseBurst(.6,2600,40,.05); noiseBurst(.6,3900,40,.03,.02); }catch{} return orderMenu(u.spot==='bar'?{spot:'bar',st:nearestStool()}:{spot:u.spot}); }
    if(u.k==='dish') return eat(u); if(u.k==='tap') return tap(u); if(u.k==='grind'){ try{ grind(1.8); }catch{} toast(NT('kissa.grind'),1800); return; }
    if(u.k==='poker') return window.__pokerAct?.(u,h); };
}
// {% endraw %}
