// {% raw %}
/* ================= 全宅主燈：每間房的亮度向學鳩齋看齊 =================
   學鳩齋 is lit by its chandelier (40) and two hidden fills (24 each): about 0.9 of light per square metre of floor. Every
   other room gets a hidden main light (or two, when it is long) at the same density, near the ceiling, so each room is as
   bright as 學鳩齋; the room's own lamps stay as they are and give it its character. The 正廳 is set brighter (18d-zhengting
   adds its own, ZT.MAIN). The cinema keeps its dark.
   So that a strong light does not shine through a wall into the next room, every room has its own id (roomOf below): the
   pool of seven live lights (20-blinds.js) only takes lights from the room you are in. */
const ROOMS=(()=>{ const L=[], add=(id,x0,x1,z0,z1,y=2.85,dens=.9,opt={})=>L.push(Object.assign({id,x0,x1,z0,z1,y,dens},opt));
  const wing=(tag,cx,z0,z1,skip=[])=>{ for(const [k,a,b] of [['a',cx-6.67,cx-2.65],['b',cx-2.65,cx+2.65],['c',cx+2.65,cx+6.67]]) if(!skip.includes(k)) add(tag+k,a,b,z0,z1,2.75); };
  // the 知了間's three rooms keep their own ids (NL, NM, NR in roomOf) and their quieter light: only a gentle main light
  add('H-dfE',-14.1,-7.64,.2,4.49,3.0,.65); add('H-dfB',-14.1,-9.82,-4.3,.2,3.0,.62); add('H-dfD',-9.82,-7.64,-4.3,.2,3.0,.62);   // 東大房: 書房, 臥房, 更衣間 (18j-rooms.js)
   add('H-dfW',-14.1,-7.64,15.11,23.9,3.0);
  add('H-nt',5.8,13.8,4.68,14.92,3.3); add('H-prep',7.64,11.96,15.11,16.7,3.0); add('H-wc2',9.05,11.96,16.7,19.85,2.8); add('H-prep',7.64,9.05,16.7,19.85,3.0,0); add('H-cat',7.64,11.96,19.85,23.9,3.0); add('H-store',7.64,11.96,-4.3,4.49,3.0);
  add('H-gt',25.43,33.37,4.68,14.92,3.3,.75); add('H-kids',27.24,31.56,-4.3,.2,3.0,.6); add('H-kstore',27.24,31.56,.2,4.49,3.0,.7); add('H-laund',27.24,31.56,15.11,23.9,3.0);
  wing('W2E',19.6,-4.0,4.0); wing('W2W',19.6,15.6,23.6,['a']);              // 第二進: the east rooms, the 明間 and 教室 (not the cinema)
  wing('W1E',39.2,-4.0,4.0); wing('W1W',39.2,15.6,23.6);                     // 第一進: 22號房、飯廳、灶腳; 26號房、廁所、浴室
  add('H-zt',-13.8,-5.8,4.68,14.92,3.3,0,{own:true});                        // 正廳: lit by 18d (brighter than 學鳩齋)
  // white-walled rooms throw more light back: their main light is turned down so they read as bright as 學鳩齋, not brighter
  const TRIM={'H-prep':1.2,'H-wc2':1.45,'H-cat':1.05,'H-store':.75,'W1Wb':.1,'H-laund':.35,'W2Wb':.3,'W2Wc':.3,'W1Eb':.3,'W1Wc':.55,'W1Ec':.5,'W1Ea':.55,'W1Wa':.55,'W2Ea':.55,'W2Eb':.5,'W2Ec':.55};
  for(const R of L) if(TRIM[R.id]!=null) R.dens=TRIM[R.id];
  for(const R of L) if(R.id==='W1Ea'||R.id==='W1Wa') R.y=1.75;   // 22 and 26 have a ceiling at 2.64: the light is under the pendant, clear of the boards
  // bedrooms: their main light goes out at lights-out (the 書僮's own hours for theirs) and comes back at getting-up
  for(const R of L) if(R.id==='W1Ea'||R.id==='W1Wa') R.sleep='staff'; else if(R.id==='H-kids') R.sleep='kids';
  return L; })();
// ids for the rooms, for the light pool (the 知了間's NL/NM/NR and the zones stay as they were)
{ const base=roomOf; roomOf=function(p){ const r=base(p); if(r.length>1) return r; for(const R of ROOMS) if(p.x>R.x0&&p.x<R.x1&&p.z>R.z0&&p.z<R.z1) return R.id; return r; }; }
// the main lights: as dense as 學鳩齋's, one per 9 m of length
for(const R of ROOMS){ if(R.own||!R.dens) continue; const W=R.x1-R.x0, D=R.z1-R.z0, area=W*D, n=Math.max(1,Math.round(Math.max(W,D)/9)), along=W>=D;
  for(let i=0;i<n;i++){ const t=(i+.5)/n, x=along?R.x0+W*t:(R.x0+R.x1)/2, z=along?(R.z0+R.z1)/2:R.z0+D*t;
    softLight(x,R.y,z,R.dens*area/n,Math.max(W/n,D/n,W,D)*.95+1.5); fixtures[fixtures.length-1].light.userData.lbl='主燈'; if(R.sleep) (R.fx=R.fx||[]).push(fixtures[fixtures.length-1]); } }
{ let at=0; ZL_ANIM.push(()=>{ const now=performance.now(); if(now<at) return; at=now+5000; const m=taipeiNow().min; let ch=false;
    for(const R of ROOMS){ if(!R.fx) continue; const asleep=R.sleep==='kids'?(typeof kidAsleep==='function'&&kidAsleep(m)):asleepAt(m);
      for(const f of R.fx){ const on=!asleep; if(f.on!==on){ f.on=on; ch=true; } } }
    if(ch) applyLighting(); }); }
window.__ROOMS=ROOMS;
// {% endraw %}
