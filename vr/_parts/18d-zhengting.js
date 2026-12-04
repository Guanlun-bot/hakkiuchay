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
  const PLASTER=0xebe3d3;
  { const H0=.926, H=roof(X0+.05)-.02-H0, L=Z1-Z0, t=textCanvas(1536,420,(c,w,h)=>{ c.fillStyle='#efe7d7'; c.fillRect(0,0,w,h);
      for(let i=0;i<240;i++){ const x=R()*w, y=R()*h, Lr=90+R()*200, a=(R()-.5)*.9; c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=R()<.5?'rgba(255,248,230,.035)':'rgba(170,130,80,.025)'; c.beginPath(); c.ellipse(0,0,Lr,10+R()*22,0,0,7); c.fill(); c.restore(); }
      speck(c,w,h,4000,['#d8cfbd','#fbf7ee'],.15); });
    plane(L,H,new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.95},OFF)),X0+.004,H0+H/2,(Z0+Z1)/2,Math.PI/2);
    B(.03,.026,L,ky,X0+.015,.913,(Z0+Z1)/2);
    // the dado: dark grey 洗石子 (washed terrazzo), small white, black and rust chips, a fine joint every 1.2 m
    const tz=tex(512,256,(c,w,h)=>{ c.fillStyle='#64625d'; c.fillRect(0,0,w,h);
      for(let i=0;i<3600;i++){ const r=.5+R()*1.8, q=R(); c.fillStyle=q<.35?'#b8b3a8':q<.75?'#3a3936':q<.85?'#7a5646':'#8f8b82'; c.beginPath(); c.ellipse(R()*w,R()*h,r,r*(.6+R()*.4),R()*3,0,7); c.fill(); }
      c.fillStyle='rgba(30,28,26,.55)'; c.fillRect(0,0,2,h); },L/1.2,1);
    plane(L,H0-.02,new THREE.MeshStandardMaterial(Object.assign({map:tz,roughness:.82},OFF)),X0+.006,(H0-.02)/2,(Z0+Z1)/2,Math.PI/2); }

  /* ---------- the picture, framed: the original, 南無地藏王菩薩 at its head; a slim amber frame with a fine gilt fillet ---------- */
  const SC={ph:1.7,bot:1.6,x:X0+.006};
  { SC.pw=SC.ph*1013/1600; const ptex=vrTex('dizang','painting-dizang.jpg',1013/1600); ptex.colorSpace=THREE.SRGBColorSpace; ptex.anisotropy=MAXANI;
    const pm=new THREE.MeshStandardMaterial({map:ptex,emissiveMap:ptex,emissive:0xffffff,emissiveIntensity:.05,roughness:.8}); ZL_LIVE.push(pm); SC.pm=pm;
    const fw=.055, fd=.045, cy=SC.bot+SC.ph/2, g=G(SC.x,cy,ZC,Math.PI/2);
    B(SC.pw+.02,SC.ph+.02,.01,mat(0x2a2018,.8),0,0,.005,g);
    plane(SC.pw,SC.ph,pm,0,0,.012,0,0,g);
    const gilt=mat(0xc9a35a,.3,{metalness:.7});
    for(const s2 of [-1,1]){ B(SC.pw+2*fw,fw,fd,ky,0,s2*(SC.ph/2+fw/2),fd/2,g); B(fw,SC.ph,fd,ky,s2*(SC.pw/2+fw/2),0,fd/2,g);
      B(SC.pw+.012,.006,.008,gilt,0,s2*(SC.ph/2+.003),.014,g); B(.006,SC.ph+.012,.008,gilt,s2*(SC.pw/2+.003),0,.014,g); }
    SC.top=SC.bot+SC.ph+fw; tag(g,'paint'); }
  // above it, the 楣板: a pierced board (法輪 and two deer; carved in a later step), its lower lip hiding the wash light;
  // the screen rolls down from behind it
  const VAL={top:3.78,bot:3.42,d:.14,w:2.5};
  { const g=G(X0+VAL.d/2,(VAL.top+VAL.bot)/2,ZC), H=VAL.top-VAL.bot, W=VAL.w;
    // the body behind the carving (dark, so the piercing reads), the moulded lip below that hides the wash light, a cap above
    B(VAL.d,H,W,mat(0x24170e,.8),-.01,0,0,g); B(VAL.d+.05,.04,W+.06,ky,.025,-H/2-.02,0,g); B(VAL.d+.03,.03,W+.04,ky,.015,H/2+.015,0,g);
    // the carving, drawn once on a canvas: a frame; in the middle a wheel of the law with eight spokes on an upturned lotus,
    // a ring of flame round it; a deer kneeling each side, its head turned up to the wheel (鹿野苑); scrolling acanthus out to
    // the ends. Wood where carved, gold leaf on the wheel and the deer, open between. One canvas gives the colour (alpha for
    // the piercing), another the gilt (metalness) and a blurred copy the relief (bump).
    const CW=2048, CH2=Math.round(CW*H/W), cx=CW/2, cy=CH2*.47, sc=CH2/300;
    const draw=(c,mode)=>{ // mode: 'col' colour, 'gilt' white where gilt, 'h' height
      const wood=mode==='col'?'#8a5632':mode==='gilt'?'#000':'#9a9a9a', gold=mode==='col'?'#c9a24a':mode==='gilt'?'#fff':'#e0e0e0';
      c.clearRect(0,0,CW,CH2); if(mode!=='col'){ c.fillStyle='#000'; c.fillRect(0,0,CW,CH2); }
      c.lineCap='round'; c.lineJoin='round';
      // frame
      c.strokeStyle=wood; c.lineWidth=14*sc; c.strokeRect(7*sc,7*sc,CW-14*sc,CH2-14*sc); c.lineWidth=4*sc; c.strokeRect(24*sc,24*sc,CW-48*sc,CH2-48*sc);
      // acanthus scrolls from each deer out to the ends
      c.strokeStyle=wood; for(const sx of [-1,1]){ const x0=cx+sx*430*sc; c.lineWidth=11*sc; c.beginPath(); c.moveTo(x0,cy+60*sc);
        for(let i=0;i<5;i++){ const xa=x0+sx*(70+i*95)*sc, up=i%2?-1:1; c.quadraticCurveTo(xa-sx*25*sc,cy+up*95*sc,xa+sx*30*sc,cy+up*30*sc); }
        c.stroke();
        for(let i=0;i<5;i++){ const xa=x0+sx*(95+i*95)*sc, up=i%2?-1:1, r=26*sc; c.lineWidth=8*sc; c.beginPath(); c.arc(xa,cy-up*38*sc,r,0,Math.PI*1.6*(sx>0?1:-1),sx<0); c.stroke();
          c.lineWidth=6*sc; c.beginPath(); c.ellipse(xa+sx*20*sc,cy+up*70*sc,22*sc,9*sc,sx*up*.7,0,7); c.stroke(); } }
      // the wheel: flame ring, rim, eight spokes, hub
      c.fillStyle=gold; c.strokeStyle=gold;
      for(let i=0;i<16;i++){ const a=i*Math.PI/8; c.beginPath(); const r0=112*sc, r1=140*sc; c.moveTo(cx+Math.cos(a-.15)*r0,cy+Math.sin(a-.15)*r0); c.quadraticCurveTo(cx+Math.cos(a)*r1*1.05,cy+Math.sin(a)*r1*1.05,cx+Math.cos(a+.17)*r0,cy+Math.sin(a+.17)*r0); c.fill(); }
      if(mode==='col'){ c.fillStyle='rgba(0,0,0,0)'; }
      c.lineWidth=16*sc; c.beginPath(); c.arc(cx,cy,92*sc,0,7); c.stroke(); c.lineWidth=5*sc; c.beginPath(); c.arc(cx,cy,74*sc,0,7); c.stroke();
      c.lineWidth=9*sc; for(let i=0;i<8;i++){ const a=i*Math.PI/4+Math.PI/8; c.beginPath(); c.moveTo(cx+Math.cos(a)*24*sc,cy+Math.sin(a)*24*sc); c.lineTo(cx+Math.cos(a)*84*sc,cy+Math.sin(a)*84*sc); c.stroke(); }
      c.fillStyle=gold; c.beginPath(); c.arc(cx,cy,26*sc,0,7); c.fill();
      // the lotus it stands on
      c.fillStyle=wood; for(let i=-3;i<=3;i++){ c.beginPath(); const px=cx+i*34*sc, py=cy+150*sc; c.moveTo(px-20*sc,py+28*sc); c.quadraticCurveTo(px-22*sc,py-6*sc,px,py-22*sc); c.quadraticCurveTo(px+22*sc,py-6*sc,px+20*sc,py+28*sc); c.fill(); }
      c.fillRect(cx-150*sc,cy+172*sc,300*sc,14*sc);
      // two deer, kneeling, facing in, heads up
      c.fillStyle=gold; for(const sx of [-1,1]){ c.save(); c.translate(cx+sx*310*sc,cy+62*sc); c.scale(-sx*sc*1.25,sc*1.25);
        c.beginPath(); c.ellipse(0,0,78,34,0,0,7); c.fill();                                   // body
        c.beginPath(); c.moveTo(-60,-6); c.quadraticCurveTo(-82,-60,-74,-112); c.lineTo(-52,-108); c.quadraticCurveTo(-52,-50,-30,-14); c.fill();   // neck
        c.beginPath(); c.ellipse(-80,-120,26,15,-.5,0,7); c.fill(); c.beginPath(); c.ellipse(-100,-104,14,8,-.3,0,7); c.fill();   // head, muzzle
        c.beginPath(); c.ellipse(-62,-142,6,16,.5,0,7); c.fill();                              // ear
        c.lineWidth=5; c.strokeStyle=gold; c.beginPath(); c.moveTo(-74,-134); c.quadraticCurveTo(-70,-175,-50,-188); c.moveTo(-71,-160); c.lineTo(-88,-178); c.moveTo(-60,-180); c.lineTo(-44,-200); c.stroke();   // antler
        c.beginPath(); c.moveTo(-40,26); c.lineTo(-74,30); c.lineTo(-74,38); c.lineTo(-20,34); c.fill(); c.beginPath(); c.moveTo(40,28); c.lineTo(84,34); c.lineTo(84,40); c.lineTo(30,38); c.fill();   // folded legs
        c.beginPath(); c.ellipse(76,-14,10,7,.6,0,7); c.fill();                                   // tail
        if(mode==='col'){ c.fillStyle='rgba(120,80,20,.5)'; for(const [x,y] of [[-20,-6],[10,4],[30,-10],[-5,14]]){ c.beginPath(); c.arc(x,y,5,0,7); c.fill(); } c.fillStyle=gold; }   // spots
        c.restore(); } };
    const mk=mode=>{ const cv=document.createElement('canvas'); cv.width=CW; cv.height=CH2; const c=cv.getContext('2d'); draw(c,mode);
      if(mode==='h'){ const b=document.createElement('canvas'); b.width=CW; b.height=CH2; const bc=b.getContext('2d'); bc.filter='blur(3px)'; bc.drawImage(cv,0,0); return b; } return cv; };
    const colC=mk('col'), gt=new THREE.CanvasTexture(mk('gilt')), ht=new THREE.CanvasTexture(mk('h')), ct=new THREE.CanvasTexture(colC); ct.colorSpace=THREE.SRGBColorSpace; ct.anisotropy=MAXANI;
    // wood grain under the carving's colour, so the carved wood is not flat paint
    { const c=colC.getContext('2d'); c.globalCompositeOperation='source-atop'; const Rr=(()=>{ let s=77; return ()=>((s=s*16807%2147483647)/2147483647); })();
      for(let i=0;i<260;i++){ const y=Rr()*CH2; c.strokeStyle=Rr()<.5?'rgba(60,30,10,.18)':'rgba(190,130,80,.12)'; c.lineWidth=1+Rr()*2; c.beginPath(); c.moveTo(0,y); for(let x=0;x<=CW;x+=64) c.lineTo(x,y+Math.sin(x/180+i)*4); c.stroke(); }
      c.globalCompositeOperation='source-over'; ct.needsUpdate=true; }
    const carve=new THREE.MeshStandardMaterial({map:ct,metalnessMap:gt,metalness:1,roughness:.42,bumpMap:ht,bumpScale:6,alphaTest:.5,side:THREE.DoubleSide});
    plane(W-.01,H-.01,carve,VAL.d/2-.004,0,0,Math.PI/2,0,g); VAL.g=g; }
  // the couplet: 上聯 on the picture's right as you face it (−z), 下聯 on its left (+z); black lacquer, lettered in a later step
  const DUI={w:.26,h:1.56,bot:1.72,dz:SC.ph*1013/1600/2+.055+.26+.12};
  // 上聯 on the picture's right as you face it (−z), 下聯 on its left (+z), mounted as the 學鳩齋's are: gold-flecked paper,
  // black 隸書 (the house's 青柳隷書), a grey-green silk mount, dark wooden rods above and below
  const duiTex=txt=>{ const c=document.createElement('canvas'); c.width=220; c.height=Math.round(220*DUI.h/DUI.w); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=MAXANI;
    const draw=()=>{ const g=c.getContext('2d'), W=c.width, Hh=c.height; g.fillStyle='#ece2c8'; g.fillRect(0,0,W,Hh);
      const Rr=(()=>{ let s0=txt.length*7+3; return ()=>((s0=s0*16807%2147483647)/2147483647); })(); for(let i=0;i<180;i++){ g.fillStyle=`rgba(196,160,72,${.25+Rr()*.45})`; const sz=1+Rr()*3.5; g.fillRect(Rr()*W,Rr()*Hh,sz,sz*.7); }
      g.fillStyle='#1f1a17'; g.textAlign='center'; g.textBaseline='middle'; const n=[...txt].length, step=Hh/(n+.3), fs=Math.min(W*.8,step*.92);
      g.font=`${fs}px Reisho,ReishoFull,"Noto Serif TC",serif`; [...txt].forEach((ch,k)=>g.fillText(ch,W/2,step*.65+k*step)); t.needsUpdate=true; };
    draw(); if(document.fonts&&document.fonts.load) document.fonts.load('40px Reisho,ReishoFull',txt).then(draw).catch(()=>{}); return t; };
  const DUIT=String(NT('ft.dui',0)||'三世如來同贊歎').trim(), DUIB=String(NT('ft.dui',1)||'十方菩薩共皈依').trim();
  for(const [s2,txt] of [[-1,DUIT],[1,DUIB]]){ const g=G(X0+.012,DUI.bot+DUI.h/2,ZC+s2*DUI.dz,Math.PI/2);
    plane(DUI.w+.1,DUI.h+.36,new THREE.MeshStandardMaterial({color:0x8a8067,roughness:.96}),0,.02,0,0,0,g);
    plane(DUI.w,DUI.h,new THREE.MeshStandardMaterial({map:duiTex(txt),roughness:.95}),0,.05,.006,0,0,g);
    for(const y of [-DUI.h/2-.14,DUI.h/2+.2]){ const r=Cy(.022,.022,DUI.w+.16,mat(0x3a2414,.5),0,y,.02,g,12); r.rotation.z=Math.PI/2; }
    tag(g,'dui'); }

  /* ---------- 頂桌: a cabinet altar (1.2 m): upturned ends, three drawers, two doors, a recessed plinth ---------- */
  const PH=0;    // (no raised platform: the altar, the 花几 and the 八仙桌 stand on the floor)
  const DT={L:2.4,D:.55,H:1.1,x:X0+.03+.275}, TOP=DT.H+PH, TX=DT.x+.04;
  { const {L,D,H}=DT, g=G(DT.x,PH,ZC,Math.PI/2), Th=.05, bodyL=L-.16, dr=.17, pl=.09, ring=mat(0xc4a05a,.28,{metalness:.85});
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
  function waisted(T,{shelf=false}={}){ const {L,D,H}=T, g=G(T.x,T.y||0,T.z,Math.PI/2), Th=.04, leg=T.leg||.055, wa=.03, ins=.02;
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
  const GZ={L:.95,D:.95,H:.85,leg:.065,x:DT.x+DT.D/2+.15+.475,z:ZC,y:PH}; waisted(GZ);
  const HJ=[-1,1].map(s=>({L:.36,D:.36,H:DT.H,leg:.045,x:DT.x,z:ZC+s*(DT.L/2+.12+.18),y:PH})); for(const h of HJ) waisted(h,{shelf:true});
  const PLAT={x0:X0,x1:GZ.x+GZ.D/2,z0:HJ[0].z-.36,z1:HJ[1].z+.36};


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
  // a pair of 佛前燈 (altar lanterns), the candle inside lit with the lamps' hours or by hand
  const bz=new THREE.MeshStandardMaterial({color:0x2a2420,roughness:.38,metalness:.55}), gld=new THREE.MeshStandardMaterial({color:0xc9a24a,roughness:.3,metalness:.85});
  const latT=textCanvas(128,192,(c,w,h)=>{ c.fillStyle='#e8a040'; c.fillRect(0,0,w,h); c.strokeStyle='#3a1c10'; c.lineWidth=6; for(let k=-h;k<w+h;k+=22){ c.beginPath(); c.moveTo(k,0); c.lineTo(k+h,h); c.stroke(); c.beginPath(); c.moveTo(k,h); c.lineTo(k+h,0); c.stroke(); }
    c.strokeStyle='#3a1c10'; c.lineWidth=10; c.strokeRect(0,0,w,h); });
  const amber=new THREE.MeshStandardMaterial({map:latT,emissiveMap:latT,emissive:0xffffff,emissiveIntensity:0,roughness:.5,side:THREE.DoubleSide}); ZL_LIVE.push(amber); CANDLE.silk=amber;
  for(const dz of [-.42,.42]){ const z=ZC+dz, g=G(TX,TOP,z,Math.PI/2);
    Lt([[0,0],[.1,0],[.1,.025],[.092,.03],[.094,.045],[.082,.05],[.088,.07],[.07,.085],[.06,.09],[.075,.1],[.06,.115],[.04,.12],[.03,.13],[0,.13]],bz,0,0,0,g,32);   // base with lotus tiers
    Cy(.074,.074,.005,gld,0,.072,0,g,32);
    Lt([[0,0],[.024,0],[.02,.02],[.038,.06],[.04,.08],[.03,.11],[.02,.12],[.03,.13],[0,.13]],bz,0,.13,0,g,24);                                                  // the baluster
    Cy(.085,.075,.025,bz,0,.272,0,g,6); Cy(.088,.088,.018,amber,0,.29,0,g,6);                                                                          // lower band (amber)
    const hb=.3, ht=.16; Cy(.075,.075,ht,amber,0,hb+ht/2,0,g,6);                                                                                   // lattice body
    for(let i=0;i<6;i++){ const a=i*Math.PI/3+Math.PI/6; Cy(.007,.007,ht+.01,bz,Math.cos(a)*.075,hb+ht/2,Math.sin(a)*.075,g,6); }
    { const e=new THREE.Mesh(new THREE.PlaneGeometry(.04,.05),gld); e.rotation.z=Math.PI/4; e.scale.set(.7,1,1); e.position.set(0,hb+ht/2,.066); g.add(e); e.rotation.order='ZXY'; }
    Cy(.09,.08,.016,bz,0,hb+ht+.008,0,g,6);
    // the roof: a low six-sided hip, the corners curling up, a bell from each, a flame on top
    const ry=hb+ht+.016; Lt([[.0,.0],[.12,0],[.11,.012],[.07,.04],[.03,.07],[.018,.09],[0,.09]],bz,0,ry,0,g,6);
    for(let i=0;i<6;i++){ const a=i*Math.PI/3+Math.PI/6, cx=Math.cos(a), sz=Math.sin(a); tube([[cx*.1,ry+.006,sz*.1],[cx*.13,ry+.004,sz*.13],[cx*.15,ry+.03,sz*.15],[cx*.14,ry+.05,sz*.14]],.006,bz,g,10,5,.003);
      Cy(.0015,.0015,.03,gld,cx*.135,ry-.015,sz*.135,g,4); Lt([[0,0],[.012,0],[.011,.006],[.007,.018],[0,.02]],gld,cx*.135,ry-.05,sz*.135,g,12); }
    const fin=Lt([[0,0],[.016,0],[.02,.02],[.014,.04],[.006,.06],[0,.075]],gld,0,ry+.09,0,g,10);
    Cy(.012,.012,.05,ivory,0,hb+.03,0,g,8);
    const fl=Sp(.009,flameM,0,hb+.075,0,g,8,6); fl.scale.y=2.2; ZL_DYN.push(fl); CANDLE.flames.push(fl);
    tag(g,'lamp');
    const L=new THREE.PointLight(0xffb870,0,3.4,1.7); L.position.set(TX+.08,TOP+.4,z); scene.add(L); L.userData.lbl='佛前燈'; CANDLE.lights.push(L); }
  // the 臥香爐: long and low, bronze, on four feet, a pierced lid; a long stick lies in the ash, burning from the far end
  const INC={len:.55};
  { const g=G(GZ.x+.05,GZ.H+PH,ZC), L=.6, D=.12, H=.05;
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
    INC.stickM=mat(0x8a5a3a,.8); INC.stick=Cy(.0028,.0028,1,INC.stickM,0,INC.y,0,g,6); INC.stick.rotation.x=Math.PI/2; INC.stick.visible=false; ZL_DYN.push(INC.stick);
    INC.smoke=[]; for(let i=0;i<16;i++){ const sp=new THREE.Sprite(steamMatBase.clone()); sp.material.color.setHex(0xc9ced6); sp.material.opacity=0; g.add(sp); INC.smoke.push({sp,t:i/16}); ZL_DYN.push(sp); } }
  CANDLE.wall=[];
  // a pair of 高腳果盤 at the altar's ends: dark red lacquer, the fruit of the month heaped in three tiers
  const FRUIT=[[0xe8862a,'椪柑'],[0xe8862a,'椪柑'],[0xb8323a,'蓮霧'],[0xe8a83a,'枇杷'],[0xf0b8a0,'桃'],[0xd8a030,'鳳梨'],[0xa07a48,'龍眼'],[0xa07a48,'龍眼'],[0xe8d870,'柚'],[0xe07020,'柿'],[0xe8862a,'椪柑'],[0xe8862a,'椪柑']];
  { const lac=mat(0x8e2f25,.35), mo=+taipeiNow().day.slice(5,7)-1, [col]=FRUIT[mo], fm=mat(col,.45);
    for(const dz of [-.88,.88]){ const g=G(TX,TOP,ZC+dz);
      Lt([[0,0],[.09,0],[.09,.012],[.04,.03],[.03,.12],[.05,.15],[.2,.16],[.2,.172],[0,.172]],lac,0,0,0,g,32);
      const r=.05; let y=.172+r; const tiers=[[5,.11],[3,.06],[1,0]];
      for(const [n,rad] of tiers){ for(let i=0;i<n;i++){ const a=i*Math.PI*2/n; Sp(r,fm,Math.cos(a)*rad,y,Math.sin(a)*rad,g,12,9); } y+=r*1.5; }
      tag(g,'fruit'); } }

  /* ---------- on each 花几: a pale celadon vase, flowers after the season, the two alike ---------- */
  const at=(pts,t)=>new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))).getPointAt(t);
  const SEASON=(()=>{ const m=+taipeiNow().day.slice(5,7); return m===12||m<=2?0:m<=5?1:m<=8?2:3; })();
  { const cel=new THREE.MeshPhysicalMaterial({color:0x9fbea8,roughness:.2,clearcoat:.7,clearcoatRoughness:.15}), green=mat(0x3f5a2c,.7), leafG=mat(0x2f4a24,.45,{side:THREE.DoubleSide});
    const at=(pts,t)=>new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))).getPointAt(t);
    const petals=(par,p,r,col,n,cen,cup=.45)=>{ const f=new THREE.Group(); f.position.set(...p); par.add(f); const pm=mat(col,.6,{side:THREE.DoubleSide});
      for(let i=0;i<n;i++){ const a=i*Math.PI*2/n, pt=new THREE.Mesh(new THREE.CircleGeometry(r,8),pm); pt.scale.set(.45,1,1); pt.position.set(Math.cos(a)*r*.8,0,Math.sin(a)*r*.8); pt.rotation.order='YXZ'; pt.rotation.y=-a+Math.PI/2; pt.rotation.x=-Math.PI/2+cup; f.add(pt); }
      Sp(r*.3,mat(cen,.6),0,.003,0,f,8,6); return f; };
    // 小原流 瓶花 in a black lacquer vase on a black board (敷板): the two mirror each other, the 主枝 leaning out to its own
    // side, the 副枝 back toward the picture, the 客枝 low and forward; the materials differ side to side, the heights match
    const lacq=new THREE.MeshPhysicalMaterial({color:0x1a1614,roughness:.22,clearcoat:.9,clearcoatRoughness:.12});
    const twig=mat(0x4a3424,.8), pineN=mat(0x2c4a2a,.6);
    const pine=(g,pts)=>{ tube(pts,.006,twig,g,16,5,.003); for(let i=0;i<34;i++){ const p=at(pts,.3+i*.02); for(let k=0;k<3;k++){ const n=Cy(.0006,.003,.045,pineN,p.x+(R()-.5)*.02,p.y+(R()-.5)*.02,p.z+(R()-.5)*.02,g,4); n.rotation.set((R()-.5)*2.4,R()*6,(R()-.5)*2.4); } } };
    const leaf=(g,p,rx,ry,sz=1)=>{ const lf=new THREE.Mesh(new THREE.ShapeGeometry(shp(q=>{ q.moveTo(0,0); q.quadraticCurveTo(.022*sz,.04*sz,0,.09*sz); q.quadraticCurveTo(-.022*sz,.04*sz,0,0); }),6),leafG); lf.position.set(...p); lf.rotation.set(rx,ry,0); g.add(lf); };
    const berries=(g,p,col=0xb3261e)=>{ const m2=mat(col,.35); for(let i=0;i<9;i++) Sp(.0075,m2,p[0]+(R()-.5)*.04,p[1]-R()*.05,p[2]+(R()-.5)*.04,g,8,6); };
    for(const h of HJ){ const out=Math.sign(h.z-ZC), g=G(h.x,h.H+PH,h.z);
      B(.3,.014,.22,lacq,0,.007,0,g);                                                                    // 敷板
      Lt([[0,0],[.045,0],[.05,.01],[.062,.05],[.058,.09],[.036,.13],[.026,.17],[.03,.22],[.048,.27],[.058,.29],[.052,.292],[.024,.28],[0,.28]],lacq,0,.014,0,g,40);
      const top=.3, R0=[0,top,0], o=out;   // o: toward the hall's side wall
      const main=[R0,[0,top+.18,o*.05],[.01,top+.4,o*.15],[.02,top+.58,o*.24]];             // 主枝, outward
      const sub=[R0,[-.01,top+.14,-o*.03],[-.03,top+.3,-o*.09]];                              // 副枝, back in
      const guest=[R0,[.04,top+.07,o*.04],[.09,top+.12,o*.08]];                                // 客枝, forward and low
      if(SEASON===0){   // 冬: pine for the 主枝 on one side, 南天竹 on the other; white 菊 low, a few leaves
        if(o>0){ pine(g,main); tube(sub,.004,twig,g,12,5); berries(g,sub[2]); berries(g,at(sub,.6).toArray()); }
        else { tube(main,.004,twig,g,14,5); for(const t of [.55,.75,1]) berries(g,at(main,t).toArray()); pine(g,sub); }
        for(const [pts,r] of [[guest,.034],[[R0,[.03,top+.05,-o*.03],[.06,top+.08,-o*.05]],.028]]){ tube(pts,.003,green,g,8,5); const tip=pts[pts.length-1]; petals(g,tip,r,0xf6f2e8,16,0xe8c860,.25); petals(g,[tip[0],tip[1]+.006,tip[2]],r*.65,0xfaf6ec,12,0xe8c860,.6); } }
      else if(SEASON===1){   // 春: a branch of 桃, 菜の花 low
        tube(main,.005,twig,g,14,5,.002); for(let i=0;i<9;i++){ const p=at(main,.3+i*.08); petals(g,[p.x+(R()-.5)*.02,p.y,p.z+(R()-.5)*.02],.011,0xf2b4c2,5,0xe0a050); }
        tube(sub,.004,twig,g,12,5); for(let i=0;i<5;i++){ const p=at(sub,.4+i*.12); petals(g,[p.x,p.y,p.z],.01,0xf2b4c2,5,0xe0a050); }
        tube(guest,.003,green,g,8,5); for(let i=0;i<6;i++) Sp(.009,mat(0xf0d040,.6),guest[2][0]+(R()-.5)*.03,guest[2][1]+R()*.02,guest[2][2]+(R()-.5)*.03,g,6,5); }
      else if(SEASON===2){   // 夏: one lotus with a bud and a leaf
        tube([R0,[0,top+.3,o*.04],[.01,top+.52,o*.1]],.005,green,g,12,6); const lo=new THREE.Group(); lo.position.set(.01,top+.53,o*.1); g.add(lo);
        const pk=mat(0xf6e2e2,.6,{side:THREE.DoubleSide}); for(let ring=0;ring<2;ring++) for(let i=0;i<7;i++){ const a=i*Math.PI*2/7+ring*.45, s2=shp(q=>{ q.moveTo(0,0); q.quadraticCurveTo(.026,.04,0,.072-ring*.012); q.quadraticCurveTo(-.026,.04,0,0); }); const pt=new THREE.Mesh(new THREE.ShapeGeometry(s2,8),pk); pt.rotation.order='YXZ'; pt.rotation.y=-a; pt.rotation.x=-.45-ring*.3; lo.add(pt); }
        tube(sub,.004,green,g,10,5); const bd=Sp(.022,mat(0xf0c8c8,.6),sub[2][0],sub[2][1]+.02,sub[2][2],g,10,8); bd.scale.y=1.6;
        tube(guest,.004,green,g,8,5); const lf=new THREE.Mesh(new THREE.CircleGeometry(.08,22),mat(0x3d6a34,.55,{side:THREE.DoubleSide})); lf.position.set(guest[2][0],guest[2][1],guest[2][2]); lf.rotation.set(-1.2,0,o*.3); g.add(lf); }
      else {   // 秋: 桔梗 tall, 小菊 low, 薄 (grass) arching out
        const grass=[R0,[0,top+.25,o*.08],[.01,top+.45,o*.2],[.01,top+.5,o*.3]]; tube(grass,.0025,mat(0x8a8a50,.7),g,14,4,.001);
        tube(main,.003,green,g,12,5); petals(g,main[3],.024,0x5b4aa0,5,0xe8e0f0,.5); petals(g,at(main,.8).toArray(),.02,0x5b4aa0,5,0xe8e0f0,.5);
        tube(sub,.003,green,g,10,5); petals(g,sub[2],.022,0x5b4aa0,5,0xe8e0f0,.5);
        tube(guest,.0025,green,g,6,4); petals(g,guest[2],.016,0xf0c840,12,0xb07a20,.3); }
      for(let i=0;i<5;i++){ const a=i*1.25; leaf(g,[Math.cos(a)*.02,top+.01,Math.sin(a)*.02],-1.1+R()*.4,a); }
      tag(g,'hua'); } }

  /* ---------- on the 八仙桌: a low stand with three cups of water ---------- */
  { const Tp=TOP, g=G(TX+.06,Tp,ZC);
    const sh=shp(q=>{ const L=.19; q.moveTo(-L,0); q.lineTo(-L+.03,0); q.quadraticCurveTo(-L+.05,.04,-L+.09,.04); q.lineTo(L-.09,.04); q.quadraticCurveTo(L-.05,.04,L-.03,0); q.lineTo(L,0); q.lineTo(L,.07); q.lineTo(-L,.07); q.closePath(); });
    const st=ext(sh,.12,ky,g,.003); st.rotation.y=Math.PI/2;
    for(const dz of [-.11,0,.11]){ const c=G(0,.07,dz,0,g);
      const qb=new THREE.MeshPhysicalMaterial({color:0xdce3d6,roughness:.15,clearcoat:.8,clearcoatRoughness:.1,side:THREE.DoubleSide});
      Lt([[0,0],[.016,0],[.018,.006],[.012,.008],[.03,.03],[.036,.046],[.033,.047],[.012,.012],[0,.012]],qb,0,0,0,c,24);
      Lt([[.038,.046],[.034,.05],[.02,.062],[.008,.064],[.01,.072],[.006,.076],[0,.076]],qb,0,0,0,c,24);   // the lid
      const w=new THREE.Mesh(new THREE.CircleGeometry(.03,20),water); w.rotation.x=-Math.PI/2; w.position.y=.038; c.add(w); }
    tag(g,'water'); }

  /* ---------- a 唸佛機 on the 八仙桌: a small wooden box with a brass grille; plays the chants in the back office, for everyone in the room ---------- */
  const CHANT={a:null,cur:null};
  { const g=G(GZ.x+.32,GZ.H+PH,ZC+.34,Math.PI/2); B(.11,.075,.06,ky,0,.0375,0,g); const gr=textCanvas(64,48,(c,w,h)=>{ c.fillStyle='#8f7038'; c.fillRect(0,0,w,h); c.fillStyle='#3a2a14'; for(let y=6;y<h-4;y+=6) for(let x=6;x<w-4;x+=6){ c.beginPath(); c.arc(x,y,1.6,0,7); c.fill(); } });
    plane(.08,.05,new THREE.MeshStandardMaterial({map:gr,metalness:.6,roughness:.4}),0,.04,.0305,0,0,g); CHANT.led=new THREE.MeshBasicMaterial({color:0x331a0a}); ZL_LIVE.push(CHANT.led); Sp(.004,CHANT.led,.045,.064,.03,g,6,5); tag(g,'chant'); CHANT.g=g; }
  const chantList=()=>Array.isArray(VRD.chants)?VRD.chants.filter(c=>c&&c.file):[];
  function chantSync(){ const C=HOUSE.chant, L=chantList(), want=C&&L[C.i]?L[C.i].file:null;
    if(want!==CHANT.cur){ if(CHANT.a){ CHANT.a.pause(); CHANT.a=null; } CHANT.cur=want; if(want){ const a=new Audio(want.startsWith('/music/')?want:(/^(\/|https?:)/.test(want)?encodeURI(want):'music/'+encodeURIComponent(want))); a.loop=true; a.volume=0; CHANT.a=a; a.play().catch(()=>{}); } }
    CHANT.led.color.setHex(want?0xff9a3a:0x331a0a); }
  ZL_ANIM.push(()=>{ if((HOUSE.chant&&HOUSE.chant.i)!==CHANT.lastI||!!HOUSE.chant!==CHANT.lastOn){ CHANT.lastI=HOUSE.chant&&HOUSE.chant.i; CHANT.lastOn=!!HOUSE.chant; chantSync(); }
    if(CHANT.a){ const inside=window.__inZT(ME), d=Math.hypot(ME.x-(GZ.x+.3),ME.z-ZC); CHANT.a.volume=inside?Math.max(.12,Math.min(.8,1.2-d*.12)):Math.max(0,.15-Math.max(0,d-6)*.02); } });

  /* ---------- the chandelier: antique bronze, eight candle arms, on the axis toward the door ---------- */
  const CH={x:(X0+X1)/2,y:2.75,z:ZC};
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
  const PL=new THREE.SpotLight(0xffe4c4,0,3.4,.95,.9,1.3); PL.position.set(X0+.12,VAL.bot-.05,ZC); PL.target.position.set(X0,1.2,ZC); PL.userData.lbl='洗牆燈'; scene.add(PL,PL.target);
  // two small spots under the roof timbers 1.3 m out from the wall, crossing onto the picture at about 30° to the wall
  const SPOT=[-1,1].map(s2=>{ const x=X0+1.3, y=roof(x)-.12, l=new THREE.SpotLight(0xfff0dc,0,6,.2,.55,1.2); l.position.set(x,y,ZC+s2*.55); l.target.position.set(X0,SC.bot+SC.ph*.55,ZC-s2*.08); scene.add(l,l.target);
    const g=G(x,y+.06,ZC+s2*.55); Cy(.035,.03,.1,mat(0x2a2420,.4,{metalness:.5}),0,0,0,g,14).rotation.z=-.9; return l; });
  // the hall's main light, hidden under the ridge over the altar: with the chandelier's, a third more per square metre than 學鳩齋
  const MAIN=new THREE.PointLight(0xffe2bc,0,11,1.65); MAIN.position.set(-11.6,3.3,ZC); MAIN.userData.lbl='主燈'; scene.add(MAIN); ZT.MAIN=MAIN;

  /* ---------- the projection screen (from the valance) and the projector (in a wooden box under the ridge) ---------- */
  const FP={down:false,k:0,has:false,page:0,total:0,src:null,busy:false,img:null};
  const SCR={w:3.0,top:VAL.bot-.03,x:X0+.18}; SCR.bot=SCR.top-SCR.w*9/16-.06;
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
    const px=-12.2, py=roof(-12.2)-.25, pg=G(px,0,ZC); SCR.py=py; ZL_DYN.push(pg);
    B(.26,.12,.32,ky,0,py,0,pg); Cy(.006,.006,roof(px)-py-.08,brassD,0,(roof(px)+py)/2,0,pg,6);
    const body=G(0,py,0,0,pg); SCR.pjBody=body; ZL_DYN.push(body);
    B(.2,.07,.26,mat(0xd8d6d0,.45),0,-.04,0,body); const lens=Cy(.022,.022,.02,mat(0x111418,.15,{metalness:.5}),-.17,-.05,0,body,16); lens.rotation.z=Math.PI/2;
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
  // the kinds of incense (back office ft.incKinds: names, comma-separated, in this order): the stick's colour and the smoke's
  const INCK=[{c:0x3a2a1e,s:0xc4ccd8},{c:0x8a5a3a,s:0xd6d6d8},{c:0x6a3a2a,s:0xd0d4d0},{c:0xb8a888,s:0xdde2e6},{c:0x5a5030,s:0xd2d8cc},{c:0x6a7040,s:0xd4d6c8}];
  const incNames=()=>(Array.isArray(VRD.incense)&&VRD.incense.length?VRD.incense.map(t=>t&&t.name).filter(Boolean):['沉香','檀香','降真香','龍腦','柏子香','艾草']);   // the same list as the 學鳩齋 censer (back office incense)
  const incDur=()=>Math.max(60,(+String(NT('ft.incMin',0)).trim()||25)*60);
  ZL_ANIM.push(dt=>{ dt=Math.min(dt||.016,.1); const t=performance.now()/1000, near=Math.hypot(ME.x-(-10),ME.z-ZC)<16||VIEW.mode==='plan', k=lv(), night=1-SKY_DAY;
    if(t>lampCheck){ lampCheck=t+5; const man=HOUSE.zlamp&&Date.now()-HOUSE.zlamp.at<3*3600e3?HOUSE.zlamp.v:null; CANDLE.on=(ZT.forceLamp!=null?ZT.forceLamp:man!=null?man:lampsLit())?1:0; }
    CANDLE.k+=(CANDLE.on-CANDLE.k)*Math.min(1,dt*.8);
    const fl=.92+.05*Math.sin(t*7.3)+.04*Math.sin(t*12.1+1)+.02*Math.sin(t*23);
    flameM.opacity=CANDLE.k; for(const f of CANDLE.flames){ f.scale.set(1,2.2*(.9+.12*Math.sin(t*9+f.id)),1); f.position.x=.001*Math.sin(t*5+f.id); }
    for(const L of CANDLE.lights) L.intensity=1.1*CANDLE.k*fl*k; 
    // the screen rolls down from the lintel; the projector comes down out of its box; the room dims a little for it
    FP.k+=Math.sign((FP.down?1:0)-FP.k)*Math.min(Math.abs((FP.down?1:0)-FP.k),dt*.5);
    const sk=FP.k; SCR.g.visible=sk>.004; SCR.g.scale.y=Math.max(.001,sk); SCR.bar.position.y=SCR.top-SCR.H*sk-.015; SCR.bar.visible=sk>.004;
    SCR.im.visible=sk>.995&&FP.has; SCR.pjBody.position.y=SCR.py-.25*sk;
    CH.L.intensity=38*k*(1-.4*sk); MAIN.intensity=36*k*(1-.6*sk); CH.bulb.emissiveIntensity=(.42+.2*night)*(1-.4*sk)*(window.__roomMul?window.__roomMul('H-zt'):1);
    PL.intensity=(3.2+1.6*night)*k*(1-.7*sk)*(window.__roomMul?window.__roomMul('H-zt'):1); for(const l of SPOT) l.intensity=(5+3*night)*k*(1-sk)*(1-.3*CANDLE.k)*(window.__roomMul?window.__roomMul('H-zt'):1); if(CANDLE.silk) CANDLE.silk.emissiveIntensity=.85*CANDLE.k*fl; SC.pm.emissiveIntensity=.04+.05*night;
    // the incense: a stick laid in the ash, burning from the far end toward the near one
    const lit=HOUSE.inc||0, el=(Date.now()-lit)/1000, dur=incDur(), burn=lit&&el>=0&&el<dur;
    INC.glow.visible=!!burn; let ez=0; if(burn){ ez=INC.len/2-INC.len*(el/dur); INC.glow.position.z=ez; INC.glowM.opacity=.55+.25*Math.sin(t*3); }
    { const K=INCK[(HOUSE.incK|0)%INCK.length]; INC.stick.visible=!!burn; if(burn){ const left=ez+INC.len/2; INC.stick.scale.y=Math.max(.001,left); INC.stick.position.z=-INC.len/2+left/2; INC.stickM.color.setHex(K.c); }
      if(INC.smokeK!==K){ INC.smokeK=K; for(const p of INC.smoke) p.sp.material.color.setHex(K.s); } }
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
    case 'inc': { const lit=HOUSE.inc||0; if(lit&&Date.now()-lit<incDur()*1000) return toast(String(NT('ft.inc',1)).replace('{香}',incNames()[HOUSE.incK|0]||''),3000);
      const names=incNames(), body=openPanel(NT('ft.incPick',0)||'上香',`<p class="meta">${esc(NT('ft.incPick',1)||'')}</p><p>${names.map((n,i)=>`<button type="button" data-k="${i}" style="margin:.2em .4em .2em 0">${esc(n)}</button>`).join('')}</p>`);
      body.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ const k=+b.dataset.k; closePanel(); hAct({inc:Date.now(),incK:k}); toast(String(NT('ft.inc',0)).replace('{香}',names[k]||''),3000); try{ noiseBurst(.25,2400,3,.03); }catch{} }); return; }
    case 'paint': { if(BAI.sis.includes(ME.seat)) return BAI.bow(); const v=VRT.ftpaint; if(v) showText(v.title||'',vrParas(v.body)); return; }
    case 'hua': { toast(String(NT('ft.hua.t',0)).replace('{花}',NT('ft.vase.'+SEASON,0))+'　'+NT('ft.vase.'+SEASON,1),6000); return; }
    case 'water': toast(NT('ft.water',0),4000); return;
    case 'lamp': { const on=!CANDLE.on; hAct({zlamp:{v:on?1:0,at:Date.now()}}); CANDLE.on=on?1:0; lampCheck=0; toast(NT('ft.lampSw',on?0:1)||(on?'點上宮燈。':'熄了宮燈。'),3000); return; }
    case 'wt': case 'ql': { const v=VRT[u.k==='wt'?'ftweituo':'ftqielan']; if(v) showText(v.title||'',vrParas(v.body)); return; }
    case 'cab': toast(NT('ft.cab',0),4000); return;
    case 'chant': { const L=chantList(); if(!L.length) return toast(NT('ft.chantNone',0)||'唸佛機裡還沒有佛號。',4000);
      if(HOUSE.chant){ hAct({chant:null}); return toast(NT('ft.chant',1)||'唸佛機關了。',2500); }
      if(L.length===1){ hAct({chant:{i:0,at:Date.now()}}); chantSync(); return toast(String(NT('ft.chant',0)||'播放：{名}').replace('{名}',L[0].title||''),3000); }
      const body=openPanel(NT('ft.chantPick',0)||'唸佛機',`<p>${L.map((c,i)=>`<button type="button" data-i="${i}" style="margin:.2em .4em .2em 0">${esc(c.title||('#'+(i+1)))}</button>`).join('')}</p>`);
      body.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.i; closePanel(); hAct({chant:{i,at:Date.now()}}); chantSync(); toast(String(NT('ft.chant',0)||'播放：{名}').replace('{名}',L[i].title||''),3000); }); return; }
    case 'dui': toast(NT('ft.duiNote',0)||(DUIT+'　'+DUIB),5000); return;
    case 'fruit': toast(String(NT('ft.fruit',0)||'供果：{果}').replace('{果}',FRUIT[+taipeiNow().day.slice(5,7)-1][1]),4000); return;
    case 'chand': toast(NT('ft.chand',0),4000); return;
    case 'scr': setDown(!FP.down); toast(NT('ft.scr',FP.down?0:1),2500); return;
    case 'proj': openProj(); return;
    case 'gx': { const on=!HOUSE.gx; hAct({gx:on?Date.now():0}); toast(NT('ft.gx',on?0:1),3000); return; } } };
  ACTION_TYPES.add('fotang');
  const nearAltar={x:PLAT.x1+.3,z:ZC+.9};
  TASKS.供水={spots:[{x:PLAT.x1+.3,z:ZC-.9}],act:'prep',dur:60000,face:{x:DT.x,z:ZC}};
  TASKS.點佛燈={spots:[nearAltar],act:'prep',dur:60000,face:{x:DT.x,z:ZC+.5}};
  TASKS.收佛燈=TASKS.點佛燈;
  TASKS.供花={spots:[{x:PLAT.x1+.3,z:HJ[1].z}],act:'prune',dur:60000,face:{x:HJ[1].x,z:HJ[1].z}};
  ZT.BAI=BAI; ZT.GZ=GZ; ZT.DT=DT; ZT.FP=FP; ZT.setDown=setDown; ZT.fit=fit; ZT.flower={x:PLAT.x1+.3,z:HJ[1].z}; }
// {% endraw %}
