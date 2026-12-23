// {% raw %}
/* ================= 傭人房與書僮房 =================
   床、床頭櫃在 10-eaves-windows-beds.js；這裡是牆面、地板、衣櫃、書桌椅和書僮房的隔牆。
   22 號房（男：許總管、來哥、鴻師、阿翔）、26 號房（女：貞姨、小穎、阿妮、阿玲）左右對稱：四張床在四角（10），山牆前兩座衣櫃
   併排，梳妝台在靠窗那一頭；門的一邊是鞋櫃，另一邊是衣帽架。齋主要的就是這幾樣，不要再加小物。
   書僮房在 z=0.2 砌牆隔成兩間：裡面靠窗是臥房，外面靠過廳是讀書間，中間的門 dkidr 有人睡覺時關上。椅子能坐（rmchair，文字在後台 rm.seat）。 */
{ const m=(c,r=.9,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const wood=STAFF_WOOD.frame, dark=STAFF_WOOD.dark, lime=new THREE.MeshStandardMaterial({map:texRep(T.white,1,1),roughness:.92}),
    brass=m(0xb5945b,.35,{metalness:.45}), enamel=m(0xeceae2,.22,{side:THREE.DoubleSide}), rim=m(0x2f4a72,.3), paper=m(0xeee6d3,.95), ink=m(0x1f1d1b,.6), glass=m(0xa3adab,.14,{metalness:.25}),
    indigo=m(0x3d4c62), white=m(0xe9e4d8), sage=m(0x6f7a66), rust=m(0x8a5a4a), ochre=m(0xb59a5e), oat=m(0xb7ab94);
  const sh=o=>{ o.castShadow=true; o.receiveShadow=true; return o; };
  const B=(w,h,d,mt,x,y,z,g=scene)=>sh(box(w,h,d,mt,x,y,z,g));
  const C=(r1,r2,h,mt,x,y,z,g=scene,s=14)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,s),mt); o.position.set(x,y,z); g.add(o); return sh(o); };
  const L=(pts,mt,x,y,z,g=scene,s=24)=>{ const o=lathe(pts,mt,s); o.position.set(x,y,z); g.add(o); return sh(o); };
  const G=(x,z,yaw=0,y=0,p=scene)=>{ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=yaw; p.add(g); return g; };
  function soft(w,h,d,r,mt,x,y,z,g=scene){ r=Math.min(r,h/2-.002,w/2-.002,d/2-.002); const s=new THREE.Shape(), a=w/2-r, b=d/2-r; s.moveTo(-a,-b); s.lineTo(a,-b); s.lineTo(a,b); s.lineTo(-a,b); s.closePath();
    const q=new THREE.ExtrudeGeometry(s,{depth:Math.max(.001,h-2*r),bevelEnabled:true,bevelThickness:r,bevelSize:r,bevelSegments:3}); q.rotateX(-Math.PI/2); q.translate(0,-(h-2*r)/2,0); const o=new THREE.Mesh(q,mt); o.position.set(x,y,z); g.add(o); return sh(o); }
  // cane webbing for the wardrobe doors: lets the clothes air
  const caneT=ctex(128,128,(c,w,h)=>{ c.fillStyle='#6d5230'; c.fillRect(0,0,w,h); c.lineCap='butt'; const s=32; c.strokeStyle='#cdaa72'; c.lineWidth=5; for(let i=0;i<=w;i+=s) for(const o of [-5,5]){ c.beginPath(); c.moveTo(i+o,0); c.lineTo(i+o,h); c.stroke(); c.beginPath(); c.moveTo(0,i+o); c.lineTo(w,i+o); c.stroke(); } c.strokeStyle='#b8935a'; c.lineWidth=5; for(let i=-h;i<=w+h;i+=s){ c.beginPath(); c.moveTo(i+s/2,0); c.lineTo(i+s/2+h,h); c.stroke(); c.beginPath(); c.moveTo(i+s/2,0); c.lineTo(i+s/2-h,h); c.stroke(); } });
  const cane=(w,h)=>{ const t=caneT.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(w/.075,h/.075); return new THREE.MeshStandardMaterial({map:t,roughness:.75}); };
  const CW=.47, CH=.86, caneM=cane(CW,CH);

  // ---- walls limewashed above the brick dado and cypress boards on the floor, as in the 第二進 rooms (18j)
  const floorT=ctex(256,512,grainDraw('#93683f','92,58,30','170,126,82',131,{planks:4,lines:70}));
  function floor(x0,x1,z0,z1){ const t=floorT.clone(); t.needsUpdate=true; t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set((x1-x0)/.72,(z1-z0)/4); const f=new THREE.Mesh(new THREE.PlaneGeometry(x1-x0,z1-z0),new THREE.MeshStandardMaterial({map:t,roughness:.5})); f.rotation.x=-Math.PI/2; f.position.set((x0+x1)/2,.014,(z0+z1)/2); f.receiveShadow=true; f.userData={type:'floor'}; scene.add(f); pickables.push(f); }
  // a skin of lime on a wall: runs along local x (−len/2 to len/2), faces local +z, from the dado up to top(u); hole [centre, half width, y0, y1] (a door if y0 is 0)
  function skin(x,z,yaw,len,top,hole){ const g=G(x,z,yaw), hl=len/2, sp=new THREE.Shape(), door=hole&&!hole[2]; sp.moveTo(-hl,.9); if(door){ sp.lineTo(hole[0]-hole[1],.9); sp.lineTo(hole[0]-hole[1],hole[3]); sp.lineTo(hole[0]+hole[1],hole[3]); sp.lineTo(hole[0]+hole[1],.9); } sp.lineTo(hl,.9); for(let k=0;k<=24;k++){ const u=hl-len*k/24; sp.lineTo(u,top(u)); } sp.closePath();
    if(hole&&!door){ const p=new THREE.Path(), [c,h,a,b]=hole; p.moveTo(c-h,a); p.lineTo(c-h,b); p.lineTo(c+h,b); p.lineTo(c+h,a); p.closePath(); sp.holes.push(p); }
    const o=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:.02,bevelEnabled:false}),lime); o.receiveShadow=true; g.add(o); for(const [a,b] of door?[[-hl,hole[0]-hole[1]],[hole[0]+hole[1],hl]]:[[-hl,hl]]) B(b-a,.045,.03,wood,(a+b)/2,.9,.012,g); }

  /* a two-door wardrobe on low feet, its back at local z=0, facing +z: a drawer under each door, cane above a wooden panel */
  function wardrobe(x,z,yaw,W=1.2){ const D=.54, H=1.84, y0=.38, y1=H-.05, g=G(x,z,yaw), dw=W/2-.02;
    B(W,H-.1,D,wood,0,.1+(H-.1)/2,D/2,g); B(W-.06,.1,D-.06,dark,0,.05,D/2-.01,g); B(W+.03,.03,D+.03,wood,0,H+.012,D/2+.008,g);
    for(const e of [-1,1]){ const dx=e*(W/4-.004), h=y1-y0, yc=(y0+y1)/2; B(dw,.24,.02,wood,dx,.24,D+.008,g); const k=C(.012,.012,.02,brass,dx,.24,D+.028,g,12); k.rotation.x=Math.PI/2;
      for(const s of [-1,1]) B(.055,h,.022,wood,dx+s*(dw/2-.0275),yc,D+.011,g); for(const [y,hh] of [[y0+.035,.07],[y0+.46,.055],[y1-.035,.07]]) B(dw-.11,hh,.022,wood,dx,y,D+.011,g);
      B(dw-.11,.38,.012,wood,dx,y0+.25,D+.006,g); B(dw-.11,y1-.07-y0-.4875,.008,caneM,dx,(y0+.4875+y1-.07)/2,D+.007,g); const kn=C(.012,.012,.022,brass,dx-e*(dw/2-.0275),1.06,D+.03,g,12); kn.rotation.x=Math.PI/2; }
    const s=Math.sin(yaw), c=Math.cos(yaw), far=D+.03, a=Math.abs(s)>.5; OB(a?x:x-W/2,a?x+s*far:x+W/2,a?z-W/2:z,a?z+W/2:z+c*far); return {g,top:H+.027}; }
  // a plain writing table, its back at local z=0; two drawers under the top
  function desk(x,z,yaw,W=1.06,D=.48,h=.74){ const g=G(x,z,yaw); B(W,.03,D,wood,0,h-.015,D/2,g); B(W-.08,.1,D-.07,wood,0,h-.08,D/2,g); for(const e of [-1,1]){ for(const zz of [.05,D-.05]) B(.045,h-.03,.045,dark,e*(W/2-.05),(h-.03)/2,zz,g); B(W/2-.09,.075,.012,dark,e*(W/4-.02),h-.08,D-.03,g); B(W/2-.104,.061,.014,wood,e*(W/4-.02),h-.08,D-.0295,g); const k=C(.01,.01,.018,brass,e*(W/4-.02),h-.08,D-.014,g,10); k.rotation.x=Math.PI/2; B(.03,.03,D-.12,dark,e*(W/2-.05),.16,D/2,g); }
    const s=Math.sin(yaw), a=Math.abs(s)>.5; const c=Math.cos(yaw); OB(a?x:x-W/2,a?x+s*D:x+W/2,a?z-W/2:z,a?z+W/2:z+c*D); return {g,h,D}; }
  // a slatted chair, facing local −z; pad: the colour of its cushion
  function chair(x,z,yaw,pad){ const c=G(x,z,yaw), w=.42; B(w,.03,.42,wood,0,.435,0,c); for(const e of [-1,1]){ B(.034,.42,.034,dark,e*(w/2-.02),.21,-.18,c); B(.034,.9,.034,dark,e*(w/2-.02),.45,.19,c); B(.022,.022,.34,dark,e*(w/2-.02),.2,0,c); } B(w-.04,.065,.022,wood,0,.86,.19,c); B(w-.04,.04,.02,wood,0,.56,.19,c); for(const dx of [-.1,0,.1]) B(.036,.27,.014,wood,dx,.7,.19,c); soft(w-.06,.035,.37,.015,pad,0,.467,-.01,c); OB(x-.23,x+.23,z-.23,z+.23); return c; }
  // enamel ware, books, a lamp for the table (lit after dark while the house is up)
  const mug=(g,x,y,z,mt=enamel)=>{ L([[0,.004],[.036,.004],[.038,.01],[.038,.08],[.034,.08],[.033,.012],[0,.012]],mt,x,y,z,g,18); const r=new THREE.Mesh(new THREE.TorusGeometry(.038,.003,6,22),rim); r.rotation.x=Math.PI/2; r.position.set(x,y+.08,z); g.add(r); const h=new THREE.Mesh(new THREE.TorusGeometry(.022,.005,6,14,Math.PI),mt); h.rotation.z=-Math.PI/2; h.position.set(x+.038,y+.045,z); g.add(h); };
  const book=(g,x,y,z,mt,ry=0,w=.15,d=.21,t=.022)=>{ const b=G(x,z,ry,y,g); B(w,t,d,mt,0,t/2,0,b); B(w-.004,t-.008,d-.008,paper,.004,t/2,0,b); return b; };
  const openBook=(g,x,y,z,ry=0)=>{ const b=G(x,z,ry,y,g); B(.31,.005,.215,indigo,0,.003,0,b); for(const e of [-1,1]){ const p=B(.148,.01,.205,paper,e*.075,.0105,0,b); p.rotation.z=e*.03; } return b; };
  const LAMPM=new THREE.MeshStandardMaterial({color:0xf2e6cc,roughness:.8,side:THREE.DoubleSide,emissive:0xffc27a,emissiveIntensity:0}); ZL_ANIM.push(()=>{ LAMPM.emissiveIntensity=asleepAt(taipeiNow().min)?0:.9*(1-Math.min(1,SKY_DAY)); });
  const lampOn=(g,x,y,z)=>{ L([[0,0],[.065,0],[.068,.012],[.02,.024],[.009,.05],[.009,.23],[0,.235]],brass,x,y,z,g); L([[.045,.335],[.07,.31],[.115,.215],[.118,.208]],LAMPM,x,y,z,g,26); };
  // ---- the chair as a seat, with an undrawn box to click on (as in 18j)
  const HITM=new THREE.MeshBasicMaterial({visible:false}), sit=(x,z,yaw,ap,w=.46,h=.94)=>{ const si=addSeat(x,z,yaw,'rmchair'); Object.defineProperty(SEATS[si],'name',{get:()=>NT('rm.seat',0)}); SEATS[si].ap={x:ap[0],z:ap[1]}; const o=new THREE.Mesh(new THREE.BoxGeometry(w,h,w),HITM); o.position.set(x,h/2,z); o.rotation.y=yaw; o.userData={type:'seat',si,aim:()=>NT('rm.seat',0)}; scene.add(o); pickables.push(o); };

  // the dressing table against the gable wall: two drawers, an arched mirror standing on it, a stool to sit on
  function dresser(x,z,pad){ const W=.94, D=.44, h=.74, {g}=desk(x,z,Math.PI/2,W,D,h), w=.56, r=w/2, y0=h+.05, y1=h+.52;
    const arch=(e,d,mt,zz)=>{ const s=new THREE.Shape(), a=r+e; s.moveTo(-a,y0-e); s.lineTo(a,y0-e); s.lineTo(a,y1); s.absarc(0,y1,a,0,Math.PI,false); s.lineTo(-a,y0-e); const o=new THREE.Mesh(new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:28}),mt); o.position.z=zz; g.add(sh(o)); };
    arch(.035,.025,wood,.03); arch(0,.006,glass,.054); B(W-.1,.05,.09,wood,0,h+.025,.06,g);
    const sx=x+D+.2, st=G(sx,z); B(.36,.03,.36,wood,0,.42,0,st); for(const a of [-1,1]) for(const b of [-1,1]) B(.034,.41,.034,dark,a*.15,.205,b*.15,st); soft(.34,.045,.34,.018,pad,0,.455,0,st); OB(sx-.18,sx+.18,z-.18,z+.18); sit(sx,z,Math.PI/2,[sx+.6,z],.36,.48); }
  // by the door: a shoe cabinet with cane doors, low enough to stay under the octagonal window, and across the doorway a coat stand
  function shoeCabinet(x,z){ const W=1.04, D=.34, H=.84, g=G(x,z,-Math.PI/2), dw=W/2-.02, h=H-.2, y=.1+h/2+.02; B(W,H-.1,D,wood,0,.1+(H-.1)/2,D/2,g); B(W-.06,.1,D-.05,dark,0,.05,D/2-.01,g); B(W+.03,.028,D+.025,wood,0,H+.012,D/2+.006,g);
    for(const e of [-1,1]){ const dx=e*(W/4-.004); for(const s of [-1,1]) B(.05,h,.02,wood,dx+s*(dw/2-.025),y,D+.01,g); for(const s of [-1,1]) B(dw-.1,.05,.02,wood,dx,y+s*(h/2-.025),D+.01,g); B(dw-.1,h-.1,.008,cane(dw-.1,h-.1),dx,y,D+.006,g); const k=C(.011,.011,.02,brass,dx-e*(dw/2-.025),y+.1,D+.028,g,12); k.rotation.x=Math.PI/2; }
    OB(x-D-.03,x,z-W/2,z+W/2); }
  function coatStand(x,z){ const g=G(x,z,.4); L([[0,0],[.022,0],[.026,.2],[.02,.5],[.02,1.5],[.027,1.6],[.02,1.7],[.03,1.74],[.018,1.79],[0,1.8]],wood,0,.06,0,g,18); for(let k=0;k<4;k++){ const a=k*Math.PI/2, p=G(0,0,a,0,g); const leg=B(.03,.03,.25,wood,0,.075,.115,p); leg.rotation.x=.42; const up=C(.009,.012,.17,wood,0,1.66,.08,p,10); up.rotation.x=.95; const t=new THREE.Mesh(new THREE.SphereGeometry(.016,10,8),dark); t.position.set(0,1.712,.152); p.add(sh(t)); }
    OB(x-.2,x+.2,z-.2,z+.2); }

  /* ---------------- 22、26 號房 ---------------- */
  const Q=Math.PI/2, X0=31.84, X1=36.48, WX=39.2-(courtAxis-entryWall-.57*roomWidthScale), WH=.55*roomWidthScale+.13;   // the gable wall and the partition; the court window: its middle and half width
  for(const F of [0,1]){ const Z=v=>F?19.6-v:v, back=F?0:Math.PI, W=X1-X0, xc=(X0+X1)/2;   // 26 is 22 mirrored about the axis; back: facing away from the court wall
    floor(X0,X1,Z(0)-4,Z(0)+4); skin(X0,Z(0),Q,8,u=>roofUnder(u)); skin(xc,Z(4),back,W,()=>roofUnder(3.95)+.03,[(F?1:-1)*(WX-xc),WH,.93,2.51]);
    wardrobe(X0+.025,Z(-1.24),Q); wardrobe(X0+.025,Z(-.01),Q); dresser(X0+.025,Z(1.2),F?rust:indigo);
    shoeCabinet(X1-.005,Z(1.2)); coatStand(36.17,Z(-1.56)); }

  // room 26 backs onto the bathhouse here, where the octagonal window is walled up: a coat of lime over its frame, from the door to the corner
  { const z0=ZR.door.z1+.04, z1=23.6, sh1=new THREE.Shape(); sh1.moveTo(z0-19.6,ZR.brickH); sh1.lineTo(z1-19.6,ZR.brickH); sh1.lineTo(z1-19.6,ZR.door.h); sh1.lineTo(z0-19.6,ZR.door.h); sh1.closePath();
    const o=new THREE.Mesh(new THREE.ExtrudeGeometry(sh1,{depth:.05,bevelEnabled:false}),lime); o.rotation.y=-Q; o.position.set(X1+.005,0,19.6); scene.add(sh(o)); }

  /* ---------------- 書僮房：臥房與讀書間 ---------------- */
  { const A=27.236, E=31.564, xc=29.4, W=E-A, ZN=-4, ZS=4.434, pz=.2, T2=.12, dw=.96, dh=2.4, rise=RISE*2.164/5.62, roofY=u=>3.5+rise*Math.max(0,1-Math.abs(u)/2.164)**1.26, side=()=>3.5;
    floor(A,E,ZN,ZS); skin(xc,ZN,0,W,roofY,[0,.88,.95,2.48]); skin(xc,ZS,Math.PI,W,roofY,[0,.74,0,2.84]);
    for(const [z0,z1] of [[ZN,pz-T2/2],[pz+T2/2,ZS]]){ skin(A,(z0+z1)/2,Q,z1-z0,side); skin(E,(z0+z1)/2,-Q,z1-z0,side); }
    // the wall between, up to the roof, brick to the dado on both faces, one glazed door in the middle
    { const hw=dw/2+.03, sp=new THREE.Shape(); sp.moveTo(-W/2,0); sp.lineTo(-hw,0); sp.lineTo(-hw,dh+.03); sp.lineTo(hw,dh+.03); sp.lineTo(hw,0); sp.lineTo(W/2,0); for(let k=0;k<=24;k++){ const u=W/2-W*k/24; sp.lineTo(u,roofY(u)); } sp.closePath();
      const o=new THREE.Mesh(new THREE.ExtrudeGeometry(sp,{depth:T2,bevelEnabled:false}),lime); o.position.set(xc,0,pz-T2/2); scene.add(sh(o));
      for(const e of [-1,1]){ const l=W/2-hw, x=xc+e*(hw+l/2); for(const f of [-1,1]){ B(l,.9,.02,mBrick(l*.78,.95),x,.45,pz+f*(T2/2+.01)); B(l,.045,.035,wood,x,.9,pz+f*(T2/2+.014)); } OB(x-l/2-.02,x+l/2+.02,pz-T2/2,pz+T2/2); B(.05,dh+.05,T2+.05,wood,xc+e*(dw/2+.025),(dh+.05)/2,pz); }
      B(dw+.1,.05,T2+.05,wood,xc,dh+.025,pz); addGlassDoor('dkidr',xc,pz,0,dw,dh,T2+.03,{room:[27.24,31.56,-4.3,.2]}); }
    wardrobe(E-.02,-.82,-Q);
    // the study: one long table for the two of them, a low bookcase across from it with the toy train on top (阿睿 knows every timetable)
    { const z=2.4, t=desk(A+.02,z,Q,2.1,.52); for(const e of [-1,1]){ const x=A+.82; chair(x,z+e*.52,Q,e<0?indigo:oat); sit(x,z+e*.52,Q,[x+.65,z+e*.52]); } lampOn(t.g,0,t.h,.15); openBook(t.g,.5,t.h,.3,-.08); book(t.g,-.52,t.h,.28,rust,.12); }
    { const W=1.15, D=.28, H=.96, g=G(E-.02,2.4,-Q), R=rnd(17), cs=[rust,sage,indigo,oat,white]; for(const e of [-1,1]) B(.026,H,D,wood,e*(W/2-.013),H/2,D/2,g); B(W-.04,H,.012,wood,0,H/2,.006,g); for(const y of [.07,.37,.67]) B(W-.05,.022,D-.02,wood,0,y,D/2,g); B(W+.03,.028,D+.02,dark,0,H,D/2+.005,g); OB(E-.02-D,E,2.4-W/2,2.4+W/2);
      for(const [y,a,b] of [[.081,-.53,.1],[.381,-.53,.3],[.681,-.1,.53]]) for(let x=a;x<b;){ const th=.02+R()*.022; const h=.18+R()*.05; B(th-.002,h,.16,cs[R()*5|0],x+th/2,y+h/2,.14,g); x+=th; }
      const y=H+.014, tr=[[-.3,rust],[-.08,m(0x3f6b5c)],[.14,m(0x3f6b5c)]]; for(const e of [-1,1]) B(.95,.006,.006,ink,0,y+.003,.15+e*.022,g); for(let k=0;k<16;k++) B(.018,.004,.075,dark,-.45+k*.06,y+.001,.15,g);
      for(const [x,mt] of tr){ soft(.19,.055,.06,.01,mt,x,y+.052,.15,g); B(.17,.018,.062,paper,x,y+.06,.15,g); B(.195,.008,.064,ink,x,y+.026,.15,g); for(const q of [-.065,.065]) for(const e of [-1,1]){ const c=C(.011,.011,.008,ink,x+q,y+.016,.15+e*.024,g,12); c.rotation.x=Q; } } C(.008,.01,.03,ink,-.36,y+.09,.15,g,10); } } }
// {% endraw %}
