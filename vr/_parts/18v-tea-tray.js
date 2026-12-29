// {% raw %}
/* ================= 奉茶：小穎端著茶盤走到我面前，盤上一杯茶 =================
   Asked for tea (the button on the menu's first page, the 飲食 page, or 小穎 herself), she makes a cup of the tea I last took from the shelf,
   carries it to where I am on a lacquer tray, and stands before me with the tray held out until I take it: E, a click on her, or the button at
   the bottom left. The cup is then in my hand like any other drink (DRINKS, one entry for every tea, so that the others see it too); she takes
   the empty tray back. If I move she comes after me; if I leave it standing for WAIT she takes it back to keep it warm.
   Only on this machine, as with every errand of the household. J {st, tea, t (since when), at (where I was)}:
     wait (busy with something else first) → make → walk → offer → back; n.carry is 'tea1' with the cup on the tray, 'tea0' without. */
{ const n=NPC.chun, PREP=P(10.4,-2.2), SHELF=P(10.4,-4.5), WAIT=60000, LOST=240000, H=.05, R=.034;
  let J=null;

  /* ---- one drink for every tea; what it looks like on the table and in the hand ---- */
  const T0=DRINKS.length; TEAS.forEach((t,i)=>DRINKS.push([t[0],'',t[1],,{tea:i}]));
  const cupG=i=>{ const c=TW.cup(R,H,TW.M.blueCup,TW.tea()), l=c.userData.tea; l.material.color.setHex(teaHue({t:i,n:1})); l.userData.set(.86); c.traverse(o=>{ if(o.isMesh) o.castShadow=true; }); return c; };
  HAND.teaCup=i=>{ const g=new THREE.Group(), c=new THREE.Group(), q=cupG(i), l=q.userData.tea; g.add(TW.coaster(.043)); c.add(q); c.position.y=.006; g.add(c); g.userData={cup:c,way:'cup',h:H,r:R,level:f=>{ l.visible=f>0; if(f>0) l.userData.set(.3+.56*f); }}; return g; };

  /* ---- the tray: black-brown lacquer, a low rim all round, the cup on its coaster in the middle ---- */
  const tray=new THREE.Group(), LW=.36, LD=.25; { const M=TW.M.lacquer, b=(w,h,d,x,y,z)=>{ const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),M); m.position.set(x,y,z); m.castShadow=true; tray.add(m); };
    b(LW,.01,LD,0,.005,0); for(const s of [-1,1]){ b(LW,.02,.009,0,.014,s*(LD/2-.0045)); b(.009,.02,LD,s*(LW/2-.0045),.014,0); } }
  const stand=new THREE.Group(); stand.position.y=.01; tray.add(stand); let on=-1; const steam=[];
  function lay(i){ if(on===i) return; on=i; stand.clear(); stand.add(TW.coaster(.043)); const c=cupG(i); c.position.y=.006; stand.add(c); steam.forEach(s=>stand.add(s)); stand.traverse(o=>{ o.raycast=()=>{}; }); }
  for(let i=0;i<4;i++){ const s=new THREE.Sprite(steamMatBase.clone()); s.userData.ph=i/4; steam.push(s); } lay(myTea);
  tray.traverse(o=>{ o.raycast=()=>{}; }); tray.visible=false; n.g.userData.parts.U.add(tray); n.tray=tray;
  // called while she is being posed (11-npc.js): k 0–1 how far the tray is held out, y how much higher; it stays level however she bends
  // up: how much higher (to .1) or lower (to -.2) it is offered, for eyes that stand, sit, or sit on the floor. Higher is done with the arms;
  // lower with a bow, for the arms are too short to reach down with it. To somebody on the floor (tatami, a cushion) she kneels
  let out=0, up=0, kneel=false; window.__teaTrayPose=(m,dt)=>{ const c=m.carry==='tea1'||m.carry==='tea0'; tray.visible=c; if(!c||!J){ out=0; kneel=false; return null; } const want=J&&J.st==='offer'?1:0; if(want){ const e=camera.position.y-n.g.position.y; kneel=ME.seat>=0&&e<.95; up=kneel?0:Math.max(-.2,Math.min(.1,e-1.5)); } else if(J.st!=='gave') kneel=false;
    if(kneel){ const P=m.g.userData.parts, H=m.hh||1; m._kneel=true; P.F.position.y=-.44*H+.05; P.legs[0].rotation.x=P.legs[1].rotation.x=0; }   // up on both knees, as at prayers (15-staff-pages.js) out+=(want-out)*Math.min(1,dt*4);
    stand.visible=m.carry==='tea1'; const y=Math.max(0,up)*out, z=(.02+.5*Math.max(0,up))*out, low=Math.max(0,-up)*5*out; tray.position.set(0,1.02+y,-.36-z); tray.rotation.x=-n.g.userData.parts.waist.rotation.x;
    if(stand.visible) for(const s of steam){ const f=(performance.now()/2600+s.userData.ph)%1; s.position.set(Math.sin(f*6+s.userData.ph*9)*.008,.055+f*.13,0); s.scale.setScalar(.025+f*.06); s.material.opacity=.32*Math.sin(Math.PI*f); s.visible=true; }
    return {y,z,lean:.08*out+.42*low,head:.1*out-.35*low}; };

  /* ---- where to stand: in front of me if there is floor, else as near to the front as there is ---- */
  const TURN=[0,.35,-.35,.7,-.7,1.05,-1.05,1.4,-1.4,1.8,-1.8,2.3,-2.3,Math.PI];
  function spot(){ const s=ME.seat>=0?SEATS[ME.seat]:null, from=s?seatApproach(s):ME, D=s?[1.05,.9,1.2,1.4]:[1.35,1.2,1.05,1.5], yaw=s?s.yaw:ME.yaw;
    for(const a of TURN) for(const d of D){ const p={x:ME.x-Math.sin(yaw+a)*d,z:ME.z-Math.cos(yaw+a)*d}; if(walkable(p.x,p.z)&&bodyIn(p.x,p.z)<100&&npcClear(from.x,from.z,p.x,p.z)) return p; }
    return s?from:nearMe(1); }
  const outside=()=>ME.fly||ME.x>53.4||ME.x<-20||Math.abs(ME.z-9.8)>40, dist=()=>Math.hypot(n.x-ME.x,n.z-ME.z);
  const busy=()=>n.scene||n.look||n.pose==='ssit'||n.gather||n.cineW||n.lead||n.tl||n.away||n.snackJob||n.gmJob||n.kJob||n.carry==='cake';
  const say=k=>sayK('chun',k), set=(st,o)=>{ Object.assign(J,{st,t:Date.now()},o); };

  /* ---- the errand ---- */
  function start(){ errandSay('chun'); make(); }
  function make(){ leaveSpot(n); n.follow=false; n.task=null; n.errand=true; n.next=null; n.prop=null; n.carry=null; set('make',{tea:myTea});
    npcGo(n,PREP,m=>{ npcFace(m,SHELF); m.act='prep'; m.busyUntil=Date.now()+6000; m.next=()=>{ if(!J||J.st!=='make') return; lay(J.tea); m.carry='tea1'; set('walk',{since:Date.now()}); walk(); }; }); }
  function walk(){ J.st='walk'; J.t=Date.now(); J.at={x:ME.x,z:ME.z,seat:ME.seat}; n.next=null; n.busyUntil=0; npcGo(n,spot(),m=>{ if(!J||J.st!=='walk') return; npcFace(m,ME); m.act='idle'; m.busyUntil=Infinity; set('offer'); if(!J.said){ J.said=true; say('chun.tea.offer'); } }); }
  function back(){ set('back'); n.next=null; n.busyUntil=0; npcGo(n,PREP,m=>{ npcFace(m,SHELF); m.carry=null; m.act='unload'; m.busyUntil=Date.now()+2000; m.next=()=>{ m.errand=false; m.busyUntil=0; J=null; }; }); }
  function take(){ if(!J||J.st!=='offer') return false; const i=T0+J.tea; n.carry='tea0'; if(myDrink===i) setDrink(-1); setDrink(i); say('chun.served'); set('gave'); n.act='idle'; n.busyUntil=Date.now()+2600; n.next=()=>{ if(J&&J.st==='gave') back(); }; prompt(); return true; }
  // taken away by something else (a scene, a call together, bed): the tray goes with it
  const lost=()=>J.st!=='wait'&&(!n.errand||n.scene||n.look||n.gather||n.cineW||n.tl||n.lie||n.follow||n.mus||n.tc||(/walk|offer/.test(J.st)&&n.carry!=='tea1'));
  function drop(){ if(/^tea[01]$/.test(n.carry||'')) n.carry=null; J=null; }
  setInterval(()=>{ prompt(); if(!J) return; const now=Date.now();
    if(J.st==='wait'){ if(!busy()&&!n.errand) start(); else if(now-J.t>LOST) J=null; return; }
    if(lost()){ drop(); return; }
    if(/make|walk|back/.test(J.st)&&!n.path.length&&!n.next&&now-J.t>2000){   // the way was given up (npcUnstick, 11-npc.js): try again, and at last let it be
      if((J.redo=(J.redo||0)+1)>5){ drop(); n.errand=false; n.busyUntil=0; n.act='idle'; } else ({make,walk,back})[J.st](); return; }
    if(J.st==='walk'||J.st==='offer'){ if(outside()||now-J.since>LOST){ back(); return; } }
    if(J.st==='walk'&&now-J.t>800&&(Math.hypot(ME.x-J.at.x,ME.z-J.at.z)>.8||ME.seat!==J.at.seat)) walk();
    else if(J.st==='offer'){ if(dist()>2.1){ walk(); return; } npcFace(n,ME); if(now-J.t>WAIT){ say('chun.tea.keep'); back(); } } },250);

  function ask(){ if(outside()){ toast(NT('chun.tea.out'),3500); return; }
    if(J&&J.st==='offer'){ say('chun.tea.offer'); return; } if(J&&!/back|gave/.test(J.st)){ say('chun.tea.on'); return; }
    if(busy()||n.errand&&!J){ J={st:'wait',t:Date.now()}; toast(NT('chun.tea.busy'),3500); return; }
    J={}; start(); }

  /* ---- taking it: E or a click on her, or the button ---- */
  const bar=document.createElement('div'); bar.style.display='none'; bar.innerHTML='<span></span><button type="button"><kbd>E</kbd><span></span></button>'; $('#handbar').appendChild(bar); bar.querySelector('button').onclick=take;
  const word=()=>J&&J.st==='offer'?NT('chun.tea.take'):null;
  function prompt(){ const w=word(), v=w?'':'none'; if(bar.style.display!==v) bar.style.display=v; if(!w) return; const s=bar.querySelectorAll('span'), a=NT('chun.tea.take',1).replace('{茶}',TEAS[J.tea][0]); if(s[0].textContent!==a) s[0].textContent=a; if(s[1].textContent!==w) s[1].textContent=w;
    for(const o of pickables){ const u=o.userData; if(u.type==='npc'&&u.id==='chun'&&!u.aim) u.aim=word; } }
  const talk0=npcTalk; npcTalk=id=>{ if(id==='chun'&&J){ if(take()) return; if(J.st==='walk'){ say('chun.tray'); return; } } return talk0(id); };
  addEventListener('keydown',e=>{ if(e.key.toLowerCase()!=='e'||e.repeat||!word()||hintFor||!aimAction.hidden||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||panel.classList.contains('open')) return; e.preventDefault(); e.stopImmediatePropagation(); take(); },true);
  window.__teaTray={ask,take,hint:id=>id==='chun'&&word()?'E　'+word():null,state:()=>J&&J.st}; }
// {% endraw %}
