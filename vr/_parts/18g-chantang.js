// {% raw %}
/* ================= 禪堂（西大房，正廳西邊）=================
   A 漢傳 meditation hall in the 西大房 (inside faces x −13.8 to −7.79, z 15.22 to 23.6; the door from the 正廳 in the
   z 15.22 wall at x −10.87, glass door 'ddfW'). Bare and quiet: no altar, no bookcases.
   - Floor: 檜木 planks along the room.
   - 禪凳: one continuous 檜木 bench in a U along the three walls, open toward the door, built as one piece (no joints, the
     corners run through). 45 cm high, 1 m deep.
   - Each place on it: a flat square cushion, a folded towel, a round 蒲團 on top (after the owner's photograph); one sits
     with the back to the wall, facing into the hall: the 蒲團 at the back near the wall, the knees forward. Every place is a seat ('chan').
   - Light: hidden in a 檜木 cove round the top of the walls, washing up onto the roof; no fittings in sight.
   - On the door wall, inside, right of the door: the 達摩 scroll (museum open-access image, vr/painting-damo.jpg; the
     back office's images.damo can replace it). Left of the door: two 香板 standing in a wall rack (警策, 摩訶般若波羅蜜多).
   - 打坐 (at the end of this part): everyone in the house sits here for half an hour, morning and evening (back office plan.<id>).
   Texts: npc 'chan.*' (seat), texts 'ctdamo', 'ctxb', 'ctbench'. */
SEAT_KIND.chan={eye:1.38,pitch:-.18,front:true,sink:-.23,get label(){ return NT('chan.seat',0)||'禪凳'; },get hello(){ return NT('chan.seat',1)||'背牆而坐。'; },status:()=>NT('chan.status',0)||'禪坐'};
const CT={X0:-13.8,X1:-7.79,Z0:15.22,Z1:23.6,door:-10.87,H:.45,D:1.0};
window.__CT=CT;
{ const {X0,X1,Z0,Z1,H,D}=CT, T=k=>({type:k});
  const mat=(c,r=.6,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const R=(()=>{ let s=8128; return ()=>((s=s*16807%2147483647)/2147483647); })();
  // 檜木: pale gold, a fine straight grain, a few darker streaks
  const hinokiTex=(w,h,planks)=>{ const t=textCanvas(w,h,(c,W,Hh)=>{ c.fillStyle='#bf8a52'; c.fillRect(0,0,W,Hh); const n=planks||1, pw=W/n;
      for(let p=0;p<n;p++){ c.fillStyle=`rgba(${R()<.5?'214,165,105':'150,98,52'},${.08+R()*.14})`; c.fillRect(p*pw,0,pw,Hh);
        for(let i=0;i<26;i++){ const x=p*pw+R()*pw, a=.05+R()*.12; c.strokeStyle=R()<.6?`rgba(120,72,32,${a})`:`rgba(230,190,135,${a})`; c.lineWidth=.5+R()*1.4; c.beginPath();
          for(let y=0;y<=Hh;y+=16){ const xx=x+Math.sin(y/(90+R()*30)+i)*1.6; y?c.lineTo(xx,y):c.moveTo(xx,y); } c.stroke(); }
        if(n>1){ c.fillStyle='rgba(95,60,30,.55)'; c.fillRect(p*pw,0,1.5,Hh); const cut=R()*Hh; c.fillRect(p*pw,cut,pw,1.5); } } });
    t.wrapS=t.wrapT=THREE.RepeatWrapping; t.colorSpace=THREE.SRGBColorSpace; return t; };
  const hinoki=new THREE.MeshStandardMaterial({map:hinokiTex(256,512),roughness:.55});

  /* ---------- floor: 檜木 planks, 15 cm wide, running along the room (z) ---------- */
  { const t=hinokiTex(512,1024,8); t.repeat.set((X1-X0)/1.2,(Z1-Z0)/2.4);
    const fl=new THREE.Mesh(new THREE.PlaneGeometry(X1-X0,Z1-Z0),new THREE.MeshStandardMaterial({map:t,roughness:.5,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
    fl.rotation.x=-Math.PI/2; fl.position.set((X0+X1)/2,.004,(Z0+Z1)/2); fl.receiveShadow=true; fl.userData={type:'floor'}; pickables.push(fl); scene.add(fl); }

  /* ---------- walls: red brick right down to the floor (the outer walls' stone base course is faced over inside) ---------- */
  { const hB=.79; box(.02,hB,Z1-Z0,mBrick((Z1-Z0)*.78,hB*1.05),X0+.01,hB/2,(Z0+Z1)/2); box(.02,hB,Z1-Z0,mBrick((Z1-Z0)*.78,hB*1.05),X1-.01,hB/2,(Z0+Z1)/2);
    box(X1-X0,hB,.02,mBrick((X1-X0)*.78,hB*1.05),(X0+X1)/2,hB/2,Z1-.01); }
  /* ---------- 禪凳: one U, extruded from its plan so there is no joint anywhere ---------- */
  { const U=(inset)=>{ const s=new THREE.Shape(), a=X0, b=X1, c=Z0, e=Z1, d=D-inset;   // plan in (x, z): the outer edge on the walls, the inner edge d off them
      s.moveTo(a,c); s.lineTo(a+d,c); s.lineTo(a+d,e-d); s.lineTo(b-d,e-d); s.lineTo(b-d,c); s.lineTo(b,c); s.lineTo(b,e); s.lineTo(a,e); s.closePath(); return s; };
    const slab=(shape,y0,h,m)=>{ const g=new THREE.ExtrudeGeometry(shape,{depth:h,bevelEnabled:false}); g.rotateX(Math.PI/2); g.translate(0,y0+h,0);   // shape y → world z
      const o=new THREE.Mesh(g,m); o.castShadow=o.receiveShadow=true; o.userData=T('ctbench'); pickables.push(o); scene.add(o); return o; };
    // the extrude's UVs are in metres; a texture repeat of 1 per metre suits the grain
    slab(U(.06),0,.08,mat(0x6e5236,.7));                 // a recessed plinth (toe kick), darker
    slab(U(.02),.08,H-.12,hinoki);                       // the body: plain boards, faces flush
    slab(U(-.02),H-.04,.04,hinoki);                      // the top board, a little proud of the face
    OBST.push({x0:X0,x1:X0+D,z0:Z0,z1:Z1},{x0:X1-D,x1:X1,z0:Z0,z1:Z1},{x0:X0+D,x1:X1-D,z0:Z1-D,z1:Z1}); }

  /* ---------- the places: square cushion, folded towel, round 蒲團; sit with the back to the wall ---------- */
  { const brown=mat(0x4a3024,.95), towel=mat(0x6d5a50,1), zafu=mat(0x553526,.9), seam=mat(0x3e261b,.9), tagM=mat(0xf2efe6,.8);
    const zafuGeo=new THREE.LatheGeometry([[0,0],[.15,0],[.175,.012],[.188,.04],[.19,.07],[.184,.1],[.165,.125],[.12,.14],[0,.145]].map(([r,y])=>new THREE.Vector2(r,y)),36);
    const seamGeo=new THREE.TorusGeometry(.19,.005,6,40); seamGeo.rotateX(Math.PI/2);
    const place=(x,z,yaw)=>{ const g=new THREE.Group(); g.position.set(x,H,z); g.rotation.y=yaw; scene.add(g);
      // in the group: −z is the way one faces (into the room), +z the wall behind; the 蒲團 at the back, near the wall, the knees forward on the cushion
      const u={type:'seat',si:-1,aim:()=>NT('chan.seat',0)||'禪凳'};
      box(.7,.035,.7,brown,0,.0175,-.05,g); box(.1,.003,.04,tagM,.27,.036,.27,g); for(const sx of [-.12,-.06]) box(.02,.004,.05,mat(0x2a1a12,.9),sx,.037,.3,g);   // the flat cushion, a label, two tabs
      box(.44,.045,.3,towel,0,.058,.17,g);                                                       // the folded towel
      const zf=new THREE.Mesh(zafuGeo,zafu); zf.position.set(0,.08,.17); zf.scale.set(1,1,.95); g.add(zf); const sm=new THREE.Mesh(seamGeo,seam); sm.position.set(0,.152,.17); g.add(sm);
      const si=addSeat(x+Math.sin(yaw)*.17,z+Math.cos(yaw)*.17,yaw,'chan',NT('chan.seat',0)||'禪凳'); u.si=si; SEATS[si].ap={x:x-Math.sin(yaw)*.86,z:z-Math.cos(yaw)*.86};   // on the floor in front of the bench
      g.traverse(o=>{ if(o.isMesh){ o.userData=u; pickables.push(o); o.castShadow=true; } }); return si; };
    const sis=[]; const mid=D/2;
    for(let z=Z0+.72;z<=Z1-D-.42;z+=.86){ sis.push(place(X0+mid,z,-Math.PI/2)); sis.push(place(X1-mid,z,Math.PI/2)); }    // the two long sides
    { const a=X0+D+.5, b=X1-D-.5, n=Math.max(1,Math.round((b-a)/.86)+1); for(let i=0;i<n;i++) sis.push(place(a+(b-a)*i/Math.max(1,n-1),Z1-mid,0)); }   // the far end
    CT.seats=sis; }

  /* ---------- hidden light: a 檜木 cove round the top of the walls, the light strip hidden on top of it, washing up ---------- */
  { const y=2.86, out=.16, glow=new THREE.MeshBasicMaterial({color:0xffe6c0}), board=hinoki;
    const run=(x0,x1,z0,z1)=>{ const w=x1-x0, d=z1-z0; box(w,.16,d,board,(x0+x1)/2,y,(z0+z1)/2);
      box(w>d?w-.04:.03,.012,w>d?.03:d-.04,glow,(x0+x1)/2,y+.086,(z0+z1)/2); };
    run(X0,X1,Z0,Z0+out); run(X0,X1,Z1-out,Z1); run(X0,X0+out,Z0+out,Z1-out); run(X1-out,X1,Z0+out,Z1-out);
    // the coves' light: two soft lights near the ceiling (the room's own hidden main light is in 18e)
    for(const z of [Z0+(Z1-Z0)*.28,Z0+(Z1-Z0)*.72]){ softLight((X0+X1)/2,y+.25,z,7,8); fixtures[fixtures.length-1].light.userData.lbl='禪堂藏燈'; } }

  /* ---------- 達摩 on the door wall, inside, right of the door as one comes in ---------- */
  { const asp=1000/2022, Hs=1.9, Ws=Hs*asp, x=-9.42, y0=.72, z=Z0+.012;
    const tex=vrTex('damo','painting-damo.jpg',asp); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=typeof MAXANI!=='undefined'?MAXANI:4;
    const g=new THREE.Group(); g.position.set(x,0,z); scene.add(g); const u=T('ctdamo');
    const p=new THREE.Mesh(new THREE.PlaneGeometry(Ws,Hs),new THREE.MeshStandardMaterial({map:tex,roughness:.85})); p.position.set(0,y0+Hs/2,.004); g.add(p);
    const rod=mat(0x3a2a1e,.5), knob=mat(0x2a1c14,.4), cord=mat(0x8a7a5a,.9);
    const top=new THREE.Mesh(new THREE.CylinderGeometry(.012,.012,Ws+.02,10),rod); top.rotation.z=Math.PI/2; top.position.set(0,y0+Hs+.01,.012); g.add(top);
    const bot=new THREE.Mesh(new THREE.CylinderGeometry(.016,.016,Ws+.02,12),rod); bot.rotation.z=Math.PI/2; bot.position.set(0,y0-.01,.016); g.add(bot);
    for(const s of [-1,1]){ const k=new THREE.Mesh(new THREE.CylinderGeometry(.022,.022,.05,12),knob); k.rotation.z=Math.PI/2; k.position.set(s*(Ws/2+.035),y0-.01,.016); g.add(k); }
    for(const s of [-1,1]){ const c=new THREE.Mesh(new THREE.CylinderGeometry(.002,.002,.2,4),cord); c.position.set(s*.08,y0+Hs+.1,.01); c.rotation.z=-s*.75; g.add(c); }
    box(.02,.02,.02,mat(0x8a7038,.4,{metalness:.7}),0,y0+Hs+.17,.01,g);   // the hook
    g.traverse(o=>{ if(o.isMesh){ o.userData=u; pickables.push(o); } }); }

  /* ---------- 香板 left of the door: standing handle-down in a small 檜木 wall rack ---------- */
  { const x=-12.35, z=Z0+.012, g=new THREE.Group(); g.position.set(x,0,z); scene.add(g); const u=T('ctxb');
    box(.5,.04,.12,hinoki,0,.06,.06,g); box(.5,.02,.03,hinoki,0,.1,.11,g);   // the foot ledge with a lip
    box(.5,.05,.03,hinoki,0,1.0,.1,g); for(const sx of [-.24,.24]) box(.02,.05,.1,hinoki,sx,1.0,.05,g);   // the rail that holds them
    const wood=new THREE.MeshStandardMaterial({color:0xd99a55,roughness:.45}), ink='#3a2414';
    const paddle=(L,dx,words)=>{ const s=new THREE.Shape(), hw=.032, nw=.018, hl=.14, kw=.028;
      s.moveTo(-kw,0); s.lineTo(kw,0); s.lineTo(kw,.025); s.lineTo(nw,.035); s.lineTo(nw,hl); s.lineTo(hw,hl+.03); s.lineTo(hw,L-.12); s.quadraticCurveTo(hw,L-.03,0,L); s.quadraticCurveTo(-hw,L-.03,-hw,L-.12); s.lineTo(-hw,hl+.03); s.lineTo(-nw,hl); s.lineTo(-nw,.035); s.lineTo(-kw,.025); s.closePath();
      const geo=new THREE.ExtrudeGeometry(s,{depth:.012,bevelEnabled:true,bevelThickness:.002,bevelSize:.002,bevelSegments:1}); geo.translate(0,0,-.006);
      const m=new THREE.Mesh(geo,wood); m.position.set(dx,.08,.06); m.rotation.x=-.035; g.add(m);
      const n=[...words].length, ch=96, tx=textCanvas(64,ch*n+20,(c,w,h)=>{ c.fillStyle=ink; c.font=`600 ${ch*.78}px "Noto Serif TC",serif`; c.textAlign='center'; c.textBaseline='middle'; [...words].forEach((t,i)=>c.fillText(t,w/2,10+ch*(i+.5))); });
      const lh=Math.min(L-.42,.07*n*1.08), lab=new THREE.Mesh(new THREE.PlaneGeometry(.042,lh),new THREE.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}));
      lab.position.set(0,L-.16-lh/2,.0085); m.add(lab); };
    paddle(.95,-.1,'警策'); paddle(1.18,.1,'摩訶般若波羅蜜多');
    g.traverse(o=>{ if(o.isMesh){ o.userData=u; pickables.push(o); } }); OBST.push({x0:x-.28,x1:x+.28,z0:Z0,z1:Z0+.16}); }
}

/* ---------- 打坐: the household on the bench, morning and evening. The women on the west side, the men on the east, the two
   pages at the far end; the places nearest the door stay free for visitors. Legs crossed, the hands one on the other in the
   lap, the eyes nearly shut, a slow breath. The shoes are off (socks on). Nobody is called away for a scene (canAct, 16a). ---------- */
{ const S=CT.seats, row=(side,k)=>S[k*2+side], far=k=>S[S.length-5+k], OWN={yu:row(0,2),chun:row(0,3),li:row(0,4),he:row(0,5),xu:row(1,2),shui:row(1,3),huo:row(1,4),cai:row(1,5),fu:far(1),lai:far(3)};
  const taken=(n,si)=>si===ME.seat||occupied(si)||Object.values(NPC).some(o=>o!==n&&o.sSi===si);
  TASKS.打坐={run:n=>{ const now=Date.now(); if(n.pose==='zazen'&&n.sSi>=0){ n.act='staff'; n.busyUntil=now+15000; return true; }
    leaveSpot(n); const own=OWN[n.id], si=own!=null&&!taken(n,own)?own:S.find(i=>!taken(n,i)); if(si==null){ n.act='idle'; n.busyUntil=now+15000; return true; }
    n.carry=null; seatAt(n,si,'zazen',now+15000); return true; }};
  NHAND_POSE.zazen=n=>{ const z=-(frontOf(n)+.075); handTo(n,1,{p:[.0,.955,z],n:[0,1,.12],g:[-1,0,-.18],sh:'soft',pole:[.9,-1,.35]}); handTo(n,0,{p:[.0,.978,z-.004],n:[0,1,.12],g:[-1,0,-.18],sh:'soft',pole:[.9,-1,.35]}); };
  const pose0=window.__staffPose; window.__staffPose=(n,P,dt,w)=>{ pose0(n,P,dt,w); if(n.pose!=='zazen') return; if(n.sSi>=0) n.yaw=SEATS[n.sSi].yaw;
    P.F.position.y=(n.zen?n.zen.hip:CT.H+.305)-.88*(n.hh||1);   /* n.zen {hip, floor}: cross-legged somewhere else than on the bench */ P.legs[0].rotation.x=P.legs[1].rotation.x=1.35; P.head.rotation.x=.16; n._hy=0; n._turn=0; n._lean=.02+.008*Math.sin(w*1.15+(n.ioff||0)); };
  // the legs: the knees out to the sides on the flat cushion, the shins folded in, one before the other (as the visitors sit, figure.js)
  const V=THREE.Vector3, sock=new THREE.MeshStandardMaterial({color:0xe9e5da,roughness:.95}), a1=new V(), a2=new V(), out=new V(), dn=new V(0,-1,.12), X=new V(), Y=new V(), Z=new V(), M4=new THREE.Matrix4(), q1=new THREE.Quaternion(), q2=new THREE.Quaternion(), qi=new THREE.Quaternion(), T1=.44;
  const frame=(d,q)=>{ Y.copy(d).negate().normalize(); X.crossVectors(Y,dn).normalize(); Z.crossVectors(X,Y); return q.setFromRotationMatrix(M4.makeBasis(X,Y,Z)); };
  const footG=new THREE.SphereGeometry(1,14,10); for(const id in OWN){ const n=NPC[id]; n.socks=n.g.userData.parts.ankles.map(a=>{ const f=new THREE.Mesh(footG,sock); f.scale.set(.042,.036,.115); f.position.set(0,-.03,-.055); f.visible=false; f.castShadow=true; f.raycast=()=>{}; a.add(f); return f; }); }
  window.__zazenLegs=(n,P,dt,w)=>{ const on=n.pose==='zazen'; if(P.lapB) P.lapA.scale.y=P.lapB.scale.y=on?.42:1;   // a long top is drawn up clear of the crossed legs
   
    if(!on){ n.zz=0; if(n.task==='打坐'&&n.sSi<0) n.task=null; for(let i=0;i<2;i++){ P.legs[i].rotation.set(P.legs[i].rotation.x,0,0); P.knees[i].rotation.set(-.6,0,0); P.ankles[i].rotation.set(0,0,0); if(n.socks) n.socks[i].visible=false; } for(const y of P.eyes) y.scale.y=.7; n.blinkAt=w+2; return; }
    if(!n.zz) n.zz=.001; n.zz=Math.min(1,n.zz+dt*1.3); const k=n.zz<1?1-Math.exp(-dt*7):1, H=n.hh||1, FL=n.zen?n.zen.floor:CT.H, y=h=>(h-n._m.fy)/H;   // heights above the floor, in the measure of the body
    for(let i=0;i<2;i++){ const s=i?1:-1, d=Math.max(-.8,Math.min(.1,(y(FL+.105)-.88)/T1)), c=Math.sqrt(1-d*d); a1.set(s*.746*c,d,-.666*c); a2.set(s*.08,.88,0).addScaledVector(a1,T1);
      out.set(-s*.05,y(FL+.08+(i?.045:0)),i?-.31:-.2).sub(a2).normalize(); frame(a1,q1); frame(out,q2); q2.premultiply(qi.copy(q1).invert());
      P.legs[i].quaternion.slerp(q1,k); P.knees[i].quaternion.slerp(q2,k); P.ankles[i].rotation.set(-1.25,0,0); if(n.socks) n.socks[i].visible=!P.skirt.length&&!n._unshod; }
    if(n.zz>.9&&!n.zen){ n.blinkAt=w+9; for(const e of P.eyes) e.scale.y=.16; } }; }
// {% endraw %}
