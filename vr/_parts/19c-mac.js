// {% raw %}
/* ================= 許總管的 Mac 桌電 =================
   A 24-inch all-in-one on the 帳房 counter, in the open space to the right of the lamp, with its keyboard and mouse.
   For the hours at the computer he slides over to it in his chair, and back to the ledger when he is done; a chair left there stays
   until he sits down again or you are far off.
   The screen is on while somebody sits in the chair: his sheet for the hour (MAC_JOB: accounts, orders, tomorrow's duties) under a
   menu bar with the Taipei time. Anybody else in the chair sees the plain desktop. It goes dark a little after the chair is empty.
   In the hours his plan gives to MAC_JOB he types (NHAND_ACT.type); 11-npc.js asks window.__xuMac() what to do next.
   Words: npc mac.win, mac.bar; what a click says: texts dmac. */
const MAC_JOB={帳輸進電腦:0,開帳房看訂單:1,排明天的班:2};
{ const Z=ZHANG, M=(c,r,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:r,...o}), tag={type:'dmac'}, RY=-.2, HOME=19.6, DESK=20.88;
  const alu=M(0xc9cbcd,.36,{metalness:.55}), chin=M(0xdfe1e2,.45,{metalness:.15}), pale=M(0xeeeeec,.5), white=M(0xf5f5f3,.35), dark=M(0x17181a,.5);
  const g=new THREE.Group(); g.position.set(21.03,Z.top+.002,22.05); g.rotation.y=RY; scene.add(g);
  const add=(ge,m,x,y,z,p=g)=>{ const o=new THREE.Mesh(ge,m); o.position.set(x,y,z); p.add(o); return o; };
  const rr=(w,h,r)=>{ const s=new THREE.Shape(), a=w/2, b=h/2; s.moveTo(-a+r,-b); s.lineTo(a-r,-b); s.absarc(a-r,-b+r,r,-Math.PI/2,0); s.lineTo(a,b-r); s.absarc(a-r,b-r,r,0,Math.PI/2); s.lineTo(-a+r,b); s.absarc(-a+r,b-r,r,Math.PI/2,Math.PI); s.lineTo(-a,-b+r); s.absarc(-a+r,-b+r,r,Math.PI,Math.PI*1.5); return s; };
  const slab=(w,h,r,d)=>new THREE.ExtrudeGeometry(rr(w,h,r),{depth:d,bevelEnabled:false,curveSegments:6}).translate(0,0,-d/2);
  // the stand: one bent sheet, a foot on the counter and a leg leaning back up to the hinge
  add(slab(.13,.147,.008,.004).rotateX(-Math.PI/2),alu,0,.002,-.01);
  { const leg=add(new THREE.BoxGeometry(.13,.215,.005),alu,0,.106,-.066); leg.rotation.x=.16; add(new THREE.CylinderGeometry(.012,.012,.13,14).rotateZ(Math.PI/2),alu,0,.215,-.045); }
  // the panel: 54.7 cm wide, 11.5 mm thick, a pale border, the chin under the glass
  const W=.547, H=.372, p=new THREE.Group(); p.position.set(0,.275,-.02); p.rotation.x=-.07; g.add(p);
  add(slab(W,H,.012,.0115),alu,0,0,0,p); add(new THREE.ShapeGeometry(rr(W-.002,H-.002,.011),6),chin,0,0,.0062,p); add(new THREE.PlaneGeometry(W-.004,.318),pale,0,.0245,.0067,p);
  const cv=document.createElement('canvas'); cv.width=1024; cv.height=576; const c=cv.getContext('2d'), tex=new THREE.CanvasTexture(cv); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=MAXANI;
  const off=new THREE.MeshStandardMaterial({color:0x0b0c0e,roughness:.16,metalness:.2}), lit=new THREE.MeshBasicMaterial({map:tex}), scr=add(new THREE.PlaneGeometry(.521,.293),off,0,.0245,.0072,p);
  // the mark on the back
  { const t=textCanvas(128,128,(q)=>{ q.fillStyle='#77797c'; q.beginPath(); q.moveTo(64,42); q.bezierCurveTo(76,32,96,35,103,48); q.bezierCurveTo(84,60,87,84,107,92); q.bezierCurveTo(99,112,88,122,79,121); q.bezierCurveTo(70,117,60,117,51,121); q.bezierCurveTo(36,124,17,92,21,66); q.bezierCurveTo(25,38,48,32,64,42); q.fill(); q.beginPath(); q.moveTo(64,34); q.bezierCurveTo(63,20,73,9,85,7); q.bezierCurveTo(87,21,77,33,64,34); q.fill(); });
    const m=add(new THREE.PlaneGeometry(.062,.062),new THREE.MeshStandardMaterial({map:t,transparent:true,roughness:.3,metalness:.4}),0,.02,-.0064,p); m.rotation.y=Math.PI; }
  // the power lead goes down through a grommet behind the foot
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(.0,.2,-.045),new THREE.Vector3(.03,.13,-.105),new THREE.Vector3(.055,.05,-.108),new THREE.Vector3(.06,0,-.105)]),14,.0025,6),white,0,0,0); add(new THREE.CylinderGeometry(.013,.013,.003,16),dark,.06,.0015,-.105);
  // the keyboard at the counter's edge in front of the chair, the mouse on its right
  const key=new THREE.Group(); key.position.set(20.9,Z.top+.002,22.325); key.rotation.y=-.06; scene.add(key); add(slab(.279,.115,.01,.006).rotateX(-Math.PI/2),alu,0,.004,0,key);
  { const t=textCanvas(558,230,(q,w,h)=>{ q.fillStyle='#c3c5c7'; q.fillRect(0,0,w,h); q.fillStyle='#f6f6f4'; const row=(y,hh,L)=>{ const s=L.reduce((a,b)=>a+b,0), u=(w-16-(L.length-1)*5)/s; let x=8; for(const k of L){ q.beginPath(); q.roundRect(x,y,k*u,hh,5); q.fill(); x+=k*u+5; } }, one=n=>Array(n).fill(1);
      row(8,24,one(14)); row(37,33,[...one(13),1.5]); row(75,33,[1.5,...one(13)]); row(113,33,[1.75,...one(11),1.75]); row(151,33,[2.25,...one(10),2.25]); row(189,33,[1,1,1,1.25,5,1.25,1,1,1,1]); });
    const f=add(new THREE.PlaneGeometry(.271,.108).rotateX(-Math.PI/2),new THREE.MeshStandardMaterial({map:t,roughness:.5}),0,.0074,0,key); f.receiveShadow=true; }
  const mouse=new THREE.Mesh(new THREE.SphereGeometry(1,20,10,0,Math.PI*2,0,Math.PI/2),white); mouse.scale.set(.029,.02,.056); mouse.position.set(21.13,Z.top+.002,22.32); mouse.rotation.y=-.1; scene.add(mouse);
  for(const o of [g,key,mouse]) o.traverse(m=>{ if(m.isMesh){ m.userData=tag; pickables.push(m); m.castShadow=m!==scr; } });
  ZL_DYN.push(scr);   // its material changes: kept out of the merging of what never moves

  // ---- what is on the screen
  let shown='', awake=0, look=0;
  const bar=(x,y,w,col)=>{ c.fillStyle=col; c.beginPath(); c.roundRect(x,y,w,8,4); c.fill(); };
  function draw(job,T){ const F='"Noto Serif TC",serif', gr=c.createLinearGradient(0,0,1024,576); gr.addColorStop(0,'#33506b'); gr.addColorStop(.55,'#6d8b93'); gr.addColorStop(1,'#d9c39a'); c.fillStyle=gr; c.fillRect(0,0,1024,576);
    c.fillStyle='rgba(34,54,58,.55)'; c.beginPath(); c.moveTo(0,470); c.bezierCurveTo(200,360,330,430,480,400); c.bezierCurveTo(650,340,820,450,1024,380); c.lineTo(1024,576); c.lineTo(0,576); c.fill();
    c.fillStyle='rgba(250,250,248,.82)'; c.fillRect(0,0,1024,28); c.fillStyle='#222'; c.textBaseline='middle'; c.font='bold 21px '+F; c.textAlign='left'; c.fillText(L8('mac.bar')[0]||'',20,15); c.textAlign='right'; c.fillText(hhmm(Math.floor(T.min)),1004,15); c.textAlign='left';
    if(job>=0){ const X=92,Y=54,w=840,h=440; c.fillStyle='rgba(0,0,0,.25)'; c.beginPath(); c.roundRect(X+4,Y+8,w,h,12); c.fill(); c.fillStyle='#fbfaf6'; c.beginPath(); c.roundRect(X,Y,w,h,12); c.fill(); c.fillStyle='#e6e4de'; c.beginPath(); c.roundRect(X,Y,w,38,[12,12,0,0]); c.fill();
      ['#d9665b','#dfb04c','#6fae62'].forEach((k,i)=>{ c.fillStyle=k; c.beginPath(); c.arc(X+22+i*22,Y+19,7,0,6.3); c.fill(); }); c.fillStyle='#333'; c.font='bold 25px '+F; c.textAlign='center'; c.fillText(L8('mac.win')[job]||'',X+w/2,Y+20); c.textAlign='left';
      const who=NPCS.filter(n=>!n.troupe&&!n.ext), rows=10, top=Y+46, rh=(h-54)/rows; for(let r=0;r<rows;r++){ const y=top+r*rh; if(r%2){ c.fillStyle='#f1eee5'; c.fillRect(X+8,y,w-16,rh); }
        if(job===2){ const n=who[r]; if(!n) continue; c.fillStyle='#333'; c.font='23px '+F; c.fillText(npcName(n.id),X+24,y+rh/2+1); for(let i=0;i<4;i++){ const a=((r*37+i*53)%60)/60, k=.09+((r*17+i*29)%40)/400; c.fillStyle=['#8fa9b8','#b9a26c','#8fa886','#b98a80'][(r+i)%4]; c.beginPath(); c.roundRect(X+130+(i+a*.5)*168,y+8,k*w,rh-16,5); c.fill(); } }
        else { bar(X+24,y+rh/2-4,60,'#b9b4a6'); bar(X+130,y+rh/2-4,150+(r*47)%130,'#8f8a7d'); bar(X+470,y+rh/2-4,60+(r*31)%50,job?'#8fa9b8':'#b9b4a6'); bar(X+w-60-(r*23)%60,y+rh/2-4,36+(r*23)%60,r%4===3?'#b5594c':'#5f6f64'); } }
      c.strokeStyle='#dcd8cc'; c.lineWidth=1; for(const x of [112,450,640]){ if(job===2) break; c.beginPath(); c.moveTo(X+x,top); c.lineTo(X+x,Y+h-8); c.stroke(); } }
    c.fillStyle='rgba(250,250,248,.45)'; c.beginPath(); c.roundRect(352,512,320,52,14); c.fill(); ['#46627a','#b5594c','#7d9a7a','#c99b4a','#8a7a9a','#e9e5da'].forEach((k,i)=>{ c.fillStyle=k; c.beginPath(); c.roundRect(364+i*51,519,38,38,9); c.fill(); });
    tex.needsUpdate=true; }
  const jobNow=(T,early=0)=>{ const e=(OPLAN.xu||[]).find(e=>T.min>=e.a&&T.min<e.b-early); return e&&e.k in MAC_JOB?MAC_JOB[e.k]:-1; };
  window.__xuMac=()=>jobNow(taipeiNow(),1.3)>=0&&Math.random()<.85;
  ZL_ANIM.push(()=>{ const n=NPC.xu, his=!!(n&&n.sSi===Z.si&&n.pose==='dsit'), used=his||ME.seat===Z.si||occupied(Z.si), t=performance.now(); if(used) awake=t+40000; const on=t<awake; if((scr.material===lit)!==on) scr.material=on?lit:off;
    if(!on||t<look||Math.hypot(ME.x-19.6,ME.z-22)>12) return; look=t+1000; const T=taipeiNow(), j=his?Math.max(0,jobNow(T)):used?-1:shown?+shown.split('|')[0]:-1, k=j+'|'+Math.floor(T.min); if(k!==shown){ shown=k; draw(j,T); } });

  // ---- the chair goes over to the Mac with him in it, and back; the seat (and where one gets up from it) goes with the chair
  { const S=SEATS[Z.si]; let v=0; const put=x=>{ Z.chair.position.x=S.x=x; S.ap.x=x-.78; };
    ZL_ANIM.push(dt=>{ const n=NPC.xu, x=S.x; if(n.sSi===Z.si&&n.pose==='dsit'){ const to=n.act==='type'&&!n.scene?DESK:HOME; if(Math.abs(to-x)<.002&&Math.abs(v)<.01){ v=0; if(n.x!==x) n.x=x; return; }
        const r=hSpring(x,v,to,3.2,Math.min(.05,dt||.016)); v=r[1]; put(r[0]); n.x=r[0]; }
      else { v=0; if(x!==HOME&&ME.seat!==Z.si&&!occupied(Z.si)&&Math.hypot(ME.x-x,ME.z-22)>14) put(HOME); } }); }

  // ---- typing: leaning to the keyboard, both hands on it once the chair is there, now and then the right one on the mouse
  const kp=[new THREE.Vector3(),new THREE.Vector3()], mp=new THREE.Vector3(21.13,Z.top+.034,22.34), sm=THREE.MathUtils.smoothstep;
  NHAND_ACT.type=(n,w)=>{ if(Math.abs(SEATS[Z.si].x-DESK)>.12){ handsLap(n); return; } const cyc=(w+(n.ioff||0))%13, at=sm(cyc,8.6,9.2)*(1-sm(cyc,12,12.6)), pause=cyc>5.6&&cyc<6.6; key.updateWorldMatrix(true,false);
    n._hbo={hx:.1+(pause?-.06:.05*Math.sin(w*.4)),hy:-.1,lean:.24,turn:-.05};
    for(const i of [0,1]){ const s=i?1:-1, tap=pause||(i&&at>0)?0:.006*Math.max(0,Math.sin(w*(11+i*2.3)+i*2)); kp[i].set(s*.062+.012*Math.sin(w*(1.7+i*.5)),.034+tap,.03).applyMatrix4(key.matrixWorld); if(i) kp[1].lerp(mp,at); if(i&&at>0&&at<1) kp[1].y+=.02*Math.sin(at*Math.PI);
      handTo(n,i,{at:kp[i],n:[0,-1,0],g:[-.12,-.12,-1],sh:'lap',pole:[.8,-1,.35]}); } };
  window.__xuType=()=>{ const n=NPC.xu; n.act='type'; n.busyUntil=Date.now()+60000; };   // for trying it out
}
// {% endraw %}
