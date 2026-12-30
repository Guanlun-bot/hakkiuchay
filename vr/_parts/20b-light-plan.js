// {% raw %}
/* ================= 全宅燈光的作息：每間房同一套規矩 =================
   One place decides how brightly every room is lit; the lamps themselves stay where they were built.
   by day      the lamps are out and the room is lit by daylight (the room's main lights stand in for it, in a day's white)
   from dusk   the lamps come up as the light goes, and go down again as it comes back in the morning
   lights-out  (DAY.sleep to DAY.wake, the same hours as the doors and the bamboo blinds; 書僮房 keeps the boys' own) every
               room goes dark, except the halls: 南廳 and 過廳 are kept low all night, the 正廳 has its scene 靜夜 (18d)
   by hand     a switch by each room's door, L in the room you are in, or the menu (18f): it holds until lights-out or
               getting-up comes round, then the room goes back to these hours. HOUSE.lsw, shared with everyone.
   LGAIN: [lamps, daylight, the sky's own fill by day] for each room, measured so that all rooms look about equally bright (white walls need
   less, dark wood more). After building in a room, look at it at 12:00 and 21:00 and correct its line.
   Brightness and colour temperature of each room on top of this: the sliders in the panel, or the wheel over its wall switch (LSET, 18f).
   Fires, screens, incense and the like are not lamps and are left alone. */
const HALLS=new Set(['H-zt','H-nt','H-gt']), HALL_NIGHT=.42;
const LGAIN={'S':[1.35,1.7],'NM':[2.4,2.4,1.35],'NR':[2.4,2.4,1.2],'NL':[1,.3,.72],
  'H-zt':[1.1,2.4],'H-dfE':[.63,.67],'H-dfB':[.88,.42,.92],'H-dfW':[.57,.46],'H-nt':[.9,1.2],'H-wc2':[.62,.8],'H-cat':[.95,.8],'H-store':[.42,.3,.86],'H-gt':[1,1.2],'H-kids':[1,.3,.85],'H-laund':[1.42,.68],
  'W2Ea':[.95,.7],'W2Eb':[1.1,1],'W2Ec':[.95,.7],'W2Wb':[1.75,1.85],'W2Wc':[2.4,2.4],
  'W1Ea':[.55,.4],'W1Eb':[1.7,1],'W1Ec':[1,.52],'W1Wa':[.65,.5],'W1Wb':[1,.3,.68],'W1Wc':[.48,.3,.84]};
const LPLAN={}; for(const id of ['S','NM','NL','NR',...ROOMS.map(R=>R.id)]) LPLAN[id]={id,k:-1,main:[]};
LPLAN['H-kids'].kids=true;
const planRoom=(x,z)=>{ const r=roomOf({x,z}); if(LPLAN[r]) return r; for(const R of ROOMS) if(x>R.x0-.8&&x<R.x1+.8&&z>R.z0-.35&&z<R.z1+.35) return R.id; return null; };
// when this room's hours last changed, and whether it is asleep now
function planHours(P){ const m=taipeiNow().min, night=P.kids?kidAsleep(m):asleepAt(m), at=P.kids?(night?KIDS.sleep:KIDS.wake):(night?DAY.sleep:DAY.wake); return {night,since:Date.now()-minsSince(m,((at%1440)+1440)%1440)*60000}; }
const planHand=P=>{ const h=HOUSE.lsw&&HOUSE.lsw[P.id]; return Array.isArray(h)&&h[1]>P.since?(h[0]?1:0):null; };   // 1 on, 0 off, null: the hours decide
function planWant(P,day){ const hand=planHand(P); if(hand!=null) return hand?1-.4*day:0;
  if(P.id==='W2Wa') return P.night&&!(window.__cine&&window.__cine.S&&window.__cine.S.u)?0:1;   // 電影院 has scenes of its own: only dark at lights-out, when nothing is on
  if(P.id==='H-zt'&&ZT.lampWant) return ZT.lampWant(day);   // 正廳 has three scenes of its own (18d)
  if(P.night){ if(typeof ST!=='undefined'&&ST&&ST.C.at&&planRoom(ST.C.at.x,ST.C.at.z)===P.id) return 1; return HALLS.has(P.id)?HALL_NIGHT:0; }   // a scene played at night has its lamp
  return 1-THREE.MathUtils.smoothstep(day,.35,.85); }
// is this room lit just now (for the switch and the panel)
const planLit=id=>{ const P=LPLAN[id]; if(!P) return false; const h=planHand(P); return h!=null?!!h:P.want>.05; };
// switch rooms by hand: on 1, off 0, null back to the hours
function planSet(ids,v){ const at=Date.now(), o=lonePlain(ids), s=Object.assign({},HOUSE.lsw||{}); for(const id of Object.keys(s)) if(!LPLAN[id]||!(Array.isArray(s[id])&&s[id][1]>LPLAN[id].since)) delete s[id];
  for(const id of ids){ if(v==null) delete s[id]; else s[id]=[v?1:0,at]; } hAct({lsw:s,lone:o}); }
const roomName=id=>HT2('lt.r.'+id)||LPLAN[id]&&LPLAN[id].name||id;
function planToggle(id){ if(!LPLAN[id]) return; const on=!planLit(id); planSet([id],on?1:0); toast(HT2('lt.sw',on?0:1).replace('{房}',roomName(id)),2000); }

/* ---- one lamp by itself: every table lamp, wall lamp and floor lamp (HAND_LAMPS, 02) has its own switch ----
   Click the lamp: on or off for everyone (HOUSE.lone, [state, when] by the lamp's place), even in a dark room or by day, until
   lights-out or getting-up comes round or the room's own switch is used after it. The lamps on the outside walls go by the dusk instead of
   a room (OUTSIDE), and look after their own glow in 02. H.s: 1 lit by hand, 0 put out by hand, null the hours decide; H.k: how far it is up. */
const OUTSIDE={id:'out',k:1,since:0}, LAMP_HS=new Map(), LAMP_PART=new Map();   // light → its lamps; mesh → its lamp
for(const [k,v] of Object.entries({'lt.one':['{燈}開了。','{燈}關了。'],'lt.one.aim':['開{燈}','關{燈}'],'lt.one.n':['檯燈,壁燈,立燈,床頭燈,銀行燈,夜燈','']})) if(!NPC_TXT[k]) NPC_TXT[k]=v;
// the room of something close to a wall, or of someone standing there: the edges of the 廂房 and the 和室 lie a little outside what roomOf counts as theirs
const roomNear=(x,z)=>{ const at=(a,b)=>{ const r=roomOf({x:a,z:b}); return LPLAN[r]?r:null; }; let r=at(x,z); for(const d of [.25,.55,.9]) for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1],[-1,-1],[1,1],[-1,1],[1,-1]]) r=r||at(x+a*d,z+b*d); return r; };
const roomMine=()=>planRoomAt()||(ME.z<4.35||ME.z>15.25?roomNear(ME.x,ME.z):null);   // between those two lines are the courts
const lampName=H=>HT2('lt.one.n').split(/[,，、]/)[H.kind]||HT2('lt.lamp');
const lampHand=H=>{ const h=HOUSE.lone&&HOUSE.lone[H.key]; if(!Array.isArray(h)||!(h[1]>H.P.since)) return null; const r=HOUSE.lsw&&HOUSE.lsw[H.P.id]; return Array.isArray(r)&&r[1]>h[1]?null:h[0]?1:0; };
const lampUp=H=>{ const s=lampHand(H); return s!=null?!!s:H.out?WALL_LAMPS.auto>.05:!H.off&&planLit(H.P.id)&&(!H.auto||H.auto()); };
// what is still in force, without the lamps of these rooms: their switch has just been used
function lonePlain(ids=[]){ const o={}; for(const H of HAND_LAMPS) if(lampHand(H)!=null&&!ids.includes(H.P.id)) o[H.key]=HOUSE.lone[H.key]; return o; }
window.__lampTap=i=>{ const H=HAND_LAMPS[i]; if(!H) return; const on=!lampUp(H); hAct({lone:Object.assign(lonePlain(),{[H.key]:[on?1:0,Date.now()]})}); toast(HT2('lt.one',on?0:1).replace('{燈}',lampName(H)),1600); };
{ const box=new THREE.Box3(), part=new THREE.Box3(), c=new THREE.Vector3(), s=new THREE.Vector3(), HITM=new THREE.MeshBasicMaterial({visible:false}), used=new Set(), ray0=THREE.Mesh.prototype.raycast;
  scene.updateMatrixWorld(true);
  for(const H of HAND_LAMPS){ box.makeEmpty(); for(const o of H.objs) box.union(part.setFromObject(o)); box.getCenter(c); box.getSize(s);
    const id=H.out?null:roomNear(c.x,c.z); H.P=id?LPLAN[id]:OUTSIDE; H.at=c.clone();
    let key='abcdef'[H.kind]+c.x.toFixed(1)+','+c.z.toFixed(1); while(used.has(key)) key+='+'; used.add(key); H.key=key;
    // the light it only gives when lit by hand; hidden like all the house's lights, which the pool (20) stands in for
    if(H.own){ const l=softLight(c.x,c.y,c.z,...H.own); l.visible=false; l.userData.byHand=true; H.lights=[l]; }
    for(const l of H.lights||[]) LAMP_HS.set(l,[...(LAMP_HS.get(l)||[]),H]);
    const u={type:'handlamp',i:HAND_LAMPS.indexOf(H),aim:()=>HT2('lt.one.aim',lampUp(H)?1:0).replace('{燈}',lampName(H))};
    for(const o of H.objs) o.traverse(m=>{ if(!m.isMesh) return; LAMP_PART.set(m,H); m.userData={}; const i=pickables.indexOf(m); if(i>=0) pickables.splice(i,1); }); for(const o of H.also||[]) LAMP_PART.set(o,H);
    const hit=new THREE.Mesh(new THREE.BoxGeometry(Math.max(.16,s.x+.05),Math.max(.16,s.y+.05),Math.max(.16,s.z+.05)),HITM); hit.position.copy(c); hit.userData=u;
    // only from the same room (or from outside, for those on the outside walls) and from near by: never through a wall
    hit.raycast=function(r,out){ if(VIEW.mode!=='walk'||Math.hypot(ME.x-H.at.x,ME.z-H.at.z)>7) return; const here=roomMine(); if(H.P===OUTSIDE?here:here!==H.P.id) return; ray0.call(this,r,out); };
    scene.add(hit); pickables.push(hit); }
  for(const W of WALL_LAMPS) ZL_LIVE.push(...W.mats); applyLighting(); }
function lampStep(dt){ for(const H of HAND_LAMPS){ H.s=lampHand(H); const t=H.s??(H.off?0:H.P.k); H.k+=Math.max(-dt*5,Math.min(dt*5,t-H.k)); } }

/* ---- which lights are lamps ---- */
const LAMP_OF=new Map();   // light → {P, f, day}
{ const fx=new Map(fixtures.map(f=>[f.light,f])), not=new Set([CIN.glow,CIN.glow2]);
  for(const f of fixtures) if(f.ownLevel||f.keepColor||f.light.isAmbientLight) not.add(f.light);
  const extra=new Set([...DINE.lamps,ZHANG.lamp&&ZHANG.lamp.lt,ZT.MAIN,...BATH.lights.map(l=>l[0])]);
  scene.updateMatrixWorld(true); const v=new THREE.Vector3();
  scene.traverse(o=>{ if(!o.isPointLight||LIGHT_POOL.includes(o)||not.has(o)) return; const f=fx.get(o); if(!f&&!extra.has(o)&&!(o.intensity>0)&&o.userData.lbl!=='吊燈') return;
    v.setFromMatrixPosition(o.matrixWorld); const id=planRoom(v.x,v.z); if(!id) return; const L={P:LPLAN[id],f:f||null,day:0,y:v.y,H:LAMP_HS.get(o)||null,own:!!o.userData.byHand}; LAMP_OF.set(o,L); L.P.main.push(L); });
  // the room's daylight comes from where its main lights are
  for(const id in LPLAN){ const P=LPLAN[id]; if(id==='W2Wa'){ P.main=[]; continue; } if(id==='H-zt'){ const L=LAMP_OF.get(ZT.MAIN); if(L) L.day=16; continue; }
    const top=Math.max(0,...P.main.map(L=>L.f&&!L.own&&L.y>1.6?L.f.power:0)); for(const L of P.main) if(L.f&&!L.own&&L.y>1.6&&L.f.power>=top*.5) L.day=L.f.power*.45; } }
window.__lampRoom=l=>{ const L=LAMP_OF.get(l); return L?L.P.id:null; };
const DAY_TINT=kelvin(5600), planTint=new THREE.Color();
// what the light pool (20-blinds.js) gives each lamp now: its strength, and its colour between lamplight and daylight
function lampKof(L){ if(!L.H) return L.P.k; let k=0; for(const H of L.H) k+=L.own?(H.s===1?Math.max(0,H.k-L.P.k):0):H.k; return k/L.H.length; }
window.__planLight=l=>{ const L=LAMP_OF.get(l); if(!L) return l.intensity; const g=LGAIN[L.P.id]||[1,1]; L.a=l.intensity*Math.max(0,lampKof(L))*g[0]; L.b=L.day*(l.userData.dayK??1)*L.P.sun*g[1]; return L.a+L.b; };
window.__planTint=(l,c)=>{ const L=LAMP_OF.get(l); return L&&L.b>0?planTint.copy(c).lerp(DAY_TINT,L.b/(L.a+L.b)):c; };
// the altar's own lights (18d): as its scene has them, off only by the room's switch
window.__altarK=()=>{ const P=LPLAN['H-zt']; return P.k<0?1:planHand(P)!=null?Math.min(1,P.k*(P.k>.5?2:1)):1; };
window.__planK=id=>{ const P=LPLAN[id]; return P&&P.k>=0?P.k:1; };

/* ---- the lamps' glowing parts: each room gets its own copy of the material, as bright as its room; a lamp with a switch, one to itself ---- */
const GLOWS=[], BLIND_LIT=[];
{ const made=new Map(), v=new THREE.Vector3();
  const warm=m=>{ if(m.isMeshStandardMaterial){ if(m.emissiveMap) return m.emissiveIntensity>=.5&&m.emissiveIntensity<=.6;   /* paper shades drawn with a picture: the lamps of the 正廳 and the 過廳 */
    if(!m.emissive) return false; const e=m.emissive.getHex(THREE.SRGBColorSpace), r=e>>16, g=e>>8&255, b=e&255; const c=m.color.getHex(THREE.SRGBColorSpace); if(e===0x5a3c1c) return true; return r>=250&&g>=0xa8&&g<=0xee&&b>=0x50&&b<=0xd4&&(c>>16)>0xc0&&(c>>8&255)>0x90; }
    if(m.isMeshBasicMaterial&&!m.map&&!m.transparent){ const c=m.color.getHex(THREE.SRGBColorSpace), r=c>>16, g=c>>8&255, b=c&255; return r===255&&g>=0xd8&&b>=0x98&&b<0xf8; }
    if(m.isMeshBasicMaterial&&m.blending===THREE.AdditiveBlending&&m.map){ const c=m.color.getHex(THREE.SRGBColorSpace), g=c>>8&255, b=c&255; return (c>>16)===255&&g>=0xa8&&g<=0xee&&b>=0x60; }
    return false; };
  scene.traverse(o=>{ if(!o.isMesh||Array.isArray(o.material)) return; const m=o.material;
    if(m.clippingPlanes&&m.emissiveMap&&m.emissiveIntensity===.32){ if(!BLIND_LIT.find(b=>b.m===m)){ v.setFromMatrixPosition(o.matrixWorld); const rs=new Set(); for(const [a,b] of [[0,0],[.8,0],[-.8,0],[0,.8],[0,-.8]]){ const r=roomOf({x:v.x+a,z:v.z+b}); if(LPLAN[r]) rs.add(LPLAN[r]); } BLIND_LIT.push({m,rs:[...rs]}); } return; }
    const H=LAMP_PART.get(o); if(H&&!H.out&&(warm(m)||m.isMeshStandardMaterial&&m.emissive.getHex()&&m.emissive.g>=m.emissive.b)&&(H.kind!==4)){ const key=m.uuid+H.key; let c=made.get(key); if(!c){ c=m.clone(); made.set(key,c); ZL_LIVE.push(c); GLOWS.push({m,c,P:H.P,H}); } o.material=c; return; }
    if(H||!warm(m)) return; v.setFromMatrixPosition(o.matrixWorld); const id=planRoom(v.x,v.z); if(!id||id==='W2Wa') return; if(m.emissiveMap&&!HALLS.has(id)) return;
    const key=m.uuid+id; let c=made.get(key); if(!c){ c=m.clone(); made.set(key,c); ZL_LIVE.push(c); GLOWS.push({m,c,P:LPLAN[id]}); }
    o.material=c; }); }
function glowStep(){ for(const G of GLOWS){ const k=Math.max(0,G.H?G.H.k:G.P.k), {m,c}=G;
    if(m.isMeshStandardMaterial){ const t=window.__roomK(G.P.id); c.emissive.copy(m.emissive); if(t&&!m.emissiveMap) c.emissive.copy(t); c.emissiveIntensity=(G.H&&G.H.glow&&G.H.s===1?G.H.glow:m.emissiveIntensity)*k*Math.min(1.5,__roomMul(G.P.id)); c.opacity=m.opacity; }
    else if(m.transparent) c.opacity=m.opacity*k; else c.color.copy(m.color).multiplyScalar(.3+.7*k); }
  for(const B of BLIND_LIT){ let k=SKY_DAY; for(const P of B.rs) k=Math.max(k,P.k*.8); B.m.emissiveIntensity=.02+.3*k; } }
// spot lights that belong to a room (the mirror of the washroom); the 正廳's own take __planK in 18d
const PLAN_SPOTS=[]; scene.traverse(o=>{ if(o.isSpotLight&&o.intensity>0){ const p=new THREE.Vector3().setFromMatrixPosition(o.matrixWorld), id=planRoom(p.x,p.z); if(id&&id!=='H-zt') PLAN_SPOTS.push({o,b:o.intensity,P:LPLAN[id]}); } });

/* ---- every frame ---- */
{ let at=0, sky=1, fk=1; const paneE=GDOOR.glass.emissiveIntensity; const fill=fixtures.find(f=>f.light.isAmbientLight), warm=new THREE.Color(), moonC=new THREE.Color(0x9fb4d8);
  ZL_ANIM.push(dt=>{ dt=Math.min(dt||.016,.1); const now=performance.now(), day=Math.min(1,Math.max(0,SKY_DAY)), slow=now>at; if(slow) at=now+500;
    for(const id in LPLAN){ const P=LPLAN[id]; if(slow||P.k<0){ const H=planHours(P); P.night=H.night; P.since=H.since; } P.want=planWant(P,day); P.sun=day;
      if(P.k<0) P.k=P.want; else P.k+=Math.max(-dt*1.6,Math.min(dt*1.6,P.want-P.k)); }
    if(slow){ const H=planHours(OUTSIDE); OUTSIDE.since=H.since; } lampStep(dt); glowStep(); for(const S of PLAN_SPOTS) S.o.intensity=S.b*S.P.k*__roomMul(S.P.id);
    // the light that has no direction follows the room you stand in: less of the sky indoors, almost none in a dark room at night
    const P=VIEW.mode!=='plan'&&LPLAN[planRoomAt()], lit=P?Math.max(day,P.k):1, e=Math.min(1,dt*2.5), mul=P?(.25+.75*Math.min(1.6,__roomMul(P.id)))*(P.id==='H-zt'?ZT.amb??1:1):1;   // the room's own brightness (18f) reaches this too
    sky+=((P?(P.id[0]==='N'?.65:1)*(1.15-.15*lit)*(1+((LGAIN[P.id]||[])[2]-1||0)*day):1)-sky)*e; fk+=((P?.62+.38*lit:1)-fk)*e;
    GDOOR.glass.emissiveIntensity=paneE*(.12+.88*lit);   // the ribbed panes of the doors
    ambientSky.userData.k=sky; if(ambientSky.userData.base!==undefined) ambientSky.intensity=ambientSky.userData.base*sky*mul;
    if(fill){ const a=Number(lightLevel.value)/100; fill.light.intensity=fill.power*(P?a*lit+.45*(1-lit):a)*fk*(P&&P.id[0]==='N'?.77:1)*mul; fill.light.color.copy(warm.copy(P&&__roomK(P.id)||kelvin(+ctemp.value))).lerp(moonC,1-lit); } }); }
function planRoomAt(){ const r=roomOf(ME); return LPLAN[r]?r:null; }

/* ---- the switches ---- */
const LSWITCH=(()=>{ const E=Math.PI/2, W=-E; return [
  ['H-nt',13.8,11.92,W],['H-gt',33.4,11.92,W],['NL',3.692,21.46,E],['W2Wb',17.02,21,E],['W2Wc',22.32,21,E],['NM',-2.58,21,E],
  ['NR',-2.72,21,W],['W1Wb',36.62,18.8,E],['W1Wa',36.399,18.97,W],['W1Eb',36.62,0.8,E],['W1Ea',36.399,.63,W],['H-laund',30.35,15.112,0],
  ['H-store',10.75,4.488,Math.PI],['H-wc2',8.85,15.21,0],['H-cat',10.55,23.575,Math.PI],['H-zt',-9.82,4.68,0],['H-dfE',-9.92,4.34,Math.PI],['H-dfW',-11.82,15.112,0],['W2Eb',17.02,0.8,E],
  ['W2Ea',16.88,0.8,W],['W2Ec',22.32,0.8,E],['H-dfB',-10.09,0.14,Math.PI],['H-dfD',-9.76,-0.91,E],['H-kstore',30.28,0.26,0],['H-kids',30.18,0.14,Math.PI],
  ['S',3,4,Math.PI],['W1Ec',41.92,.8,E],['W1Wc',42,18.6,E]]; })();   // [room, x, z, turn]: on the wall beside the door, 1.25 m up
{ const plate=new THREE.MeshStandardMaterial({color:0xb08d57,metalness:.7,roughness:.35}), key=new THREE.MeshStandardMaterial({color:0xf4efe4,roughness:.4}), pg=new THREE.BoxGeometry(.075,.12,.008), kg=new THREE.BoxGeometry(.026,.05,.012);
  for(const [id,x,z,r,y=1.25] of LSWITCH){ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=r; scene.add(g); const u={type:'roomsw',id,aim:()=>HT2('lt.sw.aim',planLit(id)?1:0)+HT2('lt.sw.tip')};
    const a=new THREE.Mesh(pg,plate), b=new THREE.Mesh(kg,key), hit=new THREE.Mesh(new THREE.BoxGeometry(.16,.22,.03),new THREE.MeshBasicMaterial({visible:false})); a.position.z=.004; b.position.z=.012; hit.position.z=.01; for(const m of [a,b,hit]){ m.userData=u; g.add(m); pickables.push(m); }
    LPLAN[id].key=b; ZL_DYN.push(b); }
  ZL_ANIM.push(()=>{ for(const id in LPLAN){ const b=LPLAN[id].key; if(b) b.rotation.x=planLit(id)?-.16:.16; } }); }
{ const n={}; for(const p of PLACES){ const r=roomOf({x:p.x,z:p.z}); if(LPLAN[r]&&!n[r]) n[r]=plName(p.id); } for(const id in LPLAN) LPLAN[id].name=n[id]||''; }
window.__roomSw=u=>planToggle(u.id);
// the wheel over a wall switch: brighter, dimmer; with Shift, whiter, warmer
canvas.addEventListener('wheel',e=>{ if(VIEW.mode!=='walk'||isRightMouseDown) return; const h=locked()?pickAt(innerWidth/2,innerHeight/2):pickAt(e.clientX,e.clientY), u=h&&h.object.userData; if(!u||u.type!=='roomsw') return;
  e.preventDefault(); const up=(e.deltaY||e.deltaX)<0?1:-1, R=roomSet(u.id)||{}; if(e.shiftKey) roomTune(u.id,'k',(R.k||houseK())+up*100); else roomTune(u.id,'v',(R.v!=null?R.v:100)+up*5);
  const N=roomSet(u.id)||{}; toast(HT2('lt.sw.set').replace('{房}',roomName(u.id)).replace('{亮}',N.v!=null?N.v:100).replace('{溫}',N.k||houseK()),1600); },{passive:false});
addEventListener('keydown',e=>{ if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)||!window.__entered||e.key.toLowerCase()!=='l') return;
  const id=planRoomAt(); if(!id){ toast(HT2('lt.swOut'),2500); return; } planToggle(id); });

/* ---- in the menu: the house, the room you are in, then every room with its switch; a room's own page has the rest ---- */
window.__litRooms=()=>Object.keys(LPLAN).filter(planLit).length;
const tuneOf=id=>()=>{ const R=roomSet(id)||{}; return [R.v!=null?R.v:100,R.k||houseK()]; }, roomVal=id=>planHand(LPLAN[id])==null?'':HT2('lt.state');
PANES.light=pane=>{ const all=Object.keys(LPLAN), done=()=>bRender(), hands=all.map(id=>planHand(LPLAN[id])), wing=HT2('lt.wing').split(/[,，]/), put=(el,v)=>{ el.value=v; el.dispatchEvent(new Event('input')); }, rng=el=>[+el.min,+el.max,+el.step||1];
  const g=grp(pane,HT2('lt.all')); seg(g,'',[[HT2('lt.auto'),hands.every(h=>h==null),()=>{ planSet([...all,OUTSIDE.id],null); done(); }],[HT2('lt.allBtn',0),hands.every(h=>h===1),()=>{ planSet(all,1); done(); }],[HT2('lt.allBtn',1),hands.every(h=>h===0),()=>{ planSet(all,0); done(); }]]);
  // the house's own two sliders are those of the corner of the screen
  let mine=null; tunePair(g,rng(lightLevel),rng(ctemp),()=>[+lightLevel.value,houseK()],(k,v)=>{ put(k==='v'?lightLevel:ctemp,v); mine&&mine(); });
  para(pane,`<p class="meta">${esc(HT2('lt.hours').replace('{熄}',hhmm(DAY.sleep%1440)).replace('{起}',hhmm(DAY.wake)))}</p>`);
  const line=(g,id)=>{ const d=nav(g,roomName(id),roomVal(id),'room',id,[planLit(id),v=>{ planSet([id],v?1:0); done(); }]); d.dataset.room=id; }, here=planRoomAt();
  if(here){ const h=grp(pane,HT2('lt.here')); line(h,here); mine=tunePair(h,LT_V,LT_K,tuneOf(here),(k,v)=>roomTune(here,k,v)); }
  const cx=id=>{ if(/^(S|N.)$/.test(id)) return 0; const R=ROOMS.find(r=>r.id===id); return (R.x0+R.x1)/2; }, G=[[],[],[]]; for(const id of all){ if(id===here) continue; const x=cx(id); G[x>31.5?0:x>5.9?1:2].push(id); }
  G.forEach((ids,i)=>{ const w=grp(pane,wing[i]||''); for(const id of ids.sort((a,b)=>roomName(a).localeCompare(roomName(b),'zh-Hant'))) line(w,id); });
  nav(grp(pane),bName('ltdef'),'','ltdef'); };
PNAME.room=id=>roomName(id);
PANES.room=(pane,id)=>{ const g=grp(pane), on=planLit(id), hand=planHand(LPLAN[id]); const d=row(g,HT2('lt.lamp'),''); d.append(swi(roomName(id),on,v=>{ planSet([id],v?1:0); bRender(); }));
  const acts=blk(pane,'',[[HT2('lt.auto'),()=>{ planSet([id],null); bRender(); }],[HT2('lt.tuneBack'),()=>{ roomTune(id,null); bRender(); }]]), [a,b]=acts.querySelectorAll('button'); a.hidden=hand==null; b.hidden=!roomTuned(id);
  tunePair(g,LT_V,LT_K,tuneOf(id),(k,v)=>{ roomTune(id,k,v); b.hidden=!roomTuned(id); });
  nav(grp(pane),HT2('lt.fine'),'','lamps',id); };
window.__lightPlan={HAND_LAMPS,lampUp,LPLAN,LGAIN,GLOWS,LAMP_OF,planSet,planLit,planHand,BLIND_LIT};
// {% endraw %}
