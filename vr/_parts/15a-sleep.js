// {% raw %}
/* ================= 睡覺：躺下的姿勢、睡衣、棉被 =================
   Each of the household sleeps in a way of their own (WAYS): on the back or on one side, the body resting on the mattress and the
   head in the hollow of the pillow, eyes shut, in night clothes. The quilt (03y-quilt.js) is laid over the body as it
   really lies: capsules are taken from the joints and the cloth falls on them.
   Seen from close by, they sit down on the bed, lie back and draw the quilt up; on getting up it is thrown back first. That
   is the only time the cloth is worked out live. Otherwise a quilt is settled once, a few milliseconds a frame
   (JOB), and then only breathes, which the graphics card does by itself (aB, uB).
   A bed is one of three: pile (folded away for the day), open (turned down, nobody in it), on (over a sleeper). */
const SLEEP=(()=>{
  const sm=x=>{ x=x<0?0:x>1?1:x; return x*x*(3-2*x); }, Q=Math.PI/2, V=()=>new THREE.Vector3();
  // roll: 0 on the back, + turned towards the bed's −x, − towards +x. up: the arm and leg on top; lo: those underneath
  // arms [forward, out, turned in, elbow], legs [forward, out, knee]
  const back=(a,b,l,r,o={})=>({roll:o.roll||0,sink:.105,arms:[a,b],legs:[l,r],hx:.22,hy:o.hy||0,hz:-.045});
  const side=(s,o={})=>{ const up=s>0?1:0, k=o.curl||0, A=[], L=[]; A[up]=[.62+k*.2,-.32,.35,1.25+k*.4]; A[1-up]=[.85,-.06,.1,.75]; L[up]=[.78+k*.55,-.1,-1.2-k*.5]; L[1-up]=[.42+k*.6,.02,-.75-k*.6]; return {roll:s*(o.over||1.5),sink:.168,arms:A,legs:L,hx:.12+k*.25,hy:0,hz:-.015,dx:s*(.09+k*.07)}; };
  const REST=[-.06,.2,.35,.35], BELLY=[-.12,.3,1.2,1.5];
  const WAYS={ yu:back(BELLY,REST,[.03,.06,-.08],[.06,.09,-.14],{hy:.25}), chun:side(1), li:side(-1,{curl:.2}), he:side(1,{curl:.55}), xu:back(BELLY,BELLY,[.03,.05,-.08],[.03,.05,-.08]),
    shui:side(-1,{over:1.7}), huo:back(REST,BELLY,[.05,.1,-.12],[.22,.2,-.5],{hy:-.4}), cai:side(1,{over:1.62,curl:.25}), fu:side(1,{curl:.6}), lai:back(BELLY,REST,[.32,.3,-.75],[.05,.1,-.12],{hy:.35}) };
  const WEAR={yu:0xcfc4c6,chun:0xb9c4cc,li:0xc9bfae,he:0xb8c6b4,xu:0x8d97a6,shui:0xa9ab98,huo:0xb3a99c,cai:0x8f9aa0,fu:0xc7ccd6,lai:0x9fb0bd};
  const bedAt=id=>BEDS[STAFF.bed[id]], out=(b,x,z,v,y=0)=>v.set(b.x+Math.cos(b.yaw)*x+Math.sin(b.yaw)*z,y,b.z-Math.sin(b.yaw)*x+Math.cos(b.yaw)*z);

  // ---- night clothes: a loose top and trousers, bare feet; made the first time, put on in the bed
  const _e=new THREE.Euler(), _q0=new THREE.Quaternion(), _q1=new THREE.Quaternion(), _qs=new THREE.Quaternion(), UP=new THREE.Vector3(0,1,0), hA=V(), hB=V(), hC=V();
  function dress(n,on){ if(!!n.pj===on||n.look) return; const P=n.g.userData.parts; if(on&&!P.night){ const d=NPCS.find(x=>x.id===n.id).look, G={F:P.U,R:P.F,arms:P.arms,elbows:P.elbows,legs:P.legs,knees:P.knees,ankles:P.ankles,lapA:null,lapB:null,skin:P.skin};
      const o={fem:d.fem,mod:1,kid:d.kid,wide:d.wide,thin:d.thin,h:d.h,w:d.w,bust:d.bust?d.bust*.6:0,hijab:d.hijab,crew:1,loose:1,leg:1.14,top:WEAR[n.id],low:new THREE.Color(WEAR[n.id]).multiplyScalar(.9).getHex(),shoe:0};
      const W=npcWear(o,G); W.shoes.forEach(k=>k.removeFromParent()); P.night=W.out.filter(k=>!W.shoes.includes(k)); for(let i=0;i<2;i++) npcShoe({fem:1,bare:1,shoe:P.skin.color,sole:P.skin.color},i,(g,m,p)=>{ const k=new THREE.Mesh(g,P.skin); p.add(k); P.night.push(k); return g; },()=>0,()=>0,P.ankles[i],P.knees[i]);
      P.hood=P.extra.filter(k=>d.hijab&&k.parent===P.head); for(const k of P.night) k.userData={type:'npc',id:n.id}; }
    n.pj=on; for(const k of P.extra) k.visible=!on||P.hood.includes(k); for(const k of P.night||[]) k.visible=on; for(const k of P.under) k.visible=on&&!P.hood.length; }

  // ---- lying: where the root of the figure goes, and every joint
  const wayOf=n=>WAYS[n.id]||WAYS.xu, H=n=>n.hh||1;
  function lain(n,b){ const S=wayOf(n), h=H(n), k=(NPC[n.id].g.userData.parts.F.scale.z||1); _q1.setFromEuler(_e.set(Q,b.yaw,S.roll,'YZX')); out(b,S.dx||0,b.L/2-.245-1.56*h,hB,b.top+S.sink*(n.kid&&S.roll?.88:1)*(S.roll?1:k)); hB.add(hC.set(0,.88*h,0).applyQuaternion(_q1)); return S; }   // hB: the hips, _q1: the turn
  const sitAt=b=>{ if(b.sit) return b.sit; const s=bedIn(b); return {x:b.x+s*(b.W/2-.14),z:b.z,yaw:-s*Q}; };
  // e: 0 on their feet beside the bed, .45 sitting on it, 1 lying. from: hips and turn on their feet (hA, _q0)
  function put(n,P,b,e,w){ const g=n.g, h=H(n), S=lain(n,b), a=sm(e/.45), c=sm((e-.45)/.55), s=sitAt(b);
    if(e<1){ const y1=b.top+.115; hC.set(s.x,y1,s.z); hA.lerp(hC,a).lerp(hB,c); hA.y+=.1*Math.sin(c*Math.PI); _qs.setFromAxisAngle(UP,s.yaw); _q0.slerp(_qs,a).slerp(_q1,c); } else { hA.copy(hB); _q0.copy(_q1); }
    g.rotation.order='YXZ'; g.quaternion.copy(_q0); g.position.copy(hA).sub(hC.set(0,.88*h,0).applyQuaternion(_q0)); P.F.position.set(0,0,0);
    const br=Math.sin(w*1.5+(n.ioff||0)*3); P.waist.rotation.set(-.35*a*(1-c)+(S.roll?-.1:-.02)*c+br*.004,0,0);
    for(let i=0;i<2;i++){ const sx=i?1:-1, A=S.arms[i], L=S.legs[i], sit=a*(1-c); P.arms[i].rotation.order='XZY'; P.arms[i].rotation.set(A[0]*c+.3*sit,sx*A[2]*c,sx*A[1]*c); P.elbows[i].rotation.x=.12*(1-a)+.75*sit+A[3]*c; P.hands[i].rotation.set(0,0,0);
      P.legs[i].rotation.order='XZY'; P.legs[i].rotation.set(1.5*sit+L[0]*c,sx*(S.roll?0:.25)*c,sx*L[1]*c); P.knees[i].rotation.x=-1.45*sit+L[2]*c; P.ankles[i].rotation.x=(S.roll?-.5:-1)*c; }
    for(const l of [P.lapA,P.lapB]) if(l) l.rotation.x=1.4*a*(1-c);
    P.head.position.z=S.hz*c; P.head.rotation.set(-.12*a*(1-c)-S.hx*c,S.hy*c,0); if(P.tail) P.tail.rotation.set(.5*c,0,(S.roll?0:1.3)*c);
    const shut=c>.7; for(const y of P.eyes) y.scale.set(shut?1.9:1,shut?.13:.7,.5); n.blinkAt=w+2;
    if(n._m){ const m=n._m; for(let i=0;i<2;i++){ m.l[i]=P.legs[i].rotation.x; m.a[i]=P.arms[i].rotation.x; m.e[i]=P.elbows[i].rotation.x; m.z[i]=P.arms[i].rotation.z; m.av[i]=m.ev[i]=0; } } }
  const near=(n,r=10)=>n.g.visible&&window.__entered&&Math.hypot(ME.x-n.x,ME.z-n.z)<r;
  // called by npcMove (11) while n.lie, with the figure still where it stood in the last frame
  const hips=(n,v,q)=>{ n.g.updateMatrixWorld(true); const k=n.g.userData.parts.F.position.y; q.copy(n.g.quaternion); return v.set(0,.88*H(n)+k,0).applyQuaternion(q).add(n.g.position); };
  function lie(n,P,dt,w){ const b=bedAt(n.id); if(!b||n.away) return;
    if(!n._bed){ const st=n._stood, live=near(n)&&st&&Math.hypot(st.p.x-n.x,st.p.z-n.z)<3.2; n._bed={b,e:live?0:1,p:live?st.p.clone():V(),q:live?st.q.clone():new THREE.Quaternion(),live}; dress(n,true); }
    const B=n._bed; B.up=false; if(B.e<1) B.e=Math.min(1,B.e+dt/2.6); hA.copy(B.p); _q0.copy(B.q); put(n,P,b,B.e,w); }
  // …and when they have got up: the quilt goes back first, then they sit up and stand
  function rise(n,P,dt,w){ const B=n._bed; if(!B.up){ B.up=true; B.wait=near(n)?1.05:0; if(!B.wait||Math.hypot(n.x-B.b.x,n.z-B.b.z)>3.4) B.e=0; }
    if(B.wait>0) B.wait-=dt; else B.e-=dt/2.1; if(B.e<=0){ n._bed=null; P.head.position.z=0; for(const y of P.eyes) y.scale.set(1,.7,.5); for(let i=0;i<2;i++){ P.legs[i].rotation.y=P.arms[i].rotation.y=0; } n.g.rotation.set(0,n.vy??n.yaw,0); n._pjOff=performance.now()+4000; return; }
    n.g.rotation.order='YXZ'; hA.copy(n.g.position); hA.y+=.88*H(n); _q0.setFromAxisAngle(UP,n.vy??n.yaw); put(n,P,B.b,B.e,w); }

  // ---- the quilts
  const mats=new Map();   // one cloth for each quilt, since each breathes at its own time; the program is shared
  function cloth(b,bi){ const m=new THREE.MeshStandardMaterial({map:QUILT.cover(b.col),roughness:.96,normalMap:CLOTH_N()}); m.normalScale.set(.35,.35); const u={value:new THREE.Vector4(0,0,0,0)}; m.userData.u=u;
    m.onBeforeCompile=s=>{ s.uniforms.uB=u; s.vertexShader='uniform vec4 uB;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position; { vec2 d=(position.xz-uB.xy)/vec2(.2,.26); transformed.y+=uB.w*exp(-dot(d,d))*smoothstep(uB.z,uB.z+.12,position.y); }'); }; m.customProgramCacheKey=()=>'hk-quilt'; return m; }
  const beds=BEDS.map((b,bi)=>({b,bi,st:'pile',S:null,mesh:null,live:0,pull:null,n:null}));
  function make(q){ if(q.S) return; const b=q.b, kid=b.L<1.96&&b.ground===0; q.w=b.ground===0?1.26:1.36; q.l=1.66; q.S=QUILT.sheet({w:q.w,l:q.l,nu:30,nv:37,ground:b.ground,lim:b.lim,boxes:[b.box],at:()=>[0,b.top+.1,0]}); q.mesh=QUILT.body(q.S,cloth(b,q.bi),{su:3,sv:4,th:.025}); q.mesh.visible=false; q.b.g.add(q.mesh); NPC_DYN.push(q.mesh); q.mesh.raycast=()=>{}; }
  // the limbs of the sleeper as capsules, in the frame of the bed
  const inv=new THREE.Matrix4(), jp=o=>{ const v=V(); return v.setFromMatrixPosition(o.matrixWorld).applyMatrix4(inv); };
  function limbs(q){ const n=q.n; if(!n) return []; const P=n.g.userData.parts, L=NPCS.find(x=>x.id===n.id).look, k=n.kid?.95:L.wide?1.16:L.fem?1:1.08, c=[], add=(a,ra,b,rb)=>c.push([a.x,a.y,a.z,ra*k,b.x,b.y,b.z,rb*k]); n.g.updateWorldMatrix(true,true); q.b.g.updateWorldMatrix(true,false); inv.copy(q.b.g.matrixWorld).invert();
    const at=(o,x,y,z)=>V().set(x,y,z).applyMatrix4(o.matrixWorld).applyMatrix4(inv);
    for(let i=0;i<2;i++){ const s=i?1:-1, sh=jp(P.arms[i]), el=jp(P.elbows[i]), wr=at(P.elbows[i],0,-.35,0), hp=jp(P.legs[i]), kn=jp(P.knees[i]), an=jp(P.ankles[i]);
      add(at(P.U,s*.08,1.3,0),.098,at(P.U,s*.055,1.08,0),.1); add(at(P.U,s*.055,1.08,0),.104,at(P.U,s*.07,.8,0),.118); add(sh,.068,el,.058); add(el,.058,wr,.044); add(sh,.066,at(P.U,s*.08,1.3,0),.09); add(hp,.092,kn,.072); add(kn,.072,an,.06); add(an,.046,at(P.ankles[i],0,-.03,-.13),.034); }
    add(at(P.U,0,1.44,0),.052,at(P.head,0,0,0),.1); return c; }
  const neck=q=>{ const h=H(q.n); return q.b.L/2-.245-1.56*h+1.44*h+(wayOf(q.n).roll?.015:.03); };
  // the three ways it may start: dropped over the sleeper; turned down; and the row of its upper edge, led by the hands
  const over=q=>{ const zn=neck(q), t=q.b.top, z0=q.b.lim[2]+.03, len=Math.min(q.l,zn-z0+.1); q.S.caps=limbs(q); const dx=wayOf(q.n).dx||0; q.S.place((x,z,u,v)=>[x*.985+dx*.6,t+.36-.5*Math.max(0,Math.abs(x)-.36)+.006*Math.sin(x*23+z*17),zn-v*len]); };
  const open=q=>{ const t=q.b.top, z0=q.b.lim[2]+.04, A=.72, B=1.24; q.S.caps=[]; q.S.place((x,z,u,v)=>{ const s=(1-v)*q.l, w=.004*Math.sin(x*19+s*13); return s<A?[x*.985,t+.05+w,z0+s]:s<B?[x*.985+.02,t+.05+Math.min(.07,(s-A)*1.2)+w,z0+A-(s-A)*.97]:[x*.985-.01,t+.12+Math.min(.07,(s-B)*1.2)+w,z0+A-(B-A)*.97+(s-B)*.97]; }); };   // in three, at the feet
  const JOB=[]; const job=(q,kind)=>{ q.live=0; q.pull=null; q.S.free(); const j=JOB.find(j=>j.q===q); if(j) JOB.splice(JOB.indexOf(j),1); JOB.push({q,kind,t:0}); };
  function jobs(ms){ if(!JOB.length) return; JOB.sort((a,b)=>Math.hypot(a.q.b.x-ME.x,a.q.b.z-ME.z)-Math.hypot(b.q.b.x-ME.x,b.q.b.z-ME.z)); const t0=performance.now(); while(JOB.length&&performance.now()-t0<ms){ const j=JOB[0], q=j.q; if(!j.t){ if(j.kind==='on'&&!q.n){ JOB.shift(); continue; } (j.kind==='on'?over:open)(q); q.mesh.fit(); q.mesh.visible=true; } q.S.step(1/60,5); j.t+=1/60; if(j.t>1.6||j.t>.8&&q.S.still<8e-5){ q.mesh.fit(); JOB.shift(); } } }
  // drawing it up, throwing it back: the upper edge is led along an arc by two hands, the rest follows
  function lead(q,dt){ const S=q.S, p=q.pull, e=sm(p.t/p.T), b=q.b; p.t+=dt; if(p.t<0) return; if(!p.a){ p.a=S.X.slice(0,S.nu*3); }
    if(p.t>=p.T){ S.free(); q.pull=null; return; } const up=p.kind==='on', zn=up?neck(q):b.lim[2]+.42, dx=up?(wayOf(q.n).dx||0)*.5:0;
    for(let i=0;i<S.nu;i++){ const u=i/(S.nu-1)-.5, x=u*S.w*(up?.96:.86)+dx, hump=up?.2*Math.exp(-(((x-dx)/.27)**2)):.13, a=p.a, k=i*3, y=b.top+.045+hump; S.hold(i,a[k]+(x-a[k])*e,a[k+1]+(y-a[k+1])*e+.16*Math.sin(e*Math.PI),a[k+2]+(zn-a[k+2])*e); } }
  function set(q,st){ if(q.st===st) return; const was=q.st, b=q.b, nr=q.n&&near(q.n,9); q.st=st; b.fq.visible=st==='pile'; b.sq.visible=st!=='pile';
    if(st==='pile'){ if(q.mesh) q.mesh.visible=false; const j=JOB.findIndex(j=>j.q===q); if(j>=0) JOB.splice(j,1); q.live=0; q.pull=null; return; }
    make(q); const busy=beds.filter(o=>o.live>0).length, B=q.n&&q.n._bed;
    if(st==='on'&&was==='open'&&nr&&B&&B.live&&B.e<1&&busy<2&&!JOB.some(j=>j.q===q)){ q.pull={kind:'on',t:-2.62,T:1.6}; q.live=8; }
    else if(st==='open'&&was==='on'&&nr&&busy<2&&!JOB.some(j=>j.q===q)){ q.pull={kind:'open',t:0,T:1.1}; q.live=5; }
    else job(q,st); }
  const byBed=bi=>{ for(const id in NPC) if(STAFF.bed[id]===bi) return NPC[id]; return null; };
  let T=0; function tick(dt){ if(!window.__entered) return; const ms=Math.max(4,Math.min(60,(dt||0)*220)); dt=Math.min(dt||.016,.05); const w=performance.now()/1000; T+=dt;
    if(T>.25){ T=0; const m=taipeiNow().min; for(const q of beds){ const n=q.n=byBed(q.bi); if(!n) continue; const here=n.g.visible&&!n.away, late=n.kid?kidAsleep(m):asleepAt(m), at=Math.hypot(n.x-q.b.x,n.z-q.b.z)<2.6;
        if(n.lie&&here){ q.until=w+18; set(q,'on'); } else if(n._bed||late&&here&&at||q.st!=='pile'&&w<(q.until||0)&&at) set(q,'open'); else set(q,'pile');
        if(n.pj&&!n.lie&&!n._bed&&w*1000>(n._pjOff||0)&&!(n.atBed&&late)) dress(n,false); } }
    for(const id in STAFF.bed){ const n=NPC[id]; if(n&&!n._bed&&!n.lie){ const s=n._stood||(n._stood={p:V(),q:new THREE.Quaternion()}); if(Math.hypot(n.x-bedAt(id).x,n.z-bedAt(id).z)<4) hips(n,s.p,s.q); } }
    for(const q of beds){ if(q.st==='pile'||!q.mesh) continue; if(q.live>0){ q.live-=dt; const B=q.n&&q.n._bed, moving=B&&B.e<1; if(q.pull) lead(q,dt);
        // while they climb in or out the quilt lies still; it is moved once they are down, and thrown off before they sit up
        if(!(moving&&!B.up)){ q.S.caps=B&&!moving?limbs(q):[]; q.S.step(dt,6); q.mesh.fit(); } if(!q.pull&&!moving&&q.live<4.2&&q.S.still<1e-4) q.live=0; }
      const u=q.mesh.material.userData.u.value; if(q.st==='on'&&q.n){ const h=H(q.n); u.set((wayOf(q.n).dx||0),q.b.L/2-.245-.36*h,q.b.top+.06,.0075*(1+Math.sin(w*1.5+(q.n.ioff||0)*3))); } else u.w=0; }
    jobs(ms); }   // a quarter of a frame, however long a frame is here
  ZL_ANIM.push(tick);
  const O={lie,rise,beds,WAYS,JOB,dress,set,jobs,tick,lain}; window.__sleep=O; return O; })();
// {% endraw %}
