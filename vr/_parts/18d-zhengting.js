// {% raw %}
/* ================= 正廳：居家小佛堂（地藏菩薩） =================
   The 正廳 (axialHalls[0], the 第三進正身). Inside faces: x −13.8 (south, the back wall) to −5.8 (north, the door to the
   court), z 4.68–14.92, the roof open above (its underside: roof(x)); one hall, not divided. Kept plain on purpose: the
   picture is the only coloured thing on the wall; wood, brass, gilt and celadon around it. One axis (z 9.8):
     the back wall: warm lime plaster (淡米黃) over the brick dado, a thin wooden cap between.
     the picture: the original 地藏菩薩 with 南無地藏王菩薩 at its head (vr/painting-dizang.jpg, the temple's permission;
       back office images.dizang) in a slim amber frame with a gilt fillet, hung high. Above it a valance in the wall's own
       colour: the picture light hides in it and the projection screen rolls down out of it.
     頂桌 (1.2 m), a cabinet altar in 櫸木: upturned ends, three drawers with brass rings, two panelled doors, a recessed
       plinth. On it, left to right as you face it: 伽藍, a brass oil lamp with a glass chimney, the long 臥香爐 (a stick laid
       in the ash under a pierced lid, burning from the far end), a brass oil lamp, 韋馱 — the two guardians in gilt wood.
     a 花几 each side, as high as the altar, each with a pale celadon vase and flowers after the season, the two alike.
     八仙桌 (1.05 m) before it, waisted, hoof feet, cloud-head aprons; on it only a low stand with three cups of water.
     One 拜墊 on the plain floor. For 共修 eight more come out either side (HOUSE.gx).
     An antique bronze chandelier, eight candle arms, on the axis toward the door; the projector in a wooden box under the
     ridge, lowered with the screen. A brass panel on the front wall (by the right-hand window): 布幕, 投影, 共修.
   Floor: plain ochre square tiles. Shared: HOUSE.inc (the stick; minutes in the back office, ft.incMin), HOUSE.gx (共修);
   the screen and what is projected go round on their own channel (k:'ftp'), as the classroom's do.
   Staff (back office plan.chun, plan.shui): 阿春 供水, 點佛燈 (the oil lamps), 收佛燈; 水生 供花. Texts: npc ft.*, texts
   ftpaint, ftweituo, ftqielan. */
SEAT_KIND.baidian={eye:.95,pitch:.28,front:true,sink:-.75,fz:.04,get label(){ return NT('ft.seat',0); },get hello(){ return NT('ft.hello',0); },status:()=>NT('ft.status',0)};
const ZT={X0:-13.8,X1:-5.8,Z0:4.68,Z1:14.92,ZC:9.8};
window.__ZT=ZT; window.__inZT=p=>p.x>-13.8&&p.x<-5.8&&p.z>4.68&&p.z<14.92;
{ const {X0,X1,Z0,Z1,ZC}=ZT;
  /* ---------- helpers ---------- */
  const mat=(c,r=.6,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:r},o));
  const G=(x,y,z,ry=0,par=scene)=>{ const g=new THREE.Group(); g.position.set(x,y,z); g.rotation.y=ry; par.add(g); return g; };
  const B=(w,h,d,m,x,y,z,par=scene)=>box(w,h,d,m,x,y,z,par);
  const Cy=(r1,r2,h,m,x,y,z,par=scene,seg=20)=>{ const o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,seg),m); o.position.set(x,y,z); par.add(o); return o; };
  const Lt=(pts,m,x,y,z,par=scene,seg=28)=>{ const o=lathe(pts,m,seg); o.position.set(x,y,z); par.add(o); return o; };
  const Sp=(r,m,x,y,z,par=scene,ws=12,hs=9)=>{ const o=new THREE.Mesh(new THREE.SphereGeometry(r,ws,hs),m); o.position.set(x,y,z); par.add(o); return o; };
  const tube=(pts,r,m,par=scene,seg=24,rs=6,r1)=>{ const c=new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))); const geo=new THREE.TubeGeometry(c,seg,r,rs,false);
    if(r1!=null){ const p=geo.attributes.position, n=(rs+1); for(let i=0;i<=seg;i++){ const k=(r+(r1-r)*i/seg)/r, cp=c.getPointAt(i/seg); for(let j=0;j<n;j++){ const v=i*n+j; p.setXYZ(v,cp.x+(p.getX(v)-cp.x)*k,cp.y+(p.getY(v)-cp.y)*k,cp.z+(p.getZ(v)-cp.z)*k); } } geo.computeVertexNormals(); }
    const o=new THREE.Mesh(geo,m); par.add(o); return o; };
  const shp=f=>{ const s=new THREE.Shape(); f(s); return s; };
  const ext=(s,depth,m,par=scene,bev=0)=>{ const g=new THREE.ExtrudeGeometry(s,{depth,bevelEnabled:bev>0,bevelThickness:bev,bevelSize:bev*.9,bevelSegments:2,curveSegments:14}); g.translate(0,0,-depth/2); const o=new THREE.Mesh(g,m); par.add(o); return o; };
  const tex=(w,h,draw,rx=1,ry=1)=>{ const t=textCanvas(w,h,draw); t.wrapS=t.wrapT=THREE.RepeatWrapping; t.repeat.set(rx,ry); return t; };
  const R=(()=>{ let s=4242; return ()=>((s=s*16807%2147483647)/2147483647); })();
  const tag=(root,k)=>{ const u={type:'fotang',k,aim:()=>NT('ft.aim.'+k,0)}; root.traverse(o=>{ if(o.isMesh){ o.userData=u; pickables.push(o); } }); return root; };
  const plane=(w,h,m,x,y,z,ry=0,rx=0,par=scene)=>{ const o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),m); o.position.set(x,y,z); o.rotation.order='YXZ'; o.rotation.y=ry; o.rotation.x=rx; par.add(o); return o; };
  const lv=()=>Number(lightLevel.value)/100;
  const roof=x=>3.39+2.7*Math.pow(1-Math.min(1,Math.abs(x+9.8)/5.62),1.26);
  const OFF={polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2};

  /* ---------- materials ---------- */
  const KY=woodPair('#8a5632','58,26,8',.36), ky=KY.H, kyV=KY.V;                     // 櫸木: amber under clear lacquer
  const rose=mat(0x2c1610,.35);                                                     // 紫檀, the roller ends
  const bronze=mat(0x6e5434,.38,{metalness:.72}), brass=mat(0xc4a05a,.26,{metalness:.85}), brassD=mat(0x8f7038,.4,{metalness:.75});
  const ivory=mat(0xf1e8d4,.55), porcelain=new THREE.MeshPhysicalMaterial({color:0xf4f1ea,roughness:.18,clearcoat:.8,clearcoatRoughness:.1});
  const water=new THREE.MeshStandardMaterial({color:0x3a4446,roughness:.05,metalness:.25,transparent:true,opacity:.85});
  const flameM=new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0}); ZL_LIVE.push(flameM);

  /* ---------- floor: plain ochre square tiles (40 cm) ---------- */
  { const t=tex(512,512,(c,w,h)=>{ const s=256;
      for(let i=0;i<2;i++) for(let j=0;j<2;j++){ const x0=i*s, y0=j*s; c.fillStyle=shade('#9a5c3c',(R()-.5)*.07); c.fillRect(x0,y0,s,s);
        for(let k=0;k<14;k++){ const x=x0+R()*s, y=y0+R()*s, r=20+R()*70, g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,R()<.5?'rgba(70,30,14,.07)':'rgba(200,140,100,.06)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r); } }
      c.fillStyle='#5b3423'; for(let k=0;k<=2;k++){ c.fillRect(k*s-2,0,4,h); c.fillRect(0,k*s-2,w,4); }
      speck(c,w,h,3000,['#6b3a25','#c48a66'],.2); },(X1-X0)/.8,(Z1-Z0)/.8);
    const fl=plane(X1-X0,Z1-Z0,new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.55},OFF)),(X0+X1)/2,.002,(Z0+Z1)/2,0,-Math.PI/2); fl.receiveShadow=true; fl.userData={type:'floor'}; pickables.push(fl); }

  /* ---------- the back wall: warm lime plaster (淡米黃) above the brick dado, a thin wooden cap between ---------- */
  const PLASTER=0xecdcbc;
  { const H0=.926, H=roof(X0+.05)-.02-H0, L=Z1-Z0, t=textCanvas(1536,420,(c,w,h)=>{ c.fillStyle='#f2deb6'; c.fillRect(0,0,w,h);
      for(let i=0;i<240;i++){ const x=R()*w, y=R()*h, Lr=90+R()*200, a=(R()-.5)*.9; c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=R()<.5?'rgba(255,248,230,.035)':'rgba(170,130,80,.025)'; c.beginPath(); c.ellipse(0,0,Lr,10+R()*22,0,0,7); c.fill(); c.restore(); }
      speck(c,w,h,4000,['#d6c4a0','#fff8ea'],.15); });
    plane(L,H,new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.95},OFF)),X0+.004,H0+H/2,(Z0+Z1)/2,Math.PI/2);
    B(.03,.026,L,ky,X0+.015,.913,(Z0+Z1)/2); }

  /* ---------- the picture, framed: the original, 南無地藏王菩薩 at its head; a slim amber frame with a fine gilt fillet ---------- */
  const SC={ph:1.7,bot:1.4,x:X0+.006};
  { SC.pw=SC.ph*1013/1600; const ptex=vrTex('dizang','painting-dizang.jpg',1013/1600); ptex.colorSpace=THREE.SRGBColorSpace; ptex.anisotropy=MAXANI;
    const pm=new THREE.MeshStandardMaterial({map:ptex,emissiveMap:ptex,emissive:0xffffff,emissiveIntensity:.05,roughness:.8}); ZL_LIVE.push(pm); SC.pm=pm;
    const fw=.055, fd=.045, cy=SC.bot+SC.ph/2, g=G(SC.x,cy,ZC,Math.PI/2);
    B(SC.pw+.02,SC.ph+.02,.01,mat(0x2a2018,.8),0,0,.005,g);
    plane(SC.pw,SC.ph,pm,0,0,.012,0,0,g);
    const gilt=mat(0xc9a35a,.3,{metalness:.7});
    for(const s2 of [-1,1]){ B(SC.pw+2*fw,fw,fd,ky,0,s2*(SC.ph/2+fw/2),fd/2,g); B(fw,SC.ph,fd,ky,s2*(SC.pw/2+fw/2),0,fd/2,g);
      B(SC.pw+.012,.006,.008,gilt,0,s2*(SC.ph/2+.003),.014,g); B(.006,SC.ph+.012,.008,gilt,s2*(SC.pw/2+.003),0,.014,g); }
    SC.top=SC.bot+SC.ph+fw; tag(g,'paint'); }
  // above it, a valance in the wall's own colour: the screen rolls down out of it, the picture light hides in it
  const VAL={top:3.58,bot:3.42,d:.2,w:2.1};
  { const g=G(X0,0,ZC,Math.PI/2), pr=shp(q=>{ const d=VAL.d, h=VAL.top-VAL.bot; q.moveTo(0,0); q.lineTo(d-.03,0); q.lineTo(d-.03,.03); q.lineTo(d,.05); q.lineTo(d,h-.05); q.quadraticCurveTo(d+.02,h-.03,d+.025,h); q.lineTo(0,h); q.closePath(); });
    const o=new THREE.Mesh(new THREE.ExtrudeGeometry(pr,{depth:VAL.w,bevelEnabled:false}),ky); o.geometry.translate(0,0,-VAL.w/2); o.rotation.y=-Math.PI/2; o.position.set(0,VAL.bot,0); g.add(o);
    B(.004,.008,1.9,brassD,X0+VAL.d-.045,VAL.bot+.003,ZC); }

  /* ---------- 頂桌: a cabinet altar (1.2 m): upturned ends, three drawers, two doors, a recessed plinth ---------- */
  const DT={L:2.4,D:.55,H:1.2,x:X0+.03+.275}, TOP=DT.H, TX=DT.x+.04;
  { const {L,D,H}=DT, g=G(DT.x,0,ZC,Math.PI/2), Th=.05, bodyL=L-.16, dr=.17, pl=.09, ring=mat(0xc4a05a,.28,{metalness:.85});
    { const s=shp(s=>{ s.moveTo(-L/2,-Th/2); s.lineTo(L/2,-Th/2); s.lineTo(L/2,Th/2); s.lineTo(-L/2,Th/2); s.closePath(); }); const o=ext(s,D,ky,g,.008); o.position.y=H-Th/2; o.castShadow=true; }
    for(const sx of [-1,1]){ const s=shp(s=>{ s.moveTo(0,0); s.lineTo(.15,0); s.quadraticCurveTo(.185,.028,.19,.07); s.quadraticCurveTo(.11,.025,0,.018); s.closePath(); });
      const o=ext(s,D-.02,ky,g,.003); o.position.set(sx*(L/2-.15),H-.002,0); if(sx<0) o.scale.x=-1; }
    // the body under the top, set back a little
    const fz=D/2-.035, bh=H-Th-pl;
    B(bodyL,bh,D-.08,kyV,0,pl+bh/2,-.01,g).castShadow=true;
    B(bodyL-.06,pl,D-.16,mat(0x3a2414,.6),0,pl/2,-.02,g);                                               // the recessed plinth
    B(bodyL+.02,.025,D-.06,ky,0,pl+.0125,-.005,g);                                                       // its top moulding
    // the drawers: a wider one in the middle; rails between, a small brass ring on each
    const dw=[.62,.82,.62], gap=(bodyL-dw.reduce((a,b)=>a+b,0))/4; let zx=-bodyL/2+gap;
    const yD=H-Th-dr/2-.01;
    for(const w of dw){ const cx=zx+w/2; B(w,dr-.03,.018,ky,cx,yD,fz,g);
      const r=new THREE.Mesh(new THREE.TorusGeometry(.018,.003,6,16),ring); r.position.set(cx,yD-.01,fz+.014); g.add(r); Cy(.008,.008,.008,ring,cx,yD+.008,fz+.012,g,10).rotation.x=Math.PI/2; zx+=w+gap; }
    B(bodyL,.012,.02,ky,0,H-Th-dr-.015,fz,g);
    // two doors with plain raised panels, a brass pull at the meeting edge
    const dh=H-Th-dr-.03-pl-.04, dy=pl+.03+dh/2, dW=(bodyL-.12)/2;
    for(const sx of [-1,1]){ const cx=sx*(dW/2+.02); B(dW,dh,.02,ky,cx,dy,fz,g);
      for(const [w,h,x,y] of [[dW-.1,.022,0,dh/2-.05-.011],[dW-.1,.022,0,-dh/2+.05+.011],[.022,dh-.1,dW/2-.05-.011,0],[.022,dh-.1,-dW/2+.05+.011,0]]) B(w,h,.01,ky,cx+x,dy+y,fz+.015,g);
      B(dW-.144,dh-.144,.008,kyV,cx,dy,fz+.013,g);
      Cy(.006,.006,.07,ring,sx*.05,dy+.02,fz+.02,g,8); }
    for(const sx of [-1,1]){ B(.02,bh,D-.08,ky,sx*(bodyL/2+.01),pl+bh/2,-.01,g); }
    tag(g,'cab');
    OBST.push({x0:DT.x-D/2,x1:DT.x+D/2,z0:ZC-L/2,z1:ZC+L/2}); }

  /* ---------- small tables after one pattern: a waisted top, square legs ending in an inward hoof, cloud-head aprons ---------- */
  function waisted(T,{shelf=false}={}){ const {L,D,H}=T, g=G(T.x,0,T.z,Math.PI/2), Th=.04, leg=T.leg||.055, wa=.03, ins=.02;
    B(L,Th,D,ky,0,H-Th/2,0,g).castShadow=true;
    B(L-.05,wa,D-.05,mat(0x3a2414,.55),0,H-Th-wa/2,0,g);                                                // 束腰
    B(L-.02,.012,D-.02,ky,0,H-Th-wa-.006,0,g);
    const ap=H-Th-wa-.012, aph=Math.min(.07,L*.12);
    for(const sx of [-1,1]) for(const sz of [-1,1]){ const x=sx*(L/2-ins-leg/2), z=sz*(D/2-ins-leg/2), lh=ap-.05; B(leg,lh,leg,kyV,x,.05+lh/2,z,g).castShadow=true;
      const f=shp(q=>{ q.moveTo(-leg/2,.05); q.lineTo(leg/2,.05); q.lineTo(leg/2,.016); q.quadraticCurveTo(leg/2,0,leg/2-.012,0); q.lineTo(-leg/2-.018,0); q.quadraticCurveTo(-leg/2-.018,.025,-leg/2,.05); q.closePath(); });
      const e=ext(f,leg,kyV,g); e.position.set(x,0,z); if(sx<0) e.scale.x=-1;
      const f2=ext(f,leg,kyV,g); f2.rotation.y=Math.PI/2; f2.position.set(x,0,z); if(sz>0) f2.scale.x=-1; }
    for(const [len,rot,off] of [[L,0,D],[D,Math.PI/2,L]]) for(const s of [-1,1]){ const a=B(len-2*ins-2*leg,aph,.018,ky,0,ap-aph/2,0,g); if(rot){ a.rotation.y=rot; a.position.x=s*(off/2-ins-leg/2); } else a.position.z=s*(off/2-ins-leg/2);
      for(const e of [-1,1]){ const sh=shp(q=>{ const w=Math.min(.12,len*.14); q.moveTo(0,0); q.lineTo(w,0); q.quadraticCurveTo(w*.6,-.012,w*.45,-.035); q.quadraticCurveTo(w*.3,-.06,w*.15,-.05); q.quadraticCurveTo(.01,-.06,0,-.085); q.closePath(); });
        const o=ext(sh,.016,ky,g); const along=e*(len/2-ins-leg); if(rot){ o.rotation.y=Math.PI/2; o.position.set(s*(off/2-ins-leg/2),ap-aph,along); if(e<0) o.scale.x=-1; } else { o.position.set(along,ap-aph,s*(off/2-ins-leg/2)); if(e>0) o.scale.x=-1; } } }
    const sy=shelf?.22:.16;
    for(const [len,isZ] of [[L,0],[D,1]]) for(const s of [-1,1]){ const b=B(isZ?.024:len-2*ins-leg,.024,isZ?len-2*ins-leg:.024,ky,isZ?s*(L/2-ins-leg/2):0,sy,isZ?0:s*(D/2-ins-leg/2),g); }
    if(shelf) B(L-2*ins-leg,.016,D-2*ins-leg,ky,0,sy+.02,0,g);
    OBST.push({x0:T.x-D/2,x1:T.x+D/2,z0:T.z-L/2,z1:T.z+L/2}); return g; }
  // 八仙桌 before the altar, and a 花几 each side of it, as high as the altar
  const GZ={L:.95,D:.95,H:1.05,leg:.065,x:DT.x+DT.D/2+.15+.475,z:ZC}; waisted(GZ);
  const HJ=[-1,1].map(s=>({L:.36,D:.36,H:DT.H,leg:.045,x:DT.x,z:ZC+s*(DT.L/2+.1+.18)})); for(const h of HJ) waisted(h,{shelf:true});

  /* ---------- 拜墊 (one; eight more for 共修) ---------- */
  const BAI={x:GZ.x+GZ.D/2+.6,z:ZC,sis:[]};
  const damT=tex(256,256,(c,w,h)=>{ c.fillStyle='#6b2a22'; c.fillRect(0,0,w,h); c.strokeStyle='rgba(30,8,6,.32)'; c.lineWidth=3;
    for(let y=0;y<=h;y+=64) for(let x=0;x<=w;x+=64){ const ox=(y/64)%2?32:0; c.save(); c.translate(x+ox,y); for(let a=0;a<4;a++){ c.rotate(Math.PI/2); c.beginPath(); c.ellipse(0,-12,6,11,0,0,7); c.stroke(); } c.restore(); }
    for(let i=0;i<1500;i++){ c.fillStyle=R()<.5?'rgba(255,200,180,.04)':'rgba(0,0,0,.06)'; c.fillRect(R()*w,R()*h,1,1); } },2,2);
  const vel=new THREE.MeshPhysicalMaterial({map:damT,roughness:.8,sheen:1,sheenRoughness:.5,sheenColor:new THREE.Color(0xc88a7e)}), pip=mat(0x3e1512,.7);
  const cushGeo=new THREE.BoxGeometry(.58,.1,.58,6,2,6); { const p=cushGeo.attributes.position; for(let i=0;i<p.count;i++){ const x=p.getX(i), y=p.getY(i), z=p.getZ(i); if(y>0){ const k=(1-Math.pow(Math.abs(x)/.29,4))*(1-Math.pow(Math.abs(z)/.29,4)); p.setY(i,y+.025*k); } } cushGeo.computeVertexNormals(); }
  function cushion(x,z,ap){ const g=G(x,0,z); const c=new THREE.Mesh(cushGeo,vel); c.position.y=.06; c.castShadow=true; g.add(c);
    for(const y of [.012,.112]) for(const [w,d,px,pz] of [[.6,.014,0,.29],[.6,.014,0,-.29],[.014,.6,.29,0],[.014,.6,-.29,0]]) Cy(.008,.008,Math.max(w,d),pip,px,y,pz,g,6).rotation.set(w>d?0:Math.PI/2,0,w>d?Math.PI/2:0);
    const si=addSeat(x,z,Math.PI/2,'baidian',NT('ft.seat',0)); SEATS[si].ap=ap; const u={type:'seat',si,aim:()=>NT('ft.aim.bai',0)}; g.traverse(o=>{ if(o.isMesh){ o.userData=u; pickables.push(o); } }); BAI.sis.push(si); return {g,si}; }
  BAI.si=cushion(BAI.x,BAI.z,{x:BAI.x+.7,z:ZC}).si;
  const GX=[]; for(const rx of [BAI.x+1.05,BAI.x+2.05]) for(const dz of [-1.75,-.95,.95,1.75]){ const c=cushion(rx,ZC+dz,{x:rx+.62,z:ZC+dz}); c.g.position.y=-9; ZL_DYN.push(c.g); GX.push(c); }

  /* ---------- on the 頂桌: 伽藍, a brass oil lamp, the long 臥香爐, a brass oil lamp, 韋馱 ---------- */
  const CANDLE={on:0,k:0,lights:[],flames:[]};
  const glassM=new THREE.MeshPhysicalMaterial({color:0xf4f1ea,transparent:true,opacity:.28,roughness:.05,metalness:0,depthWrite:false,side:THREE.DoubleSide});
  for(const dz of [-.5,.5]){ const z=ZC+dz, g=G(TX,TOP,z);
    Lt([[0,0],[.058,0],[.06,.008],[.05,.016],[.026,.026],[.016,.05],[.022,.06],[.016,.07],[.03,.075],[.05,.088],[.054,.1],[.046,.112],[.022,.118],[.026,.126],[.03,.13],[0,.13]],brass,0,0,0,g,32);   // foot, stem, the oil font, the collar
    Lt([[.024,.13],[.03,.15],[.038,.18],[.036,.21],[.024,.245],[.02,.27],[.021,.28]],glassM,0,0,0,g,24);                                                               // the glass chimney
    Cy(.0025,.0025,.016,mat(0xefe6d4,.9),0,.14,0,g,6);
    const fl=Sp(.0075,flameM,0,.158,0,g,8,6); fl.scale.y=2.2; ZL_DYN.push(fl); CANDLE.flames.push(fl);
    tag(g,'lamp');
    const L=new THREE.PointLight(0xffc98c,0,3.2,1.7); L.position.set(TX+.05,TOP+.2,z); scene.add(L); L.userData.lbl='油燈'; CANDLE.lights.push(L); }
  // the 臥香爐: long and low, bronze, on four feet, a pierced lid; a long stick lies in the ash, burning from the far end
  const INC={len:.45};
  { const g=G(TX,TOP,ZC), L=.5, D=.12, H=.075;
    B(D+.04,.012,L+.04,KY.H,0,.006,0,g); for(const sx of [-1,1]) for(const sz of [-1,1]) B(.018,.01,.018,KY.H,sx*(D/2),-.003,sz*(L/2),g);
    for(const sx of [-1,1]) for(const sz of [-1,1]) Cy(.008,.012,.02,bronze,sx*(D/2-.02),.022,sz*(L/2-.03),g,8);
    B(D,H,L,bronze,0,.032+H/2,0,g).castShadow=true;
    B(D+.012,.008,L+.012,bronze,0,.032+H+.004,0,g);
    const lidT=textCanvas(384,96,(c,w,h)=>{ c.fillStyle='#5e4628'; c.fillRect(0,0,w,h); c.fillStyle='#120a06';
      for(let i=0;i<13;i++){ const x=20+i*27.5; c.beginPath(); c.arc(x,h*.42,6,Math.PI,0); c.arc(x+7,h*.42,4,Math.PI,0); c.fill(); c.beginPath(); c.arc(x+3,h*.68,3.5,0,7); c.fill(); }
      c.strokeStyle='rgba(220,180,110,.35)'; c.lineWidth=3; c.strokeRect(6,6,w-12,h-12); });
    const lid=new THREE.Mesh(new THREE.PlaneGeometry(L,D),new THREE.MeshStandardMaterial({map:lidT,metalness:.6,roughness:.45})); lid.rotation.set(-Math.PI/2,0,Math.PI/2); lid.position.y=.032+H+.0085; g.add(lid);
    for(const s2 of [-1,1]) Sp(.01,brass,0,.032+H+.014,s2*.12,g,10,8);
    tag(g,'inc');
    INC.y=.032+H+.01;
    INC.glowM=new THREE.MeshBasicMaterial({color:0xff7a2a,transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthWrite:false}); ZL_LIVE.push(INC.glowM);
    INC.glow=new THREE.Mesh(new THREE.CircleGeometry(.012,12),INC.glowM); INC.glow.rotation.x=-Math.PI/2; INC.glow.position.y=INC.y+.001; g.add(INC.glow); ZL_DYN.push(INC.glow);
    INC.smoke=[]; for(let i=0;i<16;i++){ const sp=new THREE.Sprite(steamMatBase.clone()); sp.material.color.setHex(0xc9ced6); sp.material.opacity=0; g.add(sp); INC.smoke.push({sp,t:i/16}); ZL_DYN.push(sp); } }
  // the two guardians, gilt wood, on small plinths: 伽藍 on the left as you face the picture (+z), 韋馱 on the right (−z)
  { const gilt=new THREE.MeshStandardMaterial({color:0xc89a4a,metalness:.62,roughness:.34,emissive:0x2a1a06,emissiveIntensity:.35}), giltD=mat(0x8a6428,.42,{metalness:.6}); ZL_LIVE.push(gilt);
    const figure=(z,kind)=>{ const g=G(TX+.02,TOP,z,Math.PI/2); g.scale.setScalar(1.2);                                         // local +z faces the room
      B(.15,.05,.12,ky,0,.025,0,g); B(.16,.008,.13,giltD,0,.05,0,g);
      const b=.054, robe=kind==='q'?.064:.056;
      Lt([[0,0],[robe,0],[robe-.004,.02],[.05,.09],[.044,.16],[.042,.17],[0,.17]],gilt,0,b,0,g,24);   // the robe
      Lt([[0,0],[.043,0],[.046,.05],[.054,.09],[.05,.105],[.026,.115],[.014,.12],[0,.12]],gilt,0,b+.17,0,g,24);   // the body to the neck
      const hd=Sp(.027,gilt,0,b+.315,.004,g,16,12); hd.scale.set(.95,1.08,.95);
      for(const sx of [-1,1]) tube([[sx*.05,b+.25,0],[sx*.058,b+.2,.016],[sx*.03,b+.17,.042],[sx*.008,b+.18,.05]],.012,gilt,g,12,8,.009);   // arms to the joined hands
      Sp(.014,gilt,0,b+.185,.052,g,10,8);
      const belt=new THREE.Mesh(new THREE.TorusGeometry(.046,.005,6,24),giltD); belt.rotation.x=Math.PI/2; belt.position.y=b+.17; g.add(belt);
      if(kind==='w'){   // 韋馱: armour bands, a phoenix-wing helmet, the 杵 held across the arms, a flowing scarf
        for(const y of [.21,.24]){ const r=new THREE.Mesh(new THREE.TorusGeometry(.05,.004,6,24),giltD); r.rotation.x=Math.PI/2; r.position.y=b+y; g.add(r); }
        Lt([[0,0],[.031,0],[.03,.02],[.018,.036],[.006,.046],[0,.05]],gilt,0,b+.322,0,g,16); Sp(.006,gilt,0,b+.376,0,g,8,6);
        for(const sx of [-1,1]){ const w=shp(q=>{ q.moveTo(0,0); q.quadraticCurveTo(.014,.006,.022,.022); q.quadraticCurveTo(.012,.018,0,.012); q.closePath(); }); const o=new THREE.Mesh(new THREE.ShapeGeometry(w,6),new THREE.MeshStandardMaterial({color:0xc89a4a,metalness:.6,roughness:.35,side:THREE.DoubleSide})); o.position.set(sx*.026,b+.33,0); if(sx<0) o.scale.x=-1; g.add(o); }
        const pz=Cy(.005,.005,.15,giltD,0,b+.196,.062,g,8); pz.rotation.z=Math.PI/2; for(const sx of [-1,1]) Sp(.01,gilt,sx*.078,b+.196,.062,g,8,6);
        }
      else {   // 伽藍: a soft cap with a back flap, the long beard, a broad sash
        const cap=Sp(.031,gilt,0,b+.322,-.002,g,16,10,); cap.scale.set(1,.75,1.05); B(.05,.04,.008,gilt,0,b+.3,-.03,g);
        const bd=Cy(.016,.002,.075,giltD,0,b+.27,.024,g,10); bd.rotation.x=.18;
        const sash=new THREE.Mesh(new THREE.TorusGeometry(.05,.008,6,24),giltD); sash.rotation.x=Math.PI/2+.25; sash.position.set(0,b+.22,.002); g.add(sash); }
      tag(g,kind==='w'?'wt':'ql'); };
    figure(ZC+.98,'q'); figure(ZC-.98,'w'); }

  /* ---------- on each 花几: a pale celadon vase, flowers after the season, the two alike ---------- */
  const SEASON=(()=>{ const m=+taipeiNow().day.slice(5,7); return m===12||m<=2?0:m<=5?1:m<=8?2:3; })();
  { const cel=new THREE.MeshPhysicalMaterial({color:0x9fbea8,roughness:.2,clearcoat:.7,clearcoatRoughness:.15}), green=mat(0x3f5a2c,.7), leafG=mat(0x2f4a24,.45,{side:THREE.DoubleSide});
    const at=(pts,t)=>new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))).getPointAt(t);
    const petals=(par,p,r,col,n,cen,cup=.45)=>{ const f=new THREE.Group(); f.position.set(...p); par.add(f); const pm=mat(col,.6,{side:THREE.DoubleSide});
      for(let i=0;i<n;i++){ const a=i*Math.PI*2/n, pt=new THREE.Mesh(new THREE.CircleGeometry(r,8),pm); pt.scale.set(.45,1,1); pt.position.set(Math.cos(a)*r*.8,0,Math.sin(a)*r*.8); pt.rotation.order='YXZ'; pt.rotation.y=-a+Math.PI/2; pt.rotation.x=-Math.PI/2+cup; f.add(pt); }
      Sp(r*.3,mat(cen,.6),0,.003,0,f,8,6); return f; };
    for(const h of HJ){ const g=G(h.x,h.H,h.z);
      Lt([[0,0],[.045,0],[.05,.012],[.07,.05],[.082,.1],[.078,.14],[.058,.18],[.034,.215],[.028,.25],[.03,.28],[.038,.3],[.034,.302],[.024,.284],[0,.284]],cel,0,0,0,g,40);
      const top=.3, R0=[0,top,0];
      if(SEASON===0){   // 冬: 白菊 and a sprig of pine
        for(const [dx,dz,hh] of [[0,0,.42],[.07,.04,.34],[-.07,.04,.34],[.04,-.06,.3],[-.04,-.06,.3]]){ const tip=[dx,top+hh,dz]; tube([R0,[dx*.4,top+hh*.5,dz*.4],tip],.003,green,g,10,5); petals(g,tip,.034,0xf6f2e8,16,0xe8c860,.25); petals(g,[tip[0],tip[1]+.006,tip[2]],.022,0xfbf8f0,12,0xe8c860,.6); petals(g,[tip[0],tip[1]+.01,tip[2]],.012,0xfffcf4,8,0xe8c860,.9); }
        for(const sx of [-1,1]){ const pts=[R0,[sx*.06,top+.12,.02],[sx*.14,top+.2,.04]]; tube(pts,.004,mat(0x4a3424,.8),g,10,5);
          for(let i=0;i<14;i++){ const p=at(pts,.35+i*.045); const n=Cy(.0006,.004,.05,mat(0x2c4a2a,.6),p.x,p.y,p.z,g,4); n.rotation.set((R()-.5)*1.6,R()*6,(R()-.5)*1.6); } } }
      else if(SEASON===1){   // 春: 桃花
        for(const sx of [-1,0,1]){ const pts=[R0,[sx*.05,top+.18,.02],[sx*.12,top+.36-Math.abs(sx)*.06,.03]]; tube(pts,.005,mat(0x4a3424,.8),g,14,5,.002);
          for(let i=0;i<8;i++){ const p=at(pts,.35+i*.08); petals(g,[p.x+(R()-.5)*.02,p.y,p.z+(R()-.5)*.02],.011,0xf2b4c2,5,0xe0a050); } } }
      else if(SEASON===2){   // 夏: 蓮
        const st=[R0,[0,top+.25,.01],[0,top+.46,.02]]; tube(st,.005,green,g,12,6); const lo=new THREE.Group(); lo.position.set(0,top+.47,.02); g.add(lo);
        const pk=mat(0xf6e2e2,.6,{side:THREE.DoubleSide}); for(let ring=0;ring<2;ring++) for(let i=0;i<7;i++){ const a=i*Math.PI*2/7+ring*.45, s=shp(s=>{ s.moveTo(0,0); s.quadraticCurveTo(.026,.04,0,.072-ring*.012); s.quadraticCurveTo(-.026,.04,0,0); }); const pt=new THREE.Mesh(new THREE.ShapeGeometry(s,8),pk); pt.rotation.order='YXZ'; pt.rotation.y=a; pt.rotation.x=-(.25+ring*.3); lo.add(pt); }
        for(const sx of [-1,1]){ tube([R0,[sx*.06,top+.15,0],[sx*.1,top+.26,0]],.004,green,g,10,5); const lf=new THREE.Mesh(new THREE.CircleGeometry(.07,20),mat(0x3d6a34,.55,{side:THREE.DoubleSide})); lf.position.set(sx*.1,top+.27,0); lf.rotation.set(-Math.PI/2+.4,0,sx*.5); g.add(lf); } }
      else {   // 秋: 桔梗 and 小菊
        for(const [dx,dz,hh] of [[0,0,.4],[.08,.03,.32],[-.08,.03,.32]]){ const tip=[dx,top+hh,dz]; tube([R0,[dx*.4,top+hh*.5,dz*.4],tip],.003,green,g,10,5); petals(g,tip,.024,0x5b4aa0,5,0xe8e0f0,.5); }
        for(const [dx,dz] of [[.05,-.06],[-.05,-.06],[0,.07]]){ const tip=[dx,top+.22,dz]; tube([R0,tip],.0025,green,g,6,4); petals(g,tip,.013,0xf0c840,12,0xb07a20,.3); } }
      for(let i=0;i<6;i++){ const a=i*1.05; const lf=new THREE.Mesh(new THREE.ShapeGeometry(shp(s=>{ s.moveTo(0,0); s.quadraticCurveTo(.014,.025,0,.06); s.quadraticCurveTo(-.014,.025,0,0); }),6),leafG); lf.position.set(Math.cos(a)*.02,top+.01,Math.sin(a)*.02); lf.rotation.order='YXZ'; lf.rotation.y=-a+Math.PI/2; lf.rotation.x=-.9; g.add(lf); }
      tag(g,'hua'); } }

  /* ---------- on the 八仙桌: a low stand with three cups of water ---------- */
  { const Tp=GZ.H, g=G(GZ.x-.05,Tp,ZC);
    const sh=shp(q=>{ const L=.27; q.moveTo(-L,0); q.lineTo(-L+.03,0); q.quadraticCurveTo(-L+.05,.04,-L+.09,.04); q.lineTo(L-.09,.04); q.quadraticCurveTo(L-.05,.04,L-.03,0); q.lineTo(L,0); q.lineTo(L,.07); q.lineTo(-L,.07); q.closePath(); });
    const st=ext(sh,.12,ky,g,.003); st.rotation.y=Math.PI/2;
    for(const dz of [-.16,0,.16]){ const c=G(0,.07,dz,0,g);
      const cup=Lt([[0,0],[.018,0],[.02,.004],[.032,.03],[.035,.045],[.032,.045],[.02,.008],[0,.008]],porcelain,0,0,0,c,24); cup.material.side=THREE.DoubleSide;
      const w=new THREE.Mesh(new THREE.CircleGeometry(.03,20),water); w.rotation.x=-Math.PI/2; w.position.y=.038; c.add(w); }
    tag(g,'water'); }

  /* ---------- the chandelier: antique bronze, eight candle arms, on the axis toward the door ---------- */
  const CH={x:-8.1,y:2.7,z:ZC};
  { const g=G(CH.x,CH.y,CH.z), top=roof(CH.x)-.02;
    Lt([[0,-.42],[.012,-.4],[.03,-.34],[.018,-.28],[.05,-.2],[.1,-.1],[.11,-.04],[.08,0],[.04,.04],[.05,.12],[.03,.2],[.045,.3],[.02,.38],[0,.4]],bronze,0,0,0,g,24);
    Sp(.02,bronze,0,-.44,0,g,10,8);
    const link=new THREE.TorusGeometry(.022,.0055,6,12), n=Math.floor((top-CH.y-.42)/.062);
    for(let i=0;i<n;i++){ const l=new THREE.Mesh(link,bronze); l.scale.y=1.5; l.position.y=.42+i*.062; l.rotation.y=i%2?Math.PI/2:0; g.add(l); }
    Lt([[0,0],[.1,0],[.1,.02],[.05,.06],[0,.07]],bronze,0,top-CH.y-.07,0,g,24);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.13,.01,8,40),bronze); ring.rotation.x=Math.PI/2; ring.position.y=-.06; g.add(ring);
    const bulb=new THREE.MeshStandardMaterial({color:0xfff2dc,emissive:0xffd29a,emissiveIntensity:1.1,roughness:.3}); CH.bulb=bulb; ZL_LIVE.push(bulb);
    for(let i=0;i<8;i++){ const a=i*Math.PI/4, cx=Math.cos(a), cz=Math.sin(a), Rr=.5;
      const arm=new THREE.CubicBezierCurve3(new THREE.Vector3(.08*cx,-.06,.08*cz),new THREE.Vector3(.25*Rr*cx,-.36,.25*Rr*cz),new THREE.Vector3(.95*Rr*cx,-.3,.95*Rr*cz),new THREE.Vector3(Rr*cx,-.04,Rr*cz));
      g.add(new THREE.Mesh(new THREE.TubeGeometry(arm,24,.011,8,false),bronze));
      const curl=new THREE.Mesh(new THREE.TorusGeometry(.03,.006,6,16,Math.PI*1.4),bronze); curl.position.set(.42*Rr*cx,-.26,.42*Rr*cz); curl.rotation.y=-a; g.add(curl);
      Lt([[0,0],[.045,0],[.05,.01],[.02,.02],[0,.02]],bronze,Rr*cx,-.045,Rr*cz,g,16);
      Cy(.014,.014,.09,ivory,Rr*cx,.02,Rr*cz,g,12);
      const b=Sp(.014,bulb,Rr*cx,.08,Rr*cz,g,10,8); b.scale.y=1.6; }
    tag(g,'chand');
    CH.L=new THREE.PointLight(0xffd8a6,0,11,1.65); CH.L.position.set(CH.x,CH.y,CH.z); CH.L.userData.lbl='吊燈'; scene.add(CH.L); }

  /* ---------- hidden in the lintel: the light on the picture ---------- */
  const PL=new THREE.PointLight(0xffe0b8,0,2.8,1.5); PL.position.set(X0+.45,VAL.bot-.06,ZC); PL.userData.lbl='畫燈'; scene.add(PL);
  // the hall's main light, hidden under the ridge over the altar: with the chandelier's, a third more per square metre than 學鳩齋
  const MAIN=new THREE.PointLight(0xffe2bc,0,11,1.65); MAIN.position.set(-11.6,3.3,ZC); MAIN.userData.lbl='主燈'; scene.add(MAIN); ZT.MAIN=MAIN;

  /* ---------- the projection screen (from the valance) and the projector (in a wooden box under the ridge) ---------- */
  const FP={down:false,k:0,has:false,page:0,total:0,src:null,busy:false,img:null};
  const SCR={w:1.84,top:VAL.bot-.02,bot:1.45,x:X0+.15};
  { const H=SCR.top-SCR.bot, g=G(SCR.x,SCR.top,ZC,Math.PI/2); SCR.g=g; ZL_DYN.push(g);
    const imgH=SCR.w*9/16, blk=H-imgH-.04;
    const cloth=mat(0xe9e6de,.9,{side:THREE.DoubleSide}), black=mat(0x151515,.9,{side:THREE.DoubleSide});
    const a=new THREE.PlaneGeometry(SCR.w,blk); a.translate(0,-blk/2,0); g.add(new THREE.Mesh(a,black));
    const b=new THREE.PlaneGeometry(SCR.w,H-blk); b.translate(0,-blk-(H-blk)/2,0); g.add(new THREE.Mesh(b,cloth));
    SCR.PCV=document.createElement('canvas'); SCR.PCV.width=1920; SCR.PCV.height=1080; SCR.px=SCR.PCV.getContext('2d'); SCR.px.fillStyle='#111'; SCR.px.fillRect(0,0,1920,1080);
    SCR.tex=new THREE.CanvasTexture(SCR.PCV); SCR.tex.colorSpace=THREE.SRGBColorSpace;
    const im=new THREE.PlaneGeometry(SCR.w-.04,imgH); im.translate(0,-blk-.02-imgH/2,0); SCR.im=new THREE.Mesh(im,new THREE.MeshBasicMaterial({map:SCR.tex,toneMapped:false})); SCR.im.position.z=.002; g.add(SCR.im);
    SCR.bar=B(.03,.03,SCR.w+.06,mat(0x2a2a2a,.5,{metalness:.4}),SCR.x,SCR.top,ZC); ZL_DYN.push(SCR.bar);
    SCR.H=H; g.scale.y=.001; g.visible=false; SCR.bar.visible=false;
    const px=-10.5, py=3.75, pg=G(px,0,ZC); ZL_DYN.push(pg);
    B(.36,.16,.46,ky,0,py,0,pg); Cy(.006,.006,roof(px)-py-.08,brassD,0,(roof(px)+py)/2,0,pg,6);
    const body=G(0,py,0,0,pg); SCR.pjBody=body; ZL_DYN.push(body);
    B(.3,.1,.36,mat(0xd8d6d0,.45),0,-.05,0,body); const lens=Cy(.035,.035,.03,mat(0x111418,.15,{metalness:.5}),-.17,-.05,0,body,16); lens.rotation.z=Math.PI/2;
    tag(pg,'proj'); }
  function fit(src,sw,sh){ const c=SCR.px; c.fillStyle='#111'; c.fillRect(0,0,1920,1080); const k=Math.min(1920/sw,1080/sh), w=sw*k, h=sh*k; c.drawImage(src,(1920-w)/2,(1080-h)/2,w,h); SCR.tex.needsUpdate=true; }
  const send=(d,to)=>{ try{ return !!(NET.bcast&&NET.bcast(Object.assign({k:'ftp'},d),to)); }catch{ return false; } };
  async function show(n){ if(!FP.src) return; n=Math.max(1,Math.min(FP.src.total,n)); FP.busy=true; refresh();
    try{ const im=await FP.src.render(n); fit(im,im.width,im.height); FP.page=n; FP.total=FP.src.total; FP.has=true; if(!FP.down) setDown(true,false);
      const c=document.createElement('canvas'); c.width=1280; c.height=720; c.getContext('2d').drawImage(SCR.PCV,0,0,1280,720); FP.img=c.toDataURL('image/jpeg',.72);
      send({o:'pj',down:FP.down,page:FP.page,total:FP.total,img:FP.img}); }
    catch(e){ toast(NT('cls.err',0)); console.warn(e); }
    FP.busy=false; refresh(); }
  function setDown(v,tell=true){ FP.down=!!v; if(tell) send({o:'pj',down:FP.down,page:FP.page,total:FP.total}); refresh(); }
  function stop(){ FP.src=null; FP.has=false; FP.img=null; FP.page=FP.total=0; SCR.px.fillStyle='#111'; SCR.px.fillRect(0,0,1920,1080); SCR.tex.needsUpdate=true; send({o:'pj',down:FP.down,page:0,total:0,img:''}); refresh(); }
  function take(d){ if('down' in d) FP.down=!!d.down; if(typeof d.img==='string'){ if(d.img){ const im=new Image(); im.onload=()=>{ fit(im,im.width,im.height); FP.has=true; refresh(); }; im.src=d.img; FP.img=d.img; } else { FP.has=false; FP.img=null; FP.src=null; SCR.px.fillStyle='#111'; SCR.px.fillRect(0,0,1920,1080); SCR.tex.needsUpdate=true; } }
    if(d.page!=null){ FP.page=d.page|0; FP.total=d.total|0; if(FP.src&&d.img) FP.src=null; } refresh(); }
  { const snapFor=new Map();
    window.__ftpHello=()=>send({o:'hi'});
    window.__ftpRecv=(d,from)=>{ if(!d||d.k!=='ftp') return;
      if(d.o==='hi'){ if(!FP.has&&!FP.down) return; const ids=[...((NET.peers&&NET.peers.keys&&NET.peers.keys())||[])].filter(i=>i!==from).concat(MY_PID).sort(), rank=Math.max(0,ids.indexOf(MY_PID));
        clearTimeout(snapFor.get(from)); snapFor.set(from,setTimeout(()=>{ snapFor.delete(from); send({o:'pj',for:from,down:FP.down,page:FP.page,total:FP.total,img:FP.img||''},from); },150+rank*450+Math.random()*150)); return; }
      if(d.o==='pj'){ if(d.for&&snapFor.has(d.for)){ clearTimeout(snapFor.get(d.for)); snapFor.delete(d.for); } if(d.for&&d.for!==MY_PID) return; take(d); } }; }
  let refs=null;
  function openProj(){ const C=window.__cls; if(!C||!C.shell) return; if(renderer.xr.isPresenting){ toast(NT('cls.vr',0)); return; }
    const {box,bar}=C.shell(NT('ft.proj',0)); C.setMode('ftproj');
    const sp=document.createElement('span'); sp.className='sp'; bar.append(sp,C.btn(NT('cls.ui',1),()=>{ refs=null; C.close(); }));
    const r1=document.createElement('div'); r1.className='row'; const fi=document.createElement('input'); fi.type='file'; fi.accept='.pdf,.pptx,image/*'; fi.hidden=true;
    const st=document.createElement('span'); st.className='note'; st.style.margin='0';
    const load=async getter=>{ st.textContent=NT('cls.loading',0); try{ const {f,name}=await getter(); FP.src=await C.loadFile(f,name); st.textContent=''; await show(1); }catch(e){ st.textContent=String(e&&e.message||NT('cls.err',0)); } };
    fi.onchange=()=>{ const f=fi.files&&fi.files[0]; fi.value=''; if(f) load(async()=>({f})); };
    const url=document.createElement('input'); url.type='text'; url.placeholder='https://…';
    const lb=C.btn(NT('cls.file',1),()=>{ const u=url.value.trim(); if(!/^https?:\/\//.test(u)) return; load(async()=>{ let r; try{ r=await fetch(u); }catch{ throw new Error(NT('cls.urlerr',0)); } if(!r.ok) throw new Error(NT('cls.urlerr',0)); const b=await r.blob(); return {f:b,name:u.split(/[?#]/)[0]}; }); });
    url.onkeydown=e=>{ if(e.key==='Enter'&&!e.isComposing) lb.click(); };
    r1.append(fi,C.btn(NT('cls.file',0),()=>fi.click()),url,lb); box.append(r1);
    const pv=document.createElement('div'); pv.className='pv'; pv.style.marginTop='8px'; const pc=document.createElement('canvas'); pc.width=960; pc.height=540; pv.append(pc); box.append(pv);
    const r2=document.createElement('div'); r2.className='row';
    const prev=C.btn(NT('cls.nav',0),()=>show(FP.page-1)), next=C.btn(NT('cls.nav',1),()=>show(FP.page+1));
    const pn=document.createElement('input'); pn.type='number'; pn.min=1; pn.style.width='4.5em'; pn.onchange=()=>show(+pn.value||1); const pt=document.createElement('span');
    const sb=C.btn('',()=>setDown(!FP.down)), off=C.btn(NT('cls.laser',1),stop);
    r2.append(prev,pn,pt,next,sb,off,st); box.append(r2);
    const note=document.createElement('div'); note.className='note'; note.textContent=NT('ft.projhint',0); box.append(note);
    refs={pc,prev,next,pn,pt,sb,off}; refresh(); }
  function refresh(){ const P=refs; if(!P||!P.pc.isConnected){ refs=null; return; } P.pc.getContext('2d').drawImage(SCR.PCV,0,0,960,540);
    const local=!!FP.src; P.prev.disabled=!local||FP.busy||FP.page<=1; P.next.disabled=!local||FP.busy||FP.page>=FP.total; P.pn.disabled=!local; P.pn.value=FP.page||''; P.pn.max=FP.total||1;
    P.pt.textContent=FP.total?'/ '+FP.total:''; P.sb.textContent=NT('cls.screen',FP.down?1:0); P.off.disabled=!FP.has; }

  /* ---------- the brass panel on the front wall: 布幕, 投影, 共修 ---------- */
  { const z=12.2, y=1.3, g=G(X1-.012,y,z,-Math.PI/2); const plate=mat(0xb8955a,.3,{metalness:.8});
    B(.2,.34,.012,plate,0,0,0,g); const labs=String(NT('ft.btn',0)||'布幕,投影,共修').split(/[,，、]/);
    ['scr','proj','gx'].forEach((k,i)=>{ const yy=.1-i*.1, bg=new THREE.Group(); g.add(bg); const b=Cy(.022,.024,.014,mat(0x2a2420,.4),-.05,yy,.012,bg,16); b.rotation.x=Math.PI/2;
      const lab=(labs[i]||'').trim(), lt=textCanvas(128,48,(c,w,h)=>{ c.fillStyle='#b8955a'; c.fillRect(0,0,w,h); c.fillStyle='#2a1e12'; c.font='30px "Noto Serif TC",serif'; c.textBaseline='middle'; c.fillText(lab,4,h/2+2); });
      plane(.09,.034,new THREE.MeshStandardMaterial({map:lt,metalness:.6,roughness:.4}),.045,yy,.0075,0,0,g);
      tag(bg,k); }); }

  /* ---------- the candles' hours: from 阿春's 點佛燈 to her 收佛燈 (back office plan.chun) ---------- */
  const lampHours=()=>{ const L=(typeof OPLAN!=='undefined'&&OPLAN.chun)||[], on=L.find(e=>e.k==='點佛燈'), off=L.find(e=>e.k==='收佛燈'); return {on:on?on.b:1075,off:off?off.b:(DAY.sleep%1440||1440)}; };
  const lampsLit=()=>{ const m=taipeiNow().min, h=lampHours(); return h.on<h.off?(m>=h.on&&m<h.off):(m>=h.on||m<h.off); };

  /* ---------- per frame ---------- */
  let lampCheck=0, bow=null, lastSeat=-1, gxK=0;
  const incDur=()=>Math.max(60,(+String(NT('ft.incMin',0)).trim()||25)*60);
  ZL_ANIM.push(dt=>{ dt=Math.min(dt||.016,.1); const t=performance.now()/1000, near=Math.hypot(ME.x-(-10),ME.z-ZC)<16||VIEW.mode==='plan', k=lv(), night=1-SKY_DAY;
    if(t>lampCheck){ lampCheck=t+5; CANDLE.on=(ZT.forceLamp!=null?ZT.forceLamp:lampsLit())?1:0; }
    CANDLE.k+=(CANDLE.on-CANDLE.k)*Math.min(1,dt*.8);
    const fl=.92+.05*Math.sin(t*7.3)+.04*Math.sin(t*12.1+1)+.02*Math.sin(t*23);
    flameM.opacity=CANDLE.k; for(const f of CANDLE.flames){ f.scale.set(1,2.2*(.9+.12*Math.sin(t*9+f.id)),1); f.position.x=.001*Math.sin(t*5+f.id); }
    for(const L of CANDLE.lights) L.intensity=1.1*CANDLE.k*fl*k;
    // the screen rolls down from the lintel; the projector comes down out of its box; the room dims a little for it
    FP.k+=Math.sign((FP.down?1:0)-FP.k)*Math.min(Math.abs((FP.down?1:0)-FP.k),dt*.5);
    const sk=FP.k; SCR.g.visible=sk>.004; SCR.g.scale.y=Math.max(.001,sk); SCR.bar.position.y=SCR.top-SCR.H*sk-.015; SCR.bar.visible=sk>.004;
    SCR.im.visible=sk>.995&&FP.has; SCR.pjBody.position.y=3.75-.35*sk;
    CH.L.intensity=38*k*(1-.4*sk); MAIN.intensity=36*k*(1-.6*sk); CH.bulb.emissiveIntensity=(.42+.2*night)*(1-.4*sk)*(window.__roomMul?window.__roomMul('H-zt'):1);
    PL.intensity=(1.3+.9*night)*k*(1-sk); SC.pm.emissiveIntensity=.04+.05*night;
    // the incense: a stick laid in the ash, burning from the far end toward the near one
    const lit=HOUSE.inc||0, el=(Date.now()-lit)/1000, dur=incDur(), burn=lit&&el>=0&&el<dur;
    INC.glow.visible=!!burn; let ez=0; if(burn){ ez=INC.len/2-INC.len*(el/dur); INC.glow.position.z=ez; INC.glowM.opacity=.55+.25*Math.sin(t*3); }
    for(const p of INC.smoke){ if(!burn||!near){ p.sp.material.opacity=0; continue; } p.t=(p.t+dt*.16)%1; const h=p.t*.75;
      p.sp.position.set(.012*Math.sin(p.t*9+t*.7)*(1+p.t*4)+.03*p.t*p.t,INC.y+.01+h,ez+.01*Math.cos(p.t*7+t*.5)*(1+p.t*3)); const s=.014+.06*p.t; p.sp.scale.set(s,s*1.8,1); p.sp.material.opacity=.6*(1-p.t)*Math.min(1,p.t*6); }
    const gxW=HOUSE.gx?1:0; if(gxW!==gxK){ gxK=gxW; for(const c of GX) c.g.position.y=gxK?0:-9; }
    if(ME.seat!==lastSeat){ lastSeat=ME.seat; if(BAI.sis.includes(ME.seat)) bow={t0:t+.8,n:3}; else if(bow){ bow=null; SEAT_KIND.baidian.eye=.95; } }
    if(bow&&BAI.sis.includes(ME.seat)){ const e=t-bow.t0, per=2.6, i=Math.floor(e/per), ph=(e%per)/per;
      if(e>=0&&i<bow.n){ const d=ph<.35?THREE.MathUtils.smootherstep(ph,0,.35):ph<.6?1:1-THREE.MathUtils.smootherstep(ph,.6,1); SEAT_KIND.baidian.eye=.95-.42*d; ME.pitch=.28-1.15*d; }
      else if(e>=0){ bow=null; SEAT_KIND.baidian.eye=.95; ME.pitch=.28; } } });
  BAI.bow=()=>{ if(BAI.sis.includes(ME.seat)&&!bow) bow={t0:performance.now()/1000,n:3}; };

  /* ---------- clicks ---------- */
  window.__fotangAct=(u)=>{ switch(u.k){
    case 'inc': { const lit=HOUSE.inc||0; if(lit&&Date.now()-lit<incDur()*1000) return toast(NT('ft.inc',1),3000); hAct({inc:Date.now()}); toast(NT('ft.inc',0),3000); try{ noiseBurst(.25,2400,3,.03); }catch{} return; }
    case 'paint': { if(BAI.sis.includes(ME.seat)) return BAI.bow(); const v=VRT.ftpaint; if(v) showText(v.title||'',vrParas(v.body)); return; }
    case 'hua': { toast(String(NT('ft.hua.t',0)).replace('{花}',NT('ft.vase.'+SEASON,0))+'　'+NT('ft.vase.'+SEASON,1),6000); return; }
    case 'water': toast(NT('ft.water',0),4000); return;
    case 'lamp': toast(NT('ft.lamp',CANDLE.on?0:1),4000); return;
    case 'wt': case 'ql': { const v=VRT[u.k==='wt'?'ftweituo':'ftqielan']; if(v) showText(v.title||'',vrParas(v.body)); return; }
    case 'cab': toast(NT('ft.cab',0),4000); return;
    case 'chand': toast(NT('ft.chand',0),4000); return;
    case 'scr': setDown(!FP.down); toast(NT('ft.scr',FP.down?0:1),2500); return;
    case 'proj': openProj(); return;
    case 'gx': { const on=!HOUSE.gx; hAct({gx:on?Date.now():0}); toast(NT('ft.gx',on?0:1),3000); return; } } };
  ACTION_TYPES.add('fotang');
  const nearAltar={x:DT.x+DT.D/2+.28,z:ZC+.9};
  TASKS.供水={spots:[{x:GZ.x,z:ZC+GZ.L/2+.3}],act:'prep',dur:60000,face:{x:GZ.x,z:ZC}};
  TASKS.點佛燈={spots:[nearAltar],act:'prep',dur:60000,face:{x:DT.x,z:ZC+.5}};
  TASKS.收佛燈=TASKS.點佛燈;
  TASKS.供花={spots:[{x:DT.x+DT.D/2+.28,z:HJ[1].z}],act:'prune',dur:60000,face:{x:HJ[1].x,z:HJ[1].z}};
  ZT.BAI=BAI; ZT.GZ=GZ; ZT.DT=DT; ZT.FP=FP; ZT.setDown=setDown; ZT.fit=fit; ZT.flower={x:DT.x+DT.D/2+.28,z:HJ[1].z}; }
// {% endraw %}
