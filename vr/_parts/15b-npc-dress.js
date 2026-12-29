// {% raw %}
/* ================= 換衣服：起床換上當天的一套，洗完澡換睡衣或浴衣 =================
   What everyone wears is in WARD and WARD_NIGHT (11d-npc-wardrobe.js). A set belongs to a day that begins at getting-up time,
   so whoever is up past midnight still has the same things on. The household go into their night things as they leave the
   bath; the pages, whose bath is not seen, at their bedtime. Only the clock decides, so everyone in the house sees the same.
   Both sets are sewn while the house loads and gathered with everything else that moves (BATCH, 20-blinds.js); if the page
   is still open on the next morning the new ones are sewn then, one person at a time. */
{ const WHO=Object.keys(WARD).filter(id=>NPC[id]), late=[]; let ready=false, clock=0;
  const wakeOf=n=>n.kid?KIDS.wake:DAY.wake;
  function sewSet(n,k,key,o){ const P=n.g.userData.parts, old=P.sets[k], worn=P.on===old, W=P.wear({...NPC_PLAIN,...o,feet:1}); W.key=key; for(const e of [...W.out,...W.feet]) e.userData={type:'npc',id:n.id};
    P.sets[k]=W; if(worn&&old){ P.on=null; npcPutOn(n,k); } else npcShow(n);
    if(old){ for(const e of [...old.out,...old.feet]){ e.removeFromParent(); e.geometry.dispose(); } for(const l of [old.lapA,old.lapB]) if(l) l.removeFromParent(); }
    if(ready) late.push(...W.out,...W.feet); }
  // are they in their night things now? after the bath, or once it is their bedtime, until they get up
  function nightOn(n,m){ const wake=wakeOf(n), e=minsSince(m,wake); if(n.kid) return e>=minsSince(KIDS.sleep,wake);
    const F=!!n.look0fem, b0=F?DAY.wf:DAY.wm, b1=F?DAY.wm:DAY.sleep; if(e>=minsSince(b1-BATH_OUT,wake)) return true;
    return e>=minsSince(b0,wake)&&(!!n.look||n.bs>=5||n.nightKey===wardDay(wallNow(),wake).d); }
  function dress(n,m){ const w=wardDay(wallNow(),wakeOf(n)), S=n.g.userData.parts.sets, i=WHO.indexOf(n.id);
    // the next day's set is ready a quarter of an hour before they get up
    const v=S.night&&n.g.userData.parts.on===S.night?wardDay(wallNow()+9e5,wakeOf(n)):w; let sewn=false; if(S.day.key!==v.d){ sewSet(n,'day',v.d,WARD[n.id][v.wd]); sewn=true; }
    if(!S.night||S.night.key!==w.d&&n.g.userData.parts.on!==S.night){ const L=WARD_NIGHT[n.id]; sewSet(n,'night',w.d,L[(w.d+i)%L.length]); sewn=true; }
    const night=nightOn(n,m); if(night) n.nightKey=w.d; if(night||!(n.g.userData.parts.on===S.night&&(n.lie||n._bed||n._fold))) npcPutOn(n,night?'night':'day');   // up, the quilt folded, then dressed
     return sewn; }
  for(const id of WHO) dress(NPC[id],taipeiNow().min); ready=true;
  ZL_ANIM.push(dt=>{ clock+=dt||.016; if(clock<.4) return; clock=0; const m=taipeiNow().min; let sewn=false; for(const id of WHO) if(dress(NPC[id],m)){ sewn=true; break; }
    if(!sewn&&late.length){ scene.updateMatrixWorld(); BATCH.live(late.splice(0).filter(o=>o.parent)); } });
  window.__dress={WHO,dress,nightOn}; }
// {% endraw %}
