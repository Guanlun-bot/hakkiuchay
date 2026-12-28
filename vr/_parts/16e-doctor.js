// {% raw %}
/* ================= 中醫師吳玉蘭：平日下午在宅裡抓藥 =================
   吳玉蘭 has her practice on 斗安街 where she sees patients in the morning. On working days she comes when she has done (back office
   doc.times: from-to; doc.off: the days of the week and the dates she stays away): in at the gate, lunch with the house, the whole
   afternoon at the medicine chest in the 南廳 making up everyone's packets, twenty minutes before supper to the 灶腳 with the
   herbs for the soups, supper, and out again. She sits beside 小穎; if a visitor has that place, she has her soup in the kitchen.
   Any meal within her hours is one she stays for (without one she brings the herbs in the last quarter of an hour). All of it
   follows the clock, so every visitor sees the same.
   Words: wu.*, herb.w<week of the menu>.<day of the week>, s.wu.*, p.wu_*. To see her at once: &doctor=1 in the address;
   at a certain time: &doctor=1&meal=11:50, &doctor=1&meal=17:59. */
{ const n=NPC.wu;
  // where she stands: between the chest and the counter, at the worktable in the kitchen. The 南廳 part gives the first (HERB,
  // built later than this file, so it is read when she gets there); without it, the same places by number
  const DOC={chest:P(7.17,5.65), desk:P(7.37,5.65), scale:P(7.12,6.23), paper:P(7.53,6.3), gate:P(50.9,11.7), kitchen:P(43.55,-.5), table:P((KIT.x0+KIT.x1)/2-.05,-.5), road:P(67,3.8), out:P(108,3.8)};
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
  const left=packets(); left.position.set(DOC.table.x,.846,DOC.table.z); left.rotation.y=Math.PI/2; left.visible=false; scene.add(left); NPC_DYN.push(left);

  const herb=()=>{ const H=typeof HERB==='undefined'?{}:HERB; return {chest:H.chest||DOC.chest, desk:H.stand||DOC.desk, scale:H.scale||DOC.scale, paper:H.paper||DOC.paper}; };
  const hide=()=>{ n.away=true; n.g.visible=false; n.act='away'; n.prop=null; n.path=[]; n.busyUntil=Date.now()+5000; };
  const show=p=>{ n.away=false; n.g.visible=true; npcPlace(n,p); n.act='idle'; };
  let handed=-1, step=0; hide();
  const goOut=()=>{ n.prop=null; npcGo(n,DOC.road,()=>npcGo(n,DOC.out,hide)); return true; };
  const ext0=window.__extPlan;
  window.__extPlan=q=>{ if(q!==n) return ext0?ext0(q):false; const f=phase(), now=Date.now();
    if(f==='off'||f==='leave'){ if(n.away){ n.busyUntil=now+5000; return true; } return goOut(); }
    if(f==='gate'){ if(n.away) show(DOC.road); npcGo(n,DOC.gate,k=>{ npcFace(k,NPC.yu); k.busyUntil=Date.now()+12000; }); return true; }
    if(f==='counter'){ if(n.away) show(herb().desk);                                   // came in while she was at work: she is there already
      const H=herb(), s=step++%3; n.prop=null;                                                // a drawer, then the scale, then the name on the packet
      npcGo(n,s?H.desk:H.chest,k=>{ npcFace(k,s===0?{x:k.x,z:k.z-1}:s===1?H.scale:H.paper); k.act=s===2?'write':'prep'; k.busyUntil=Date.now()+(s?16000:9000); }); return true; }
    if(n.away) show(DOC.kitchen);
    if(f==='meal'&&DINE_SEAT.wu!=null){ n.prop=null; return window.__mealPlan(n); }
    const d=clock().k; n.prop=f==='kitchen'&&handed!==d?'herbs':null;
    npcGo(n,DOC.kitchen,k=>{ npcFace(k,DOC.table); k.prop=null; if(f==='kitchen') handed=d; k.act='prep'; k.busyUntil=Date.now()+(f==='wait'?8000:20000); }); return true; };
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
  window.__npcTalk2=id=>{ if(id!=='wu') return talk0?talk0(id):false; const f=phase(), T=taipeiNow(), L=String(NT('ui.wu')).split(/[,，]/), menu=()=>npcChoices('wu',opts);
    const opts=[()=>npcSay('wu',NT('wu.rx.'+(1+dayNo(T.day)%5))),()=>npcSay('wu',NT('herb.w'+menuWeek()+'.'+T.dow)),counter()?()=>tellStory('wu'):null,()=>sayK('wu','wu.ask')].map((g,i)=>[g?L[i]||'':'',()=>{ g(); n.talk=performance.now()+9000; menu(); }]).filter(o=>o[0]);
    if(f==='gate'&&!counter()) npcSay('wu',String(NT('wu.gate',1)).replace(/\{稱呼\}/g,titleFill().稱呼)); else sayK('wu','wu.'+(f==='off'||f==='leave'?(comes(clock().k+1)?'leave':'leaveOff'):f==='meal'?(DINE_SEAT.wu==null?'full':clock().m<HAND?'lunch':'meal'):f)); menu(); return true; };
  for(const b of ['yu','huo','xu']) PAIRS.push({a:'wu',b,next:0,i:0});
  window.__doctor={n,DOC,phase,left}; }
// {% endraw %}
