// {% raw %}
/* ================= 正廳：居家小佛堂（地藏菩薩） =================
   The 正廳 (axialHalls[0], the 第三進正身). Inside faces: x −13.8 (south, the back wall) to −5.8 (north, the door to the
   court), z 4.68–14.92, the roof open above (its underside: roof(x)); one hall, not divided; one axis (z 9.8). The full
   description, kept current, is the 正廳 entry in vr/_parts/線上書齋說明.md. In order below: the back wall; the picture and
   the couplets; the cabinet altar, the small tables (花几, 八仙桌); the 拜墊; the altar's lamps, water, fruit; the orchids;
   the 唸佛機 (hidden; the panel's 佛號 button); 大磬 and 木魚; the 經櫃 (大正藏); the reading tables; the front half (太師椅,
   羅漢松, shoe racks outside the door); the chandelier, the picture lights, the screen and projector; the panel; 早課; per frame;
   clicks; the staff tasks. */
SEAT_KIND.baidian={eye:1.27,pitch:.16,front:true,sink:-.75,fz:-.14,kneel:1,get label(){ return NT('ft.seat',0); },get hello(){ return NT('ft.hello',0); },status:()=>NT('ft.status',0)};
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
  const roof=x=>3.39+RISES.main*Math.pow(1-Math.min(1,Math.abs(x+9.8)/5.62),1.26);
  const OFF={polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2};

  /* ---------- materials ---------- */
  const KY=woodPair('#8a5632','58,26,8',.36), ky=KY.H, kyV=KY.V;                     // 櫸木: amber under clear lacquer
  const rose=mat(0x2c1610,.35);                                                     // 紫檀, the roller ends
  const bronze=mat(0x6e5434,.38,{metalness:.72}), brass=mat(0xc4a05a,.26,{metalness:.85}), brassD=mat(0x8f7038,.4,{metalness:.75});
  const ivory=mat(0xf1e8d4,.55), porcelain=new THREE.MeshPhysicalMaterial({color:0xf4f1ea,roughness:.18,clearcoat:.8,clearcoatRoughness:.1});
  const water=new THREE.MeshStandardMaterial({color:0x3a4446,roughness:.05,metalness:.25,transparent:true,opacity:.85});
  const flameM=new THREE.MeshBasicMaterial({color:0xffd9a0,transparent:true,opacity:0}); ZL_LIVE.push(flameM);

  /* ---------- floor: plain ochre square tiles (40 cm), laid from the door: a whole tile at the threshold, and one row of tiles
     centred on the axis (ZC), so the joints run symmetrically either side of it as seen from the door ---------- */
  { const t=tex(512,512,(c,w,h)=>{ const s=256;
      for(let i=0;i<2;i++) for(let j=0;j<2;j++){ const x0=i*s, y0=j*s; c.fillStyle=shade('#9a5c3c',(R()-.5)*.07); c.fillRect(x0,y0,s,s);
        for(let k=0;k<14;k++){ const x=x0+R()*s, y=y0+R()*s, r=20+R()*70, g=c.createRadialGradient(x,y,0,x,y,r); g.addColorStop(0,R()<.5?'rgba(70,30,14,.07)':'rgba(200,140,100,.06)'); g.addColorStop(1,'rgba(0,0,0,0)'); c.fillStyle=g; c.fillRect(x-r,y-r,2*r,2*r); } }
      c.fillStyle='#5b3423'; for(let k=0;k<=2;k++){ c.fillRect(k*s-2,0,4,h); c.fillRect(0,k*s-2,w,4); }
      speck(c,w,h,3000,['#6b3a25','#c48a66'],.2); },(X1-X0)/.8,(Z1-Z0)/.8);
    { const fr=v=>((v%1)+1)%1; t.offset.set(fr(-(X1-X0)/.8),fr(-.5*(Z1-ZC-.2)/.4)); }   // u: a joint on the door wall X1; v: joints at ZC±.2
    const fl=plane(X1-X0,Z1-Z0,new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.55},OFF)),(X0+X1)/2,.002,(Z0+Z1)/2,0,-Math.PI/2); fl.receiveShadow=true; fl.userData={type:'floor'}; pickables.push(fl); }

  /* ---------- the back wall: warm lime plaster (淡米黃) above a red brick dado, a thin wooden cap between ---------- */
  const PLASTER=0xebe3d3; let WALLGLOW=null;
  { const H0=.926, H=roof(X0+.05)-.02-H0, L=Z1-Z0, t=textCanvas(1536,420,(c,w,h)=>{ c.fillStyle='#efe7d7'; c.fillRect(0,0,w,h);
      for(let i=0;i<240;i++){ const x=R()*w, y=R()*h, Lr=90+R()*200, a=(R()-.5)*.9; c.save(); c.translate(x,y); c.rotate(a); c.fillStyle=R()<.5?'rgba(255,248,230,.035)':'rgba(170,130,80,.025)'; c.beginPath(); c.ellipse(0,0,Lr,10+R()*22,0,0,7); c.fill(); c.restore(); }
      speck(c,w,h,4000,['#d8cfbd','#fbf7ee'],.15); });
    // the glow from behind the altar: light from lamps out of sight low on the wall, brightest just above the altar in three pools (the
    // picture, 伽藍, 韋馱), dying away toward the roof. It is drawn into the plaster's own emission, so it costs no lamp.
    const gl=textCanvas(512,256,(c,w,h)=>{ const im=c.createImageData(w,h), d=im.data; for(let y=0;y<h;y++) for(let x=0;x<w;x++){ const z=(x/(w-1)-.5)*L, u=(1-y/(h-1))*H;
        let p=.05; for(const [q,a,s2] of [[0,.9,1.25],[-3,.75,.8],[3,.75,.8]]) p+=a*Math.exp(-(((z-q)/(s2*(1+.12*u)))**2));
        const v=Math.min(1,p*Math.min(1,.7+u*.9)/(1+Math.pow(u/.95,2.2))), n=((x*7+y*13)%5-2)*.3, i=(y*w+x)*4, e=k=>255*Math.pow(v*k,.4545)+n;   // n: a little grain, against banding
        d[i]=e(1); d[i+1]=e(.52+.14*v); d[i+2]=e(.17+.17*v); d[i+3]=255; } c.putImageData(im,0,0); });
    const wm=new THREE.MeshStandardMaterial(Object.assign({map:t,roughness:.95,emissive:0xffffff,emissiveMap:gl,emissiveIntensity:0},OFF)); WALLGLOW=wm; ZL_LIVE.push(wm);
    plane(L,H,wm,X0+.004,H0+H/2,(Z0+Z1)/2,Math.PI/2);
    // the ledge that hides those lamps, on the cap of the dado either side of the altar
    for(const s2 of [-1,1]) B(.09,.05,L/2-1.6,ky,X0+.075,.95,ZC+s2*(1.6+(L/2-1.6)/2));
    B(.03,.026,L,ky,X0+.015,.913,(Z0+Z1)/2);
    // the dado: red brick, the same as the side walls, so the brick runs round the hall under the plaster
    plane(L,H0-.02,mBrick(L*.78,(H0-.02)*1.05),X0+.006,(H0-.02)/2,(Z0+Z1)/2,Math.PI/2); }

  /* ---------- 伽藍 and 韋馱 drawn on the plaster either side of the picture, in fine lines a shade off the wall's own colour ----------
     From the owner's public-domain line drawing (vr/mural-qielan.png, vr/mural-weituo.png: lines on transparency, tinted pale greige, cut at
     the knee and fading out above the dado, so no feet show). Large and faint: from the reading tables the wall still reads as
     plain; close to the altar the two guardians come out of it. 伽藍 on the left as you face the altar, 韋馱 on the right, both
     turned a little toward the picture. The wall-wash lights fall on them. */
  const MURAL=[];                                                                    // shown or hidden for everyone by the panel's 壁畫 button (HOUSE.mural); they fade
  { const L=new THREE.TextureLoader();
    for(const [f,k,z,w] of [['mural-qielan.png','ql',ZC+3.0,2.3*691/748],['mural-weituo.png','wt',ZC-3.0,2.3*482/750]]){
      const t=L.load(f); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=MAXANI;
      const m=new THREE.MeshStandardMaterial({map:t,color:0xb3a184,transparent:true,opacity:.85,roughness:.95,depthWrite:false});    // a pale greige, clearly visible but quiet against the plaster
      const pl=plane(w,2.3,m,X0+.009,1.05+2.3/2,z,Math.PI/2); tag(pl,k); MURAL.push({pl,m}); } }

  /* ---------- the picture, framed: the original, 南無地藏王菩薩 at its head; a slim amber frame with a fine gilt fillet ---------- */
  const SC={ph:1.95,bot:1.6,x:X0+.006};
  { SC.pw=SC.ph*1013/1600; const ptex=vrTex('dizang','painting-dizang.jpg',1013/1600); ptex.colorSpace=THREE.SRGBColorSpace; ptex.anisotropy=MAXANI;
    const pm=new THREE.MeshStandardMaterial({map:ptex,emissiveMap:ptex,emissive:0xffffff,emissiveIntensity:.05,roughness:.8}); ZL_LIVE.push(pm); SC.pm=pm;
    const fw=.055, fd=.045, cy=SC.bot+SC.ph/2, g=G(SC.x,cy,ZC,Math.PI/2);
    B(SC.pw+.02,SC.ph+.02,.01,mat(0x2a2018,.8),0,0,.005,g);
    plane(SC.pw,SC.ph,pm,0,0,.012,0,0,g);
    const gilt=mat(0xc9a35a,.3,{metalness:.7});
    for(const s2 of [-1,1]){ B(SC.pw+2*fw,fw,fd,ky,0,s2*(SC.ph/2+fw/2),fd/2,g); B(fw,SC.ph,fd,ky,s2*(SC.pw/2+fw/2),0,fd/2,g);
      B(SC.pw+.012,.006,.008,gilt,0,s2*(SC.ph/2+.003),.014,g); B(.006,SC.ph+.012,.008,gilt,s2*(SC.pw/2+.003),0,.014,g); }
    SC.top=SC.bot+SC.ph+fw; tag(g,'paint'); }
  // the couplet: 上聯 on the picture's right as you face it (−z), 下聯 on its left (+z); black lacquer, lettered in a later step
  const DUI={w:.3,h:SC.ph+.11-.36,bot:SC.bot-.055+.16,dz:SC.ph*1013/1600/2+.055+.3+.14};
  // 上聯 on the picture's right as you face it (−z), 下聯 on its left (+z), mounted as the 學鳩齋's are: gold-flecked paper,
  // black 隸書 (the house's 青柳隷書), a grey-green silk mount, dark wooden rods above and below
  const duiTex=txt=>{ const c=document.createElement('canvas'); c.width=220; c.height=Math.round(220*DUI.h/DUI.w); const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=MAXANI;
    const draw=()=>{ const g=c.getContext('2d'), W=c.width, Hh=c.height; g.fillStyle='#ece2c8'; g.fillRect(0,0,W,Hh);
      const Rr=(()=>{ let s0=txt.length*7+3; return ()=>((s0=s0*16807%2147483647)/2147483647); })(); for(let i=0;i<180;i++){ g.fillStyle=`rgba(196,160,72,${.25+Rr()*.45})`; const sz=1+Rr()*3.5; g.fillRect(Rr()*W,Rr()*Hh,sz,sz*.7); }
      g.fillStyle='#1f1a17'; g.textAlign='center'; g.textBaseline='middle'; const n=[...txt].length, step=Hh*.8/n, fs=Math.min(W*.56,step*.7);
      g.font=`${fs}px Reisho,ReishoFull,"Noto Serif TC",serif`; [...txt].forEach((ch,k)=>g.fillText(ch,W/2,Hh*.1+step*(k+.5))); t.needsUpdate=true; };
    draw(); if(document.fonts&&document.fonts.load) document.fonts.load('40px Reisho,ReishoFull',txt).then(draw).catch(()=>{}); return t; };
  const DUIT=String(NT('ft.dui',0)||'三世如來同贊歎').trim(), DUIB=String(NT('ft.dui',1)||'十方菩薩共皈依').trim();
  for(const [s2,txt] of [[-1,DUIT],[1,DUIB]]){ const g=G(X0+.012,DUI.bot+DUI.h/2,ZC+s2*DUI.dz,Math.PI/2);
    plane(DUI.w+.1,DUI.h+.36,new THREE.MeshStandardMaterial({color:0x8a8067,roughness:.96}),0,.02,0,0,0,g);
    plane(DUI.w,DUI.h,new THREE.MeshStandardMaterial({map:duiTex(txt),roughness:.95}),0,.05,.006,0,0,g);
    for(const y of [-DUI.h/2-.14,DUI.h/2+.2]){ const r=Cy(.022,.022,DUI.w+.16,mat(0x3a2414,.5),0,y,.02,g,12); r.rotation.z=Math.PI/2; }
    tag(g,'dui'); }

  /* ---------- 頂桌: a cabinet altar (1.2 m): upturned ends, three drawers, two doors, a recessed plinth ---------- */
  const PH=0;    // (no raised platform: the altar, the 花几 and the 八仙桌 stand on the floor)
  const DT={L:2.4,D:.7,H:1.1,x:X0+.03+.35}, TOP=DT.H+PH, SX=X0+.03+.29, TX=SX;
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
  const GX=[]; for(const rx of [-7.55]) for(const dz of [-1.95,-1.25,1.25,1.95]){ const c=cushion(rx,ZC+dz,{x:rx+.62,z:ZC+dz}); c.g.position.y=-9; ZL_DYN.push(c.g); GX.push(c); }

  /* ---------- on the 頂桌: 伽藍, a brass oil lamp, the long 臥香爐, a brass oil lamp, 韋馱 ---------- */
  const CANDLE={on:0,k:0,lights:[],flames:[]};
  const glassM=new THREE.MeshPhysicalMaterial({color:0xf4f1ea,transparent:true,opacity:.28,roughness:.05,metalness:0,depthWrite:false,side:THREE.DoubleSide});
  // a pair of 佛前燈 (altar lanterns), the candle inside lit with the lamps' hours or by hand
  const bz=new THREE.MeshStandardMaterial({color:0x2a2420,roughness:.38,metalness:.55}), gld=new THREE.MeshStandardMaterial({color:0xc9a24a,roughness:.3,metalness:.85});
  const latT=textCanvas(128,192,(c,w,h)=>{ c.fillStyle='#e8a040'; c.fillRect(0,0,w,h); c.strokeStyle='#3a1c10'; c.lineWidth=6; for(let k=-h;k<w+h;k+=22){ c.beginPath(); c.moveTo(k,0); c.lineTo(k+h,h); c.stroke(); c.beginPath(); c.moveTo(k,h); c.lineTo(k+h,0); c.stroke(); }
    c.strokeStyle='#3a1c10'; c.lineWidth=10; c.strokeRect(0,0,w,h); });
  const amber=new THREE.MeshStandardMaterial({map:latT,emissiveMap:latT,emissive:0xffffff,emissiveIntensity:0,roughness:.5,side:THREE.DoubleSide}); ZL_LIVE.push(amber); CANDLE.silk=amber;
  for(const dz of [-.48,.48]){ const z=ZC+dz, g=G(TX,TOP,z,Math.PI/2);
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
  { const g=G(GZ.x-GZ.D/2+.16,GZ.H+PH,ZC), L=.6, D=.12, H=.05;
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
    g.updateMatrixWorld(true); INC.g=g; INC.at=new THREE.Vector3(); INC.smoke=PLUME.add({at:[g.localToWorld(new THREE.Vector3(0,INC.y+.003,0)).toArray()],a:1.1}); INC.smoke.on=false; }
  CANDLE.wall=[];
  // a pair of 高腳果盤 at the altar's ends: dark red lacquer, the fruit of the month heaped in three tiers
  { const lac=mat(0x8e2f25,.35);
    // one apple: wide shoulders, narrowing to five bumps at the base, a deep well at the stalk
    const appleGeo=(()=>{ const pr=[[0,-.04],[.016,-.045],[.03,-.04],[.04,-.025],[.046,-.004],[.048,.014],[.046,.03],[.038,.042],[.022,.046],[.01,.038],[0,.03]].map(([r,y])=>new THREE.Vector2(r,y));
      const geo=new THREE.LatheGeometry(pr,28), P=geo.attributes.position; for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i), a=Math.atan2(z,x), k=1+.07*Math.cos(5*a)*Math.max(0,(-.005-y)/.04); P.setXYZ(i,x*k,y,z*k); } geo.computeVertexNormals(); return geo; })();
    const appleTex=textCanvas(256,128,(c,w,h)=>{ c.fillStyle='#8e1820'; c.fillRect(0,0,w,h); for(let i=0;i<90;i++){ const x=R()*w; c.strokeStyle=R()<.5?'rgba(60,6,10,.35)':'rgba(200,60,50,.25)'; c.lineWidth=1+R()*3; c.beginPath(); c.moveTo(x,0); c.lineTo(x+(R()-.5)*20,h); c.stroke(); }
      const gr=c.createLinearGradient(0,0,0,h); gr.addColorStop(0,'rgba(40,0,6,.45)'); gr.addColorStop(.5,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(150,90,40,.25)'); c.fillStyle=gr; c.fillRect(0,0,w,h); speck(c,w,h,500,['#e8c890'],.5,[1,2]); });
    const appleM=new THREE.MeshPhysicalMaterial({map:appleTex,roughness:.32,clearcoat:.55,clearcoatRoughness:.3});
    const orangeTex=textCanvas(256,256,(c,w,h)=>{ c.fillStyle='#f08a1e'; c.fillRect(0,0,w,h); for(let i=0;i<5000;i++){ c.fillStyle=R()<.5?'rgba(255,190,90,.35)':'rgba(170,70,10,.3)'; c.beginPath(); c.arc(R()*w,R()*h,.8+R()*1.4,0,7); c.fill(); } });
    const orangeM=new THREE.MeshStandardMaterial({map:orangeTex,bumpMap:orangeTex,bumpScale:1.2,roughness:.62}), stalk=mat(0x4a3a20,.8), lf2=mat(0x2f5a2a,.4,{side:THREE.DoubleSide});
    const fruit=(par,kind,x,y,z)=>{ const f=new THREE.Group(); f.position.set(x,y,z); f.rotation.set((R()-.5)*.35,R()*6.28,(R()-.5)*.35); par.add(f); const v=.95+R()*.1;
      if(kind==='a'){ const m=new THREE.Mesh(appleGeo,appleM); m.scale.set(v,v*(.95+R()*.08),v); m.castShadow=true; f.add(m); const st=Cy(.002,.0025,.022,stalk,.002,.045*v,0,f,5); st.rotation.z=(R()-.5)*.6; }
      else { const m=new THREE.Mesh(new THREE.SphereGeometry(.045,24,16),orangeM); m.scale.set(v,v*.78,v); m.castShadow=true; f.add(m); Cy(.006,.007,.006,mat(0x5a6a2a,.7),0,.035*v,0,f,8); } return f; };
    for(const [dz,kind] of [[-.88,'a'],[.88,'o']]){ const g=G(TX,TOP,ZC+dz);
      Lt([[0,0],[.09,0],[.09,.012],[.04,.03],[.03,.12],[.05,.15],[.2,.16],[.2,.172],[0,.172]],lac,0,0,0,g,32);
      for(let i=0;i<10;i++){ const a=i*Math.PI/5, l=new THREE.Mesh(new THREE.CircleGeometry(.05,12),lf2); l.scale.set(1,.45,1); l.rotation.order='YXZ'; l.rotation.y=-a; l.rotation.x=-1.35; l.position.set(Math.cos(a)*.17,.178,Math.sin(a)*.17); g.add(l); }
      const r=kind==='a'?.048:.045, b=.172+r*.82, ring=.105;
      fruit(g,kind,0,b,0); for(let i=0;i<6;i++){ const a=i*Math.PI/3; fruit(g,kind,Math.cos(a)*ring,b,Math.sin(a)*ring); }
      for(let i=0;i<3;i++){ const a=i*Math.PI*2/3+Math.PI/6; fruit(g,kind,Math.cos(a)*.058,b+r*1.45,Math.sin(a)*.058); }
      fruit(g,kind,0,b+r*2.75,0);
      if(kind==='o') for(const sx of [-1,1]){ const l=new THREE.Mesh(new THREE.CircleGeometry(.03,10),lf2); l.scale.set(1,.45,1); l.rotation.set(-1,sx*.8,0); l.position.set(0,b+r*3.4,sx*.025); g.add(l); }
      tag(g,'fruit'); } }

  /* ---------- on each 花几: a pale celadon vase, flowers after the season, the two alike ---------- */
  const at=(pts,t)=>new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))).getPointAt(t);
  const SEASON=(()=>{ const m=+taipeiNow().day.slice(5,7); return m===12||m<=2?0:m<=5?1:m<=8?2:3; })();
  { const cel=new THREE.MeshPhysicalMaterial({color:0x9fbea8,roughness:.2,clearcoat:.7,clearcoatRoughness:.15}), green=mat(0x3f5a2c,.7), leafG=mat(0x2f4a24,.45,{side:THREE.DoubleSide});
    const at=(pts,t)=>new THREE.CatmullRomCurve3(pts.map(p=>new THREE.Vector3(...p))).getPointAt(t);
    const petals=(par,p,r,col,n,cen,cup=.45)=>{ const f=new THREE.Group(); f.position.set(...p); par.add(f); const pm=mat(col,.6,{side:THREE.DoubleSide});
      for(let i=0;i<n;i++){ const a=i*Math.PI*2/n, pt=new THREE.Mesh(new THREE.CircleGeometry(r,8),pm); pt.scale.set(.45,1,1); pt.position.set(Math.cos(a)*r*.8,0,Math.sin(a)*r*.8); pt.rotation.order='YXZ'; pt.rotation.y=-a+Math.PI/2; pt.rotation.x=-Math.PI/2+cup; f.add(pt); }
      Sp(r*.3,mat(cen,.6),0,.003,0,f,8,6); return f; };
    // a 蝴蝶蘭 on each 花几, after the photograph: a white fluted cylinder pot, bark chips on top; six or seven broad glossy
    // leaves arching out and down past the rim; two dark plum stems standing up, the taller one branching, the flowers massed in
    // the upper third, magenta veined, paling to white at the edges, buds at the tips. The two sides are mirror images.
    const poM=new THREE.MeshPhysicalMaterial({color:0xf4f2ee,roughness:.35,clearcoat:.4,clearcoatRoughness:.3}), bark=mat(0x5a3a22,.95);
    const lvM=new THREE.MeshPhysicalMaterial({color:0x2c4a22,roughness:.32,clearcoat:.6,clearcoatRoughness:.25,side:THREE.DoubleSide});
    const stemM=mat(0x3a1c26,.55), budM=mat(0x8a4a6a,.5), colM=mat(0xf4e6a0,.5);
    const petT=textCanvas(128,128,(c,w,h)=>{ const gr=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2); gr.addColorStop(0,'#8e0e58'); gr.addColorStop(.3,'#b8287e'); gr.addColorStop(.62,'#d9619f'); gr.addColorStop(.86,'#f2cfe2'); gr.addColorStop(1,'#fbf2f7');
      c.fillStyle=gr; c.fillRect(0,0,w,h); c.strokeStyle='rgba(120,10,70,.35)'; c.lineWidth=1.2; for(let i=0;i<22;i++){ const a=i/22*Math.PI*2; c.beginPath(); c.moveTo(w/2,h/2); c.lineTo(w/2+Math.cos(a)*w*.4,h/2+Math.sin(a)*h*.4); c.stroke(); } });
    const petM=new THREE.MeshStandardMaterial({map:petT,roughness:.55,side:THREE.DoubleSide}), lipM=mat(0x7a0848,.45,{side:THREE.DoubleSide});
    const orchid=(par,p,s0,tilt)=>{ const f=new THREE.Group(); f.position.copy(p); f.rotation.order='YXZ'; f.rotation.y=Math.PI/2+tilt; f.rotation.x=-.15; f.scale.setScalar(s0*1.35); par.add(f);
      for(const sx of [-1,1]){ const pe=new THREE.Mesh(new THREE.CircleGeometry(.021,18),petM); pe.scale.set(1.05,.95,1); pe.position.set(sx*.019,.003,0); pe.rotation.y=-sx*.2; f.add(pe); }
      for(const a of [Math.PI/2,-Math.PI/2+.6,-Math.PI/2-.6]){ const se=new THREE.Mesh(new THREE.CircleGeometry(.012,14),petM); se.scale.set(.75,1.55,1); se.position.set(Math.cos(a)*.017,Math.sin(a)*.017,-.002); se.rotation.z=a-Math.PI/2; f.add(se); }
      const lip=new THREE.Mesh(new THREE.CircleGeometry(.008,12),lipM); lip.scale.set(1,1.4,1); lip.position.set(0,-.009,.005); f.add(lip); Sp(.0035,colM,0,.004,.005,f,6,5); return f; };
    // one leaf: a strap, narrow at the base, broadest past the middle, a rounded tip; it rises, arches and falls; the blade cupped along the midrib
    const leafGeo=(len,wid,lift,drop)=>{ const geo=new THREE.PlaneGeometry(1,1,24,6), P=geo.attributes.position;
      for(let i=0;i<P.count;i++){ const t=P.getX(i)+.5, v=P.getY(i)*2, wf=t<.6?.38+.62*Math.sin(t/.6*Math.PI/2):Math.sqrt(Math.max(0,1-Math.pow((t-.6)/.4,2.2))), w=v*wid/2*wf;
        P.setXYZ(i,t*len*.96,Math.sin(t*Math.PI*.8)*lift-t*t*drop+Math.abs(v)*wf*wid*.18,w); }
      geo.computeVertexNormals(); return geo; };
    for(const h of HJ){ const o=Math.sign(h.z-ZC), g=G(h.x,h.H+PH,h.z);
      // the pot: a straight-sided cylinder, slightly narrower at the foot, fluted all round, a rounded foot and a plain rim
      { const pr=[[0,0],[.075,0],[.082,.008],[.085,.02],[.093,.15],[.094,.162],[.088,.165],[.086,.152],[.0,.152]], geo=new THREE.LatheGeometry(pr.map(([r,y])=>new THREE.Vector2(r,y)),96), P=geo.attributes.position;
        for(let i=0;i<P.count;i++){ const x=P.getX(i), y=P.getY(i), z=P.getZ(i), a=Math.atan2(z,x); if(y>.024&&y<.145){ const k=1+.022*Math.abs(Math.cos(a*14)); P.setX(i,x*k); P.setZ(i,z*k); } }
        geo.computeVertexNormals(); const m=new THREE.Mesh(geo,poM); m.castShadow=true; g.add(m); }
      Cy(.085,.085,.006,mat(0x3a2818,.95),0,.148,0,g,24);
      for(let i=0;i<34;i++){ const a=R()*6.28, r=Math.sqrt(R())*.078, b=Sp(.009+R()*.006,bark,Math.cos(a)*r,.152+R()*.006,Math.sin(a)*r,g,6,4); b.scale.set(1.3,.55,1); b.rotation.y=R()*3; }
      // leaves: mostly spread to the two sides and the front, as in the photograph
      const LV=[[-.25,.27,.085,.05,.13],[.25,.27,.085,.05,.13],[Math.PI-.2,.26,.08,.05,.12],[Math.PI+.2,.25,.08,.05,.12],[Math.PI/2+.35,.2,.075,.06,.1],[-Math.PI/2-.35,.18,.07,.06,.09],[Math.PI/2-.5,.16,.07,.07,.08]];
      for(const [a,len,wid,lift,drop] of LV){ const lf=new THREE.Mesh(leafGeo(len,wid,lift,drop),lvM); lf.position.set(0,.16,0); lf.rotation.y=(o>0?a:-a)+Math.PI/2; lf.castShadow=true; g.add(lf); }
      // the stems (y up, x toward the room, z = o toward the hall's side)
      const top=.16, main=[[0,top,0],[-.005,top+.17,-o*.005],[0,top+.33,-o*.015],[.008,top+.43,o*.01],[.015,top+.48,o*.05],[.02,top+.485,o*.095]];
      const br=[[-.004,top+.3,-o*.012],[0,top+.35,o*.04],[.01,top+.37,o*.09],[.015,top+.36,o*.13]];
      const sub=[[.012,top,-o*.012],[.012,top+.15,-o*.03],[.016,top+.27,-o*.055],[.02,top+.34,-o*.1],[.026,top+.345,-o*.14]];
      for(const [pts,n,from,sz] of [[main,6,.55,1],[br,3,.35,.9],[sub,5,.5,.95]]){ tube(pts,.003,stemM,g,28,5,.002);
        for(let i=0;i<n;i++){ const t=from+(1-from)*i/(n-1)*.84, q=at(pts,t), k=sz*(1-.22*i/(n-1)), side=(i%2?1:-1)*.35; orchid(g,new THREE.Vector3(q.x+.012,q.y-.008,q.z+side*.012),k,side); }
        for(let i=0;i<2;i++){ const q=at(pts,.95+i*.04); Sp(.006-.0015*i,budM,q.x,q.y-.002,q.z,g,8,6); } }
      tag(g,'hua'); } }

  /* ---------- 釋迦牟尼佛: a gilt brass seated Buddha (earth-touching), between the two lamps, a little taller than they are ----------
     A photogrammetry scan the owner downloaded (public licence, checked by the owner), cut to 110k faces with its colours
     baked into the vertices (vr/buddha-gilt.bin: 'BDH2', vertex and face counts, the box, 16-bit positions, 8-bit sRGB
     colours, 32-bit indices). Its own front faces +x after a turn of 0.97 rad. */
  const BUD={h:.72,x:SX,z:ZC};
  { const g=G(BUD.x,TOP,BUD.z); g.rotation.y=Math.PI/2-.6; BUD.g=g;
    LATE.push(fetch('buddha-gilt.bin').then(r=>r.ok?r.arrayBuffer():Promise.reject(r.status)).then(buf=>{ const dv=new DataView(buf), nv=dv.getUint32(4,true), nf=dv.getUint32(8,true), f=i=>dv.getFloat32(12+i*4,true);
      let o=36; const qp=new Uint16Array(buf,o,nv*3); o+=nv*6; const qc=new Uint8Array(buf,o,nv*3); o+=nv*3; o=(o+3)&~3; const ix=new Uint32Array(buf,o,nf*3);
      const k=BUD.h/f(5), pos=new Float32Array(nv*3), col=new Float32Array(nv*3), c=new THREE.Color(), cx=f(0)+f(3)/2, cy=f(1)+f(4)/2;
      for(let i=0;i<nv;i++){ const x=f(0)+qp[i*3]/65535*f(3), y=f(1)+qp[i*3+1]/65535*f(4), z=f(2)+qp[i*3+2]/65535*f(5);
        pos[i*3]=(x-cx)*k; pos[i*3+1]=(z-f(2))*k; pos[i*3+2]=-(y-cy)*k;                                                        // the scan is z-up
        c.setRGB(qc[i*3]/255,qc[i*3+1]/255,qc[i*3+2]/255,THREE.SRGBColorSpace); col[i*3]=c.r; col[i*3+1]=c.g; col[i*3+2]=c.b; }
      const geo=new THREE.BufferGeometry(); geo.setAttribute('position',new THREE.BufferAttribute(pos,3)); geo.setAttribute('color',new THREE.BufferAttribute(col,3)); geo.setIndex(new THREE.BufferAttribute(ix,1)); geo.computeVertexNormals();
      const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,metalness:.3,roughness:.42})); m.castShadow=true; g.add(m); tag(g,'buddha'); }).catch(e=>console.warn('buddha',e))); }

  /* ---------- on the 八仙桌: a low stand with three cups of water ---------- */
  { const Tp=TOP, g=G(X0+.03+.6,Tp,ZC);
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
  // (the player itself is shut away in the altar's drawer; the panel's 佛號 button turns it on and off, its light shows it is on)
  CHANT.led=new THREE.MeshBasicMaterial({color:0x331a0a}); ZL_LIVE.push(CHANT.led);
  const chantList=()=>Array.isArray(VRD.chants)?VRD.chants.filter(c=>c&&c.file):[];
  function chantSync(){ const C=HOUSE.chant, L=chantList(), want=C&&L[C.i]?L[C.i].file:(CHANT.zk&&L[0]?L[0].file:null);
    if(want!==CHANT.cur){ if(CHANT.a){ CHANT.a.pause(); CHANT.a=null; } CHANT.cur=want; if(want){ const a=new Audio(want.startsWith('/music/')?want:(/^(\/|https?:)/.test(want)?encodeURI(want):'music/'+encodeURIComponent(want))); a.loop=true; a.volume=0; CHANT.a=a; a.play().catch(()=>{}); } }
    CHANT.led.color.setHex(want?0xff9a3a:0x331a0a); }
  ZL_ANIM.push(()=>{ const zk=(()=>{ const m=taipeiNow().min; return m>=ZK.a&&m<ZK.b; })(); if(zk!==CHANT.zk){ CHANT.zk=zk; CHANT.lastOn=null; }
    if((HOUSE.chant&&HOUSE.chant.i)!==CHANT.lastI||!!HOUSE.chant!==CHANT.lastOn){ CHANT.lastI=HOUSE.chant&&HOUSE.chant.i; CHANT.lastOn=!!HOUSE.chant; chantSync(); }
    if(CHANT.a){ const inside=window.__inZT(ME), d=Math.hypot(ME.x-(GZ.x+.3),ME.z-ZC); CHANT.a.volume=inside?Math.max(.12,Math.min(.8,1.2-d*.12)):Math.max(0,.15-Math.max(0,d-6)*.02); } });



  /* ---------- 大磬 and 木魚 either side of the 八仙桌, as in a temple hall ----------
     Each on a carved hexagonal stand with cabriole legs and a stretcher ring, on a thick round brocade cushion (磬墊, 魚墊).
     The 磬: a deep bronze bowl, thick-lipped, faintly turned in at the rim, two cast bands, a wrapped striker resting in it.
     The 木魚: red lacquer, a round, slightly flattened body; the mouth a deep slit across the front ending in round holes;
     gilt scales over the back; on top two fish heads meet over a pearl; a padded mallet beside it. */
  { const brocade=(base,pat)=>textCanvas(256,64,(c,w,h)=>{ c.fillStyle=base; c.fillRect(0,0,w,h); c.strokeStyle=pat; c.lineWidth=1.5; for(let x=8;x<w;x+=16) for(let y=8;y<h;y+=16){ c.beginPath(); c.arc(x+(y/16%2)*8,y,4.5,0,Math.PI*2); c.stroke(); } c.fillStyle=pat; c.fillRect(0,0,w,4); c.fillRect(0,h-4,w,4); });
    const bronzeQ=new THREE.MeshStandardMaterial({color:0x8a6a36,roughness:.34,metalness:.85}), bandM=new THREE.MeshStandardMaterial({color:0x5a4220,roughness:.5,metalness:.7});
    const stand=(z,cushTex,trim)=>{ const g=G(GZ.x,0,z), Hs=.6;
      const top=Cy(.22,.22,.032,ky,0,Hs-.016,0,g,6); top.rotation.y=Math.PI/6;
      const ap=Cy(.2,.19,.05,kyV,0,Hs-.057,0,g,6); ap.rotation.y=Math.PI/6;
      for(let i=0;i<6;i++){ const a=i*Math.PI/3, c=Math.cos(a), s2=Math.sin(a); tube([[c*.17,Hs-.08,s2*.17],[c*.18,Hs-.25,s2*.18],[c*.15,.2,s2*.15],[c*.17,.06,s2*.17],[c*.21,.012,s2*.21]],.017,kyV,g,24,8,.012); Sp(.016,kyV,c*.21,.012,s2*.21,g,8,6); }
      const ring=new THREE.Mesh(new THREE.TorusGeometry(.155,.011,6,6),ky); ring.rotation.x=Math.PI/2; ring.rotation.z=Math.PI/6; ring.position.y=.17; g.add(ring);
      // the cushion: fat and round, a corded edge
      const cm=new THREE.MeshStandardMaterial({map:cushTex,roughness:.85}); const cu=Lt([[0,0],[.15,0],[.175,.015],[.185,.04],[.178,.065],[.15,.078],[0,.082]],cm,0,Hs,0,g,32);
      const cord=new THREE.Mesh(new THREE.TorusGeometry(.183,.008,6,40),mat(trim,.6)); cord.rotation.x=Math.PI/2; cord.position.y=Hs+.04; g.add(cord);
      OBST.push({x0:GZ.x-.24,x1:GZ.x+.24,z0:z-.24,z1:z+.24}); return [g,Hs+.072]; };
    { const [g,y]=stand(ZC+GZ.L/2+.4,brocade('#c89a2a','#8a2a18'),0x8a2a18);
      Lt([[0,0],[.07,0],[.12,.012],[.158,.04],[.182,.08],[.19,.13],[.186,.17],[.18,.198],[.176,.208],[.168,.209],[.163,.2],[.17,.17],[.174,.13],[.166,.085],[.144,.05],[.105,.028],[0,.022]],bronzeQ,0,y,0,g,64);
      for(const [yy,r] of [[.175,.187],[.165,.188],[.07,.174]]){ const b=new THREE.Mesh(new THREE.TorusGeometry(r,.0025,4,64),bandM); b.rotation.x=Math.PI/2; b.position.y=y+yy; g.add(b); }
      const st=G(.02,y+.03,0,0,g); st.rotation.z=-.85; Cy(.011,.013,.34,kyV,0,.17,0,st,10); Cy(.024,.024,.07,mat(0x6a4a2a,.9),0,.33,0,st,14); Sp(.024,mat(0x6a4a2a,.9),0,.365,0,st,12,8);
      tag(g,'qing'); }
    { const diam=textCanvas(512,128,(c,w,h)=>{ const n=8, dw=w/n; for(let i=0;i<n;i++) for(const [yy,col] of [[0,'#c83a24'],[h,'#c83a24']]){ }
        c.fillStyle='#c83c24'; c.fillRect(0,0,w,h);
        for(let i=0;i<=24;i++){ const x=i*w/24, dd=w/48; c.fillStyle='#ece0c8'; c.beginPath(); c.moveTo(x,h*.22); c.lineTo(x+dd,h*.5); c.lineTo(x,h*.78); c.lineTo(x-dd,h*.5); c.closePath(); c.fill(); }
        c.fillStyle='#ece0c8'; c.fillRect(0,h*.82,w,h*.18);
        for(let k=0;k<2600;k++){ c.fillStyle=R()<.5?'rgba(230,190,90,.5)':'rgba(255,255,255,.25)'; c.fillRect(R()*w,R()*h,1.5,1.5); } });
      const [g,y]=stand(ZC-GZ.L/2-.4,diam,0xd8b060);
      // the body, after the owner's photographs: one piece of honey-coloured wood, round, a little flattened, oiled so the grain
      // shows; across the front a deep carved mouth, a slight smile, each end turning into a round hole on the flank. The
      // mouth and holes are cut into the surface itself (the vertices pushed in and shaded), not painted on. Front = +x.
      const grain=textCanvas(512,256,(c,w,h)=>{ c.fillStyle='#c4925a'; c.fillRect(0,0,w,h);
        for(let i=0;i<9;i++){ c.fillStyle=`rgba(${R()<.5?'228,190,135':'150,96,50'},.16)`; c.fillRect(R()*w,0,24+R()*60,h); }
        for(let i=0;i<70;i++){ const y0=R()*h, a=5+R()*12, f=1+R()*2; c.strokeStyle=R()<.55?`rgba(118,70,32,${.06+R()*.12})`:`rgba(238,205,150,${.08+R()*.14})`; c.lineWidth=.6+R()*1.8; c.beginPath();
          for(let x=0;x<=w;x+=8){ const yy=y0+Math.sin(x/w*Math.PI*2*f+i)*a; x?c.lineTo(x,yy):c.moveTo(x,yy); } c.stroke(); } });
      const wood=new THREE.MeshPhysicalMaterial({map:grain,roughness:.36,clearcoat:.4,clearcoatRoughness:.3});
      const Rb=.17, geo=new THREE.SphereGeometry(Rb,160,96), P=geo.attributes.position, col=new Float32Array(P.count*3);
      const ARC=1.85, mouthY=a=>-.12*Rb+.1*Rb*Math.pow(a/ARC,2), halfH=a=>.011*(1-.3*Math.pow(a/ARC,2));
      for(let i=0;i<P.count;i++){ let x=P.getX(i), y=P.getY(i), z=P.getZ(i); const a=Math.atan2(-z,x); let k=1, shade=1;
        y*=.86; if(y<-.78*Rb*.86){ const f=(y+.78*Rb*.86)*.5; y=-.78*Rb*.86+f; }                                          // flattened, a flat foot
        if(Math.abs(a)<ARC+.25){ const yc=mouthY(Math.min(Math.abs(a),ARC)), hh=halfH(Math.min(Math.abs(a),ARC));
          if(Math.abs(a)<=ARC){ const d=Math.abs(y-yc)/hh; if(d<1.5){ const t=d<1?1:Math.max(0,(1.5-d)/.5); k=1-.3*t*t; shade=1-.9*t; } }
          for(const sa of [-1,1]){ const ex=Math.cos(sa*ARC), ez=-Math.sin(sa*ARC), ey=mouthY(ARC), dd=Math.hypot(x/Rb-ex,(y-ey)/Rb,z/Rb-ez); if(dd<.2){ const t=Math.min(1,(.2-dd)/.06); k=Math.min(k,1-.35*t); shade=Math.min(shade,1-.95*t); } } }
        P.setXYZ(i,x*k,y*(k<1?1:1),z*k); col[i*3]=col[i*3+1]=col[i*3+2]=shade; }
      geo.computeVertexNormals();
      const body=new THREE.Mesh(geo,wood); body.position.y=y+.78*Rb*.86-.004; body.castShadow=true; g.add(body);
      const hollow=Sp(Rb*.8,mat(0x1a0e06,.95),0,0,0,body,32,20); hollow.scale.y=.86;                     // the dark hollow inside, seen through the mouth
      // the mallet laid on the stand's edge in front: a slim turned stick, a ball of wrapped cloth
      const ml=G(.15,y-.04,.02,0,g); ml.rotation.set(0,.4,Math.PI/2); Cy(.008,.01,.3,new THREE.MeshPhysicalMaterial({color:0xc4925a,roughness:.4}),0,0,0,ml,10); const hd=Sp(.026,mat(0xe8e0d0,.9),0,.17,0,ml,14,10); hd.scale.set(1,1.15,1);
      tag(g,'muyu'); } }

  /* ---------- 經櫃: the 大正新脩大藏經, 100 volumes, along the two side walls between the back corner and the side doors ----------
     Two cabinets a side in 櫸木: glazed upper part with three shelves, panelled doors below. On the viewer's right (−z wall)
     volumes 1–55 (the 正編), on the left (+z wall) 56–100 (續編, 圖像, 昭和法寶總目錄) and a few 課誦本. The spine labels are
     the volume names as in CBETA's 原書目錄 for T01–T55 and T85, and the printed series for the rest. */
  const TAI=(()=>{ const d=['','一','二','三','四','五','六','七','八','九'], cn=k=>k===100?'一百':k<10?d[k]:(k<20?'十':d[Math.floor(k/10)]+'十')+d[k%10];
    const L=[null]; const put=(a,b,name,start=1)=>{ for(let v=a;v<=b;v++) L[v]=name+cn(v-a+start); };
    L[1]='阿含部上'; L[2]='阿含部下'; L[3]='本緣部上'; L[4]='本緣部下'; put(5,8,'般若部'); L[9]='法華部全・華嚴部上'; L[10]='華嚴部下'; L[11]='寶積部上'; L[12]='寶積部下・涅槃部全'; L[13]='大集部全';
    put(14,17,'經集部'); put(18,21,'密教部'); put(22,24,'律部'); L[25]='釋經論部上'; L[26]='釋經論部下・毘曇部一'; put(27,29,'毘曇部',2); L[30]='中觀部全・瑜伽部上'; L[31]='瑜伽部下'; L[32]='論集部全';
    put(33,39,'經疏部'); L[40]='律疏部全・論疏部一'; put(41,43,'論疏部',2); L[44]='論疏部五・諸宗部一'; put(45,48,'諸宗部',2); put(49,52,'史傳部'); L[53]='事彙部上'; L[54]='事彙部下・外教部全'; L[55]='目錄部全';
    put(56,61,'續經疏部'); L[62]='續律疏部全'; put(63,69,'續論疏部'); L[70]='續論疏部八・續諸宗部一'; put(71,83,'續諸宗部',2); L[84]='續諸宗部十五・悉曇部全'; L[85]='古逸部全・疑似部全';
    put(86,97,'圖像部'); put(98,100,'昭和法寶總目錄'); return {L,cn}; })();
  ZT.TAISHO=TAI.L;
  // the rest of the shelves (CBETA's 原書目錄): 卍新纂續藏經 X01–X88 by 部, 嘉興藏 J01–J40
  const XB=n=>n<=2?'印度撰述':n<=37?'大小乘釋經部':n<=44?'大小乘釋律部':n<=53?'大小乘釋論部':n<=73?'諸宗著述部':n===74?'禮懺部':'史傳部';
  const BOOKS=[...Array.from({length:100},(_,i)=>({s:'大正藏',n:i+1,u:'卷',p:TAI.L[i+1]})),...Array.from({length:88},(_,i)=>({s:'卍續藏',n:i+1,u:'冊',p:XB(i+1)})),
    ...Array.from({length:40},(_,i)=>({s:'嘉興藏',n:i+1,u:'冊'}))];
  { const BT=.06, BH=.27, BD=.19, pageM=mat(0xe8e0cc,.9), clothM=mat(0x1e2838,.7);
    const spines=(vols)=>textCanvas(64*vols.length,280,(c,w,h)=>{ vols.forEach((v,i)=>{ const x=i*64, BG={'大正藏':['#1d2737','#202b3c'],'卍續藏':['#4a1c1a','#521f1c'],'嘉興藏':['#3a2c1c','#40301f'],'大藏經補編':['#1f3328','#22382c']}[v.s]||['#1d2737','#202b3c']; c.fillStyle=BG[i%2]; c.fillRect(x,0,64,h); c.fillStyle='rgba(0,0,0,.35)'; c.fillRect(x,0,2,h); c.fillRect(x+62,0,2,h);
      c.fillStyle='#c9a85a'; for(const y of [8,13,h-13,h-8]) c.fillRect(x+5,y,54,2); c.textAlign='center'; c.textBaseline='middle';
      const col=(t,y0,fs)=>{ c.font=`${fs}px "Noto Serif TC",serif`; [...t].forEach((ch,k)=>c.fillText(ch,x+32,y0+k*fs*1.05)); return y0+[...t].length*fs*1.05; };
      const fs0=[...v.s].length>3?11:13; let y=col(v.s,24,fs0)+5; y=col('第'+TAI.cn(v.n)+v.u,y,15)+6; if(v.p){ const nm=v.p.replace('・',''); col(nm,y,Math.min(14,(h-22-y)/[...nm].length/1.05)); } }); });
    const row=(par,vols,x0,y)=>{ const w=vols.length*BT, t=spines(vols), front=new THREE.MeshStandardMaterial({map:t,roughness:.6});
      const m=new THREE.Mesh(new THREE.BoxGeometry(w,BH,BD),[clothM,clothM,pageM,pageM,front,clothM]); m.position.set(x0+w/2,y+BH/2,0); par.add(m); return x0+w; };
    const glass=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:.04,transparent:true,opacity:.1,depthWrite:false});
    const cabinet=(x,z,face,shelves)=>{ const W=1.0, D=.4, H=2.38, g=G(x,0,z,face);         // local +z faces the room
      for(const sx of [-1,1]) B(.025,H,D,ky,sx*(W/2-.0125),H/2,0,g);
      B(W,.03,D,ky,0,H-.015,0,g); B(W+.05,.035,D+.03,ky,0,H+.0175,.015,g); B(W+.08,.02,D+.05,ky,0,H+.045,.025,g);      // top, cornice
      B(W-.05,.012,D-.02,kyV,0,H/2,-D/2+.006,g).rotation.x=Math.PI/2; B(W-.05,H-.1,.012,kyV,0,H/2,-D/2+.006,g);            // back
      B(W,.09,D-.02,mat(0x3a2414,.6),0,.045,-.01,g); B(W,.02,D,ky,0,.1,0,g); B(W,.025,D,ky,0,.84,0,g);
      // lower doors
      for(const sx of [-1,1]){ const cx=sx*(W/4-.005); B(W/2-.03,.68,.018,ky,cx,.47,D/2-.009,g); B(W/2-.13,.56,.006,kyV,cx,.47,D/2+.003,g); Cy(.006,.006,.05,brass,sx*.035,.5,D/2+.01,g,8); }
      // three shelves and the books
      const sy=[.865,1.23,1.595,1.96];
      for(let i=0;i<4;i++){ B(W-.05,.018,D-.04,ky,0,sy[i],-.01,g); const vols=shelves[i]; if(!vols) continue;
        const bg=G(0,0,-.02,0,g); let xx=-(W-.06)/2+.02; if(vols.length) xx=row(bg,vols,xx,sy[i]+.009);
                B(.012,.2,.12,brassD,xx+.012,sy[i]+.11,-.03,g); }                                                                  // a brass bookend
      // glazed doors
      for(const sx of [-1,1]){ const cx=sx*(W/4-.005), dh=H-.03-.85; B(W/2-.02,.03,.02,ky,cx,.865+dh-.015,D/2-.01,g); B(W/2-.02,.03,.02,ky,cx,.865+.015,D/2-.01,g);
        for(const ex of [-1,1]) B(.03,dh,.02,ky,cx+ex*(W/4-.025),.865+dh/2,D/2-.01,g); plane(W/2-.08,dh-.06,glass,cx,.865+dh/2,D/2-.008,0,0,g); }
      tag(g,'jing'); OBST.push(face===0||Math.abs(face)===Math.PI?{x0:x-W/2,x1:x+W/2,z0:z-D/2,z1:z+D/2}:{x0:x-D/2,x1:x+D/2,z0:z-W/2,z1:z+W/2}); return g; };
    const shelvesOf=list=>{ const per=[15,14,14,14], out=[]; let k=0; for(const n of per){ out.push(list.slice(k,k+n)); k+=n; } return out.reverse(); };
    const C=[0,1,2,3].map(i=>shelvesOf(BOOKS.slice(i*57,i*57+57)));
    // right side (−z wall, facing +z): read from the back corner (viewer's left) toward the side door; then the left side
    cabinet(-13.18,Z0+.21,0,C[0]); cabinet(-12.13,Z0+.21,0,C[1]);
    cabinet(-12.13,Z1-.21,Math.PI,C[2]); cabinet(-13.18,Z1-.21,Math.PI,C[3]); }

  /* ---------- 讀經: four reading tables, two seats each, in two rows either side of a 0.9 m aisle on the 拜墊's line ----------
     Readers face the picture. Each table: the 花几's pattern at writing height; each seat a 圈椅 and a folding reading stand
     with 地藏菩薩本願經 open at its first page. */
  SEAT_KIND.ztread={eye:1.12,pitch:-.3,front:true,sink:-.44,get label(){ return NT('ft.read',0); },get hello(){ return NT('ft.read',1); },status:()=>NT('ft.read',0)};
  SEAT_KIND.ztsit={eye:1.12,pitch:-.05,front:true,sink:-.44,get label(){ return NT('ft.tsy',0); },get hello(){ return NT('ft.tsy',1); },status:()=>NT('ft.tsy',0)};
  const READ={rows:[-10.75,-8.95],dz:.95+.6,seats:[]};      // tables 1.2 m, their inner ends 0.95 m from the axis: the door's 1.84 m stays clear
  /* ---------- 地藏菩薩本願經 on the reading stands: the whole sutra, to read page by page ----------
     The text (vr/dizang-jing.json) is CBETA's T13n0412 (XML TEI P5), kept as it is, punctuation and all, with CBETA's header,
     as its notice asks; non-commercial use only. Laid out as a printed sutra book: 17 characters to a column, 10 columns to a
     page, read right to left, two pages open at once. Clicking a stand opens it full-screen; each stand shows the spread its
     reader last left it at (each visitor reads on their own; the page is remembered in this browser). */
  const DZ={pages:null,spreads:null,toc:[],stands:[],cur:(()=>{ try{ return JSON.parse(localStorage.getItem('zt.dz')||'{}'); }catch{ return {}; } })()};
  const DZ_ROWS=17, DZ_COLS=10;
  function dzLayout(items){ const cols=[], toc=[]; const push=(t,o={})=>cols.push(Object.assign({t},o));
    const wrap=(t,ind,o)=>{ const ch=[...t]; let first=true; while(ch.length){ const n=DZ_ROWS-(first?ind:0); push(ch.splice(0,n).join(''),Object.assign({ind:first?ind:0},o)); first=false; } };
    for(const [k,t] of items){
      if(k==='juan'){ if(cols.length%(DZ_COLS*2)) while(cols.length%(DZ_COLS*2)) push(''); toc.push({t,col:cols.length}); push(t,{b:1}); }
      else if(k==='by') push(t,{ind:Math.max(0,DZ_ROWS-[...t].length),s:1});
      else if(k==='head'){ push(''); toc.push({t,col:cols.length}); push(t,{ind:2,b:1}); }
      else if(k==='p') wrap(t,0,{});
      else if(k==='lg') for(const l of t) wrap(l,2,{});
      else if(k==='juanend') push(t,{b:1,ind:0}); }
    const src=String(NT('ft.dzui',1)||'經文取自CBETA電子佛典T13n0412（XML TEI P5，2026-10-29版）。依CBETA版權聲明，限非營利使用。');
    if(cols.length%DZ_COLS) while(cols.length%DZ_COLS) push(''); wrap(src,0,{s:1});
    const pages=[]; for(let i=0;i<cols.length;i+=DZ_COLS) pages.push(cols.slice(i,i+DZ_COLS)); if(pages.length%2) pages.push([]);
    DZ.pages=pages; DZ.spreads=pages.length/2; DZ.toc=toc.map(e=>({t:e.t,sp:Math.floor(e.col/(DZ_COLS*2))})); }
  const ROT=new Set([...'「」『』（）—…〈〉《》'] ), SMALL=new Set([...'，。、：；！？']);
  function dzDraw(c,W,H,sp){ c.fillStyle='#f3ead4'; c.fillRect(0,0,W,H); c.fillStyle='rgba(120,90,40,.06)'; for(let i=0;i<300;i++) c.fillRect((i*137.5)%W,(i*91.7)%H,2,2);
    c.fillStyle='rgba(0,0,0,.07)'; c.fillRect(W/2-W*.006,0,W*.012,H);
    const m=W*.04, pw=W/2-2*m, ph=H-2*m, cw=pw/DZ_COLS, chh=ph/DZ_ROWS, fs=Math.min(cw,chh)*.8;
    c.strokeStyle='rgba(150,40,30,.45)'; c.lineWidth=Math.max(1,W/500); c.strokeRect(W/2+m*.6,m*.6,pw+m*.8,ph+m*.8); c.strokeRect(m*.4,m*.6,pw+m*.8,ph+m*.8);
    if(!DZ.pages){ return; }
    c.textAlign='center'; c.textBaseline='middle';
    [[DZ.pages[sp*2],W/2+m+pw],[DZ.pages[sp*2+1],m+pw]].forEach(([pg,right])=>{ (pg||[]).forEach((col,ci)=>{ const x=right-(ci+.5)*cw;
      c.fillStyle=col.s?'#5a4a3a':'#1f1a17'; [...col.t].forEach((ch,ri)=>{ const y=m+((col.ind||0)+ri+.5)*chh, f=(col.s?.8:1)*fs;
        c.font=`${col.b?'bold ':''}${f}px "Noto Serif TC",serif`;
        if(SMALL.has(ch)){ c.font=`${f*.8}px "Noto Serif TC",serif`; c.fillText(ch,x+cw*.28,y-chh*.28); }
        else if(ROT.has(ch)){ c.save(); c.translate(x,y); c.rotate(Math.PI/2); c.fillText(ch,0,0); c.restore(); }
        else c.fillText(ch,x,y); }); }); });
    c.fillStyle='#8a7a66'; c.font=`${fs*.6}px "Noto Serif TC",serif`; c.fillText(String(sp*2+1),W/2+m+pw/2,H-m*.35); c.fillText(String(sp*2+2),m+pw/2,H-m*.35); }
  function dzStandPaint(i){ const S=DZ.stands[i]; if(!S) return; const sp=Math.min((DZ.cur[i]|0),(DZ.spreads||1)-1); dzDraw(S.ctx,S.cv.width,S.cv.height,Math.max(0,sp)); S.tex.needsUpdate=true; }
  fetch('dizang-jing.json').then(r=>r.json()).then(d=>{ dzLayout(d.items); DZ.data=d; const redraw=()=>DZ.stands.forEach((_,i)=>dzStandPaint(i)); redraw(); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(redraw); }).catch(e=>console.warn('dizang',e));
  // the reader
  const dzUI=document.createElement('div'); dzUI.id='dzui'; dzUI.style.cssText='position:fixed;inset:0;z-index:60;display:none;align-items:center;justify-content:center;background:rgba(24,20,16,.55);font-family:"Noto Serif TC",serif';
  dzUI.innerHTML='<div style="background:#f4efe4;color:#2b2621;border:1px solid #cfc6b4;padding:8px 10px 10px;max-width:97vw;box-sizing:border-box"><div class="bar" style="display:flex;gap:8px;align-items:center;margin-bottom:6px;font-size:14px"><span class="t" style="flex:1"></span><select class="toc" style="font:inherit;max-width:40vw"></select><button class="nx">◀</button><span class="pg" style="min-width:5em;text-align:center"></span><button class="pv">▶</button><button class="x">✕</button></div><canvas width="2" height="2" style="display:block;width:min(94vw,calc((92vh - 40px)*1.4286));height:auto"></canvas></div>';
  document.body.appendChild(dzUI);
  const dzC=dzUI.querySelector('canvas'), dzX=dzC.getContext('2d'); let dzAt=-1;
  function dzShow(){ const i=dzAt, sp=Math.max(0,Math.min((DZ.cur[i]|0),DZ.spreads-1)); DZ.cur[i]=sp; try{ localStorage.setItem('zt.dz',JSON.stringify(DZ.cur)); }catch{}
    dzDraw(dzX,dzC.width,dzC.height,sp); dzUI.querySelector('.pg').textContent=(sp+1)+' / '+DZ.spreads;
    const sel=dzUI.querySelector('.toc'); let k=0; DZ.toc.forEach((e,j)=>{ if(e.sp<=sp) k=j; }); sel.value=String(k); dzStandPaint(i); }
  function dzOpen(i){ if(!DZ.pages){ toast('經文載入中…',2000); return; } if(document.pointerLockElement) document.exitPointerLock();
    const L=String(NT('ft.dzui',0)||'地藏菩薩本願經,目錄,下一頁,上一頁,關閉').split(/[,，]/); dzUI.querySelector('.t').textContent=L[0];
    const sel=dzUI.querySelector('.toc'); sel.innerHTML='<option disabled>'+(L[1]||'目錄')+'</option>'+DZ.toc.map((e,j)=>`<option value="${j}">${e.t}</option>`).join('');
    dzUI.querySelector('.nx').title=L[2]||'下一頁'; dzUI.querySelector('.pv').title=L[3]||'上一頁'; dzUI.querySelector('.x').title=L[4]||'關閉';
    if(dzC.width<1400){ dzC.width=1400; dzC.height=980; }                                                     // sized only when first opened
    dzAt=i; dzUI.style.display='flex'; dzShow(); }
  const dzClose=()=>{ dzUI.style.display='none'; dzAt=-1; };
  const dzGo=d=>{ if(dzAt<0) return; DZ.cur[dzAt]=Math.max(0,Math.min(DZ.spreads-1,(DZ.cur[dzAt]|0)+d)); dzShow(); };
  dzUI.querySelector('.nx').onclick=()=>dzGo(1); dzUI.querySelector('.pv').onclick=()=>dzGo(-1); dzUI.querySelector('.x').onclick=dzClose;
  dzUI.querySelector('.toc').onchange=e=>{ const t=DZ.toc[+e.target.value]; if(t){ DZ.cur[dzAt]=t.sp; dzShow(); } };
  dzUI.addEventListener('pointerdown',e=>{ if(e.target===dzUI) dzClose(); });
  dzC.addEventListener('click',e=>{ const r=dzC.getBoundingClientRect(); dzGo(e.clientX-r.left<r.width/2?1:-1); });     // the left half turns on, the right half back
  addEventListener('keydown',e=>{ if(dzAt<0) return; if(e.key==='ArrowLeft'){ dzGo(1); } else if(e.key==='ArrowRight'){ dzGo(-1); } else if(e.key==='Escape'){ dzClose(); } else return; e.preventDefault(); e.stopImmediatePropagation(); },true);
  ZT.dzOpen=dzOpen;
  function quanyi(x,z,rot){ const g=G(x,0,z,rot), r=.019, SH=.47;
    B(.56,.032,.46,ky,0,SH,0,g).castShadow=true; B(.5,.02,.4,mat(0x8a6a44,.85),0,SH+.017,0,g);
    for(const [sx,sz] of [[-1,1],[1,1],[-1,-1],[1,-1]]) Cy(r,r,SH,kyV,sx*.255,SH/2,sz*.205,g,10);
    for(const sx of [-1,1]){ Cy(r*.9,r*.9,.2,kyV,sx*.265,SH+.1,.19,g,10); Cy(r,r,.33,kyV,sx*.255,SH+.165,-.205,g,10); }
    tube([[-.33,SH+.2,.26],[-.29,SH+.22,.18],[-.285,SH+.27,.02],[-.25,SH+.31,-.16],[-.12,SH+.33,-.24],[0,SH+.335,-.255],[.12,SH+.33,-.24],[.25,SH+.31,-.16],[.285,SH+.27,.02],[.29,SH+.22,.18],[.33,SH+.2,.26]],.017,kyV,g,48,8,.017);
    const splat=B(.17,.3,.016,ky,0,SH+.17,-.225,g); splat.rotation.x=-.12;
    B(.5,.05,.016,ky,0,SH-.04,.22,g); for(const sx of [-1,1]) B(.016,.05,.38,ky,sx*.25,SH-.04,0,g);
    B(.5,.022,.03,ky,0,.08,.21,g); for(const sx of [-1,1]) B(.022,.022,.38,ky,sx*.255,.14,0,g); B(.5,.022,.022,ky,0,.16,-.205,g);
    return g; }
  function readStand(x,z){ const g=G(x,.76,z,Math.PI/2);          // local +z toward the reader (+x)
    for(const sx of [-1,1]){ const l=B(.018,.012,.2,kyV,sx*.1,.005,0,g); }
    const back=G(0,.01,-.06,0,g); back.rotation.x=-.62; B(.29,.2,.01,ky,0,.1,0,back); B(.29,.02,.03,ky,0,.01,.015,back);
    const cv=document.createElement('canvas'); cv.width=700; cv.height=490; const tex=new THREE.CanvasTexture(cv); tex.colorSpace=THREE.SRGBColorSpace; tex.anisotropy=MAXANI;
    const i=DZ.stands.length; DZ.stands.push({cv,ctx:cv.getContext('2d'),tex}); dzStandPaint(i);
    plane(.27,.19,new THREE.MeshStandardMaterial({map:tex,roughness:.85}),0,.11,.008,0,0,back);
    const u={type:'fotang',k:'sutra',i,aim:()=>NT('ft.aim.sutra',0)||'翻閱地藏經'}; g.traverse(o=>{ if(o.isMesh){ o.userData=u; pickables.push(o); } }); return g; }
  for(const rx of READ.rows) for(const sz of [-1,1]){ const tz=ZC+sz*READ.dz; waisted({L:1.3,D:.55,H:.76,leg:.045,x:rx,z:tz});
    for(const oz of [-.3,.3]){ const cz=tz+oz, cx=rx+.56; const ch=quanyi(cx,cz,-Math.PI/2); readStand(rx+.06,cz); { const kb=G(rx-.1,.76,cz+.17,Math.PI/2+.08); B(.13,.016,.19,mat(0x7a2a1e,.7),0,.008,0,kb); B(.122,.012,.182,mat(0xeee6d2,.9),0,.008,0,kb); }
      const si=addSeat(cx,cz,Math.PI/2,'ztread',NT('ft.read',0)); SEATS[si].ap={x:cx+.45,z:cz}; READ.seats.push(si);
      const u={type:'seat',si,aim:()=>NT('ft.aim.read',0)||'坐下讀經'}; ch.traverse(o=>{ if(o.isMesh){ o.userData=u; pickables.push(o); } });
      OBST.push({x0:cx-.24,x1:cx+.24,z0:cz-.28,z1:cz+.28}); } }
  ZT.READ=READ;

  /* ---------- the front half: a 太師椅 pair and 茶几 on each side wall, facing across; 羅漢松 at the window corners;
     shoe racks outside the door ---------- */
  function taishi(x,z,rot){ const g=G(x,0,z,rot), SH=.5;
    B(.62,.04,.5,ky,0,SH,0,g).castShadow=true;
    for(const [sx,sz] of [[-1,1],[1,1],[-1,-1],[1,-1]]) B(.045,SH,.045,kyV,sx*.29,SH/2,sz*.225,g);
    B(.58,.07,.02,ky,0,SH-.055,.235,g); for(const sx of [-1,1]) B(.02,.07,.44,ky,sx*.3,SH-.055,0,g);
    B(.6,.03,.06,ky,0,.07,.25,g);                                                                                 // footrest
    // the back: posts, a panel with a carved roundel, a scrolled crest rising in the middle
    for(const sx of [-1,1]) B(.04,.52,.04,kyV,sx*.29,SH+.26,-.23,g);
    B(.54,.42,.018,kyV,0,SH+.23,-.235,g);
    const rd=new THREE.Mesh(new THREE.TorusGeometry(.07,.012,8,28),ky); rd.position.set(0,SH+.28,-.222); g.add(rd); Sp(.02,ky,0,SH+.28,-.222,g,10,8);
    const crest=shp(q=>{ q.moveTo(-.33,0); q.lineTo(.33,0); q.lineTo(.33,.04); q.quadraticCurveTo(.36,.08,.31,.09); q.quadraticCurveTo(.2,.07,.1,.1); q.quadraticCurveTo(0,.14,-.1,.1); q.quadraticCurveTo(-.2,.07,-.31,.09); q.quadraticCurveTo(-.36,.08,-.33,.04); q.closePath(); });
    const cr=ext(crest,.05,ky,g,.004); cr.position.set(0,SH+.5,-.255);
    // the arms: low solid panels with a rail on top
    for(const sx of [-1,1]){ B(.025,.2,.42,kyV,sx*.3,SH+.12,0,g); B(.05,.03,.48,ky,sx*.3,SH+.235,.0,g); }
    return g; }
  for(const [wz,rot] of [[Z0+.36,0],[Z1-.36,Math.PI]]){ const fx=-7.95;
    for(const dx of [-.62,.62]){ const x=fx+dx, ch=taishi(x,wz,rot); const si=addSeat(x,wz,rot===0?Math.PI:0,'ztsit',NT('ft.tsy',0)); SEATS[si].ap={x,z:wz+(rot===0?.55:-.55)};
      const u={type:'seat',si,aim:()=>NT('ft.aim.tsy',0)||'坐太師椅'}; ch.traverse(o=>{ if(o.isMesh){ o.userData=u; pickables.push(o); } }); OBST.push({x0:x-.32,x1:x+.32,z0:wz-.27,z1:wz+.27}); }
    const tt=waisted({L:.46,D:.46,H:.72,leg:.04,x:fx,z:wz});
    const tp=G(fx,.72,wz); Lt([[0,0],[.04,0],[.05,.03],[.055,.07],[.04,.095],[.012,.1],[.014,.115],[0,.12]],porcelain,0,0,0,tp,24); const sp=tube([[.05,.06,0],[.08,.08,0],[.095,.105,0]],.007,porcelain,tp,8,6,.004);
    for(const [cx,cz] of [[-.1,.1],[.1,.1]]) Lt([[0,0],[.018,0],[.02,.005],[.027,.035],[.024,.035],[.015,.006],[0,.006]],porcelain,cx,0,cz,tp,16);
    tag(tt,'tea'); }
  // 羅漢松 in white porcelain pots, at the two front window corners
  { const potM=new THREE.MeshPhysicalMaterial({color:0xf2efe8,roughness:.2,clearcoat:.7,clearcoatRoughness:.15}), bark=mat(0x5a4636,.9), needles=mat(0x2c4628,.85), needlesL=mat(0x3d5a30,.85);
    for(const z of [Z0+.55,Z1-.55]){ const g=G(X1-.55,0,z), sg=z<ZC?-1:1;
      Lt([[0,0],[.13,0],[.15,.02],[.2,.15],[.215,.28],[.2,.38],[.17,.42],[.175,.44],[.15,.44],[0,.42]],potM,0,0,0,g,40); Cy(.16,.16,.01,mat(0x3a2a1c,.95),0,.42,0,g,24);
      const tr=[[0,.42,0],[.03,.7,sg*-.04],[-.04,.95,sg*.03],[.02,1.2,sg*-.05],[-.01,1.45,sg*.02],[0,1.62,0]]; tube(tr,.035,bark,g,40,8,.012);
      const pads=[[.4,.08,-.18],[.62,-.1,.16],[.85,.1,-.14],[1.08,-.08,.15],[1.3,.06,-.1],[1.52,0,.06],[1.66,0,0]];
      pads.forEach(([y,dx,dz],i)=>{ const s0=.26-i*.022, pg=G(dx,y+.22,sg*dz,0,g); tube([[0,-.02,0],[-dx*.7,-.06,-sg*dz*.7]],.014,bark,pg,6,6,.01);
        for(let k=0;k<11;k++){ const a=R()*6.28, r=R()*s0*.75, b=Sp(s0*(.32+R()*.22),k%3?needles:needlesL,Math.cos(a)*r,(R()-.3)*.05,Math.sin(a)*r,pg,10,7); b.scale.y=.42; } });
      tag(g,'pine'); OBST.push({x0:X1-.8,x1:X1-.3,z0:z-.25,z1:z+.25}); } }
  // outside the door, one under each window: a low two-tier shoe rack in 櫸木, the shoes left there in pairs
  { const OUT=X1+.3+.2;                                                                                          // the court side of the front wall
    const shoeM=[mat(0x2a2420,.7),mat(0x5a4632,.75),mat(0x1e2430,.7)], soleM=mat(0xd8d0c0,.8);
    for(const sz of [-1,1]){ const z=ZC+sz*1.485, rk=G(OUT,0,z,-Math.PI/2);
      for(const y of [.06,.27]) B(.9,.018,.3,ky,0,y,0,rk); B(.9,.024,.3,ky,0,.45,0,rk);
      for(const sx of [-1,1]) B(.024,.46,.3,kyV,sx*.438,.23,0,rk);
      const pairs=sz<0?[[0,.065,0],[1,.065,1],[2,.275,2]]:[[0,.065,1],[1,.275,0],[2,.275,1]];
      for(const [i,y,c] of pairs) for(const ox of [-.045,.045]){ const x=-.28+i*.28+ox, sh=G(x,y,0,0,rk); B(.07,.012,.24,soleM,0,.006,0,sh); const up=B(.072,.05,.2,shoeM[c],0,.035,-.015,sh); }
      tag(rk,'shoe'); OBST.push({x0:OUT-.16,x1:OUT+.16,z0:z-.46,z1:z+.46}); }
  }

  /* ---------- the chandelier: the 過廳's pattern (antique bronze, a frosted bowl with a collar, six scrolled arms, frosted tulip
     shades opening upward, a chain to a ceiling rose), on the axis over the aisle between the reading tables ---------- */
  const CH={x:(X0+X1)/2,y:2.75,z:ZC};
  { const g=G(CH.x,CH.y,CH.z), top=roof(CH.x)-.02-CH.y, bz=mat(0x6a5232,.42,{metalness:.75}), bzD=mat(0x47361f,.5,{metalness:.7});
    const tT=textCanvas(256,128,(c,w,h)=>{ const gr=c.createLinearGradient(0,0,0,h); gr.addColorStop(0,'#fbf7ee'); gr.addColorStop(.62,'#f4e6c8'); gr.addColorStop(.88,'#e8c07a'); gr.addColorStop(1,'#d9a352'); c.fillStyle=gr; c.fillRect(0,0,w,h);
      for(let x=0;x<w;x+=16){ c.fillStyle='rgba(255,255,255,.22)'; c.fillRect(x,0,3,h); c.fillStyle='rgba(180,140,80,.08)'; c.fillRect(x+8,0,2,h); } });
    const tM=new THREE.MeshStandardMaterial({map:tT,emissiveMap:tT,emissive:0xffffff,emissiveIntensity:0,roughness:.55,side:THREE.DoubleSide}); CH.bulb=tM; ZL_LIVE.push(tM);
    const bulbM=new THREE.MeshStandardMaterial({color:0xfff2dc,emissive:0xffd29a,emissiveIntensity:1,roughness:.3}); CH.dot=bulbM;
    const tulip=(x,y,z,sc)=>{ const t=G(x,y,z,0,g), pts=[]; for(let i=0;i<=10;i++){ const q=i/10; pts.push([(.022+.1*Math.pow(q,1.25)+.012*Math.pow(q,6))*sc,.15*q*sc]); }
      const geo=new THREE.LatheGeometry(pts.reverse().map(([r,yy])=>new THREE.Vector2(r,yy)),32), P=geo.attributes.position;
      for(let i=0;i<P.count;i++){ const px=P.getX(i), pz=P.getZ(i), py=P.getY(i), q=py/(.15*sc); if(q>.75){ const a=Math.atan2(pz,px), kk=1+.07*(q-.75)/.25*Math.cos(a*8); P.setX(i,px*kk); P.setZ(i,pz*kk); P.setY(i,py+.008*sc*(q-.75)/.25*Math.cos(a*8)); } }
      geo.computeVertexNormals(); t.add(new THREE.Mesh(geo,tM)); Lt([[0,0],[.03*sc,0],[.034*sc,.012*sc],[.02*sc,.02*sc],[0,.02*sc]],bz,0,-.012*sc,0,t,16); Sp(.02*sc,bulbM,0,.05*sc,0,t,8,6); };
    Lt([[0,-.17],[.08,-.165],[.16,-.13],[.215,-.07],[.24,-.02],[.245,0]],tM,0,0,0,g,40);
    const col=new THREE.Mesh(new THREE.TorusGeometry(.245,.014,8,48),bz); col.rotation.x=Math.PI/2; g.add(col);
    Lt([[0,-.17],[.02,-.2],[.012,-.24],[.018,-.27],[0,-.29]],bz,0,0,0,g,12);
    Lt([[0,0],[.07,0],[.06,.04],[.03,.08],[.035,.16],[.05,.2],[.03,.26],[.022,.4],[.04,.44],[.02,.5],[.025,.56],[0,.58]],bz,0,0,0,g,20);
    for(let i=0;i<6;i++){ const a=i/6*Math.PI*2, c=Math.cos(a), s2=Math.sin(a), R2=.48, yt=.16, P=(r,yy)=>[c*r,yy,s2*r];
      tube([P(.03,.3),P(.14,.27),P(.26,.14),P(.36,.06),P(.44,.06),P(R2,.11),P(R2,yt-.02)],.013,bz,g,40,7);
      tube([P(.26,.14),P(.27,.05),P(.22,.02),P(.2,.07)],.007,bz,g,14,5);
      Lt([[0,0],[.035,0],[.04,.015],[.02,.03],[0,.03]],bz,c*R2,yt-.03,s2*R2,g,14); tulip(c*R2,yt,s2*R2,1.05); }
    for(let yy=.62;yy<top-.04;yy+=.07){ const l=new THREE.Mesh(new THREE.TorusGeometry(.016,.005,5,10),bzD); l.scale.y=1.6; l.rotation.y=(Math.round(yy/.07)%2)?Math.PI/2:0; l.position.y=yy; g.add(l); }
    Cy(.1,.13,.05,bz,0,top-.025,0,g,24);
    tag(g,'chand');
    CH.L=new THREE.PointLight(0xffd8a6,0,11,1.65); CH.L.position.set(CH.x,CH.y+.1,CH.z); CH.L.userData.lbl='吊燈'; scene.add(CH.L); }

  /* ---------- the light on the altar ----------
     Two spots high up in the hall, soft-edged: one on the picture and the couplets, one from the side on the gilt 釋迦佛, so the gold
     has a light and a dark side. The glow on the wall behind the altar (WALLGLOW, with the back wall above) is the third part. */
  const spotAt=(c,dist,ang,pen,p,t,lbl)=>{ const l=new THREE.SpotLight(c,0,dist,ang,pen,1.2); l.position.set(...p); l.target.position.set(...t); l.userData.lbl=lbl; scene.add(l,l.target);
    const g=G(p[0],p[1]+.05,p[2]); Cy(.035,.03,.1,mat(0x2a2420,.4,{metalness:.5}),0,0,0,g,14).rotation.z=-.9; return l; };
  const PIC=spotAt(0xffe6c8,8,.44,.7,[X0+2.3,4.55,ZC],[X0,2.62,ZC],'畫像聚光燈'), GILT=spotAt(0xffd9a6,8,.17,.8,[X0+1.9,4.4,ZC+.9],[X0+.38,1.45,ZC],'金佛聚光燈');
  // the hall's main light, hidden under the ridge over the altar: how much of it is used is the scene's (LSC below)
  const MAIN=new THREE.PointLight(0xffe2bc,0,11,1.65); MAIN.position.set(-11.6,3.3,ZC); MAIN.userData.lbl='主燈'; scene.add(MAIN); ZT.MAIN=MAIN;

  /* ---------- the projection screen (out of a slot in the ceiling) and the projector (in a wooden box under the ridge) ---------- */
  const FP={down:false,k:0,has:false,page:0,total:0,src:null,busy:false,img:null};
  const SCR={w:3.0,x:X0+.78}; SCR.top=roof(SCR.x)-.04; SCR.bot=TOP+.006; SCR.cb=SC.bot-.055-.07;   // just in front of the altar (between it and the 八仙桌); the white cloth ends below the frame and the couplets' feet, then black down to just above the altar top, so everything on the altar is hidden
  { const H=SCR.top-SCR.bot, g=G(SCR.x,SCR.top,ZC,Math.PI/2); SCR.g=g; ZL_DYN.push(g);
    const imgH=SCR.w*9/16, low=SCR.cb-SCR.bot, blk=H-low-imgH-.04;
    const cloth=mat(0xe9e6de,.9,{side:THREE.DoubleSide}), black=mat(0x151515,.9,{side:THREE.DoubleSide});
    const a=new THREE.PlaneGeometry(SCR.w,blk); a.translate(0,-blk/2,0); g.add(new THREE.Mesh(a,black));
    const b=new THREE.PlaneGeometry(SCR.w,imgH+.04); b.translate(0,-blk-(imgH+.04)/2,0); g.add(new THREE.Mesh(b,cloth));
    const c=new THREE.PlaneGeometry(SCR.w,low); c.translate(0,-H+low/2,0); g.add(new THREE.Mesh(c,black));
    SCR.PCV=document.createElement('canvas'); SCR.PCV.width=1920; SCR.PCV.height=1080; SCR.px=SCR.PCV.getContext('2d'); SCR.px.fillStyle='#111'; SCR.px.fillRect(0,0,1920,1080);
    SCR.tex=new THREE.CanvasTexture(SCR.PCV); SCR.tex.colorSpace=THREE.SRGBColorSpace;
    const im=new THREE.PlaneGeometry(SCR.w-.04,imgH); im.translate(0,-blk-.02-imgH/2,0); SCR.im=new THREE.Mesh(im,new THREE.MeshBasicMaterial({map:SCR.tex,toneMapped:false})); SCR.im.position.z=.002; g.add(SCR.im);
    SCR.imW=SCR.w-.04; SCR.imH=imgH; SCR.hole=new THREE.Mesh(new THREE.PlaneGeometry(SCR.imW,imgH)); SCR.hole.position.set(0,-blk-.02-imgH/2,.004); g.add(SCR.hole);   // the YouTube player shows through here (13y)
    SCR.bar=B(.03,.03,SCR.w+.06,mat(0x2a2a2a,.5,{metalness:.4}),SCR.x,SCR.top,ZC); ZL_DYN.push(SCR.bar);
    SCR.H=H; g.scale.y=.001; g.visible=false; SCR.bar.visible=false;
    const px=-12.2, py=roof(-12.2)-.25, pg=G(px,0,ZC); SCR.py=py; ZL_DYN.push(pg);
    B(.26,.12,.32,ky,0,py,0,pg); Cy(.006,.006,roof(px)-py-.08,brassD,0,(roof(px)+py)/2,0,pg,6);
    const body=G(0,py,0,0,pg); SCR.pjBody=body; ZL_DYN.push(body);
    B(.2,.07,.26,mat(0xd8d6d0,.45),0,-.04,0,body); const lens=Cy(.022,.022,.02,mat(0x111418,.15,{metalness:.5}),-.17,-.05,0,body,16); lens.rotation.z=Math.PI/2;
    tag(pg,'proj'); }
  function fit(src,sw,sh){ const c=SCR.px; c.fillStyle='#111'; c.fillRect(0,0,1920,1080); const k=Math.min(1920/sw,1080/sh), w=sw*k, h=sh*k; c.drawImage(src,(1920-w)/2,(1080-h)/2,w,h); SCR.tex.needsUpdate=true; }
  const send=(d,to)=>{ try{ return !!(NET.bcast&&NET.bcast(Object.assign({k:'ftp'},d),to)); }catch{ return false; } };
  const FY=ytScreen({hole:SCR.hole,w:SCR.imW,h:SCR.imH,inRoom:()=>ME.x>X0&&ME.x<X1&&ME.z>Z0&&ME.z<Z1,ready:()=>FP.k>.995,send:d=>send(d),start:()=>{ if(!FP.down) setDown(true); }});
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
      if(d.o==='hi'){ if(!FP.has&&!FP.down&&!FY.on()) return; const ids=[...((NET.peers&&NET.peers.keys&&NET.peers.keys())||[])].filter(i=>i!==from).concat(MY_PID).sort(), rank=Math.max(0,ids.indexOf(MY_PID));
        clearTimeout(snapFor.get(from)); snapFor.set(from,setTimeout(()=>{ snapFor.delete(from); send({o:'pj',for:from,down:FP.down,page:FP.page,total:FP.total,img:FP.img||'',yt:FY.state()},from); },150+rank*450+Math.random()*150)); return; }
      if(d.o==='pj'){ if(d.for&&snapFor.has(d.for)){ clearTimeout(snapFor.get(d.for)); snapFor.delete(d.for); } if(d.for&&d.for!==MY_PID) return; if(d.yt) FY.take(d.yt); take(d); }
      if(d.o==='yt') FY.take(d,from); }; }
  let refs=null;
  function openProj(){ const C=window.__cls; if(!C||!C.shell) return;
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
    const pv=document.createElement('div'); pv.className='pv'; pv.style.marginTop='8px'; const pc=document.createElement('canvas'); pc.width=960; pc.height=540; pv.append(pc); box.append(pv); box.append(FY.rows(C.btn,pv));
    const r2=document.createElement('div'); r2.className='row';
    const prev=C.btn(NT('cls.nav',0),()=>show(FP.page-1)), next=C.btn(NT('cls.nav',1),()=>show(FP.page+1));
    const pn=document.createElement('input'); pn.type='number'; pn.min=1; pn.style.width='4.5em'; pn.onchange=()=>show(+pn.value||1); const pt=document.createElement('span');
    const sb=C.btn('',()=>setDown(!FP.down)), off=C.btn(NT('cls.laser',1),stop);
    r2.append(prev,pn,pt,next,sb,off,st); box.append(r2);
    const note=document.createElement('div'); note.className='note'; note.textContent=NT('ft.projhint',0)+' '+NT('yt.hint',0); box.append(note);
    refs={pc,prev,next,pn,pt,sb,off}; refresh(); }
  function refresh(){ const P=refs; if(!P||!P.pc.isConnected){ refs=null; return; } P.pc.getContext('2d').drawImage(SCR.PCV,0,0,960,540);
    const local=!!FP.src; P.prev.disabled=!local||FP.busy||FP.page<=1; P.next.disabled=!local||FP.busy||FP.page>=FP.total; P.pn.disabled=!local; P.pn.value=FP.page||''; P.pn.max=FP.total||1;
    P.pt.textContent=FP.total?'/ '+FP.total:''; P.sb.textContent=NT('cls.screen',FP.down?1:0); P.off.disabled=!FP.has; }

  /* ---------- the brass panel on the front wall: 布幕, 投影, 共修, 佛號, 壁畫, 燈光 ---------- */
  { const z=12.2, y=1.3, g=G(X1-.012,y,z,-Math.PI/2); const plate=mat(0xb8955a,.3,{metalness:.8});
    B(.2,.64,.012,plate,0,-.15,0,g); const labs=String(NT('ft.btn',0)||'布幕,投影,共修,佛號,壁畫,燈光').split(/[,，、]/);
    ['scr','proj','gx','chant','mural','ls'].forEach((k,i)=>{ const yy=.1-i*.1, bg=new THREE.Group(); g.add(bg); const b=Cy(.022,.024,.014,mat(0x2a2420,.4),-.05,yy,.012,bg,16); b.rotation.x=Math.PI/2;
      const lab=(labs[i]||'').trim(), lt=textCanvas(128,48,(c,w,h)=>{ c.fillStyle='#b8955a'; c.fillRect(0,0,w,h); c.fillStyle='#2a1e12'; c.font='30px "Noto Serif TC",serif'; c.textBaseline='middle'; c.fillText(lab,4,h/2+2); });
      plane(.09,.034,new THREE.MeshStandardMaterial({map:lt,metalness:.6,roughness:.4}),.045,yy,.0075,0,0,g);
      if(k==='chant') Sp(.006,CHANT.led,-.09,yy,.01,bg,6,5);
      tag(bg,k); }); }

  /* ---------- 早課, every morning 05:00–05:40 (back office ft.zkTimes: prepare, start, end). 小穎 sets out the water, lights the
     lamps and a stick of incense at 04:50; the hall goes over to the bright scene (LSC). 貞姨 leads on the 拜墊, strikes the 大磬 once at the
     start and once at the end; the 木魚 keeps time meanwhile; the first chant in the back office list plays, if there is one.
     Seats at the reading tables: front left 頭家 (kept free) and 許總管, front right 小穎 and 鴻師, second left 阿睿 and
     阿恩, second right 阿玲 (some days) and a guest. ---------- */
  const ZK=(()=>{ const t=String(NT('ft.zkTimes',0)||'04:50,05:00,05:40').split(/[,，、\s]+/).map(x=>{ const m=/(\d{1,2})[:：](\d{2})/.exec(x); return m?+m[1]*60+ +m[2]:null; }); return {prep:t[0]??290,a:t[1]??300,b:t[2]??340}; })();
  ZT.ZK=ZK; ZT.ZK_SEAT={xu:3,chun:1,huo:0,fu:6,lai:7,he:5};
  const zkMin=()=>{ const T=taipeiNow(); return T.min+(T.sec||0)/60; };
  const inZK=()=>{ const m=zkMin(); return m>=ZK.a&&m<ZK.b; }, prepZK=()=>{ const m=zkMin(); return m>=ZK.prep&&m<ZK.b; };
  function qingSound(gain=.25){ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); const t0=actx.currentTime;
    for(const [f,a,d] of [[523,1,7],[1443,.45,4.5],[2830,.22,2.6],[4120,.08,1.4]]){ const o=actx.createOscillator(), g=actx.createGain(); o.frequency.value=f; g.gain.setValueAtTime(0,t0); g.gain.linearRampToValueAtTime(gain*a,t0+.006); g.gain.exponentialRampToValueAtTime(.0001,t0+d); o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0+d+.1); } }catch{} }
  function muyuSound(gain=.18){ try{ actx=actx||new (window.AudioContext||window.webkitAudioContext)(); actx.resume(); const t0=actx.currentTime, o=actx.createOscillator(), g=actx.createGain(); o.type='sine'; o.frequency.setValueAtTime(520,t0); o.frequency.exponentialRampToValueAtTime(380,t0+.08);
    g.gain.setValueAtTime(gain,t0); g.gain.exponentialRampToValueAtTime(.0001,t0+.12); o.connect(g).connect(actx.destination); o.start(t0); o.stop(t0+.15); noiseBurst(.03,900,6,gain*.4); }catch{} }
  ZT.qing=qingSound; ZT.muyu=muyuSound;
  { let lastM=-1, nextTock=0; ZL_ANIM.push(()=>{ const m=Math.floor(zkMin()), inside=window.__inZT(ME), t=performance.now();
      if(m!==lastM){ if(lastM>=0&&(m===ZK.a||m===ZK.b)&&inside) qingSound(); lastM=m; }
      if(inside&&inZK()&&m<ZK.b-1&&t>nextTock){ muyuSound(); nextTock=t+1050; } }); }

  /* ---------- the candles' hours: from 小穎's 點佛燈 to her 收佛燈 (back office plan.chun) ---------- */
  const lampHours=()=>{ const L=(typeof OPLAN!=='undefined'&&OPLAN.chun)||[], on=L.find(e=>e.k==='點佛燈'), off=L.find(e=>e.k==='收佛燈'); return {on:on?on.b:1075,off:off?off.b:(DAY.sleep%1440||1440)}; };
  const lampsLit=()=>{ const m=taipeiNow().min, h=lampHours(); if(m>=ZK.prep&&m<ZK.b) return true; return h.on<h.off?(m>=h.on&&m<h.off):(m>=h.on||m<h.off); };

  /* ---------- three scenes of light, each with a different lamp in the lead ----------
     0 共修  the chandelier: the whole hall bright enough to read in; for 早課, when the 拜墊 are out, or when four or more are in the hall
     1 平日  the spots on the picture and the 釋迦佛, and the glow on the wall behind the altar
     2 靜夜  every lamp still on, turned low, the altar lamps in the lead; from lights-out to getting-up
     The scene goes by the hours and the people (auto) or is chosen on the brass panel for everyone (HOUSE.zls), which holds until
     lights-out or getting-up comes round. One scene goes over into the next in five seconds.
     ch 吊燈, main 主燈, day the room's daylight, amb the light without direction, glass the chandelier's shades, pic and bud the two
     spots, glow the wall, cand 佛前燈 */
  const LSC=[{ch:1.1,main:.42,day:.45,amb:1.1,glass:1,pic:13,bud:22,glow:.3,cand:1},
             {ch:.7,main:.2,day:.48,amb:1,glass:.45,pic:14,bud:40,glow:1.1,cand:1.2},
             {ch:.36,main:.1,day:.28,amb:.75,glass:.2,pic:11,bud:28,glow:.8,cand:2}], LS_FULL=4;
  const LW=[0,1,0], LV={}; let lsAt=0, lsAuto=1, lsNow=-1, crowd=false, crowdT=0;
  const inHall=()=>{ let n=window.__inZT(ME)?1:0; for(const [,o] of others) if(o.p&&window.__inZT(o.p)) n++; for(const id in NPC){ const m=NPC[id]; if(m.g.visible!==false&&window.__inZT(m)) n++; } return n; };
  function lsStep(dt,t){
    if(t>lsAt){ lsAt=t+1; const full=inHall()>=LS_FULL; if(full===crowd) crowdT=t; else if(t-crowdT>(full?15:60)||lsNow<0){ crowd=full; crowdT=t; }   // people passing through change nothing
      const m=taipeiNow().min; lsAuto=prepZK()||HOUSE.gx||crowd?0:asleepAt(m)?2:1; }
    const P=typeof LPLAN!=='undefined'?LPLAN['H-zt']:null, h=HOUSE.zls, man=h&&LSC[h.v]&&(!P||!P.since||h.at>P.since)?h.v:null, first=lsNow<0; ZT.lsMan=man; lsNow=ZT.ls=man!=null?man:lsAuto;
    let sum=0; for(let i=0;i<3;i++){ const w=i===lsNow?1:0; LW[i]=first?w:LW[i]+Math.max(-dt/5,Math.min(dt/5,w-LW[i])); sum+=LW[i]; }
    for(const k in LSC[0]) LV[k]=LSC.reduce((a,S,i)=>a+S[k]*LW[i],0)/(sum||1); ZT.amb=LV.amb; MAIN.userData.dayK=LV.day; }
  // how far the hall's lamps are up (20b asks): out by day under 平日, on by day for 共修, and at night as the scene has them
  ZT.lampWant=day=>{ const k=LW[0]+LW[1]+LW[2]||1; return (LW[0]*(1-.65*day)+(LW[1]+LW[2])*(1-THREE.MathUtils.smoothstep(day,.35,.85)))/k; };
  ZT.lsPick=v=>{ hAct({zls:v==null?null:{v,at:Date.now()}}); lsAt=0; };

  /* ---------- per frame ---------- */
  let lampCheck=0, lastSeat=-1, gxK=0, look0=null;
  // the kinds of incense (back office ft.incKinds: names, comma-separated, in this order): the stick's colour and the smoke's
  const INCK=[{c:0x3a2a1e,s:0xc4ccd8},{c:0x8a5a3a,s:0xd6d6d8},{c:0x6a3a2a,s:0xd0d4d0},{c:0xb8a888,s:0xdde2e6},{c:0x5a5030,s:0xd2d8cc},{c:0x6a7040,s:0xd4d6c8}];
  const incNames=()=>(Array.isArray(VRD.incense)&&VRD.incense.length?VRD.incense.map(t=>t&&t.name).filter(Boolean):['沉香','檀香','降真香','龍腦','柏子香','艾草']);   // the same list as the 學鳩齋 censer (back office incense)
  const incDur=()=>Math.max(60,(+String(NT('ft.incMin',0)).trim()||25)*60);
  window.__incDur=incDur; window.__incK=i=>INCK[i%INCK.length];
  ZL_ANIM.push(dt=>{ dt=Math.min(dt||.016,.1); const t=performance.now()/1000, k=lv(), night=1-SKY_DAY;
    if(t>lampCheck){ lampCheck=t+5; const man=HOUSE.zlamp&&Date.now()-HOUSE.zlamp.at<3*3600e3?HOUSE.zlamp.v:null; CANDLE.on=(ZT.forceLamp!=null?ZT.forceLamp:man!=null?man:ZT.ls===2||lampsLit())?1:0; }
    lsStep(dt,t);
    CANDLE.k+=(CANDLE.on-CANDLE.k)*Math.min(1,dt*.8);
    const fl=.92+.05*Math.sin(t*7.3)+.04*Math.sin(t*12.1+1)+.02*Math.sin(t*23);
    flameM.opacity=CANDLE.k; for(const f of CANDLE.flames){ f.scale.set(1,2.2*(.9+.12*Math.sin(t*9+f.id)),1); f.position.x=.001*Math.sin(t*5+f.id); }
    for(const L of CANDLE.lights) L.intensity=1.1*LV.cand*CANDLE.k*fl*k;
    // the screen rolls down from the lintel; the projector comes down out of its box; the room dims a little for it
    FP.k+=Math.sign((FP.down?1:0)-FP.k)*Math.min(Math.abs((FP.down?1:0)-FP.k),dt*.5);
    const sk=FP.k; SCR.g.visible=sk>.004; SCR.g.scale.y=Math.max(.001,sk); SCR.bar.position.y=SCR.top-SCR.H*sk-.015; SCR.bar.visible=sk>.004;
    SCR.im.visible=sk>.995&&FP.has; SCR.pjBody.position.y=SCR.py-.25*sk;
    CH.L.intensity=38*k*LV.ch*(1-.4*sk); MAIN.intensity=36*k*LV.main*(1-.6*sk);
    const mul=window.__roomMul?window.__roomMul('H-zt'):1, on=window.__planK?window.__planK('H-zt'):1, rm=mul*(window.__altarK?window.__altarK():1);   // the lights on the altar stay by day too (20b)
    CH.bulb.emissiveIntensity=.7*LV.glass*(1-.4*sk)*on*mul; CH.bulb.color.setScalar(.3+.7*Math.min(1,LV.glass*on+.35*SKY_DAY)); CH.dot.emissiveIntensity=LV.glass;
    PIC.intensity=LV.pic*(1-.7*SKY_DAY)*k*(1-sk)*rm; GILT.intensity=LV.bud*k*(1-sk)*rm; WALLGLOW.emissiveIntensity=LV.glow*(1-.35*SKY_DAY)*k*(1-.7*sk)*rm;
    if(CANDLE.silk) CANDLE.silk.emissiveIntensity=.85*CANDLE.k*fl; SC.pm.emissiveIntensity=.03;
    // the incense: a stick laid in the ash, burning from the far end toward the near one
    let lit=HOUSE.inc||0, el=(Date.now()-lit)/1000; const dur=incDur(); { const zm=zkMin(); if(!(lit&&el>=0&&el<dur)&&zm>=ZK.prep&&zm<ZK.prep+dur/60){ lit=Date.now()-(zm-ZK.prep)*60000; el=(Date.now()-lit)/1000; } } const burn=lit&&el>=0&&el<dur;
    INC.glow.visible=!!burn; let ez=0; if(burn){ ez=INC.len/2-INC.len*(el/dur); INC.glow.position.z=ez; INC.glowM.opacity=.55+.25*Math.sin(t*3); }
    { const K=INCK[(HOUSE.incK|0)%INCK.length]; INC.stick.visible=!!burn; if(burn){ const left=ez+INC.len/2; INC.stick.scale.y=Math.max(.001,left); INC.stick.position.z=-INC.len/2+left/2; INC.stickM.color.setHex(K.c); }
      INC.smoke.tint.setHex(K.s); }
    INC.smoke.on=!!burn; if(burn){ INC.g.localToWorld(INC.at.set(0,INC.y+.003,ez)); INC.smoke.move(0,INC.at.x,INC.at.y,INC.at.z); }
    { const want=HOUSE.mural===0?0:1; MURAL.k=MURAL.k==null?want:MURAL.k+Math.sign(want-MURAL.k)*Math.min(Math.abs(want-MURAL.k),dt*1.2); for(const o of MURAL){ o.m.opacity=.85*MURAL.k; o.pl.visible=MURAL.k>.01; } }
    const gxW=HOUSE.gx?1:0; if(gxW!==gxK){ gxK=gxW; for(const c of GX) c.g.position.y=gxK?0:-9; }
    // on the 拜墊: three bows, played by the figure (figure.js, baiAt) and seen by everyone (presence `em`); my own eyes go down with the head
    if(ME.seat!==lastSeat){ lastSeat=ME.seat; if(BAI.sis.includes(ME.seat)) bowOn(); else if(bowing()){ myEmote=null; pushPresence(); } }
    const d=bowing()&&BAI.sis.includes(ME.seat)?FIG.baiAt((Date.now()-myEmote[1])/1000).d:0; SEAT_KIND.baidian.eye=1.27-.85*d;
    if(d>0){ look0??=ME.pitch; ME.pitch=look0+(-1.15-look0)*d; } else if(look0!=null){ if(BAI.sis.includes(ME.seat)) ME.pitch=look0; look0=null; } });
  const bowing=()=>!!myEmote&&myEmote[0]==='bai', bowOn=()=>{ myEmote=['bai',Date.now()]; pushPresence(); };
  BAI.bow=()=>{ if(BAI.sis.includes(ME.seat)&&!bowing()) bowOn(); };

  /* ---------- clicks ---------- */
  window.__fotangAct=(u)=>{ switch(u.k){
    case 'inc': case 'rminc': { const [kt,kk]=u.k==='inc'?['inc','incK']:['binc','bincK'], lit=HOUSE[kt]||0;   // rminc: the bronze censer in the 書房 (18j)
      if(lit&&Date.now()-lit<incDur()*1000) return toast(String(NT('ft.inc',1)).replace('{香}',incNames()[HOUSE[kk]|0]||''),3000);
      const names=incNames(), body=openPanel(NT('ft.incPick',0)||'上香',`<p class="meta">${esc(NT('ft.incPick',1)||'')}</p><p>${names.map((n,i)=>`<button type="button" data-k="${i}" style="margin:.2em .4em .2em 0">${esc(n)}</button>`).join('')}</p>`);
      body.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ const k=+b.dataset.k; closePanel(); hAct({[kt]:Date.now(),[kk]:k}); toast(String(NT('ft.inc',0)).replace('{香}',names[k]||''),3000); try{ noiseBurst(.25,2400,3,.03); }catch{} }); return; }
    case 'paint': { if(BAI.sis.includes(ME.seat)) return BAI.bow(); const v=VRT.ftpaint; if(v) showText(v.title||'',vrParas(v.body)); return; }
    case 'hua': toast(NT('ft.orchid',0)||'白瓷盆裡的蝴蝶蘭，白瓣淡紅唇心。來哥每週澆一次水、擦葉子。',5000); return;
    case 'water': toast(NT('ft.water',0),4000); return;
    case 'lamp': { const on=!CANDLE.on; hAct({zlamp:{v:on?1:0,at:Date.now()}}); CANDLE.on=on?1:0; lampCheck=0; toast(NT('ft.lampSw',on?0:1)||(on?'點上宮燈。':'熄了宮燈。'),3000); return; }
    case 'wt': case 'ql': { const v=VRT[u.k==='wt'?'ftweituo':'ftqielan']; if(v) showText(v.title||'',vrParas(v.body)); return; }
    case 'cab': toast(NT('ft.cab',0),4000); return;
    case 'qing': toast(NT('ft.qing',0)||'大磬。早課開始和結束時，貞姨各打一聲。',4000); qingSound(); return;
    case 'buddha': toast(NT('ft.buddha',0)||'釋迦牟尼佛，鎏金銅像，右手觸地。',4000); return;
    case 'sutra': dzOpen(u.i|0); return;
    case 'jing': toast(NT('ft.jing',0)||'經櫃：大正新脩大藏經一百冊。右邊第一到五十五冊，左邊第五十六到一百冊和課誦本。',5000); return;
    case 'tea': toast(NT('ft.tea',0)||'茶几上一把青白瓷壺、兩個杯子。',3500); return;
    case 'pine': toast(NT('ft.pine',0)||'羅漢松，白瓷盆。來哥每週修剪。',3500); return;
    case 'shoe': toast(NT('ft.shoe',0)||'鞋子脫在門外的鞋架上，再進正廳。',3500); return;
    case 'muyu': toast(NT('ft.muyu',0)||'木魚，早課唸誦時定拍子。',4000); muyuSound(); return;
    case 'chant': { const L=chantList(); if(!L.length) return toast(NT('ft.chantNone',0)||'唸佛機裡還沒有佛號。',4000);
      if(HOUSE.chant){ hAct({chant:null}); return toast(NT('ft.chant',1)||'唸佛機關了。',2500); }
      if(L.length===1){ hAct({chant:{i:0,at:Date.now()}}); chantSync(); return toast(String(NT('ft.chant',0)||'播放：{名}').replace('{名}',L[0].title||''),3000); }
      const body=openPanel(NT('ft.chantPick',0)||'唸佛機',`<p>${L.map((c,i)=>`<button type="button" data-i="${i}" style="margin:.2em .4em .2em 0">${esc(c.title||('#'+(i+1)))}</button>`).join('')}</p>`);
      body.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.i; closePanel(); hAct({chant:{i,at:Date.now()}}); chantSync(); toast(String(NT('ft.chant',0)||'播放：{名}').replace('{名}',L[i].title||''),3000); }); return; }
    case 'dui': toast(NT('ft.duiNote',0)||(DUIT+'　'+DUIB),5000); return;
    case 'fruit': toast(NT('ft.fruit',0)||'供果：五爪蘋果、椪柑。',4000); return;
    case 'chand': toast(NT('ft.chand',0),4000); return;
    case 'scr': setDown(!FP.down); toast(NT('ft.scr',FP.down?0:1),2500); return;
    case 'proj': openProj(); return;
    case 'mural': { const on=HOUSE.mural===0; hAct({mural:on?1:0}); toast(NT('ft.mural',on?0:1)||(on?'牆上的伽藍、韋馱顯現。':'牆上的伽藍、韋馱隱去。'),3000); return; }
    case 'ls': { const ns=String(NT('ft.ls',0)||'自動,共修,平日,靜夜').split(/[,，、]/).map(x=>x.trim()), cur=ZT.lsMan==null?0:ZT.lsMan+1;
      const body=openPanel(NT('ft.lsPick',0)||'佛堂的燈光',`<p class="meta">${esc(NT('ft.lsPick',1)||'')}</p><p>${[0,1,2,3].map(i=>`<button type="button" data-l="${i}" aria-pressed="${i===cur}" style="margin:.2em .4em .2em 0${i===cur?';font-weight:600;border-color:var(--seal)':''}">${esc(ns[i]||'')}</button>`).join('')}</p>`);
      body.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{ const i=+b.dataset.l; closePanel(); ZT.lsPick(i?i-1:null); toast(String(NT('ft.ls',1)||'佛堂的燈光：{名}').replace('{名}',ns[i]||''),3000); }); return; }
    case 'gx': { const on=!HOUSE.gx; hAct({gx:on?Date.now():0}); toast(NT('ft.gx',on?0:1),3000); return; } } };
  ACTION_TYPES.add('fotang');
  const nearAltar={x:PLAT.x1+.3,z:ZC+.9};
  TASKS.領早課={spots:[{x:-11.0,z:ZC}],act:'bai',dur:60000,face:{x:X0,z:ZC}};
  TASKS.早課={zaoke:true};
  TASKS.清香灰={spots:[{x:GZ.x+GZ.D/2+.3,z:ZC-.35}],act:'prep',dur:40000,face:{x:GZ.x,z:ZC}};
  TASKS.撣佛堂={spots:[{x:-12.6,z:5.45},{x:-12.6,z:14.15},{x:-10.0,z:8.3},{x:-7.7,z:11.3},{x:-12.0,z:11.6}],act:'sweep',dur:30000};
  TASKS.供水={spots:[{x:PLAT.x1+.3,z:ZC-.9}],act:'prep',dur:60000,face:{x:DT.x,z:ZC}};
  TASKS.點佛燈={spots:[nearAltar],act:'prep',dur:60000,face:{x:DT.x,z:ZC+.5}};
  TASKS.收佛燈=TASKS.點佛燈;
  TASKS.供花={spots:[{x:PLAT.x1+.3,z:HJ[1].z}],act:'water',dur:40000,face:{x:HJ[1].x,z:HJ[1].z}};
  ZT.BAI=BAI; ZT.GZ=GZ; ZT.DT=DT; ZT.FP=FP; ZT.setDown=setDown; ZT.fit=fit; ZT.flower={x:PLAT.x1+.3,z:HJ[1].z}; }
// {% endraw %}
