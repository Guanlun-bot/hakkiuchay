// {% raw %}
/* ================= 過廳吧檯：磨豆、煮咖啡、水槽、甜點櫃，和小穎在吧檯的工作 =================
   The furniture is in 18a-guoting-hall.js; here is everything at the bar that moves.
   BAR   one cup of coffee at a time, step by step: st 0 nothing · 1 ground · 2 tamped · 3 pulled · 4 milk ready · 5 finished.
         run('grind'|'tamp'|'pull'|'steam'|'pour') plays a step, whoever does it: a visitor (E on the grinder, the machine, the cup),
         another visitor (their steps come as presence `ba`), or 小穎 (her orders). Where hands belong at each moment is BAR.grab,
         so her hands are always on the thing that moves.
   SINK  water runs while the tap is open or somebody washes; the rack keeps the washed cups.
   CASE  nine of fifteen cakes a day (back office kissa.case), filled at eight in the morning; they sell through the day, and what
         visitors take is shared (HOUSE.ds). All the pieces are one mesh, made anew only when one goes.
   Everything is in the scene from the start and only shown, hidden or moved, so nothing has to be compiled later. All of it 蛋奶素. */
{ const TX={
    'kissa.bar.grind':['選豆、磨豆','把粉壓平'], 'kissa.bar.pull':['鎖上把手，開始萃取','煮一杯咖啡'], 'kissa.bar.milk':['加牛奶或熱水','倒進杯子'], 'kissa.bar.take':['端走 {名}','端起一杯 {名}。'],
    'kissa.bar.busy':['{人}正在用','等這一步做完'], 'kissa.bar.ask':['自己煮','請小穎煮'], 'kissa.bar.finish':['幫我把這杯煮完','好，剩下的我來。'], 'kissa.bar.tap':['開水龍頭','關水龍頭'], 'kissa.bar.wash':['洗手上的杯子','杯子洗好了，倒扣在瀝水架上。'],
    'kissa.bar.bean':['選一種豆子','再用 {名}'], 'kissa.bar.kind':['這杯要做成',''], 'kissa.case.take':['夾一份{名}','{名}今天賣完了'],
    'kissa.case':['草莓蛋糕,巧克力蛋糕,起司蛋糕,抹茶蛋糕,胡蘿蔔蛋糕,綠豆糕,鳳梨酥,紅龜粿,桂花糕,芝麻球,蒙布朗,泡芙,焦糖布丁,水果塔,瑪德蓮','Strawberry Cake,Chocolate Cake,Cheesecake,Matcha Cake,Carrot Cake,Mung Bean Cake,Pineapple Cake,Red Tortoise Cake,Osmanthus Cake,Sesame Ball,Mont Blanc,Cream Puff,Custard Pudding,Fruit Tart,Madeleine'] };
  for(const k in TX) if(!NPC_TXT[k]) NPC_TXT[k]=TX[k];
  const V=THREE.Vector3, sm=THREE.MathUtils.smoothstep, lerp=(a,b,u)=>a+(b-a)*u, L=(k,i=0)=>String(NT(k,i)||'').split(/[,，、]/).map(s=>s.trim()), fill=(k,i,nm)=>String(NT(k,i)||'').replace('{名}',nm);
  const N=KISSA.north, E=KISSA.machine, MT=KISSA.mats, inGT=p=>p.x>25.25&&p.x<33.55&&p.z>4.58&&p.z<15.02, now=()=>performance.now()/1000;
  const mat=(c,r=.6,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o)), dyn=o=>{ ZL_DYN.push(o); return o; }, grp=(par,x=0,y=0,z=0)=>{ const g=new THREE.Group(); g.position.set(x,y,z); if(par) par.add(g); return g; };
  const put=(o,par,x=0,y=0,z=0)=>{ o.position.set(x,y,z); par.add(o); return o; }, Cy=(r1,r2,h,m,x,y,z,par,s=18)=>put(new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s),m),par,x,y,z), Bx=(w,h,d,m,x,y,z,par)=>put(new THREE.Mesh(new THREE.BoxGeometry(w,h,d),m),par,x,y,z);
  const Lt=(p,m,x,y,z,par,s=22)=>put(lathe(p,m,s),par,x,y,z), Sp=(r,m,x,y,z,par,a=12,b=8)=>put(new THREE.Mesh(new THREE.SphereGeometry(r,a,b),m),par,x,y,z), tube=(pts,r,m,par,s=16)=>{ const o=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(p=>new V(...p))),s,r,8,false),m); par.add(o); return o; };
  const world=(g,x,y,z)=>g.localToWorld(new V(x,y,z)); N.updateWorldMatrix(true,false); KISSA.west.updateWorldMatrix(true,false); KISSA.board.updateWorldMatrix(true,false);

  // ------------------------------------------------------------ many small pieces as one mesh, their colours in the vertices
  const vcSoft=mat(0xffffff,.55,{vertexColors:true}), vcGloss=mat(0xffffff,.28,{vertexColors:true});
  function bake(root){ root.updateMatrixWorld(true); const pos=[], nor=[], col=[], idx=[], v=new V(), n3=new THREE.Matrix3(); root.traverse(o=>{ if(!o.isMesh) return; const g=o.geometry, p=g.attributes.position, q=g.attributes.normal, c=o.material.color, b=pos.length/3; n3.getNormalMatrix(o.matrixWorld);
      for(let i=0;i<p.count;i++){ v.fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld); pos.push(v.x,v.y,v.z); v.fromBufferAttribute(q,i).applyMatrix3(n3).normalize(); nor.push(v.x,v.y,v.z); col.push(c.r,c.g,c.b); }
      if(g.index) for(let i=0;i<g.index.count;i++) idx.push(b+g.index.getX(i)); else for(let i=0;i<p.count;i++) idx.push(b+i); g.dispose(); }); return {pos,nor,col,idx}; }
  function geoOf(list){ const pos=[], nor=[], col=[], idx=[]; for(const [B,x,y,z] of list){ const b=pos.length/3; for(let i=0;i<B.pos.length;i+=3) pos.push(B.pos[i]+x,B.pos[i+1]+y,B.pos[i+2]+z); for(const k of B.nor) nor.push(k); for(const k of B.col) col.push(k); for(const k of B.idx) idx.push(b+k); }
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('color',new THREE.Float32BufferAttribute(col,3)); g.setIndex(idx); return g; }
  const fused=(make,m=vcSoft)=>{ const g=new THREE.Group(); make(g); return new THREE.Mesh(geoOf([[bake(g),0,0,0]]),m); };
  const flat={}, M=c=>flat[c]||(flat[c]=mat(c));

  // ------------------------------------------------------------ sound: softer the further away, nothing outside the hall
  const vol=(x,z)=>{ if(!window.__entered||!inGT(ME)) return 0; return Math.max(0,1-Math.hypot(ME.x-x,ME.z-z)/8); };
  const nz=(at,sec,f,q,g)=>{ const k=vol(...at); if(k>.02) noiseBurst(sec,f,q,g*k); };
  function hum(at,sec,f,g){ const k=vol(...at); if(k<=.02) return; try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); const o=actx.createOscillator(), a=actx.createGain(), l=actx.createBiquadFilter(), t=actx.currentTime; o.type='sawtooth'; o.frequency.value=f; l.type='lowpass'; l.frequency.value=f*6; a.gain.setValueAtTime(.0001,t); a.gain.exponentialRampToValueAtTime(g*k,t+.15); a.gain.setValueAtTime(g*k,t+sec-.2); a.gain.exponentialRampToValueAtTime(.0001,t+sec); o.connect(l).connect(a).connect(actx.destination); o.start(t); o.stop(t+sec+.05); }catch{} }

  /* ================= the coffee ================= */
  // places in the frame of the north run (N): +x toward the corner, +z toward whoever stands there
  const AT={head:new V(-.11,1.165,.39), mill:new V(.28,1.1,.37), mat:new V(.3,.974,.46), grate:new V(-.11,1.0825,.39), stand:new V(.158,.928,.46), jug:new V(-.57,1.082,.48), rest:new V(.425,.928,.43), warm:new V(-.19,1.5,.36)}, MA=[26.3,14.6];
  const ORIG=KISSA.origins||[], beanC=[0x8a5428,0x7a4620,0x5a3216,0x68401e,0x4e2a12,0x442410,0x704422];
  const P={};
  { // the portafilter: basket, two spouts, a black handle toward you. Its powder is apart
    const pick=(o,p)=>{ const u={type:'kissa',k:'bar',p,aim:()=>KISSA.aim(p)}; o.traverse(m=>{ if(m.isMesh){ m.userData=u; pickables.push(m); } }); return o; };
    P.pf=dyn(grp(N)); P.pf.add(pick(fused(g=>{ Cy(.045,.04,.03,M(0xdfe2e5),0,0,0,g,24); Cy(.0465,.0465,.006,M(0xb4b8bc),0,.013,0,g,24); for(const x of [-.012,.012]) Cy(.006,.004,.025,M(0xd0d4d8),x,-.025,0,g,8); tube([[0,0,.04],[0,-.012,.12],[0,-.03,.21]],.015,M(0x161616),g,10); Sp(.015,M(0x161616),0,-.03,.21,g,10,8); },vcGloss),'grind'));
    P.powder=new THREE.Mesh(new THREE.ConeGeometry(.038,.02,20),mat(0x4a2c18,.95)); P.powder.position.y=.016; P.pf.add(P.powder);
    P.fall=dyn(Cy(.007,.011,1,P.powder.material,AT.mill.x,0,AT.mill.z,N,8));
    P.beanM=mat(beanC[0],.85); ZL_LIVE.push(P.beanM); P.beans=dyn(Lt([[0,0],[.026,0],[.034,.02],[.07,.15],[.045,.158],[0,.162]],P.beanM,.28,1.303,.23,N,18));
    P.tamper=dyn(grp(N)); P.tamper.add(pick(fused(g=>{ Cy(.038,.038,.014,M(0xd8dcdf),0,.007,0,g,22); Cy(.009,.012,.03,M(0xc4c8cc),0,.028,0,g,12); Lt([[0,0],[.012,0],[.017,.02],[.02,.045],[.012,.055],[0,.056]],M(0x4a2a18),0,.042,0,g,16); },vcGloss),'grind'));
    // the cup: low and wide; the coffee is a disc that rises; what is drawn on it with the milk
    P.cup=dyn(grp(N)); P.cup.add(pick(fused(g=>{ const w=M(0xf4efe4); Lt([[0,0],[.024,0],[.033,.008],[.042,.03],[.044,.044],[.041,.044],[.036,.018],[0,.01]],w,0,0,0,g,28); const h=put(new THREE.Mesh(new THREE.TorusGeometry(.012,.0038,6,12,Math.PI*1.4),w),g,.046,.028,0); h.rotation.z=-.7; const r=put(new THREE.Mesh(new THREE.TorusGeometry(.0428,.0012,5,28),M(0xb8923e)),g,0,.044,0); r.rotation.x=Math.PI/2; },vcGloss),'cup'));
    P.liqM=mat(0x3a1c0c,.25); ZL_LIVE.push(P.liqM); P.liq=Cy(1,1,.001,P.liqM,0,.02,0,P.cup,26);
    { const s=new THREE.Shape(); s.moveTo(0,-.02); s.bezierCurveTo(-.03,0,-.022,.021,-.008,.019); s.quadraticCurveTo(-.002,.018,0,.011); s.quadraticCurveTo(.002,.018,.008,.019); s.bezierCurveTo(.022,.021,.03,0,0,-.02); P.art=new THREE.Mesh(new THREE.ShapeGeometry(s,14),mat(0xfaf3e6,.6)); P.art.rotation.set(-Math.PI/2,0,Math.PI); P.art.position.y=.0415; P.cup.add(P.art); }
    P.run=[-.012,.012].map(x=>dyn(Cy(.0017,.0021,1,mat(0x4a2410,.25),AT.head.x+x,0,AT.head.z,N,8)));
    // the jug, the wand that swings out of it, the milk
    P.jug=dyn(grp(N)); P.jug.add(pick(fused(g=>{ const s=M(0xd4d8dc); Lt([[0,.004],[.042,0],[.044,.01],[.04,.06],[.034,.085],[.039,.1],[.037,.1],[.032,.085],[.038,.06],[.041,.012],[0,.006]],s,0,0,0,g,26); tube([[0,.092,.034],[0,.09,.075],[0,.045,.078],[0,.02,.044]],.005,s,g,14); const l=Cy(.012,.004,.02,s,0,.096,-.04,g,10); l.rotation.x=-.9; },vcGloss),'machine'));
    P.milkM=mat(0xfaf4e8,.6); ZL_LIVE.push(P.milkM); P.milk=Cy(.0345,.0345,.002,P.milkM,0,.05,0,P.jug,22);
    P.stream=dyn(Cy(.003,.0045,1,P.milkM,0,0,0,N,8));
    P.wand=dyn(grp(N,-.6,1.26,.47)); { const o=tube([[0,0,0],[.01,-.03,.04],[.025,-.11,.02],[.03,-.15,.01]],.006,MT.steel,P.wand,14); pick(o,'machine'); Sp(.0085,MT.steelD,.03,-.15,.01,P.wand,8,6); }
    // the gauge's needle and the button that lights up
    P.needle=dyn(grp(E,0,.42,.207)); Bx(.03,.003,.002,mat(0x111111,.5),.011,0,0,P.needle); Cy(.0045,.0045,.004,M(0x111111),0,0,0,P.needle,12).rotation.x=Math.PI/2;
    const lit=mat(0xfff0d0,.3,{emissive:0xffc070,emissiveIntensity:1.6}); P.lamp=dyn(Cy(.021,.021,.011,lit,.12,.5,.196,E,16)); P.lamp.rotation.x=Math.PI/2; P.lampS=dyn(Cy(.021,.021,.011,lit,-.12,.5,.196,E,16)); P.lampS.rotation.x=Math.PI/2; }

  const DUR={grind:4,tamp:1.9,pull:10.2,steam:6,pour:4.4}, AFTER={grind:1,tamp:2,pull:3,steam:4,pour:5}, BEFORE={grind:0,tamp:1,pull:2,steam:3,pour:3};
  const KIND=[0,2,4,5,6,8], WATER=8, MILKC={2:0x7a4626,4:0xb88a60,5:0xc79c72,6:0xb07f54,8:0x2e170b}, _c=new THREE.Color();   // the drinks that can be made by hand: their numbers in kissa.m.espresso
  const BAR=KISSA.BAR={st:0,act:null,t0:0,by:null,at:0,bean:0,kind:0,done:null,grab:[],lvl:.7}, base=[];
  const barName=(k,b)=>(L('kissa.m.espresso',1)[k]+(ORIG[b]&&ORIG[b][1]?' · '+ORIG[b][1]:'')).toUpperCase();
  const BD=DRINKS.length, NB=Math.max(1,ORIG.length); for(const k of KIND) for(let b=0;b<NB;b++) DRINKS.push([barName(k,b),'',L('kissa.m.espresso',1)[k],{0:0,2:4,4:3,5:2,6:6,8:1}[k]]);
  const drinkOf=(k,b)=>BD+Math.max(0,KIND.indexOf(k))*NB+Math.min(NB-1,b);
  const reset=()=>{ BAR.st=0; BAR.act=null; BAR.by=null; BAR.done=null; BAR.kind=0; };
  const free=who=>!BAR.by||BAR.by===who||(!BAR.act&&now()-BAR.at>150);
  function run(k,who,done){ if(BAR.st!==BEFORE[k]&&!(k==='pour'&&BAR.st===4)) BAR.st=k==='pour'&&BAR.kind!==WATER?4:BEFORE[k]; BAR.act=k; BAR.t0=now(); BAR.by=who; BAR.at=now(); BAR.done=done||null; BAR.n=0;
    if(k==='grind'){ nz(MA,.5,2600,2,.05); setTimeout(()=>{ hum(MA,3,96,.045); nz(MA,3,1900,.8,.03); },600); }
    if(k==='tamp') setTimeout(()=>nz(MA,.07,420,2,.09),950);
    if(k==='pull'){ setTimeout(()=>nz(MA,.08,700,3,.07),650); setTimeout(()=>{ hum(MA,7.6,52,.05); nz(MA,7.4,480,1.2,.018); },1200); }
    if(k==='steam') setTimeout(()=>nz(MA,4.3,5200,.7,.06),900);
    if(k==='pour') setTimeout(()=>nz(MA,1.6,900,2,.03),1500); }
  const mine=(k,done)=>{ run(k,'me',done); window.__barAct=[k,Date.now(),BAR.bean,BAR.kind]; pushPresence(true); };
  const tell=k=>{ window.__barAct=[k,Date.now(),BAR.bean,BAR.kind]; pushPresence(true); };

  // one frame of it: first how things stand between the steps, then the step that is going on
  const _p=new V(), _q=new V(), arc=(o,a,b,u,up=.08,out=.05)=>{ o.position.lerpVectors(a,b,u); const h=Math.sin(Math.PI*u); o.position.y+=up*h; o.position.z+=out*h; };
  const line=(o,x,y0,y1,z)=>{ const h=Math.max(.001,y1-y0); o.visible=y1-y0>.002; o.scale.y=h; o.position.set(x,(y0+y1)/2,z); };
  const setLiq=(v,c)=>{ P.liq.visible=v>.02; const y=.011+.0295*v, r=y<.018?.034:y<.03?lerp(.036,.0395,(y-.018)/.012):lerp(.0395,.0408,(y-.03)/.012); P.liq.position.y=y; P.liq.scale.set(r,1,r); if(c) P.liqM.color.copy(c); };
  const hold=(o,dx,dy,dz,sh)=>{ const v=N.localToWorld(_q.copy(o.position).add(_p.set(dx,dy,dz))).clone(); BAR.grab.push({p:v,sh}); };
  let press=.12, wis=0, lastT=now();
  function frame(){ const t=now(), dt=Math.min(.1,t-lastT); lastT=t; const S=BAR.st, k=BAR.act, u=k?t-BAR.t0:0; BAR.grab.length=0;
    if(!k&&!S&&BAR.still&&Math.abs(press-.12)<.002) return; BAR.still=false;   // nothing going on: nothing to do
    P.pf.position.copy(S===1?AT.mill:S===2?AT.mat:AT.head); P.pf.rotation.set(0,0,0); let pow=S===1?1:S===2?.55:0, want=.12; P.tamper.position.copy(AT.rest); P.tamper.rotation.set(0,0,0);
    P.fall.visible=false; P.run[0].visible=P.run[1].visible=false; P.stream.visible=false; P.lamp.visible=P.lampS.visible=false; P.wand.rotation.x=0;
    P.cup.visible=S>=3; P.cup.position.copy(AT.stand); _c.setHex(0x3a1c0c); let lv=S>=3?.5:0; if(S===5&&BAR.kind){ lv=.95; _c.setHex(MILKC[BAR.kind]); } let art=S===5&&BAR.kind&&BAR.kind!==WATER?1:0;
    P.jug.position.copy(AT.jug); P.jug.rotation.set(0,0,0); let milk=S===4?.8:0; P.milkM.color.setHex(BAR.kind===WATER?0xcfe2e6:0xfaf4e8);
    if(k==='grind'){ const m=sm(u,0,.6); arc(P.pf,AT.head,AT.mill,m,.02,.1); hold(P.pf,0,-.02,.17,'grip'); const g=sm(u,.7,3.7); pow=g; if(u>.6&&u<3.7){ line(P.fall,AT.mill.x,1.115+.015*g,1.148,AT.mill.z); P.pf.position.x+=.0008*Math.sin(t*90); } BAR.lvl=u<.6?lerp(.62,.98,sm(u,0,.5)):lerp(.98,.62,g); BAR.grab.push({p:world(N,.28,1.53,.26),sh:'flat'}); }
    if(k==='tamp'){ arc(P.pf,AT.mill,AT.mat,sm(u,0,.45),.02,.06); const a=sm(u,.25,.7), b=sm(u,1.35,1.9), d=sm(u,.75,1), top=_p.copy(AT.mat).setY(AT.mat.y+.035).clone(); if(b>0) arc(P.tamper,top,AT.rest,b); else { arc(P.tamper,AT.rest,top,a); P.tamper.position.y-=.022*d; } P.tamper.rotation.y=2*d; pow=lerp(1,.55,d); hold(P.tamper,0,.085,.01,'fist'); hold(P.pf,0,-.02,.17,'grip'); }
    if(k==='pull'){ const m=sm(u,0,.7), c=sm(u,.75,1.25), e=sm(u,9.2,10); arc(P.pf,AT.mat,AT.head,m,.03,.09); P.pf.rotation.y=.5*(1-sm(u,.7,1)); pow=.55; P.cup.visible=u>.72; if(e>0) arc(P.cup,AT.grate,AT.stand,e,.02,.1); else arc(P.cup,AT.warm,AT.grate,c,.0,.16);
      P.lamp.visible=u>1.2&&u<8.8; if(u>1.3&&u<8.8) want=.62+.015*Math.sin(t*23); const f=sm(u,2.4,8.8); lv=.5*f; if(u>2.4&&u<9){ const y0=AT.grate.y+.012+.0295*lv, y1=1.13, len=sm(u,2.4,2.7), cut=sm(u,8.75,9); for(let i=0;i<2;i++) line(P.run[i],AT.head.x+(i?1:-1)*.012+.0006*Math.sin(t*17+i),lerp(y1,y0,len),lerp(y1,y0,cut),AT.head.z); }
      if(u<1) hold(P.pf,0,-.02,.17,'grip'); else if(u<1.9){ BAR.grab.push({p:world(E,.12,.5,.215),sh:'point'}); } else if(u>9) hold(P.cup,0,.03,.045,'pinch'); if(u<1.4&&u>.72) hold(P.cup,0,.03,.045,'pinch'); if(u>1.9&&u<=9) BAR.grab.push({p:world(N,-.02,.945,.56),sh:'lap'});
      if(u>3&&t-wis>.35){ wis=t; mist(P.cup.position,.05,.012,.04,.12,1.6); } }
    if(k==='steam'){ const g=sm(u,0,.5), h=sm(u,1,5); milk=lerp(0,.6,g)+.2*h; if(u>.9&&u<5.2){ want=.3; P.lampS.visible=true; P.jug.position.y-=.004*Math.sin(t*2.2)+.004; P.jug.rotation.z=.05; if(t-wis>.09){ wis=t; mist(P.jug.position,.1,.02,.075,.22,1.5); } } hold(P.jug,0,.06,.07,'grip'); if(u>.6) hold(P.jug,-.05,.05,.01,'cup'); }
    if(k==='pour'){ milk=.8; const w=sm(u,0,.5), a=sm(u,.4,1.4), b=sm(u,3.3,4.2), over=new V(AT.stand.x-.055,AT.stand.y+.075,AT.stand.z+.01), tilt=sm(u,1.3,1.8)-sm(u,3.05,3.35); P.wand.rotation.x=-1.05*(w-sm(u,3.9,4.4)); if(b>0) arc(P.jug,over,AT.jug,b,.1,.12); else arc(P.jug,AT.jug,over,a,.1,.12);
      P.jug.rotation.y=-Math.PI/2*(a-b); P.jug.rotation.order='YXZ'; P.jug.rotation.x=-.95*tilt; if(u>1.6&&u<3.2){ const f=sm(u,1.6,3.1); lv=lerp(.5,.95,f); _c.lerp(new THREE.Color(MILKC[BAR.kind]||0x3a1c0c),f); line(P.stream,AT.stand.x-.004,AT.stand.y+.012+.0295*lv,AT.stand.y+.108,AT.stand.z+.01); art=BAR.kind===WATER?0:sm(u,2.6,3.1); milk=lerp(.8,.15,f); } else if(u>=3.2){ lv=.95; _c.setHex(MILKC[BAR.kind]||0x3a1c0c); art=BAR.kind===WATER?0:1; milk=.15; }
      const jy=P.jug.position; BAR.grab.push({p:world(N,jy.x-.072*Math.sin(-P.jug.rotation.y),jy.y+.06,jy.z+.072*Math.cos(P.jug.rotation.y)),sh:'grip'}); if(u>1&&u<3.4) hold(P.cup,.03,.03,.035,'soft'); }
    P.powder.visible=pow>.02; P.powder.scale.set(Math.min(1,.5+pow),Math.max(.05,S===2||k==='pull'?.15:pow),Math.min(1,.5+pow)); P.powder.position.y=S===2||k==='pull'?.0145:.013+.008*pow;
    P.beans.scale.set(.55+.45*BAR.lvl,BAR.lvl,.55+.45*BAR.lvl); P.beanM.color.setHex(beanC[BAR.bean%beanC.length]); if(P.cup.visible) setLiq(lv,_c); P.art.visible=art>.02; P.art.scale.setScalar(Math.max(.05,art)); P.milk.visible=milk>.02; P.milk.position.y=.012+.075*milk;
    press+=(want-press)*Math.min(1,dt*3); P.needle.rotation.z=-(Math.PI*.8+press*Math.PI*1.4);
    if(S>=3&&!k&&t-wis>.5&&vol(...MA)>.3){ wis=t; mist(P.cup.position,.05,.012,.035,.1,1.8); }
    if(k&&u>=DUR[k]){ BAR.st=AFTER[k]; BAR.act=null; BAR.at=t; const d=BAR.done; BAR.done=null; if(d) d(); }
    if(!BAR.act&&BAR.st&&t-BAR.at>180) reset(); if(!BAR.act&&!BAR.st) BAR.still=true; }
  function mist(p,dy,r0,r1,a,T){ if(vol(...MA)<=.02) return; N.localToWorld(_q.copy(p)); WISP.put({x:_q.x+(Math.random()-.5)*.02,y:_q.y+dy,z:_q.z+(Math.random()-.5)*.02},{vx:0,vy:.16,vz:0,r0,r1,a,k:0,T}); }

  /* ================= the sink ================= */
  const SK={x:25.697,z:12.01,y0:.742,y1:1.182}, RK={x:25.715,y:1.013,z:12.385}, SINK={until:0,rack:2}, SA=[SK.x,SK.z];
  { const wm=mat(0xe6f4fa,.05,{transparent:true,opacity:.5,depthWrite:false,emissive:0xcfe6ee,emissiveIntensity:.4}); SINK.w=dyn(grp(scene,SK.x,0,SK.z)); Cy(.0065,.0085,SK.y1-SK.y0,wm,0,(SK.y0+SK.y1)/2,0,SINK.w,12); SINK.ring=Cy(.05,.06,.004,wm,0,SK.y0+.004,0,SINK.w,22); SINK.w.visible=false;
    const cupC=[0xf4efe4,0x2f5a40,0xa8343a,0x2a4a6a]; SINK.cups=[[-.08,-.07],[.04,-.07],[-.08,.07],[.04,.07]].map(([x,z],i)=>{ const o=dyn(fused(g=>cupInto(g,cupC[i]),vcGloss)); o.rotation.set(Math.PI,.6+i,0); o.position.set(RK.x+x,RK.y+.012,RK.z+z*1.1); scene.add(o); return o; });
    SINK.cloth=dyn(fused(g=>{ const c=M(0xe9e2d0), s=M(0x2f5a40); for(const [z,h] of [[.546,.24],[.524,.17]]) Bx(.17,h,.005,c,0,.848-h/2,z,g); Bx(.17,.006,.027,c,0,.849,.535,g); for(const y of [.64,.655]) Bx(.171,.006,.0056,s,0,y,.5463,g); })); SINK.cloth.position.set(1.01,0,0); KISSA.west.add(SINK.cloth); }
  function cupInto(g,rim){ const w=M(0xf4efe4); Lt([[0,0],[.022,0],[.03,.008],[.038,.035],[.041,.055],[.039,.056],[.034,.02],[0,.012]],w,0,0,0,g,22); const b=put(new THREE.Mesh(new THREE.TorusGeometry(.0395,.0016,5,24),M(rim)),g,0,.05,0); b.rotation.x=Math.PI/2; const h=put(new THREE.Mesh(new THREE.TorusGeometry(.013,.004,6,12,Math.PI*1.4),w),g,.042,.03,0); h.rotation.z=-.7; }
  let wSnd=0, busyCloth=false; const wetBy=new Set();
  function sinkFrame(){ const t=now(), on=t<SINK.until||wetBy.size>0; wetBy.clear(); if(SINK.w.visible!==on) SINK.w.visible=on; if(on){ SINK.w.scale.set(1+.12*Math.sin(t*31),1,1+.12*Math.cos(t*27)); const r=1+.18*Math.sin(t*19); SINK.ring.scale.set(r,1,r); if(t>wSnd){ wSnd=t+1.05; nz(SA,1.4,2300,.6,.03); nz(SA,1.4,600,1,.015); } }
    SINK.cups.forEach((c,i)=>{ const v=i<SINK.rack; if(c.visible!==v) c.visible=v; }); if(SINK.cloth.visible===busyCloth) SINK.cloth.visible=!busyCloth; busyCloth=false; }

  /* ================= the cake showcase ================= */
  const C=KISSA.case, DAY=()=>Math.floor(wallNow()/864e5), SLOT=[]; for(const [y,z,xs] of [[.842,-.02,[-.33,.01,.34]],[1.12,-.08,[-.35,0,.35]],[1.35,-.14,[-.345,0,.345]]]) for(const x of xs) SLOT.push({x,y,z}); // the day of the case turns at eight in the morning, Taipei
  const kindAt=(s,d=DAY())=>Math.floor(s/3)*5+(d*2+s%3)%5, COLOR=[0xf6efdc,0x4a2a1a,0xf0d890,0x8fae5a,0xc8843c,0xd8c878,0xdfa654,0xc23a34,0xf0dc9a,0xc89048,0x8a5a34,0xd29a4c,0xf0c860,0xc89858,0xdca85c];
  // one slice of eight: the sponge and cream showing on both cut sides
  function slice(g,i,r,h,body,ins,crm,deco){ const a0=.06+i*Math.PI/4, w=Math.PI/4, y0=.026, o=put(new THREE.Mesh(new THREE.CylinderGeometry(r,r,h,6,1,false,a0,w),M(body)),g,0,y0+h/2,0); void o;
    for(const [a,s] of [[a0,-1],[a0+w,1]]) for(let k=0;k<4;k++){ const f=new THREE.Mesh(new THREE.PlaneGeometry(r,h/4),M(k%2?crm:ins)); f.rotation.y=a+(s>0?0:Math.PI)-Math.PI/2+Math.PI; put(f,g,Math.sin(a)*r/2,y0+h*(k+.5)/4,Math.cos(a)*r/2); }
    if(deco) deco(g,Math.sin(a0+w/2),Math.cos(a0+w/2),y0+h); }
  const grid=(i,cols,dx,dz)=>[(i%cols-(cols-1)/2)*dx,(Math.floor(i/cols)-.5)*dz], dot=(r,c,k=1)=>(g,s,q,y)=>{ const R=.1; Sp(r,M(c),s*R*k,y+r*.4,q*R*k,g,8,6); };
  const DESS=[
    {n:8,f:(g,i)=>slice(g,i,.125,.085,0xf6efdc,0xe7c27a,0xf6efdc,(q,s,c,y)=>{ Sp(.015,M(0xfaf4e6),s*.1,y+.004,c*.1,q,8,6); Sp(.013,M(0xc8202c),s*.1,y+.02,c*.1,q,10,8); })},
    {n:8,f:(g,i)=>slice(g,i,.12,.075,0x4a2a1a,0x6a3c22,0x3a2012,(q,s,c,y)=>{ Sp(.014,M(0x3a2012),s*.095,y+.004,c*.095,q,8,6); Bx(.02,.002,.012,M(0x2a160c),s*.06,y+.003,c*.06,q).rotation.y=i; })},
    {n:8,f:(g,i)=>slice(g,i,.115,.06,0xf0d890,0xf4e2a8,0xf4e2a8)},
    {n:8,f:(g,i)=>slice(g,i,.12,.075,0x8fae5a,0x7d9c48,0xf6efdc,dot(.013,0xf6efdc,.95))},
    {n:8,f:(g,i)=>slice(g,i,.12,.07,0xf4ead2,0xb87434,0xf6efdc,(q,s,c,y)=>{ const k=put(new THREE.Mesh(new THREE.ConeGeometry(.006,.026,8),M(0xe07a24)),q,s*.09,y+.005,c*.09); k.rotation.set(0,Math.atan2(s,c),0); k.rotateX(Math.PI/2); Sp(.006,M(0x5a8a3a),s*.075,y+.005,c*.075,q,6,5); })},
    {n:8,sq:1,f:(g,i)=>{ const [x,z]=grid(i,4,.06,.07), m=M(i%2?0xd8c878:0xb8cc88); Bx(.046,.026,.046,m,x,.025,z,g); Bx(.03,.004,.03,m,x,.04,z,g); Bx(.012,.002,.012,M(0xc8b058),x,.0425,z,g).rotation.y=.78; }},
    {n:8,sq:1,f:(g,i)=>{ const [x,z]=grid(i,4,.06,.07); Bx(.05,.028,.045,M(0xdfa654),x,.026,z,g); Bx(.044,.0015,.039,M(0xc88838),x,.0408,z,g); }},
    {n:6,sq:1,f:(g,i)=>{ const [x,z]=grid(i,3,.082,.09), rd=M(0xc23a34); Cy(.036,.036,.003,M(0x3f6a34),x,.0135,z,g,18).scale.z=1.12; Sp(.03,rd,x,.017,z,g,18,12).scale.set(1,.62,1.12); for(let k=0;k<3;k++){ const t=put(new THREE.Mesh(new THREE.TorusGeometry(.007+k*.006,.0012,5,18),rd),g,x,.0355-k*.0018,z); t.rotation.x=Math.PI/2; } }},
    {n:8,sq:1,f:(g,i)=>{ const [x,z]=grid(i,4,.06,.07); Bx(.046,.024,.046,M(0xf0dc9a),x,.024,z,g); for(let k=0;k<5;k++) Sp(.0028,M(0xe09a20),x-.014+k*.007,.037,z+Math.sin(k*2.4+i)*.013,g,5,4); }},
    {n:7,sq:1,f:(g,i)=>{ const [x,z]=grid(i,4,.06,.075); Sp(.027,M(0xc89048),x,.038,z,g,14,10); for(let k=0;k<20;k++){ const a=k*2.4, y=1-(k+.5)/20*1.5, r=Math.sqrt(1-y*y); Sp(.0026,M(0xf2e2b0),x+.0268*r*Math.cos(a),.038+.0268*y,z+.0268*r*Math.sin(a),g,5,3); } }},
    {n:3,f:(g,i)=>{ const x=(i-1)*.085, c=M(0x8a5a34); Cy(.032,.032,.01,M(0xd8b080),x,.009,0,g,16); for(let k=0;k<4;k++){ const t=put(new THREE.Mesh(new THREE.TorusGeometry(.024-k*.006,.0075,6,18),c),g,x,.022+k*.013,0); t.rotation.x=Math.PI/2; } Cy(.008,.024,.05,c,x,.038,0,g,12); Sp(.01,M(0x5a2a14),x,.073,0,g,10,8); }},
    {n:5,pl:.085,f:(g,i)=>{ const [x,z]=[[-.045,-.03],[.015,-.045],[.05,.01],[0,.03],[-.05,.03]][i], a=M(0xd29a4c); Sp(.027,a,x,.029,z,g,14,10).scale.set(1,.8,1); for(let k=0;k<5;k++) Sp(.011,a,x+Math.cos(k*1.26)*.014,.042,z+Math.sin(k*1.26)*.014,g,7,5); Sp(.011,M(0xfaf4ea),x,.051,z,g,8,6); }},
    {n:3,f:(g,i)=>{ const x=(i-1)*.08; Cy(.036,.036,.004,M(0xf2ede2),x,.006,0,g,20); Lt([[0,0],[.032,0],[.026,.045],[.02,.05],[0,.051]],M(0xf0c860),x,.008,0,g,18); Cy(.021,.022,.004,M(0x6a3410),x,.059,0,g,16); }},
    {n:3,f:(g,i)=>{ const x=(i-1)*.085; Lt([[0,0],[.03,0],[.038,.018],[.035,.018],[.03,.01],[0,.012]],M(0xc89858),x,.004,0,g,18); Cy(.033,.031,.006,M(0xf4e2a8),x,.018,0,g,16); for(let k=0;k<6;k++) Sp(.0095,M([0xc8202c,0x3a2a5a,0xe8902a,0x86b03a][(k+i)%4]),x+Math.cos(k*1.05)*.02,.026,Math.sin(k*1.05)*.02,g,8,6); Sp(.0095,M(0xc8202c),x,.028,0,g,8,6); }},
    {n:6,sq:1,f:(g,i)=>{ const [x,z]=grid(i,3,.075,.07), m=M(0xdca85c); const b=Sp(.026,m,x,.019,z,g,14,8); b.scale.set(.85,.42,1.25); for(let k=-2;k<=2;k++){ const r=Sp(.007,M(0xc88c40),x+k*.0075,.026-.0008*k*k,z,g,6,5); r.scale.set(.6,.6,3.2-.35*k*k); } }} ];
  const trays=[{f:g=>Lt([[0,0],[.063,0],[.044,.012],[.145,.02],[.147,.026],[0,.026]],M(0xf4efe4),0,0,0,g,34)},{f:g=>Bx(.27,.01,.17,M(0x5a3a22),0,.006,0,g)},{f:g=>Cy(.088,.088,.006,M(0xf4efe4),0,.004,0,g,28)}], memo=new Map();
  const piece=(k,i)=>{ const id=k+'.'+i; if(!memo.has(id)){ const g=new THREE.Group(); if(i<0) trays[k].f(g); else DESS[k].f(g,i); memo.set(id,bake(g)); } return memo.get(id); };
  const under=k=>k<5?0:DESS[k].sq?1:DESS[k].pl?2:-1, rnd=(a,b,c)=>{ let h=(a*73856093^b*19349663^c*83492791)>>>0; h=Math.imul(h^h>>>15,2246822519)>>>0; h=Math.imul(h^h>>>13,3266489917)>>>0; return ((h^h>>>16)>>>0)/4294967296; };
  // sold to the other guests by now: each piece has its own hour between nine in the morning and well past closing time
  const taken=k=>{ const s=HOUSE.ds; return s&&s.d===DAY()&&s.t?+s.t[k]||0:0; };
  function stock(s){ const d=DAY(), k=kindAt(s,d), hr=(wallNow()-d*864e5)/36e5; let n=DESS[k].n; for(let i=0;i<DESS[k].n;i++) if(hr>1+rnd(d,k,i)*24) n--; return Math.max(0,Math.max(2,n)-taken(k)); }
  const caseM=dyn(new THREE.Mesh(new THREE.BufferGeometry(),vcSoft)); C.add(caseM); let shownK='';
  const card=(()=>{ const cv=document.createElement('canvas'); cv.width=576; cv.height=258; const t=new THREE.CanvasTexture(cv); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=MAXANI; const pos=[], nor=[], uv=[], idx=[], q=new THREE.Quaternion().setFromAxisAngle(new V(1,0,0),-.25), v=new V();
    SLOT.forEach((S,s)=>{ const z=[.21,.142,.036][Math.floor(s/3)], b=s*4; for(const [x,y] of [[-1,-1],[1,-1],[1,1],[-1,1]]){ v.set(x*.05,y*.0225,0).applyQuaternion(q); pos.push(S.x+v.x,S.y+.024+v.y,z+v.z); v.set(0,0,1).applyQuaternion(q); nor.push(v.x,v.y,v.z); uv.push((s%3+(x+1)/2)/3,1-(Math.floor(s/3)+(1-y)/2)/3); } idx.push(b,b+1,b+2,b,b+2,b+3); });
    const g=new THREE.BufferGeometry(); g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); g.setIndex(idx); C.add(dyn(new THREE.Mesh(g,new THREE.MeshStandardMaterial({map:t,roughness:.9})))); let was=-1;
    return ()=>{ const d=DAY(); if(d===was) return; was=d; const en=L('kissa.case',1), c=cv.getContext('2d'); for(let s=0;s<9;s++){ const l=KISSA.capLabel(en[kindAt(s,d)]||'',192,86); c.drawImage(l.image,s%3*192,Math.floor(s/3)*86); l.dispose(); } t.needsUpdate=true; }; })();
  function fillCase(){ const st=SLOT.map((_,s)=>stock(s)), key=DAY()+':'+st.join(); if(key===shownK) return; shownK=key; card(); const list=[]; SLOT.forEach((S,s)=>{ const k=kindAt(s), u=under(k); if(u>=0) list.push([piece(u,-1),S.x,S.y,S.z]); const cut=DESS[k].n-st[s]; for(let i=cut;i<DESS[k].n;i++) list.push([piece(k,i),S.x,S.y,S.z]); }); caseM.geometry.dispose(); caseM.geometry=geoOf(list); caseM.geometry.computeBoundingSphere(); }
  const zh=k=>L('kissa.case')[k]||'', caseAim=s=>fill('kissa.case.take',stock(s)>0?0:1,zh(kindAt(s)));
  { const hm=new THREE.MeshBasicMaterial({visible:false}); SLOT.forEach((S,s)=>{ const f=Math.floor(s/3), h=dyn(put(new THREE.Mesh(new THREE.BoxGeometry(.33,[.25,.2,.17][f],[.5,.42,.32][f]),hm),C,S.x,S.y+[.125,.1,.085][f],S.z+[.02,.02,-.0][f])); h.userData={type:'kissa',k:'case',s,aim:()=>caseAim(s)}; pickables.push(h); }); }
  fillCase(); let lidTill=0, lidK=0;
  // in the hand and on the table: a slice on its plate
  { const {BOX,CYL,DOME,SPH}=DISH.kit, B=HAND.BOOK, bar=(c,t)=>['nib',1,k=>{ k.put(BOX,c,0,.013,0,.044,.026,.044); k.put(BOX,t,0,.0265,0,.032,.002,.032); }], fork=L=>{ const f=k=>{ let y=0; for(const [c,h] of L){ k.put(BOX,c,0,y+h/2,0,.02,h,.018); y+=h; } }; return ['fork',1,f,'plate',f]; };
    B.barmatcha=fork([[0x7d9c48,.007],[0xf6efdc,.002],[0x7d9c48,.007],[0x8fae5a,.002]]); B.barcarrot=fork([[0xb87434,.007],[0xf6efdc,.002],[0xb87434,.007],[0xf4ead2,.003]]); B.barmung=bar(0xd8c878,0xc8b860); B.barpine=bar(0xdfa654,0xc88838); B.barosman=bar(0xf0dc9a,0xe0b850);
    B.barkueh=['nib',1,k=>{ k.put(CYL,0x3f6a34,0,.0015,0,.034,.003,.036); k.put(DOME,0xc23a34,0,.003,0,.029,.02,.032); }]; void SPH; }
  const MOUTH=['k.4.2','k.4.3','k.4.5','s.barmatcha','s.barcarrot','s.barmung','s.barpine','s.barkueh','s.barosman','s.jiandui','k.4.6','k.4.7','k.4.9','k.4.8','s.madeleine'], SB=SNACKS.length; for(let k=0;k<15;k++) SNACKS.push([zh(k),'','dsrt',COLOR[k],true,MOUTH[k]]);   // the last: what one mouthful of it is (12c-in-hand.js)
  const snack0=snackMesh; snackMesh=i=>{ if(!SNACKS[i]||SNACKS[i][2]!=='dsrt') return snack0(i); const g=new THREE.Group(), k=i-SB, B=piece(k,0), X=[1e9,-1e9,1e9,-1e9,1e9]; for(let j=0;j<B.pos.length;j+=3){ X[0]=Math.min(X[0],B.pos[j]); X[1]=Math.max(X[1],B.pos[j]); X[2]=Math.min(X[2],B.pos[j+2]); X[3]=Math.max(X[3],B.pos[j+2]); X[4]=Math.min(X[4],B.pos[j+1]); }
    const m=new THREE.Mesh(geoOf([[B,-(X[0]+X[1])/2,.012-X[4],-(X[2]+X[3])/2]]),vcSoft); if(k<5){ m.scale.setScalar(.8); m.position.y=.0024; m.rotation.y=2.3; } g.add(m); Cy(.088,.062,.012,MT.porcelain,0,.006,0,g,26); return g; };
  function takeCake(s){ const k=kindAt(s); if(stock(s)<1){ toast(caseAim(s),2000); return; } if((window.__cineBt??-1)>=0) window.__cineDrink?.put?.(); const t=taken(k), d=DAY(), arr=[]; for(let i=0;i<15;i++) arr.push(taken(i)); arr[k]=t+1; hAct({ds:{d,t:arr}}); lidTill=now()+1.4; nz([27.46,14.5],.1,1500,3,.04); FOOD.biteK=''; setTimeout(()=>{ setSnack(SB+k); fillCase(); },500); }
  setInterval(()=>{ if(window.__entered&&inGT(ME)) fillCase(); },2500);

  /* ================= what a visitor can do (E, or a click) ================= */
  const whoName=()=>{ if(BAR.by==='chun') return npcName('chun'); for(const [,o] of others) if(o.p&&o.p.pid===BAR.by) return str(o.p.n,12)||'訪客'; return '訪客'; };
  const stepOf=()=>{ const S=BAR.st; return S===0?'grind':S===1?'tamp':S===2?'pull':S===3?'milk':S===4?'pour':'take'; };
  const WHERE={grind:'grind',tamp:'grind',pull:'machine',milk:'machine',pour:'machine',take:'cup'}, LABEL={grind:['grind',0],tamp:['grind',1],pull:['pull',0],milk:['milk',0],pour:['milk',1]};
  KISSA.aim=p=>{ if(p==='sink') return NT(...(myDrink>=0?['kissa.bar.wash',0]:['kissa.bar.tap',now()<SINK.until?1:0])); if(!free('me')) return String(NT('kissa.bar.busy',0)).replace('{人}',whoName()); if(BAR.act) return NT('kissa.bar.busy',1);
    const s=stepOf(); if(p==='cup') return s==='pour'?NT('kissa.bar.milk',1):fill('kissa.bar.take',0,barName(BAR.kind,BAR.bean)); if(p==='machine'&&s==='grind') return NT('kissa.bar.pull',1); return s==='take'?fill('kissa.bar.take',0,barName(BAR.kind,BAR.bean)):NT('kissa.bar.'+LABEL[s][0],LABEL[s][1]); };
  function beans(){ let last=-1; try{ last=+(LS.get('hk-bean')??-1); }catch{} const R=L('kissa.region'); let k=0; const go=b=>{ closePanel(); if(!free('me')||BAR.act) return; if(BAR.st) reset(); BAR.bean=b; try{ LS.set('hk-bean',b); }catch{} mine('grind'); };
    const body=openPanel(NT('kissa.bar.bean',0),`<div class="bp">${last>=0&&ORIG[last]?`<div class="bl"><button type="button" class="pri" data-b="${last}">${esc(fill('kissa.bar.bean',1,ORIG[last][0]))}</button></div>`:''}${[0,1,2,3,4].map(r=>{ const n=String(NT('kissa.bean.'+r)||'').split(/[；;]/).filter(x=>x.trim()).length, i0=k; k+=n; return n?`<h4>${esc(R[r]||'')}</h4><ul class="list menu">${ORIG.slice(i0,i0+n).map((o,j)=>`<li data-b="${i0+j}"><b>${esc(o[0]||'')}</b>　${esc(o[1]||'')}<br><span class="meta">${esc(o[3]||'')}</span></li>`).join('')}</ul>`:''; }).join('')}</div>`);
    body.querySelectorAll('[data-b]').forEach(e=>e.onclick=()=>go(+e.dataset.b)); }
  function choose(title,list){ const body=openPanel(title,`<div class="bp"><div class="bl">${list.map(([n],i)=>`<button type="button" data-i="${i}">${esc(n)}</button>`).join('')}</div></div>`); body.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{ closePanel(); list[+b.dataset.i][1](); }); }
  function takeCup(){ const i=drinkOf(BAR.kind,BAR.bean); tell('take'); reset(); setDrink(i); toast(fill('kissa.bar.take',1,DRINKS[i][0]),2500); }
  function use(p){ if(!free('me')||BAR.act){ toast(KISSA.aim(p),1500); return; } if(BAR.by!=='me'&&BAR.st) reset(); const s=stepOf();
    if(s==='grind') return p==='machine'?choose(NT('kissa.bar.pull',1),[[NT('kissa.bar.ask',0),beans],[NT('kissa.bar.ask',1),()=>act0({k:'bell',spot:'bar'})]]):beans();
    if(p==='cup'&&s==='milk'||s==='take') return takeCup();
    if(s==='milk'){ const n=L('kissa.m.espresso'); return choose(NT('kissa.bar.kind',0),KIND.slice(1).map(k=>[n[k],()=>{ if(BAR.st!==3||BAR.act||!free('me')) return; BAR.kind=k; mine(k===WATER?'pour':'steam'); }])); }
    mine(s); }
  function sink(){ const t=now(); if(myDrink>=0){ SINK.until=t+3.4; tell('wash'); const d=myDrink; setTimeout(()=>{ if(myDrink!==d) return; setDrink(-1); SINK.rack=Math.min(4,SINK.rack+1); toast(NT('kissa.bar.wash',1),2200); },3000); return; } if(t<SINK.until){ SINK.until=0; tell('off'); } else { SINK.until=t+20; tell('tap'); } nz(SA,.05,1800,5,.05); }
  const act0=window.__kissaAct; window.__kissaAct=(u,h)=>u.k==='grind'?use('grind'):u.k==='bar'?(u.p==='sink'?sink():use(u.p)):u.k==='case'?takeCake(u.s):act0(u,h);
  // what the other visitors do here is seen by everyone in the hall
  setInterval(()=>{ if(!window.__entered) return; for(const [,o] of others){ const a=o.p&&Array.isArray(o.p.ba)?o.p.ba:null; if(!a||o.baAt===a[1]) continue; o.baAt=a[1]; if(Math.abs(Date.now()-num(a[1]))>5000) continue; const k=a[0], t=now();
      if(k==='tap'||k==='wash'){ SINK.until=t+(k==='tap'?20:3.4); if(k==='wash') SINK.rack=Math.min(4,SINK.rack+1); } else if(k==='off') SINK.until=0; else if(k==='take'){ if(BAR.by===o.p.pid) reset(); }
      else if(DUR[k]&&(free(o.p.pid)||BAR.by==='chun')){ BAR.bean=Math.max(0,Math.min(NB-1,num(a[2])|0)); BAR.kind=KIND.includes(num(a[3]))?num(a[3]):0; run(k,o.p.pid); } } },300);
  // a cup in the hand can be handed to somebody beside you (T), as snacks are
  { const cup=()=>myDrink>=DRINKS_BASE&&mySnack<0&&DRINKS[myDrink]&&!heldFood(), to=()=>{ let best=null, bd=1.9; for(const [,o] of others){ const p=o.p||{}, d=Math.hypot(o.av.g.position.x-ME.x,o.av.g.position.z-ME.z); if(d<bd&&p.pid&&num(p.dk,-1)<0){ bd=d; best=o; } } return best; };
    const b=document.createElement('button'); b.id='dgive'; b.style.display='none'; b.innerHTML='<kbd>T</kbd><span></span>'; $('#drink').appendChild(b); let who=null;
    const give=()=>{ const o=cup()&&to(); if(!o||!FOOD.ready()) return; const i=myDrink; myEmote=['give',Date.now()]; pushPresence(true); setTimeout(()=>{ if(myDrink!==i) return; FOOD.gv=[o.p.pid,1000+i,Date.now()]; setDrink(-1); pushPresence(true); toast(NT('food.gave').replace('{人}',str(o.p.n,12)||'訪客').replace('{名}',DRINKS[i][0]),2600); },650); };
    b.onclick=give; addEventListener('keydown',e=>{ if(/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||e.ctrlKey||e.metaKey||e.altKey||e.repeat||!window.__entered) return; if(e.key.toLowerCase()==='t'&&who) give(); });
    setInterval(()=>{ if(!window.__entered) return; who=cup()?to():null; const v=who?'':'none'; if(b.style.display!==v) b.style.display=v; if(who) b.lastChild.textContent=NT('food.give').replace('{人}',str(who.p.n,12)||'訪客');
      for(const [,o] of others){ const g=o.p&&Array.isArray(o.p.gv)?o.p.gv:null; if(!g||o.gvC===g[2]) continue; o.gvC=g[2]; const i=num(g[1],-1)-1000; if(g[0]!==MY_PID||i<0||!DRINKS[i]||Math.abs(Date.now()-num(g[2]))>10000||myDrink>=0) continue; setDrink(i); toast(NT('food.got').replace('{人}',str(o.p.n,12)||'訪客').replace('{名}',DRINKS[i][0]),4000); } },250); }

  /* ================= 小穎 at the bar ================= */
  const MK=CHORES.MAKE, kit=CHORES.kit, qt=(...r)=>{ const q=new THREE.Quaternion(); for(const [x,y,z,a] of r) q.multiply(new THREE.Quaternion().setFromAxisAngle(new V(x,y,z),a)); return q; }, Q0=new THREE.Quaternion(), KN=qt([0,1,0,Math.PI/2],[1,0,0,Math.PI/2]);
  MK.barcup=g=>{ g.add(fused(q=>cupInto(q,0x2f5a40),vcGloss)); }; MK.barcloth=g=>{ const p=new THREE.PlaneGeometry(.13,.12,7,6), a=p.attributes.position; for(let i=0;i<a.count;i++) a.setZ(i,.008*Math.sin(a.getX(i)*60)+.006*Math.cos(a.getY(i)*66)); p.computeVertexNormals(); g.add(new THREE.Mesh(p,mat(0xe9e2d0,.95,{side:THREE.DoubleSide}))); };
  MK.knife=g=>{ KISSA.blade(g); }; const kettle=g=>{ const m=M(0x2a2a2a); g.add(fused(q=>{ Lt([[0,0],[.06,0],[.068,.02],[.064,.11],[.05,.13],[.02,.135],[0,.14]],m,0,0,0,q,24); Sp(.012,M(0x8c6a36),0,.145,0,q); tube([[.055,.025,0],[.1,.05,0],[.13,.13,0],[.16,.17,0],[.2,.175,0],[.22,.16,0]],.005,m,q,24); tube([[-.06,.11,0],[-.11,.1,0],[-.12,.05,0],[-.07,.03,0]],.008,M(0x4a2a18),q,14); },vcGloss)); }; MK.kettle=kettle;
  MK.tongs=g=>{ g.add(fused(q=>{ for(const s of [-1,1]){ const b=Bx(.012,.002,.17,M(0xc8ccd0),0,s*.009,-.05,q); b.rotation.x=s*.06; } Cy(.01,.01,.014,M(0xc8ccd0),0,0,.036,q,10); },vcGloss)); }; MK.caketray=g=>{ g.add(fused(q=>{ Bx(.3,.012,.2,M(0x7a5232),0,0,0,q); for(let i=0;i<6;i++) Bx(.045,.026,.045,M(i%2?0xdfa654:0xd8c878),-.09+i%3*.09,.02,-.045+Math.floor(i/3)*.09,q); })); };
  // the knife and the orange on the board, the kettle on its place, while nobody has them in the hand
  const B0=KISSA.board, knife=dyn(KISSA.blade(grp(B0,.05,.0265,.107))); const half=dyn(put(new THREE.Mesh(new THREE.SphereGeometry(.036,20,12,0,Math.PI*2,0,Math.PI/2),mat(0xe8892a,.55)),B0,.04,.023,.04)); half.visible=false;
  const pot=dyn(grp(KISSA.west,-.13,.93,.3)); pot.rotation.y=.5; kettle(pot); const dripW=dyn(Cy(.0018,.0022,1,mat(0xdfeef2,.1,{transparent:true,opacity:.7}),0,0,0,scene,6)); dripW.visible=false; let useKnife=false, usePot=false;
  const yaw=n=>n.vy??n.yaw, W=(x,y,z)=>new V(x,y,z), side=(n,p)=>(p.x-n.x)*Math.cos(yaw(n))-(p.z-n.z)*Math.sin(yaw(n)), cyc=(n,k,T)=>{ const w=now(), c=n['_'+k]; if(!c||w-c.last>2.5) n['_'+k]={t0:w,last:w,n:-1}; const r=n['_'+k]; r.last=w; return r; };
  Object.assign(NHAND_ACT,{
    // whichever hand is nearer takes it; with two things to hold, one each
    barista:(n,w)=>{ if(!BAR.act&&n.barAuto&&free('chun')) BAR.st===0?run('grind','chun'):BAR.st===1?run('tamp','chun'):reset(); const G=BAR.by==='chun'?BAR.grab:[];
      if(!G.length){ NHAND_ACT.idleBar(n,w); return; } const one=(g,i)=>{ const s=g.sh; handTo(n,i,{at:g.p,n:s==='flat'||s==='lap'||s==='fist'?[0,-1,0]:s==='point'?[-.2,-.9,0]:s==='cup'?[-1,0,0]:[-.7,-.6,0],g:s==='fist'?[-.5,-.2,-.8]:[-.25,-.1,-1],sh:s==='lap'?'lap':s,grip:s==='grip'||s==='fist',quick:true}); };
      if(G.length===1){ const x=side(n,G[0].p); if(n.barH==null||Math.abs(x)>.06) n.barH=x>0?1:0; one(G[0],n.barH); handTo(n,1-n.barH,{p:[.15,1.0,-.27],n:[-.3,-.7,-.3],g:[-.3,-.1,-1],sh:'soft'}); } else { const a=side(n,G[0].p)>side(n,G[1].p)?0:1; one(G[a],1); one(G[1-a],0); } },
    idleBar:n=>{ handTo(n,0,{p:[.1,.99,-.3],n:[0,-1,0],g:[-.2,-.1,-1],sh:'lap'}); handTo(n,1,{p:[.1,.99,-.3],n:[0,-1,0],g:[-.2,-.1,-1],sh:'lap'}); },
    // a cup under the running water, rubbed round with the cloth, tipped out, and upside down onto the rack at her left
    cupwash:(n,w)=>{ const T=9, c=cyc(n,'cw'), f=(w-c.t0)%T, k=Math.floor((w-c.t0)/T), r=sm(f,6.6,7.6)-sm(f,8.2,8.9), t=sm(f,5.4,5.9)-sm(f,6.4,6.8), a=w*5; busyCloth=true; if(f<6.6) wetBy.add(n.id); if(f>8.1&&c.n!==k){ c.n=k; SINK.rack=SINK.rack>=4?2:SINK.rack+1; nz(SA,.05,3200,8,.05); }
      const q=SINK.cups[Math.min(3,SINK.rack)].position, p=W(lerp(SK.x+.055,q.x+.03,r),lerp(1.0,1.075,r)+.09*Math.sin(Math.PI*Math.min(1,r)),lerp(SK.z+.045,q.z+.04,r)); handTo(n,0,{at:p,n:[-.9,-.1,-.2],g:[-.3,-.2,-1],sh:'cup',quick:r>0});
      if(f<8.15) handHold(n,0,kit(n,'barcup'),hv(-.04,.028,0),qt([0,0,1,-Math.PI*sm(f,6.6,7.5)-1.5*t*(1-r)],[1,0,0,-.35*(1-r)])); if(f<5.6&&f>.4){ handTo(n,1,{at:W(p.x-.0+.022*Math.cos(a),1.04+.008*Math.sin(a*2),SK.z-.01+.022*Math.sin(a)),n:[-.4,-.85,0],g:[-.5,-.3,-.8],sh:'pinch',quick:true}); handHold(n,1,kit(n,'barcloth'),hv(0,.0,0),qt([1,0,0,-1.1],[0,0,1,.3*Math.sin(a)])); } else handTo(n,1,{at:W(SK.x+.17,.965,SK.z-.13),n:[0,-1,0],g:[-.2,-.1,-1],sh:'lap'}); },
    // from the rack, dried with the cloth, and away under the shelf
    cupdry:(n,w)=>{ const T=8, c=cyc(n,'cd'), f=(w-c.t0)%T, k=Math.floor((w-c.t0)/T), g=1-sm(f,.7,1.5), o=sm(f,6.6,7.3)-sm(f,7.7,8), a=w*6; busyCloth=true; if(f>.6&&c.n!==k){ c.n=k; SINK.rack=SINK.rack<=1?1:SINK.rack-1; } const q=SINK.cups[Math.max(0,SINK.rack-(f>.6?0:1))].position, m=W(n.x,1.13,n.z).addScaledVector(W(-Math.sin(yaw(n)),0,-Math.cos(yaw(n))),.3);
      const p=g>0?m.clone().lerp(W(q.x+.03,q.y+.05,q.z+.03),g):m.clone().lerp(W(25.86,.985,12.6),o); handTo(n,0,{at:p,n:[-.9,.1,-.2],g:[-.4,0,-1],sh:'cup',quick:true}); if(f>.6&&f<7.5) handHold(n,0,kit(n,'barcup'),hv(-.04,.028,0),qt([0,0,1,Math.PI*g],[1,0,0,.5*(1-g)*(1-o)],[0,1,0,Math.sin(w*1.3)*(1-g)])); if(f>1.4&&f<6.6) handTo(n,1,{p:[-.02+.018*Math.cos(a),1.155,-.3+.018*Math.sin(a)],n:[-.5,-.8,0],g:[-.6,-.2,-.8],sh:'pinch',quick:true}); else handTo(n,1,{p:[.13,1.05,-.27],n:[-.5,-.3,-.2],g:[-.3,-.1,-1],sh:'pinch'}); handHold(n,1,kit(n,'barcloth'),hv(0,-.01,0),qt([1,0,0,-1.0],[0,0,1,.3*Math.sin(a)])); },
    // half an orange held on the board, the knife rocking through it
    cutfruit:(n,w)=>{ useKnife=true; const f=(w*1.25)%1, d=sm(f,0,.32)-sm(f,.4,.85), s=(Math.floor(w*1.25)%6)*.006, c=world(B0,.04,.022,.04); handTo(n,0,{at:W(c.x-.04,1.06,c.z+.02),n:[-.25,-.95,0],g:[-.35,-.35,-.9],sh:'cup'}); handTo(n,1,{at:W(c.x+.03-s,1.062+.05*(1-d),c.z+.165),n:[-.95,-.3,0],g:[-.15,-.25,-1],sh:'grip',grip:true,quick:true}); handHold(n,1,kit(n,'knife'),hv(-.122,0,0),qt([1,0,0,.1+.32*(1-d)]).multiply(KN)); if(f>.3&&f<.4&&n._kn!==Math.floor(w*1.25)){ n._kn=Math.floor(w*1.25); nz([26.44,11.26],.03,900,4,.05); } },
    // the kettle over the dripper, round and round
    drip:(n,w)=>{ usePot=true; const a=w*2.1, r=.012, h=1.415; handTo(n,1,{at:W(26.015+r*Math.cos(a),h,13.62-.085+r*Math.sin(a)),n:[-1,0,0],g:[-.1,-.35,-1],sh:'grip',grip:true}); handHold(n,1,kit(n,'kettle'),hv(-.115,.075,0),qt([1,0,0,-.38],[0,1,0,Math.PI/2])); handTo(n,0,{at:W(25.98,.975,13.8),n:[0,-1,0],g:[-.2,-.1,-1],sh:'lap'});
      const k=n.kit.kettle; if(n.act==='drip'&&n.nearBar){ const p=k.localToWorld(_p.set(.222,.158,0)); if(p.y>1.29&&Math.hypot(p.x-25.705,p.z-13.535)<.1){ dripW.position.set(p.x,(p.y+1.255)/2,p.z); dripW.scale.y=p.y-1.255; dripW.visible=true; } if(w-wis>.3){ wis=w; if(vol(25.7,13.6)>.1) WISP.put({x:25.705,y:1.29,z:13.535},{vx:0,vy:.12,vz:0,r0:.02,r1:.07,a:.12,k:0,T:1.6}); } } n.nearBar=Math.hypot(n.x-26.25,n.z-13.6)<.5; },
    // a tray on the left hand, tongs in the right, into the case and back
    caseput:(n,w)=>{ lidTill=now()+.7; const f=(w%2.6)/2.6, u=sm(f,.15,.45)-sm(f,.6,.9), s=Math.floor(w/2.6)%3-1; handTo(n,0,{p:[.06,1.02,-.3],n:[0,1,0],g:[-.3,0,-1],sh:'under'}); handHold(n,0,kit(n,'caketray'),hv(-.03,-.008,.02),Q0); handTo(n,1,{at:W(n.x-.03-s*.1*u,lerp(1.13,1.24,u),lerp(n.z+.27,14.36,u)),n:[-.8,-.5,0],g:[-.2,-.2,-1],sh:'grip',grip:true}); handHold(n,1,kit(n,'tongs'),hv(0,0,.02),qt([1,0,0,-.35+.25*u])); } });
  for(const a of ['barista','cupwash','cupdry','cutfruit','drip','caseput']){ CHORES.ACT.add(a); D_WORK.add(a); }
  const LEAN={cutfruit:.26,barista:.2,caseput:.16,cupwash:.17}, pose0=window.__chorePose; window.__chorePose=(n,o)=>{ const r=pose0(n,o); if(r&&LEAN[n.act]) o.lean=LEAN[n.act]; return r; };
  { const n=NPC.chun; if(n&&n.propRoot) for(const k of ['barcup','barcloth','knife','kettle','tongs','caketray','cloth']) kit(n,k); }   // made now, so that nothing has to be prepared when she first takes them up
  // where she stands for each thing: close enough for the hands to be on it
  const ST={mill:[26.22,14.15,25.98,14.6,1],mach:[26.24,14.15,26.24,14.7,1.1],wand:[26.4,14.15,26.4,14.7,1.1],sink:[26.2,12.02,25.6,12.02,.98],rack:[26.2,12.3,25.6,12.3,1.1],board:[26.56,11.77,26.56,11.2,1],drip:[26.25,13.6,25.6,13.6,1.2],topA:[26.6,12.25,27.2,12.25,1],topB:[26.6,12.6,27.2,12.6,1],back:[26.36,12.85,25.6,12.85,.93],front:[26.42,14.1,26.42,14.8,1.25],jars:[26.22,12.75,25.5,12.75,1.6],case:[27.62,14.0,27.62,14.6,1.15],siphon:[26.24,12.63,25.6,12.63,1.0]};
  const step=(at,act,dur,on)=>{ const [x,z,fx,fz,h]=ST[at]; return {to:{x,z},face:{x:fx,z:fz},act,dur,on:m=>{ m.fp={x:fx,z:fz}; m.wh=h; m.barAuto=false; if(on) on(m); }}; };
  const go=(k,k2)=>()=>{ if(BAR.by==='chun'||!BAR.by||(!BAR.act&&now()-BAR.at>150)) run(k,'chun',k2&&(()=>{ if(BAR.by==='chun') run(k2,'chun'); })); }, ms=(...L2)=>L2.reduce((a,k)=>a+DUR[k]*1000+150,0);
  // what is still to do, from step `from` on; grinding and tamping, steaming and pouring are done without a step aside
  const make=(k,from=0)=>{ const S=[]; if(from<1) S.push(step('mill','barista',ms('grind','tamp'),go('grind','tamp'))); else if(from<2) S.push(step('mill','barista',ms('tamp'),go('tamp'))); if(from<3) S.push(step('mach','barista',ms('pull'),go('pull')));
    if(k&&k!==WATER&&from<4) S.push(step('wand','barista',ms('steam','pour'),go('steam','pour'))); else if(k&&from<5) S.push(step('wand','barista',ms('pour'),go('pour'))); return S; };
  // an order: each thing at the place where it is made, as far as the time goes; what is left over she spends wiping up (18b-guoting-play.js)
  KISSA.steps=(o,left)=>{ const S=[]; let t=0; const add=(...L2)=>{ const d=L2.reduce((a,s)=>a+s.dur+900,0); if(t+d>left-3000) return false; t+=d; S.push(...L2); return true; };
    for(const [c,i,b] of o.it||[]){ if(c===0){ const k=KIND.includes(i)?i:i===3?4:i===7?5:0, L2=make(k); add(step('jars','touch',1800,()=>{ if(free('chun')){ reset(); BAR.by='chun'; BAR.at=now(); BAR.bean=b|0; BAR.kind=k; } }),...L2,step('mach','wipe',1500,()=>{ if(BAR.by==='chun') reset(); })); }
      else if(c===1) add(step('jars','touch',1800),step('drip','drip',11000)); else if(c===2) add(step('jars','touch',1800),step('siphon','touch',9000)); else if(c===4) add(step('case','caseput',5200)); else add(step('board','cutfruit',10000)); }
    S.push(step('topB','wipe',Math.max(2500,left-t))); return S; };
  KISSA.after=()=>[step('sink','cupwash',18000)];
  KISSA.clear=()=>{ if(BAR.by==='chun') reset(); };
  // nothing on order: the real work of the bar, one thing after another, and now and then just a look over the counter
  const ROUND=[['sink','cupwash',27],['topA','wipe',14],['rack','cupdry',24],[null,'idle',16],['board','cutfruit',18],['topB','wipe',12],['front','wipe',12],[null,'idle',14],['back','wipe',12]];
  window.__barIdle=n=>{ if(n.writeUntil>Date.now()) return false; const [k,act,sec]=ROUND[n.barI=((n.barI??-1)+1)%ROUND.length], S=k?ST[k]:[26.5,12.45,28,12.45,1]; npcGo(n,{x:S[0],z:S[1]},m=>{ m.fp={x:S[2],z:S[3]}; m.wh=S[4]; m.barAuto=false; npcFace(m,m.fp); m.act=act; m.busyUntil=Date.now()+sec*1000; }); return true; };
  const J=CHORES.J, Q=(k,act)=>{ const [x,z,fx,fz,h]=ST[k]; return CHORES.Q(x,z,fx,fz,h,act); };
  if(TASKS.洗杯子收吧台) TASKS.洗杯子收吧台.spots=[Q('sink','cupwash'),Q('rack','cupdry'),Q('topA','wipe'),Q('topB','wipe'),Q('back','wipe'),Q('front','wipe')];
  if(TASKS.開吧台磨豆) TASKS.開吧台磨豆.spots=[Q('mill','barista'),Q('topA','wipe'),Q('sink','cupwash')]; if(TASKS.補甜點櫃) TASKS.補甜點櫃.spots=[Q('case','caseput')]; if(TASKS.幫忙茶具) Object.assign(TASKS.幫忙茶具,{spots:[Q('sink','cupwash'),Q('rack','cupdry')],face:null}); void J;
  // begun by a visitor, finished by her: 「幫我把這杯煮完」 when she is spoken to
  const opt0=window.__kissaOpt; window.__kissaOpt=()=>{ if(!inGT(ME)||BAR.by!=='me'||!BAR.st||BAR.st>=5||BAR.act) return opt0(); return [NT('kissa.bar.finish',0),()=>{ const n=NPC.chun; if(!freeForRun('chun')) return; npcSay('chun',NT('kissa.bar.finish',1)); if(BAR.st===4&&!BAR.kind) BAR.kind=5; const k=BAR.kind, b=BAR.bean; BAR.by='chun'; BAR.at=now(); n.kJob=true;
      doErrand(n,[...make(k,BAR.st),{to:()=>nearMe(1.0),face:()=>ME,act:'unload',dur:1600,on:()=>{ if(BAR.by==='chun') reset(); setDrink(drinkOf(k,b)); toast(fill('kissa.bar.take',1,DRINKS[drinkOf(k,b)][0]),2500); }}],m=>{ m.kJob=false; }); }]; };

  /* ================= every frame, only while somebody is in the hall ================= */
  let seen=true; ZL_ANIM.push(dt=>{ const on=inGT(ME)||Math.hypot(ME.x-27,ME.z-12)<14; if(!on&&!seen){ if(BAR.act&&now()-BAR.t0>DUR[BAR.act]){ BAR.st=AFTER[BAR.act]; BAR.act=null; BAR.at=now(); } wetBy.clear(); return; } seen=on;
    const c=NPC.chun; if(c&&c.task==='開吧台磨豆') c.barAuto=true; if(c&&c.act==='wipe'&&c.x<28&&c.z>10.8&&inGT(c)) busyCloth=true;
    frame(); sinkFrame(); if(knife.visible===useKnife) knife.visible=!useKnife; if(half.visible!==useKnife) half.visible=useKnife; useKnife=false; if(pot.visible===usePot) pot.visible=!usePot; if(!usePot&&dripW.visible) dripW.visible=false; usePot=false;
    const o=now()<lidTill?1:0; if(Math.abs(o-lidK)>.002){ lidK+=(o-lidK)*Math.min(1,dt*7); KISSA.lid.rotation.x=-1.05*lidK; } });
  frame(); sinkFrame(); }
// {% endraw %}
