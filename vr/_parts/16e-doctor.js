// {% raw %}
/* ================= 中醫師吳玉蘭：平日下午在宅裡抓藥 =================
   吳玉蘭 has her practice on 斗安街 where she sees patients in the morning. On working days she comes when she has done (back office
   doc.times: from-to; doc.off: the days of the week and the dates she stays away): in at the gate, lunch with the house, the whole
   afternoon at the medicine chest in the 南廳 making up everyone's packets, twenty minutes before supper to the 灶腳 with the
   herbs for the soups, supper, and out again. She sits beside 小穎; if a visitor has that place, she has her soup in the kitchen.
   Any meal within her hours is one she stays for (without one she brings the herbs in the last quarter of an hour). All of it
   follows the clock, so every visitor sees the same.
   Words: wu.* (wu.do.* what she is doing, wu.herb.* the herbs, wu.ppl.* the ten, wu.sick.* …), herb.w<week of the menu>.<day of the week>, s.wu.*, p.wu_*;
   the choices: ui.wu, ui.wu2–4. To see her at once: &doctor=1 in the address;
   at a certain time: &doctor=1&meal=11:50, &doctor=1&meal=17:59. */
{ const n=NPC.wu;
  // where she stands: between the chest and the counter, at the worktable in the kitchen. The 南廳 part gives the first (HERB,
  // built later than this file, so it is read when she gets there); without it, the same places by number
  const DOC={desk:P(7.37,5.65), paper:P(7.53,6.3), gate:P(50.9,11.7), kitchen:P(43.55,-.5), table:P((KIT.x0+KIT.x1)/2-.05,-.5), road:P(67,3.8), out:P(108,3.8)};
  const [A,Z]=(()=>{ const m=/(\d{1,2})[:：](\d{2})\s*[-–~～至]\s*(\d{1,2})[:：](\d{2})/.exec(NT('doc.times',0)||''); return m?[+m[1]*60+ +m[2],+m[3]*60+ +m[4]]:[710,1105]; })();
  const DINNER=MEALS.find(M=>M.at>=A+25&&M.at<Z)||null, PLACE=DINE.seats[3].si;   // beside 小穎
  const LUNCH=MEALS.find(M=>M!==DINNER&&M.at>=A&&M.at<=A+25&&M.at<Z)||null;   // she comes in just before it, and starts on the herbs after
  const HAND=Math.max(A+5,DINNER?DINNER.at-20:Z-15), TEST=/[?&]doctor=1/.test(location.search); let test0=0;
  const dayNo=d=>Math.floor(Date.parse(d+'T00:00:00Z')/864e5);
  const OFF=new Set([...String(NT('doc.off',0)).replace(/週|星期|禮拜/g,'')].map(c=>'日一二三四五六'.indexOf(c)).filter(i=>i>=0)), DATES=new Set((String(NT('doc.off',1)).match(/\d{4}-\d{2}-\d{2}/g)||[]).map(dayNo));
  const comes=k=>TEST||!OFF.has((k+4)%7)&&!DATES.has(k);   // day 0 was a Thursday
  const clock=()=>{ const T=taipeiNow(), k=dayNo(T.day); if(!TEST||MEAL_SHIFT) return {m:T.min,k}; if(!test0) test0=Date.now(); return {m:A+(Date.now()-test0)/60000,k}; };
  const counter=()=>typeof HERB!=='undefined'&&!!HERB.stand;   // no counter in the 南廳 (yet): she makes the packets up at the kitchen worktable instead
  const phase=()=>{ const {m,k}=clock(), f=phaseAt(m,k); if(f==='off') return f; const M=mealState(); if(M.phase==='eat'&&[LUNCH,DINNER].some(D=>D&&D.k===M.k)) return 'meal'; return f==='counter'&&!counter()?'kitchen':f; };   // 'wait': in the kitchen before lunch, with nothing in her hands yet
  const phaseAt=(m,k)=>!comes(k)||m<A||m>=Z?'off':m<A+2?'gate':LUNCH&&m<LUNCH.at?'wait':m<HAND?'counter':m<(DINNER?Math.min(Z,DINNER.at+DINNER.eat):Z-5)?'kitchen':'leave';
  // three packets of herbs tied with red string: in her hands on the way to the kitchen, then on the worktable
  const packets=()=>{ const g=new THREE.Group(), pk=new THREE.MeshStandardMaterial({color:0xc9ab78,roughness:.95}), st=new THREE.MeshStandardMaterial({color:0x8a3428,roughness:.8});
    for(let i=0;i<3;i++){ const b=new THREE.Group(), o=new THREE.Mesh(new THREE.CylinderGeometry(.04,.066,.05,4,1),pk); o.rotation.y=Math.PI/4; o.position.y=.025; o.castShadow=true; b.add(o);
      for(const t of [0,1]){ const s=new THREE.Mesh(new THREE.BoxGeometry(t?.004:.1,.003,t?.1:.004),st); s.position.y=.052; b.add(s); } b.position.set((i-1)*.105,0,i===1?.025:0); b.rotation.y=(i-1)*.12; g.add(b); } return g; };
  { const h=packets(); h.visible=false; n.propRoot.add(h); n.propG.herbs=h; h.traverse(o=>{ if(o.isMesh) o.userData={type:'npc',id:'wu'}; }); }
  const left=packets(); left.position.set(DOC.table.x,.846,DOC.table.z+.12); left.rotation.y=Math.PI/2; left.visible=false; scene.add(left); NPC_DYN.push(left);

  const herb=()=>{ const H=typeof HERB==='undefined'?{}:HERB; return {desk:H.stand||DOC.desk, paper:H.paper||DOC.paper}; };
  const hide=()=>{ n.away=true; n.g.visible=false; n.act='away'; n.prop=null; n.path=[]; n.busyUntil=Date.now()+5000; };
  const show=p=>{ n.away=false; n.g.visible=true; npcPlace(n,p); n.act='idle'; };
  let handed=-1; hide();
  const goOut=()=>{ n.prop=null; npcGo(n,DOC.road,()=>npcGo(n,DOC.out,hide)); return true; };
  const ext0=window.__extPlan;
  window.__extPlan=q=>{ if(q!==n) return ext0?ext0(q):false; const f=phase(), now=Date.now();
    if(f==='off'||f==='leave'){ if(n.away){ n.busyUntil=now+5000; return true; } return goOut(); }
    if(f==='gate'){ if(n.away) show(DOC.road); npcGo(n,DOC.gate,k=>{ npcFace(k,NPC.yu); k.busyUntil=Date.now()+12000; }); return true; }
    if(f==='counter'){ if(n.away) show(herb().desk);                                   // came in while she was at work: she is there already
      if(window.__herbPlan) return window.__herbPlan(n);                                      // drawers, scale, mortar, packet: 18qc-herb-work.js
      n.prop=null; npcGo(n,herb().desk,k=>{ npcFace(k,herb().paper); k.act='idle'; k.busyUntil=Date.now()+20000; }); return true; }
    if(n.away) show(DOC.kitchen);
    if(f==='meal'&&DINE_SEAT.wu!=null){ n.prop=null; return window.__mealPlan(n); }
    const d=clock().k; n.prop=f==='kitchen'&&handed!==d?'herbs':null;
    npcGo(n,DOC.kitchen,k=>{ npcFace(k,f==='wait'?NPC.huo:DOC.table); k.prop=null; if(f==='kitchen') handed=d; k.act=f==='wait'?'idle':'hpit'; k.busyUntil=Date.now()+(f==='wait'?8000:20000); }); return true; };
  // her place at the table is hers only for the meal, and only if no visitor sits there
  const taken=()=>ME.seat===PLACE||(!n.seated&&occupied(PLACE)); let sat=false;
  let mt=0; ZL_ANIM.push(()=>{ const t=performance.now(); if(t<mt) return; mt=t+500; const f=phase();
    if(f==='meal'&&!n.away){ if(DINE_SEAT.wu==null){ if(!taken()){ DINE_SEAT.wu=PLACE; n.busyUntil=0; } }
      else if(!n.seated&&taken()){ delete DINE_SEAT.wu; n.meal=null; npcGo(n,DOC.kitchen); }
      if(n.seated&&!sat){ sat=true; if(Math.hypot(ME.x-DINE.x,ME.z-DINE.z)<6) npcSay('huo',npcLine('huo.wu')); } }
    else { sat=false; if(DINE_SEAT.wu!=null&&!n.seated) delete DINE_SEAT.wu; } });
  // the packets stay on the worktable until ten the next morning
  let at=0; ZL_ANIM.push(()=>{ const t=performance.now(); if(t<at) return; at=t+1000; const {m,k}=clock();
    left.visible=(comes(k)&&(handed===k||m>=HAND+3))||(!TEST&&comes(k-1)&&m<600); });

  /* ---- talking to her ---- */
  const talk0=window.__npcTalk2;
  // several lines on one matter (key.1, key.2 …): each time the next one, both halves of it
  const TURN={}, run=(key,fill)=>{ let N=1; while(NT(key+'.'+(N+1),0)) N++; const k=TURN[key]=((TURN[key]??dayNo(taipeiNow().day)%N)+1)%N; const t=npcLine(key+'.'+(k+1),{...titleFill(),...fill}); if(t) npcSay('wu',t); };
  const season=()=>{ const m=+taipeiNow().day.slice(5,7); return m<3||m>11?'winter':m<6?'spring':m<9?'summer':'autumn'; };
  const labels=(key,fs)=>{ const L=String(NT(key,0)||'').split(/[,，]/); return fs.map((g,i)=>[g?L[i]||'':'',g]).filter(o=>o[0]&&o[1]); };
  // whoever is asked something goes on listening: the same choices again after the answer
  const menuWu=(list,up)=>npcChoices('wu',list.map(([t,g,sub])=>[t,sub?g:()=>{ g(); n.talk=performance.now()+9000; menuWu(list,up); }]).concat(up?[[NT('ui.back'),up]]:[]));
  const now3=()=>phase()==='counter'&&!n.away&&Math.abs(n.x-HERB.x0)<1.8&&n.z<HERB.edge&&window.__herbPlan&&window.__herbNow?window.__herbNow():null;
  function topWu(){ const T=taipeiNow(), say=k=>()=>sayK('wu',k), at=now3(), sub=f=>Object.assign(f,{sub:1});
    const herbs=()=>menuWu(labels('ui.wu2',[()=>run('wu.rx'),()=>npcSay('wu',NT('herb.w'+menuWeek()+'.'+T.dow)),()=>run('wu.brew'),()=>sayK('wu','wu.season.'+season())]),topWu);
    const people=()=>{ sayK('wu','wu.who'); menuWu(NPCS.filter(d=>!d.ext&&NT('wu.ppl.'+d.id,0)).map(d=>[npcName(d.id),say('wu.ppl.'+d.id)]),chat); };
    const chat=()=>menuWu(labels('ui.wu3',[counter()?()=>tellStory('wu'):null,()=>run('wu.clinic'),()=>run('wu.why'),sub(people)]).map(([t,g])=>[t,g,g.sub]),topWu);
    const sick=()=>{ sayK('wu','wu.where'); menuWu(labels('ui.wu4',[()=>{ TURN.ask=!TURN.ask; sayK('wu',TURN.ask?'wu.ask':'wu.ask.2'); },...['sleep','eyes','belly','neck','cold'].map(k=>say('wu.sick.'+k))]),topWu); };
    // at the chest: what she is doing now, and what the herb in her hands is for
    menuWu(labels('ui.wu',[at?()=>{ const h=now3()||at; run('wu.do.'+h.k,{藥:h.herb,人:h.who}); }:null,at&&at.note?()=>{ const h=now3()||at; npcSay('wu',h.herb+'。'+h.note); }:null,sub(herbs),sub(chat),sub(sick)]).map(([t,g])=>[t,g,g.sub])); }
  n.menu=topWu;   // she talks as the people of the house do: the bar at the foot, the answers at the right (16b)
  window.__npcTalk2=id=>{ if(id!=='wu') return talk0?talk0(id):false; const f=phase(), at=now3();
    if(at){ const t=npcLine('wu.hi.'+at.k,{...titleFill(),藥:at.herb,人:at.who}); if(t) npcSay('wu',t); else sayK('wu','wu.counter'); } else if(f==='gate'&&!counter()) npcSay('wu',String(NT('wu.gate',1)).replace(/\{稱呼\}/g,titleFill().稱呼)); else sayK('wu','wu.'+(f==='off'||f==='leave'?(comes(clock().k+1)?'leave':'leaveOff'):f==='meal'?(DINE_SEAT.wu==null?'full':clock().m<HAND?'lunch':'meal'):f)); topWu(); return true; };
  for(const b of ['yu','huo','xu','chun','shui','cai','li','he','fu','lai']) PAIRS.push({a:'wu',b,next:0,i:0,gap:15});   // seldom: each of them who passes the counter would stop her work
  window.__doctor={n,DOC,phase,left}; }
// {% endraw %}
